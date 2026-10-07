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
