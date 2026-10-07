from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.batch import Batch
from app.models.processing import ProcessingRecord
from app.models.storage import StorageRecord
from app.models.shipment import ShipmentBatch
from app.models.shipment import Shipment


def _check(
    key: str,
    label: str,
    passed: bool,
    weight: int,
    description: str,
):
    return {
        "key": key,
        "label": label,
        "passed": bool(passed),
        "weight": weight,
        "description": description,
    }


def calculate_compliance(db: Session, batch_id: int) -> dict:
    """
    Deterministic traceability/export-readiness analysis.

    This is the source of truth.
    The frontend/AI explanation layer must not override these results.
    """

    batch = db.get(Batch, batch_id)

    if not batch:
        return {
            "batch_id": batch_id,
            "exists": False,
            "score": 0,
            "ready": False,
            "risk_level": "CRITICAL",
            "checks": [],
            "missing": ["Batch not found"],
            "recommendations": ["Verify the batch ID."],
        }

    # ---------------------------------------------------------
    # PROCESSING
    # ---------------------------------------------------------

    processing_records = db.scalars(
        select(ProcessingRecord)
        .where(ProcessingRecord.batch_id == batch_id)
    ).all()

    has_processing = len(processing_records) > 0

    # ---------------------------------------------------------
    # STORAGE
    # ---------------------------------------------------------

    storage_records = db.scalars(
        select(StorageRecord)
        .where(StorageRecord.batch_id == batch_id)
    ).all()

    has_storage = len(storage_records) > 0

    # ---------------------------------------------------------
    # SHIPMENT
    # ---------------------------------------------------------

    shipment_links = db.scalars(
        select(ShipmentBatch)
        .where(ShipmentBatch.batch_id == batch_id)
    ).all()

    has_shipment = len(shipment_links) > 0

    # ---------------------------------------------------------
    # INSPECTION
    #
    # Inspection status is read defensively because the exact
    # inspection implementation can vary between project versions.
    # ---------------------------------------------------------

    inspection_approved = False

    try:
        from app.models.inspection import Inspection

        inspections = db.scalars(
            select(Inspection)
            .where(Inspection.batch_id == batch_id)
        ).all()

        inspection_approved = any(
            str(getattr(item, "status", "")).upper()
            in {"APPROVED", "PASS", "PASSED"}
            for item in inspections
        )

    except Exception:
        # If the project version does not expose an Inspection model,
        # leave the requirement as incomplete rather than pretending
        # that inspection has passed.
        inspection_approved = False

    # ---------------------------------------------------------
    # TRACEABILITY CHECKS
    # ---------------------------------------------------------

    checks = [
        _check(
            "batch_identity",
            "Batch identity",
            bool(batch.batch_number),
            15,
            "A unique traceable batch identifier must exist.",
        ),
        _check(
            "vessel",
            "Vessel information",
            bool(batch.vessel_id),
            15,
            "The batch must be linked to a registered vessel.",
        ),
        _check(
            "species",
            "Species recorded",
            bool(batch.species),
            10,
            "The seafood species must be recorded.",
        ),
        _check(
            "quantity",
            "Catch quantity",
            batch.quantity is not None and batch.quantity > 0,
            10,
            "The registered catch quantity must be greater than zero.",
        ),
        _check(
            "landing",
            "Landing information",
            bool(batch.harbour)
            and bool(batch.landing_date)
            and bool(batch.landing_location),
            15,
            "Harbour, landing date and landing location should be available.",
        ),
        _check(
            "processing",
            "Processing history",
            has_processing,
            10,
            "At least one processing event should be recorded.",
        ),
        _check(
            "storage",
            "Storage history",
            has_storage,
            10,
            "Storage information should be recorded.",
        ),
        _check(
            "inspection",
            "Inspection approval",
            inspection_approved,
            10,
            "The batch should have an approved inspection.",
        ),
        _check(
            "shipment",
            "Shipment linkage",
            has_shipment,
            5,
            "An export shipment should be linked before final export.",
        ),
    ]

    total_weight = sum(item["weight"] for item in checks)

    earned_weight = sum(
        item["weight"]
        for item in checks
        if item["passed"]
    )

    score = round(
        (earned_weight / total_weight) * 100
        if total_weight
        else 0
    )

    missing = [
        item["label"]
        for item in checks
        if not item["passed"]
    ]

    # ---------------------------------------------------------
    # RISK CLASSIFICATION
    # ---------------------------------------------------------

    if score >= 90 and not missing:
        risk_level = "LOW"
    elif score >= 75:
        risk_level = "MEDIUM"
    elif score >= 50:
        risk_level = "HIGH"
    else:
        risk_level = "CRITICAL"

    # ---------------------------------------------------------
    # READINESS
    #
    # A batch is not considered fully export-ready merely because
    # the numerical score is high.
    #
    # Critical traceability requirements must pass.
    # ---------------------------------------------------------

    critical_keys = {
        "batch_identity",
        "vessel",
        "species",
        "quantity",
        "landing",
        "processing",
        "storage",
        "inspection",
    }

    critical_failures = [
        item["label"]
        for item in checks
        if item["key"] in critical_keys
        and not item["passed"]
    ]

    ready = len(critical_failures) == 0

    # ---------------------------------------------------------
    # RECOMMENDATIONS
    # ---------------------------------------------------------

    recommendations = []

    recommendation_map = {
        "Batch identity": "Ensure the batch has a valid unique batch identifier.",
        "Vessel information": "Link the batch to a registered fishing vessel.",
        "Species recorded": "Record the seafood species.",
        "Catch quantity": "Record a valid catch quantity greater than zero.",
        "Landing information": "Complete harbour, landing date and landing location.",
        "Processing history": "Record at least one processing event.",
        "Storage history": "Record the storage facility and storage event.",
        "Inspection approval": "Complete inspection and obtain approval.",
        "Shipment linkage": "Link the batch to its export shipment.",
    }

    for item in missing:
        recommendation = recommendation_map.get(item)

        if recommendation:
            recommendations.append(recommendation)

    if ready:
        recommendations.insert(
            0,
            "All critical traceability requirements are complete. "
            "The batch is ready for export-readiness review."
        )

    return {
        "batch_id": batch_id,
        "exists": True,
        "batch_number": batch.batch_number,
        "species": batch.species,
        "quantity": batch.quantity,
        "score": score,
        "ready": ready,
        "risk_level": risk_level,
        "checks": checks,
        "missing": missing,
        "critical_failures": critical_failures,
        "recommendations": recommendations,
        "summary": _build_summary(
            score=score,
            ready=ready,
            risk_level=risk_level,
            missing=missing,
        ),
    }


def _build_summary(
    score: int,
    ready: bool,
    risk_level: str,
    missing: list[str],
) -> str:

    if ready:
        return (
            f"This batch has a traceability readiness score of {score}%. "
            f"All critical requirements are complete and the batch is "
            f"currently marked export-ready."
        )

    if missing:
        missing_text = ", ".join(missing)

        return (
            f"This batch has a traceability readiness score of {score}%. "
            f"It is not currently export-ready because the following "
            f"requirements are incomplete: {missing_text}. "
            f"The current risk level is {risk_level}."
        )

    return (
        f"This batch has a traceability readiness score of {score}% "
        f"with a {risk_level} risk classification."
    )