import { Link } from "react-router-dom";
import { ArrowRight, Fish } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatDate, formatNumber, getId } from "../utils/helpers";

export default function BatchCard({ batch }) {
  const id = getId(batch);
  return (
    <article className="card batch-card">
      <div className="card-icon"><Fish size={22} /></div>
      <div className="batch-main">
        <div className="row-between">
          <div>
            <h3>{batch.batch_code || batch.batch_number || id || "Unnamed batch"}</h3>
            <p>{batch.species || "Species not specified"}</p>
          </div>
          <StatusBadge status={batch.status || batch.state} />
        </div>
        <div className="mini-grid">
          <span><b>Quantity</b>{formatNumber(batch.quantity ?? batch.total_quantity)} kg</span>
          <span><b>Harbour</b>{batch.harbour || batch.landing_location || "—"}</span>
          <span><b>Landing</b>{formatDate(batch.landing_date || batch.landing_datetime)}</span>
        </div>
        {id && (
          <Link className="text-link" to={`/batches/${id}`}>
            View batch <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </article>
  );
}
