import { useState } from "react";
import { Waves, LogIn } from "lucide-react";
import useAuth from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.username, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-logo"><Waves size={32} /></div>
        <h1>SeaTrace Kerala</h1>
        <p>Catch-to-export seafood traceability platform</p>
        <form onSubmit={submit}>
          <label>Username / Email<input required value={form.username} onChange={e => setForm({...form, username: e.target.value})} /></label>
          <label>Password<input required type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></label>
          {error && <div className="error">{error}</div>}
          <button className="primary full" disabled={busy}>{busy ? "Signing in..." : <><LogIn size={17}/> Sign in</>}</button>
        </form>
        <small>Backend: FastAPI · Database: Neon PostgreSQL</small>
      </section>
    </main>
  );
}
