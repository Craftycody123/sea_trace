import { useEffect,useState } from "react";
import { useSearchParams } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { api,endpoints } from "../services/api";

export default function QRPassport(){
 const [params]=useSearchParams(); const [batchId,setBatchId]=useState(params.get("batch")||""); const [data,setData]=useState(null); const [error,setError]=useState("");
 async function load(e){e?.preventDefault();setError("");try{setData(await api.get(`${endpoints.qr}/${batchId}`));}catch(e){setError(e.message);}}
 useEffect(()=>{if(batchId)load();},[]);
 const token=data?.token||data?.public_token||data?.qr_token; const value=data?.url||data?.verification_url||(token?`${window.location.origin}/verify/${token}`:"");
 return <div><div className="page-header"><div><h1>QR Digital Seafood Passport</h1><p>Generate or verify the public identity attached to a seafood batch.</p></div></div>
 <form className="search" onSubmit={load}><input required placeholder="Enter Batch ID" value={batchId} onChange={e=>setBatchId(e.target.value)}/><button className="primary">Generate</button></form>
 {error&&<div className="error">{error}</div>}
 {data&&<div className="qr-passport"><div className="card qr-card"><QRCodeCanvas value={value||"SeaTrace"} size={260} includeMargin/><h2>{data.batch_code||batchId}</h2><p>Scan to verify provenance</p></div><div className="card"><h2>Public verification data</h2><div className="info-row"><span>Batch</span><b>{data.batch_code||batchId}</b></div><div className="info-row"><span>Token</span><code>{token||"—"}</code></div><div className="info-row"><span>URL</span><code>{value||"—"}</code></div><button className="secondary" onClick={()=>window.print()}>Print passport</button></div></div>}
 </div>;
}
