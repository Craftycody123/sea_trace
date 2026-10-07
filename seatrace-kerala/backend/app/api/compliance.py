from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.batch import Batch
from app.services.compliance_service import calculate_compliance

router = APIRouter()

@router.get("/{batch_id}")
def check(batch_id: int, db: Session = Depends(get_db)):
    batch = db.scalar(select(Batch).options(joinedload(Batch.vessel), joinedload(Batch.processing_records), joinedload(Batch.storage_records)).where(Batch.id == batch_id))
    if not batch: raise HTTPException(404, "Batch not found")
    return {"batch_id": batch.id, "batch_number": batch.batch_number, **calculate_compliance(batch)}
