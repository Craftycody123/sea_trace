import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { api,endpoints } from "../services/api";
import { pickArray,formatDate } from "../utils/helpers";

export default function AuditTrail(){
 const [items,setItems]=useState([]); const [error,setError]=useState("");
 useEffect(()=>{api.get(endpoints.audit).then(d=>setItems(pickArray(d))).catch(e=>setError(e.message));},[]);
 return <div><div className="page-header"><div><h1>Audit Trail</h1><p>Review who changed what, when, and the integrity chain.</p></div><Link className="secondary" to="/audit/security-demo">Open Security Demo</Link></div>{error&&<div className="error">{error}</div>}<div className="table-wrap"><table><thead><tr><th>Time</th><th>User</th><th>Action</th><th>Entity</th><th>Hash</th></tr></thead><tbody>{items.map((x,i)=><tr key={x.id||i}><td>{formatDate(x.timestamp||x.created_at)}</td><td>{x.user_id||x.username||"—"}</td><td>{x.event_type||x.action||"—"}</td><td>{x.batch_id||x.entity_id||"—"}</td><td><code>{x.event_hash||x.hash||"—"}</code></td></tr>)}</tbody></table></div></div>;
}
