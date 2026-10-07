import { useEffect,useState } from "react";
import { Link } from "react-router-dom";
import { api,endpoints } from "../services/api";
import { pickArray,formatDate } from "../utils/helpers";

export default function Shipments(){
 const [items,setItems]=useState([]); const [form,setForm]=useState({shipment_id:"",destination:"",buyer:"",container_number:"",shipment_date:"",status:"CREATED"}); const [msg,setMsg]=useState("");
 useEffect(()=>{api.get(endpoints.shipments).then(d=>setItems(pickArray(d))).catch(()=>{});},[]);
 async function submit(e){e.preventDefault();try{const d=await api.post(endpoints.shipments,form);setItems(x=>[d,...x]);setMsg("Shipment created.");}catch(e){setMsg(e.message);}}
 return <div><div className="page-header"><div><h1>Shipments</h1><p>Manage export consignments and their linked batches.</p></div></div>
 <form className="form-card compact" onSubmit={submit}><div className="form-grid"><label>Shipment ID<input value={form.shipment_id} onChange={e=>setForm({...form,shipment_id:e.target.value})}/></label><label>Destination<input required value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})}/></label><label>Buyer<input value={form.buyer} onChange={e=>setForm({...form,buyer:e.target.value})}/></label><label>Container<input value={form.container_number} onChange={e=>setForm({...form,container_number:e.target.value})}/></label><label>Shipment date<input type="date" value={form.shipment_date} onChange={e=>setForm({...form,shipment_date:e.target.value})}/></label><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>CREATED</option><option>LOADED</option><option>DEPARTED</option><option>IN_TRANSIT</option><option>ARRIVED</option><option>DELIVERED</option></select></label></div><button className="primary">Create shipment</button></form>
 {msg&&<div className="notice">{msg}</div>}<div className="table-wrap"><table><thead><tr><th>Shipment</th><th>Destination</th><th>Buyer</th><th>Container</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>{items.map((x,i)=><tr key={x.id||x.shipment_id||i}><td>{x.shipment_id||x.id}</td><td>{x.destination}</td><td>{x.buyer||"—"}</td><td>{x.container_number||"—"}</td><td>{x.status}</td><td>{formatDate(x.shipment_date||x.created_at)}</td><td><Link className="text-link" to={`/shipments/${x.id||x.shipment_id}`}>Details</Link></td></tr>)}</tbody></table></div></div>;
}
