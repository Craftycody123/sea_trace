import { useEffect, useState } from "react";
import { Package, Ship, ShieldCheck, AlertTriangle, RefreshCw } from "lucide-react";
import { api, endpoints } from "../services/api";
import { pickArray } from "../utils/helpers";
import BatchCard from "../components/BatchCard";

export default function Dashboard() {
  const [batches, setBatches] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [compliance, setCompliance] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const [b, s, c] = await Promise.allSettled([
        api.get(endpoints.batches),
        api.get(endpoints.shipments),
        api.get(endpoints.compliance)
      ]);
      if (b.status === "fulfilled") setBatches(pickArray(b.value));
      if (s.status === "fulfilled") setShipments(pickArray(s.value));
      if (c.status === "fulfilled") setCompliance(c.value);
      if ([b,s,c].every(x => x.status === "rejected")) setError("Could not reach backend APIs.");
    } catch (e) { setError(e.message); }
  }

  useEffect(() => { load(); }, []);

  const ready = compliance?.ready_count ?? compliance?.export_ready ?? "—";

  return (
    <div>
      <div className="page-header">
        <div><h1>Traceability Dashboard</h1><p>Monitor seafood from harbour landing to export.</p></div>
        <button className="secondary" onClick={load}><RefreshCw size={16}/> Refresh</button>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="stats">
        <div className="stat-card"><Package/><div><span>Total batches</span><strong>{batches.length}</strong></div></div>
        <div className="stat-card"><Ship/><div><span>Shipments</span><strong>{shipments.length}</strong></div></div>
        <div className="stat-card"><ShieldCheck/><div><span>Export ready</span><strong>{ready}</strong></div></div>
        <div className="stat-card"><AlertTriangle/><div><span>Incomplete</span><strong>{compliance?.incomplete_count ?? "—"}</strong></div></div>
      </div>

      <section className="section">
        <div className="row-between"><h2>Recent batches</h2><a href="/batches" className="text-link">View all</a></div>
        <div className="cards-grid">
          {batches.slice(0, 6).map(batch => <BatchCard key={batch.id || batch.batch_id} batch={batch}/>)}
          {!batches.length && <div className="empty">No batches yet. Register a catch to create the first batch.</div>}
        </div>
      </section>
    </div>
  );
}
