from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.batch import Batch
from app.models.vessel import Vessel
from app.schemas.batch import CatchCreate
from app.services.batch_service import generate_batch_number, new_qr_token
from app.services.audit_service import record_event
from app.security.auth import get_current_user

router = APIRouter()

def serialize(b):
    return {"id": b.id, "batch_number": b.batch_number, "species": b.species, "quantity": b.quantity, "harbour": b.harbour, "landing_date": b.landing_date, "landing_location": b.landing_location, "status": b.status, "qr_token": b.qr_token, "vessel": {"id": b.vessel.id, "name": b.vessel.name, "registration_number": b.vessel.registration_number}}

@router.post("")
def create(payload: CatchCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    vessel = db.scalar(select(Vessel).where(Vessel.registration_number == payload.vessel_registration))
    if not vessel:
        vessel = Vessel(name=payload.vessel_name, registration_number=payload.vessel_registration, owner=payload.vessel_owner)
        db.add(vessel); db.flush()
    batch = Batch(batch_number=generate_batch_number(db, payload.harbour, payload.landing_date.year), vessel_id=vessel.id, species=payload.species, quantity=payload.quantity, harbour=payload.harbour, landing_date=payload.landing_date, landing_location=payload.landing_location, qr_token=new_qr_token())
    db.add(batch); db.flush()
    record_event(db, "CATCH_CREATED", batch.id, str(user.id), payload.model_dump(mode="json"))
    record_event(db, "BATCH_CREATED", batch.id, str(user.id), {"batch_number": batch.batch_number})
    db.commit()
    batch = db.scalar(select(Batch).options(joinedload(Batch.vessel), joinedload(Batch.processing_records), joinedload(Batch.storage_records)).where(Batch.id == batch.id))
    return serialize(batch)

@router.get("")
def list_all(db: Session = Depends(get_db)):
    rows = db.scalars(select(Batch).options(joinedload(Batch.vessel)).order_by(Batch.created_at.desc())).unique().all()
    return [serialize(x) for x in rows]

@router.get("/{batch_id}")
def get(batch_id: int, db: Session = Depends(get_db)):
    b = db.scalar(select(Batch).options(joinedload(Batch.vessel), joinedload(Batch.processing_records), joinedload(Batch.storage_records)).where(Batch.id == batch_id))
    if not b: raise HTTPException(404, "Batch not found")
    data = serialize(b)
    data["processing"] = [{"id": x.id, "facility": x.facility, "process_type": x.process_type, "input_quantity": x.input_quantity, "output_quantity": x.output_quantity, "process_date": x.process_date, "notes": x.notes} for x in b.processing_records]
    data["storage"] = [{"id": x.id, "facility": x.facility, "entry_time": x.entry_time, "exit_time": x.exit_time, "temperature": x.temperature, "condition": x.condition, "status": x.status} for x in b.storage_records]
    return data
