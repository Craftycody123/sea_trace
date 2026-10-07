# SeaTrace Kerala Frontend

React + Vite frontend for the modular SeaTrace Kerala FastAPI backend.

## Run

```bash
npm install
npm run dev
```

Frontend:
http://localhost:5173

Backend:
http://127.0.0.1:8000

FastAPI docs:
http://127.0.0.1:8000/docs

## Important API alignment step

The frontend centralizes backend paths in:

`src/services/api.js`

Before testing the complete application, open FastAPI `/docs` and confirm the route names and request schemas. If a route differs, update `endpoints` in `src/services/api.js` and the relevant payload in the page.

The UI is intentionally organized around the backend modules:

- auth
- batches
- processing
- storage
- inspections
- shipments
- qr
- compliance
- provenance
- audit
- reports

## End-to-end verification

1. Create/login a user.
2. Register a catch.
3. Confirm a batch appears in Batches.
4. Open Batch Details.
5. Add processing event.
6. Add storage event.
7. Record inspection.
8. Generate QR passport.
9. Check compliance.
10. Create shipment and link batches.
11. Open provenance.
12. Inspect audit trail.
13. Generate report.
14. Verify records directly in Neon.

## Security

The frontend stores the access token in localStorage for this MVP. For production, consider an HttpOnly secure cookie/session approach.

Never put the Neon database URL or database password in the frontend `.env`. The frontend should only know the FastAPI URL.
