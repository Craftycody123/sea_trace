from io import BytesIO
import qrcode
from app.config import settings

def public_url(token):
    return f"{settings.public_base_url}/api/qr/public/{token}"

def qr_png(token):
    image = qrcode.make(public_url(token))
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()
