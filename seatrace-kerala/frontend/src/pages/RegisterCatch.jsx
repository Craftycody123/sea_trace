import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, endpoints } from "../services/api";

const initial = {
  vessel_id: "", vessel_name: "", registration_number: "", species: "",
  quantity: "", harbour: "", landing_location: "", landing_date: "",
  landing_time: ""
};

export default function RegisterCatch() {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function update(key, value) { setForm(x => ({...x, [key]: value})); }

  async function submit(e) {
    e.preventDefault(); setError(""); setResult(null);
    try {
      const data = await api.post(endpoints.batches, {
        ...form,
        quantity: Number(form.quantity)
      });
      setResult(data);
    } catch (e) { setError(e.message); }
  }

  return <div>
    <div className="page-header"><div><h1>Register Catch</h1><p>Record a harbour landing and create a traceable batch.</p></div></div>
    <form className="form-card" onSubmit={submit}>
      <h2>Catch information</h2>
      <div className="form-grid">
        <label>Vessel ID<input value={form.vessel_id} onChange={e=>update("vessel_id",e.target.value)}/></label>
        <label>Vessel name<input required value={form.vessel_name} onChange={e=>update("vessel_name",e.target.value)}/></label>
        <label>Registration number<input value={form.registration_number} onChange={e=>update("registration_number",e.target.value)}/></label>
        <label>Species<input required value={form.species} onChange={e=>update("species",e.target.value)} placeholder="e.g. Tuna"/></label>
        <label>Quantity (kg)<input required type="number" min="0.01" step="0.01" value={form.quantity} onChange={e=>update("quantity",e.target.value)}/></label>
        <label>Harbour<input required value={form.harbour} onChange={e=>update("harbour",e.target.value)} placeholder="e.g. Kochi"/></label>
        <label>Landing location<input value={form.landing_location} onChange={e=>update("landing_location",e.target.value)}/></label>
        <label>Landing date<input required type="date" value={form.landing_date} onChange={e=>update("landing_date",e.target.value)}/></label>
        <label>Landing time<input type="time" value={form.landing_time} onChange={e=>update("landing_time",e.target.value)}/></label>
      </div>
      {error && <div className="error">{error}</div>}
      {result && <div className="success">Batch created successfully: <b>{result.batch_code || result.batch_id || result.id}</b></div>}
      <div className="form-actions">
        <button type="button" className="secondary" onClick={()=>navigate("/batches")}>Cancel</button>
        <button className="primary">Create traceable batch</button>
      </div>
    </form>
  </div>;
}
