🌊 SeaTrace Kerala MVP
Catch-to-Export Traceability Platform for Kerala Seafood

SeaTrace Kerala is a digital traceability platform designed to track seafood from harbour landing to processing, storage, compliance verification, QR-based identification, and export readiness.
🚀 Key Features
- 🐟 Digital catch registration
- 📦 Automatic batch creation and traceability
- 🏭 Processing history
- ❄️ Storage tracking
- 📱 QR Seafood Passport
- 🤖 AI-assisted export compliance readiness
- 🚢 Shipment and export tracking
- 🔎 Batch provenance and traceability
- 🔐 Tamper-evident audit trail
- 📊 Traceability dashboard
🛠️ Tech Stack
Frontend
- React
- Vite
- JavaScript
- CSS
Backend
- FastAPI
- Python
- SQLAlchemy
- PostgreSQL / SQLite
Security
- JWT authentication
- Role-based access control
- SHA-256 hash-chain audit trail
📁 Project Structure
seatrace-kerala/
├── backend/
├── frontend/
├── screenshots/
├── AUDIT_SECURITY_DEMO.md
├── README.md
└── .gitignore
▶️ Run the Backend
cd backend

python3 -m venv .venv
source .venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload
Backend API documentation:
http://localhost:8000/docs
▶️ Run the Frontend
Open another terminal:
cd frontend

npm install
npm run dev
Open:
http://localhost:5173
📸 Screenshots
📊 Dashboard
<img src="screenshots/Screenshot from 2026-10-07 17-17-44.png" alt="SeaTrace Dashboard" width="100%">

The dashboard provides an overview of seafood batches, shipments, export readiness, incomplete records, and recent activity.
📦 Batch Traceability
<img src="screenshots/Screenshot from 2026-10-07 17-17-56.png" alt="SeaTrace Batches" width="100%">

The batch management interface provides a central digital identity for each seafood lot.
🐟 Catch Registration
<img src="screenshots/Screenshot from 2026-10-07 17-18-01.png" alt="SeaTrace Catch Registration" width="100%">

Catch registration records vessel information, species, quantity, harbour, and landing details.
📱 QR Seafood Passport
<img src="screenshots/Screenshot from 2026-10-07 17-18-16.png" alt="SeaTrace QR Passport" width="100%">

Each seafood batch can be associated with a QR-based digital passport for fast provenance verification.
🤖 AI Export Readiness
<img src="screenshots/Screenshot from 2026-10-07 17-18-32.png" alt="SeaTrace AI Export Readiness" width="100%">

The compliance interface evaluates whether a batch has the required traceability and compliance information for export readiness.
🔐 Audit Trail & Integrity Check
<img src="screenshots/Screenshot from 2026-10-07 17-18-53.png" alt="SeaTrace Audit Trail" width="100%">

The audit trail records important system events and uses cryptographic hash chaining to make unauthorized historical changes detectable.
🔒 Security
SeaTrace uses:
- JWT-based authentication
- Role-based access control
- Backend-enforced authorization
- Append-only audit events
- SHA-256 hash chaining
- QR-based batch identity
- Tamper-evident integrity verification
The audit security demonstration operates on an isolated demo chain so security tests do not modify the real audit history.
🌐 Traceability Flow
Vessel
   ↓
Catch Registration
   ↓
Digital Batch
   ↓
Processing
   ↓
Storage
   ↓
Inspection / Compliance
   ↓
QR Seafood Passport
   ↓
Shipment
   ↓
Export
🎯 Problem Addressed
Seafood supply-chain records can be fragmented across manual documents and disconnected systems. SeaTrace Kerala creates a digital chain of custody that allows authorized users to trace a seafood batch from its origin at a harbour through processing and storage to its final export shipment.
👥 Target Users
- Seafood exporters
- Processing facilities
- Harbour operators
- Quality inspectors
- Supply-chain stakeholders
📌 Project Status
MVP / Hackathon Prototype
The current implementation focuses on demonstrating the core digital traceability workflow, compliance readiness, QR identification, shipment tracking, provenance, and tamper-evident audit functionality.