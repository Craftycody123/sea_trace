from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.database.database import get_db
from app.services import audit_demo_service as demo

router = APIRouter()


def ensure_demo_mode():
    if not settings.demo_mode:
        raise HTTPException(status_code=404, detail="Audit security demo is disabled")


@router.get("/status")
def status(db: Session = Depends(get_db)):
    ensure_demo_mode()
    return demo.get_state(db)


@router.post("/setup")
def setup(db: Session = Depends(get_db)):
    ensure_demo_mode()
    return demo.setup_demo(db)


@router.post("/verify")
def verify(db: Session = Depends(get_db)):
    ensure_demo_mode()
    return demo.get_state(db)


@router.post("/tamper/{sequence}")
def tamper(sequence: int, db: Session = Depends(get_db)):
    ensure_demo_mode()
    try:
        return demo.tamper_event(db, sequence)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/delete/{sequence}")
def delete(sequence: int, db: Session = Depends(get_db)):
    ensure_demo_mode()
    try:
        return demo.delete_event(db, sequence)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/insert/{sequence}")
def insert(sequence: int, db: Session = Depends(get_db)):
    ensure_demo_mode()
    try:
        return demo.insert_fake_event(db, sequence)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/change-user/{sequence}")
def change_user(sequence: int, db: Session = Depends(get_db)):
    ensure_demo_mode()
    try:
        return demo.change_user(db, sequence)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@router.post("/restore")
def restore(db: Session = Depends(get_db)):
    ensure_demo_mode()
    return demo.restore_demo(db)
