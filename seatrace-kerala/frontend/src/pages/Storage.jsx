import { useEffect,useState } from "react";
import { api,endpoints } from "../services/api";
import { pickArray,formatDate } from "../utils/helpers";

export default function Storage(){
 const [items,setItems]=useState([]); const [form,setForm]=useState({batch_id:"",facility:"",temperature:"",condition:"",status:"IN_STORAGE"}); const [msg,setMsg]=useState("");
 useEffect(()=>{api.get(endpoints.storage).then(d=>setItems(pickArray(d))).catch(()=>{});},[]);
 async function submit(e){e.preventDefault();try{const d=await api.post(endpoints.storage,{...form,temperature:form.temperature?Number(form.temperature):null});setItems(x=>[d,...x]);setMsg("Storage event recorded.");}catch(e){setMsg(e.message);}}
 return <div><div className="page-header"><div><h1>Storage</h1><p>Track cold-chain custody and storage events.</p></div></div>
 <form className="inline-form" onSubmit={submit}><input required placeholder="Batch ID" value={form.batch_id} onChange={e=>setForm({...form,batch_id:e.target.value})}/><input required placeholder="Facility" value={form.facility} onChange={e=>setForm({...form,facility:e.target.value})}/><input type="number" step="0.1" placeholder="Temperature °C" value={form.temperature} onChange={e=>setForm({...form,temperature:e.target.value})}/><input placeholder="Condition" value={form.condition} onChange={e=>setForm({...form,condition:e.target.value})}/><select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option>IN_STORAGE</option><option>RELEASED</option><option>TRANSFERRED</option></select><button className="primary">Record</button></form>
 {msg&&<div className="notice">{msg}</div>}<div className="table-wrap"><table><thead><tr><th>Batch</th><th>Facility</th><th>Temp</th><th>Condition</th><th>Status</th><th>Time</th></tr></thead><tbody>{items.map((x,i)=><tr key={x.id||i}><td>{x.batch_id}</td><td>{x.facility}</td><td>{x.temperature ?? "—"} °C</td><td>{x.condition||"—"}</td><td>{x.status||"—"}</td><td>{formatDate(x.created_at||x.timestamp)}</td></tr>)}</tbody></table></div></div>;
}
