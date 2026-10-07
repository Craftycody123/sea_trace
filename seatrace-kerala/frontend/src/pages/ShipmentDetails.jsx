import { useEffect,useState } from "react";
import { useParams } from "react-router-dom";
import { api,endpoints } from "../services/api";
import Timeline from "../components/Timeline";

export default function ShipmentDetails(){
 const {id}=useParams(); const [data,setData]=useState(null); const [error,setError]=useState("");
 useEffect(()=>{api.get(`${endpoints.shipments}/${id}`).then(setData).catch(e=>setError(e.message));},[id]);
 if(error)return <div className="error">{error}</div>; if(!data)return <div className="loading">Loading shipment...</div>;
 const events=data.timeline||data.events||data.history||[];
 return <div><div className="page-header"><div><p className="eyebrow">Shipment</p><h1>{data.shipment_id||data.id}</h1><p>{data.destination||"—"} · {data.container_number||"No container"}</p></div></div>
 <div className="detail-grid"><section className="card"><h2>Shipment information</h2><div className="info-row"><span>Buyer</span><b>{data.buyer||"—"}</b></div><div className="info-row"><span>Status</span><b>{data.status||"—"}</b></div></section><section className="card"><h2>Linked batches</h2>{(data.batches||data.shipment_batches||[]).map((x,i)=><div className="list-row" key={x.id||i}>{x.batch_id||x.batch_code||x.id}<span>{x.quantity||x.quantity_kg||""}</span></div>)}</section></div>
 <section className="card section"><h2>Shipment history</h2><Timeline events={events}/></section></div>;
}
