import { useState } from "react";
import { api,endpoints } from "../services/api";
import ProvenanceGraph from "../components/ProvenanceGraph";

export default function ProvenanceExplorer(){
 const [batchId,setBatchId]=useState(""); const [question,setQuestion]=useState(""); const [data,setData]=useState(null); const [error,setError]=useState("");
 async function run(e){e.preventDefault();setError("");try{setData(await api.post(endpoints.provenance+"/query",{batch_id:batchId,question}));}catch(e){try{setData(await api.get(`${endpoints.provenance}/${batchId}`));}catch(err){setError(err.message);}}}
 return <div><div className="page-header"><div><h1>Provenance Explorer</h1><p>Explore vessel → catch → batch → processing → storage → shipment.</p></div></div>
 <form className="form-card compact" onSubmit={run}><label>Batch ID<input required value={batchId} onChange={e=>setBatchId(e.target.value)}/></label><label>Question (optional)<textarea value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Who processed this batch? Where was it stored?"/></label><button className="primary">Explore provenance</button></form>
 {error&&<div className="error">{error}</div>}{data&&<><section className="card section"><ProvenanceGraph data={data}/></section><section className="card"><pre>{JSON.stringify(data,null,2)}</pre></section></>}</div>;
}
