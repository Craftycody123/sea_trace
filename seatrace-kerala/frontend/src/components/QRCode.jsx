import { QRCodeCanvas } from "qrcode.react";

export default function QRCode({ value, size = 190 }) {
  return (
    <div className="qr-box">
      <QRCodeCanvas value={value || "SeaTrace"} size={size} includeMargin />
      <code>{value || "No QR token available"}</code>
    </div>
  );
}
