import { useEffect, useState } from "react";
import { api, endpoints } from "../services/api";
import { pickArray, formatDate } from "../utils/helpers";

export default function Processing() {
  const [items,setItems]=useState([]); const [form,setForm]=useState({batch_id:"",facility:"",process_type:"",input_quantity:"",output_quantity:""}); const [msg,setMsg]=useState("");
  useEffect(()=>{api.get(endpoints.processing).then(d=>setItems(pickArray(d))).catch(()=>{});},[]);
  async function submit(e){e.preventDefault();setMsg("");try{const d=await api.post(endpoints.processing,{...form,input_quantity:Number(form.input_quantity),output_quantity:Number(form.output_quantity)});setItems(x=>[d,...x]);setMsg("Processing record created.");}catch(e){setMsg(e.message);}}
  return <div><div className="page-header"><div><h1>Processing</h1><p>Track transformation and mass balance of batches.</p></div></div>
    <form className="inline-form" onSubmit={submit}>
      <input required placeholder="Batch ID" value={form.batch_id} onChange={e=>setForm({...form,batch_id:e.target.value})}/>
      <input required placeholder="Facility" value={form.facility} onChange={e=>setForm({...form,facility:e.target.value})}/>
      <input required placeholder="Process type" value={form.process_type} onChange={e=>setForm({...form,process_type:e.target.value})}/>
      <input required type="number" placeholder="Input kg" value={form.input_quantity} onChange={e=>setForm({...form,input_quantity:e.target.value})}/>
      <input required type="number" placeholder="Output kg" value={form.output_quantity} onChange={e=>setForm({...form,output_quantity:e.target.value})}/>
      <button className="primary">Add</button>
    </form>
    {msg&&<div className="notice">{msg}</div>}
    <DataTable rows={items} fields={["batch_id","facility","process_type","input_quantity","output_quantity","created_at"]}/>
  </div>;
}

function DataTable({rows,fields}) {
  return <div className="table-wrap"><table><thead><tr>{fields.map(f=><th key={f}>{f.replaceAll("_"," ")}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={r.id||i}>{fields.map(f=><td key={f}>{f.includes("created")?formatDate(r[f]):r[f]??"—"}</td>)}</tr>)}</tbody></table></div>;
}
