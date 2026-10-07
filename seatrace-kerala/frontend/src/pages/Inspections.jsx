import { useEffect,useState } from "react";
import { api,endpoints } from "../services/api";
import { pickArray,formatDate } from "../utils/helpers";

export default function Inspections(){
 const [items,setItems]=useState([]); const [form,setForm]=useState({batch_id:"",result:"APPROVED",remarks:""}); const [msg,setMsg]=useState("");
 useEffect(()=>{api.get(endpoints.inspections).then(d=>setItems(pickArray(d))).catch(()=>{});},[]);
 async function submit(e){e.preventDefault();try{const d=await api.post(endpoints.inspections,form);setItems(x=>[d,...x]);setMsg("Inspection recorded.");}catch(e){setMsg(e.message);}}
 return <div><div className="page-header"><div><h1>Inspections</h1><p>Inspector approvals and quality decisions.</p></div></div>
 <form className="inline-form" onSubmit={submit}><input required placeholder="Batch ID" value={form.batch_id} onChange={e=>setForm({...form,batch_id:e.target.value})}/><select value={form.result} onChange={e=>setForm({...form,result:e.target.value})}><option>APPROVED</option><option>REJECTED</option><option>PENDING</option></select><input placeholder="Remarks" value={form.remarks} onChange={e=>setForm({...form,remarks:e.target.value})}/><button className="primary">Record inspection</button></form>
 {msg&&<div className="notice">{msg}</div>}<div className="table-wrap"><table><thead><tr><th>Batch</th><th>Result</th><th>Remarks</th><th>Date</th></tr></thead><tbody>{items.map((x,i)=><tr key={x.id||i}><td>{x.batch_id}</td><td><b>{x.result||x.status}</b></td><td>{x.remarks||"—"}</td><td>{formatDate(x.created_at||x.timestamp)}</td></tr>)}</tbody></table></div></div>;
}
