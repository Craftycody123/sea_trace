from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.batch import Batch
from app.models.shipment import ShipmentBatch
from app.services.provenance_service import build_provenance

router = APIRouter()

@router.get("/{batch_id}")
def graph(batch_id: int, db: Session = Depends(get_db)):
    batch = db.scalar(select(Batch).options(joinedload(Batch.vessel), joinedload(Batch.processing_records), joinedload(Batch.storage_records)).where(Batch.id == batch_id))
    if not batch: raise HTTPException(404, "Batch not found")
    links = db.scalars(select(ShipmentBatch).options(joinedload(ShipmentBatch.shipment)).where(ShipmentBatch.batch_id == batch_id)).all()
    return {"batch_id": batch.id, "batch_number": batch.batch_number, **build_provenance(batch, links)}
