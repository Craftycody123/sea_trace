def calculate_compliance(batch):
    checks = [
        ("Vessel registration", bool(batch.vessel and batch.vessel.registration_number)),
        ("Species recorded", bool(batch.species)),
        ("Landing harbour", bool(batch.harbour)),
        ("Landing date", bool(batch.landing_date)),
        ("Processing record", len(batch.processing_records) > 0),
        ("Storage record", len(batch.storage_records) > 0),
        ("Inspection approved", batch.status == "APPROVED"),
    ]
    passed = sum(ok for _, ok in checks)
    score = round(passed / len(checks) * 100)
    return {"score": score, "ready": score == 100, "checks": [{"name": n, "passed": ok} for n, ok in checks], "missing": [n for n, ok in checks if not ok]}
