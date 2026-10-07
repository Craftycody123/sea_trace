from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.security.auth import get_current_user
from app.services.compliance_service import calculate_compliance


router = APIRouter()


@router.get("/{batch_id}")
def get_compliance(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    Return deterministic export-readiness analysis for a batch.
    """

    result = calculate_compliance(db, batch_id)

    if not result.get("exists"):
        raise HTTPException(
            status_code=404,
            detail="Batch not found",
        )

    return result


@router.post("/{batch_id}/ai-analysis")
def ai_compliance_analysis(
    batch_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    """
    AI-assisted compliance analysis.

    No external LLM is used here.
    The intelligence layer interprets the verified compliance
    result and generates a human-readable assessment.
    """

    result = calculate_compliance(db, batch_id)

    if not result.get("exists"):
        raise HTTPException(
            status_code=404,
            detail="Batch not found",
        )

    score = result["score"]
    ready = result["ready"]
    risk = result["risk_level"]
    missing = result["missing"]

    # ---------------------------------------------------------
    # AI-STYLE ASSESSMENT
    # ---------------------------------------------------------

    if ready and score >= 90:
        headline = "Batch is highly export-ready."
        confidence = "HIGH"

    elif ready:
        headline = "Batch meets the critical traceability requirements."
        confidence = "HIGH"

    elif score >= 75:
        headline = "Batch is close to export readiness but requires attention."
        confidence = "MEDIUM"

    elif score >= 50:
        headline = "Batch has significant traceability gaps."
        confidence = "MEDIUM"

    else:
        headline = "Batch has critical traceability deficiencies."
        confidence = "HIGH"

    # ---------------------------------------------------------
    # PRIORITY RECOMMENDATIONS
    # ---------------------------------------------------------

    priority_actions = []

    priority_order = [
        "Inspection approval",
        "Storage history",
        "Processing history",
        "Landing information",
        "Vessel information",
        "Batch identity",
        "Species recorded",
        "Catch quantity",
        "Shipment linkage",
    ]

    for requirement in priority_order:
        if requirement in missing:
            priority_actions.append(
                next(
                    (
                        recommendation
                        for recommendation in result["recommendations"]
                        if requirement.lower()
                        in recommendation.lower()
                    ),
                    f"Complete the {requirement.lower()} requirement.",
                )
            )

    # ---------------------------------------------------------
    # EXPLANATION
    # ---------------------------------------------------------

    if missing:
        missing_text = ", ".join(missing)

        explanation = (
            f"The batch achieved a traceability readiness score of "
            f"{score}%. It is currently classified as {risk} risk. "
            f"The analysis identified these incomplete requirements: "
            f"{missing_text}. "
        )

        if ready:
            explanation += (
                "These items do not prevent the batch from passing the "
                "critical readiness checks, but completing them would "
                "improve overall traceability quality."
            )
        else:
            explanation += (
                "These gaps should be resolved before the batch is "
                "released for export."
            )

    else:
        explanation = (
            f"The batch achieved a traceability readiness score of "
            f"{score}%. All evaluated requirements are complete and "
            f"no traceability gaps were detected."
        )

    return {
        "batch_id": batch_id,
        "batch_number": result["batch_number"],
        "score": score,
        "ready": ready,
        "risk_level": risk,
        "headline": headline,
        "confidence": confidence,
        "explanation": explanation,
        "missing": missing,
        "priority_actions": priority_actions,
        "checks": result["checks"],
        "recommendations": result["recommendations"],
        "analysis_type": "rule-based-ai-assistance",
    }