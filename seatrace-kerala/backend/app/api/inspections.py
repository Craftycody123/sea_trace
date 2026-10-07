from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.batch import Batch
from app.services.audit_service import record_event
from app.security.rbac import require_roles

router = APIRouter()

@router.post("/{batch_id}/approve")
def approve(batch_id: int, db: Session = Depends(get_db), user=Depends(require_roles("INSPECTOR", "ADMIN"))):
    batch = db.get(Batch, batch_id)
    if not batch: raise HTTPException(404, "Batch not found")
    batch.status = "APPROVED"
    record_event(db, "INSPECTION_APPROVED", batch.id, str(user.id), {"status": "APPROVED"})
    db.commit()
    return {"batch_id": batch.id, "status": batch.status}
