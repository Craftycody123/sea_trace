# SeaTrace Kerala MVP
Run backend:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Run frontend in another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Backend docs: http://localhost:8000/docs.
SQLite is used by default. Set `DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/seatrace` to use PostgreSQL.
Screenshots
DashBoard : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-17-44.png
Batches : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-17-56.png
Register Catch : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-18-01.png
QR : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-18-16.png
AI export readiness : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-18-32.png , seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-18-47.png
Audit trail (Integrity Check) : seatrace-kerala/screenshots/Screenshot from 2026-10-07 17-18-53.png
