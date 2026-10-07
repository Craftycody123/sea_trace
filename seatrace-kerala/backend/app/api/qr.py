from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.batch import Batch
from app.services.qr_service import qr_png

router = APIRouter()

@router.get("/{batch_id}")
def generate(batch_id: int, db: Session = Depends(get_db)):
    batch = db.get(Batch, batch_id)
    if not batch: raise HTTPException(404, "Batch not found")
    return Response(qr_png(batch.qr_token), media_type="image/png")

@router.get("/public/{token}")
def public(token: str, db: Session = Depends(get_db)):
    batch = db.scalar(select(Batch).options(joinedload(Batch.vessel)).where(Batch.qr_token == token))
    if not batch: raise HTTPException(404, "Invalid QR token")
    return {"valid": True, "batch_number": batch.batch_number, "species": batch.species, "quantity": batch.quantity, "harbour": batch.harbour, "landing_date": batch.landing_date, "vessel": batch.vessel.name, "status": batch.status}
