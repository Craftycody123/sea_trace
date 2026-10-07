from datetime import datetime, timezone
from secrets import randbelow

def generate_shipment_number():
    return f"EXP-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{randbelow(10000):04d}"
