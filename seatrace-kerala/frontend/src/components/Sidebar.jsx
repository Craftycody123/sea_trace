import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Package, Fish, Factory, Warehouse, ClipboardCheck,
  Ship, QrCode, ShieldCheck, GitBranch, FileClock, FileText, FlaskConical
} from "lucide-react";

const links = [
  ["Dashboard", "/", LayoutDashboard],
  ["Batches", "/batches", Package],
  ["Register Catch", "/catch/register", Fish],
  ["Processing", "/processing", Factory],
  ["Storage", "/storage", Warehouse],
  ["Inspections", "/inspections", ClipboardCheck],
  ["Shipments", "/shipments", Ship],
  ["QR Passport", "/qr", QrCode],
  ["Compliance", "/compliance", ShieldCheck],
  ["Provenance", "/provenance", GitBranch],
  ["Audit Trail", "/audit", FileClock],
  ["Security Demo", "/audit/security-demo", FlaskConical],
  ["Reports", "/reports", FileText]
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">Traceability</div>
      <nav>
        {links.map(([label, path, Icon]) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => isActive ? "side-link active" : "side-link"}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
