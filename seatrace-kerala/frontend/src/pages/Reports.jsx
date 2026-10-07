import { useState } from "react";
import { api,endpoints,API_URL } from "../services/api";

export default function Reports(){
 const [batchId,setBatchId]=useState(""); const [data,setData]=useState(null); const [error,setError]=useState("");
 async function generate(e){e.preventDefault();setError("");try{setData(await api.get(`${endpoints.reports}/${batchId}`));}catch(e){setError(e.message);}}
 return <div><div className="page-header"><div><h1>Reports</h1><p>Generate export-ready traceability evidence.</p></div></div>
 <form className="search" onSubmit={generate}><input required placeholder="Batch ID" value={batchId} onChange={e=>setBatchId(e.target.value)}/><button className="primary">Generate report</button></form>
 {error&&<div className="error">{error}</div>}{data&&<section className="card"><h2>Traceability report</h2><pre>{JSON.stringify(data,null,2)}</pre><p className="muted">If your backend exposes a downloadable PDF endpoint, connect it here using the same batch ID.</p></section>}</div>;
}
