from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database.database import Base, engine
from .api import auth, batches, processing, storage, inspections, shipments, qr, compliance, provenance, audit, reports

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SeaTrace Kerala API",
    version="1.0.0",
    description="Catch-to-export traceability platform for Kerala seafood.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(batches.router, prefix="/api/batches", tags=["Batches"])
app.include_router(processing.router, prefix="/api/processing", tags=["Processing"])
app.include_router(storage.router, prefix="/api/storage", tags=["Storage"])
app.include_router(inspections.router, prefix="/api/inspections", tags=["Inspections"])
app.include_router(shipments.router, prefix="/api/shipments", tags=["Shipments"])
app.include_router(qr.router, prefix="/api/qr", tags=["QR"])
app.include_router(compliance.router, prefix="/api/compliance", tags=["Compliance"])
app.include_router(provenance.router, prefix="/api/provenance", tags=["Provenance"])
app.include_router(audit.router, prefix="/api/audit", tags=["Audit"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])

@app.get("/")
def root():
    return {"name": "SeaTrace Kerala API", "status": "running"}

@app.get("/health")
def health():
    return {"status": "ok"}
