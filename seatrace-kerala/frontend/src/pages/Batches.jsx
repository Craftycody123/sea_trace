import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { api, endpoints } from "../services/api";
import { pickArray } from "../utils/helpers";
import BatchCard from "../components/BatchCard";

export default function Batches() {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(endpoints.batches).then(d => setItems(pickArray(d))).catch(e => setError(e.message));
  }, []);

  const filtered = items.filter(x =>
    JSON.stringify(x).toLowerCase().includes(query.toLowerCase())
  );

  return <div>
    <div className="page-header">
      <div><h1>Batches</h1><p>Central digital identity for every seafood lot.</p></div>
      <Link className="primary" to="/catch/register"><Plus size={17}/> Register catch</Link>
    </div>
    <div className="search"><Search size={18}/><input placeholder="Search batch, species, harbour..." value={query} onChange={e=>setQuery(e.target.value)}/></div>
    {error && <div className="error">{error}</div>}
    <div className="cards-grid">{filtered.map(x => <BatchCard key={x.id || x.batch_id} batch={x}/>)}</div>
    {!filtered.length && <div className="empty">No matching batches.</div>}
  </div>;
}
