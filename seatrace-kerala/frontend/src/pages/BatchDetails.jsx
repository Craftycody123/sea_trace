import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, endpoints } from "../services/api";
import { formatDate, formatNumber } from "../utils/helpers";
import StatusBadge from "../components/StatusBadge";
import Timeline from "../components/Timeline";
import ProvenanceGraph from "../components/ProvenanceGraph";

export default function BatchDetails() {
  const { id } = useParams();
  const [batch, setBatch] = useState(null);
  const [prov, setProv] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.allSettled([
      api.get(`${endpoints.batches}/${id}`),
      api.get(`${endpoints.provenance}/${id}`)
    ]).then(([b,p]) => {
      if (b.status === "fulfilled") setBatch(b.value);
      if (p.status === "fulfilled") setProv(p.value);
      if (b.status === "rejected") setError(b.reason.message);
    });
  }, [id]);

  if (error) return <div className="error">{error}</div>;
  if (!batch) return <div className="loading">Loading batch...</div>;

  const events = batch.timeline || batch.events || batch.audit_events || [];

  return <div>
    <div className="page-header">
      <div><p className="eyebrow">Batch</p><h1>{batch.batch_code || batch.batch_number || id}</h1><p>{batch.species || "—"} · {formatNumber(batch.quantity ?? batch.total_quantity)} kg</p></div>
      <StatusBadge status={batch.status || batch.state}/>
    </div>
    <div className="detail-grid">
      <section className="card"><h2>Catch record</h2><Info label="Vessel" value={batch.vessel_name || batch.vessel_id}/><Info label="Harbour" value={batch.harbour || batch.landing_location}/><Info label="Landing" value={formatDate(batch.landing_date || batch.landing_datetime)}/></section>
      <section className="card"><h2>Traceability</h2><ProvenanceGraph data={prov || batch}/></section>
    </div>
    <section className="card section"><div className="row-between"><h2>Timeline</h2><Link className="text-link" to={`/qr?batch=${id}`}>Open QR passport</Link></div><Timeline events={events}/></section>
  </div>;
}

function Info({label,value}) {
  return <div className="info-row"><span>{label}</span><b>{value || "—"}</b></div>;
}
