import secrets
from sqlalchemy import func, select
from app.models.batch import Batch

def generate_batch_number(db, harbour, year):
    prefix = harbour.strip().upper()[:3] or "HAR"
    count = db.scalar(select(func.count(Batch.id)).where(func.strftime("%Y", Batch.landing_date) == str(year))) or 0
    return f"KL-{prefix}-{year}-{count+1:04d}"

def new_qr_token():
    return secrets.token_urlsafe(32)
