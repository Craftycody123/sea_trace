from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.batch import Batch
from app.models.storage import StorageRecord
from app.schemas.storage import StorageCreate
from app.services.audit_service import record_event
from app.security.auth import get_current_user

router = APIRouter()

@router.post("")
def create(payload: StorageCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    batch = db.get(Batch, payload.batch_id)
    if not batch: raise HTTPException(404, "Batch not found")
    record = StorageRecord(**payload.model_dump(exclude={"batch_id"}), batch_id=batch.id)
    db.add(record); batch.status = "IN_STORAGE"
    record_event(db, "STORAGE_RECORDED", batch.id, str(user.id), payload.model_dump(mode="json"))
    db.commit(); db.refresh(record)
    return record
