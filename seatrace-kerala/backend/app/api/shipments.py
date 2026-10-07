from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.shipment import Shipment, ShipmentBatch
from app.models.batch import Batch
from app.schemas.shipment import ShipmentCreate
from app.services.shipment_service import generate_shipment_number
from app.services.audit_service import record_event
from app.security.rbac import require_roles

router = APIRouter()

@router.post("")
def create(payload: ShipmentCreate, db: Session = Depends(get_db), user=Depends(require_roles("EXPORTER", "ADMIN"))):
    shipment = Shipment(shipment_number=generate_shipment_number(), destination=payload.destination, buyer=payload.buyer, container_number=payload.container_number, shipment_date=payload.shipment_date, carrier_tracking_id=payload.carrier_tracking_id)
    db.add(shipment); db.flush()
    for item in payload.batches:
        batch = db.get(Batch, item.batch_id)
        if not batch: raise HTTPException(404, f"Batch {item.batch_id} not found")
        db.add(ShipmentBatch(shipment_id=shipment.id, batch_id=batch.id, quantity=item.quantity))
        batch.status = "SHIPPED"
        record_event(db, "BATCH_ASSIGNED_TO_SHIPMENT", batch.id, str(user.id), {"shipment": shipment.shipment_number, "quantity": item.quantity})
    record_event(db, "SHIPMENT_CREATED", None, str(user.id), {"shipment": shipment.shipment_number, "destination": shipment.destination})
    db.commit(); db.refresh(shipment)
    return detail(shipment.id, db)

def detail(shipment_id, db):
    s = db.scalar(select(Shipment).options(joinedload(Shipment.batch_links).joinedload(ShipmentBatch.batch)).where(Shipment.id == shipment_id))
    if not s: raise HTTPException(404, "Shipment not found")
    return {"id": s.id, "shipment_number": s.shipment_number, "destination": s.destination, "buyer": s.buyer, "container_number": s.container_number, "shipment_date": s.shipment_date, "status": s.status, "carrier_tracking_id": s.carrier_tracking_id, "batches": [{"batch_id": x.batch_id, "batch_number": x.batch.batch_number, "quantity": x.quantity} for x in s.batch_links]}

@router.get("")
def list_all(db: Session = Depends(get_db)):
    rows = db.scalars(select(Shipment).order_by(Shipment.shipment_date.desc())).all()
    return [detail(x.id, db) for x in rows]

@router.get("/{shipment_id}")
def get(shipment_id: int, db: Session = Depends(get_db)):
    return detail(shipment_id, db)
