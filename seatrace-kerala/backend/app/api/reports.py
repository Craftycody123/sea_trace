from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload
from app.database.database import get_db
from app.models.batch import Batch

router = APIRouter()

@router.get("/batch/{batch_id}")
def batch_report(batch_id: int, db: Session = Depends(get_db)):
    batch = db.scalar(select(Batch).options(joinedload(Batch.vessel)).where(Batch.id == batch_id))
    if not batch: raise HTTPException(404, "Batch not found")
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    pdf.setFont("Helvetica-Bold", 18); pdf.drawString(50, 800, "SeaTrace Kerala - Batch Report")
    pdf.setFont("Helvetica", 11)
    lines = [
        f"Batch: {batch.batch_number}",
        f"Vessel: {batch.vessel.name}",
        f"Registration: {batch.vessel.registration_number}",
        f"Species: {batch.species}",
        f"Quantity: {batch.quantity} kg",
        f"Harbour: {batch.harbour}",
        f"Landing date: {batch.landing_date}",
        f"Status: {batch.status}",
    ]
    y = 760
    for line in lines:
        pdf.drawString(50, y, line); y -= 24
    pdf.save()
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf", headers={"Content-Disposition": f'attachment; filename="{batch.batch_number}.pdf"'})
