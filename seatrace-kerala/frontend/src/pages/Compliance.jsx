import { useState } from "react";
import { api,endpoints } from "../services/api";
import { ShieldCheck } from "lucide-react";

export default function Compliance(){
 const [batchId,setBatchId]=useState(""); const [data,setData]=useState(null); const [error,setError]=useState("");
 async function check(e){e.preventDefault();setError("");try{setData(await api.get(`${endpoints.compliance}/${batchId}`));}catch(e){setError(e.message);}}
 return <div><div className="page-header"><div><h1>Compliance</h1><p>Find missing evidence before an export shipment is created.</p></div></div>
 <form className="search" onSubmit={check}><input required placeholder="Batch ID" value={batchId} onChange={e=>setBatchId(e.target.value)}/><button className="primary"><ShieldCheck size={17}/> Check readiness</button></form>
 {error&&<div className="error">{error}</div>}
 {data&&<section className="card compliance-card"><h2>{data.export_ready || data.ready ? "Export ready" : "Compliance gaps found"}</h2><pre>{JSON.stringify(data,null,2)}</pre></section>}</div>;
}
