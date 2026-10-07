import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FlaskConical, Play, RotateCcw, ShieldAlert, ShieldCheck, Trash2, UserRoundPen, Wand2 } from "lucide-react";
import { api, endpoints } from "../services/api";
import { formatDate } from "../utils/helpers";

function resultFor(verification) {
  if (!verification) return null;
  return verification.valid ? "valid" : "invalid";
}

export default function SecurityDemo() {
  const [events, setEvents] = useState([]);
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tests, setTests] = useState([]);

  const applyState = useCallback((data) => {
    setEvents(data?.events || []);
    setVerification(data?.verification || null);
  }, []);

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await api.get(endpoints.auditDemo.status);
      applyState(data);
    } catch (e) {
      setError(e.message);
    }
  }, [applyState]);

  useEffect(() => { load(); }, [load]);

  async function action(fn) {
    setLoading(true);
    setError("");
    try {
      const data = await fn();
      applyState(data);
      return data;
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function setup() {
    await action(() => api.post(endpoints.auditDemo.setup));
  }

  async function restore() {
    await action(() => api.post(endpoints.auditDemo.restore));
  }

  async function tamper(sequence) {
    await action(() => api.post(endpoints.auditDemo.tamper(sequence)));
  }

  async function remove(sequence) {
    await action(() => api.post(endpoints.auditDemo.delete(sequence)));
  }

  async function insert(sequence) {
    await action(() => api.post(endpoints.auditDemo.insert(sequence)));
  }

  async function changeUser(sequence) {
    await action(() => api.post(endpoints.auditDemo.changeUser(sequence)));
  }

  async function verify() {
    await action(() => api.post(endpoints.auditDemo.verify));
  }

  async function runSecuritySuite() {
    setLoading(true);
    setError("");
    setTests([]);
    const add = (name, status, detail) => setTests((current) => [...current, { name, status, detail }]);

    try {
      let state = await api.post(endpoints.auditDemo.setup);
      applyState(state);
      add("Baseline chain verification", state.verification?.valid ? "pass" : "fail", `${state.verification?.events_checked || 0} events verified`);

      state = await api.post(endpoints.auditDemo.tamper(2));
      applyState(state);
      add("Modified event detected", !state.verification?.valid ? "pass" : "fail", "Event #2 was changed without recalculating its hash");

      state = await api.post(endpoints.auditDemo.restore);
      applyState(state);

      state = await api.post(endpoints.auditDemo.delete(3));
      applyState(state);
      add("Deleted event detected", !state.verification?.valid ? "pass" : "fail", "Event #3 was removed from the chain");

      state = await api.post(endpoints.auditDemo.restore);
      applyState(state);

      state = await api.post(endpoints.auditDemo.insert(3));
      applyState(state);
      add("Fake event detected", !state.verification?.valid ? "pass" : "fail", "A forged event was inserted without a valid chain link");

      state = await api.post(endpoints.auditDemo.restore);
      applyState(state);

      state = await api.post(endpoints.auditDemo.changeUser(4));
      applyState(state);
      add("User identity tampering detected", !state.verification?.valid ? "pass" : "fail", "Event #4 user identity was changed without recalculating the hash");

      state = await api.post(endpoints.auditDemo.restore);
      applyState(state);
      add("Restored to clean state", state.verification?.valid ? "pass" : "fail", "Demo sandbox is clean again");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const status = resultFor(verification);

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="eyebrow">Security demonstration</p>
          <h1>Audit Chain Security Demo</h1>
          <p>Simulate realistic tampering in an isolated sandbox and prove that the hash chain detects it.</p>
        </div>
        <div className="demo-actions">
          <button className="primary" onClick={runSecuritySuite} disabled={loading}>
            <Play size={16} /> Run Security Suite
          </button>
          <button className="secondary" onClick={restore} disabled={loading}>
            <RotateCcw size={16} /> Restore
          </button>
        </div>
      </div>

      <div className="demo-banner">
        <strong><FlaskConical size={15} style={{ verticalAlign: "-3px", marginRight: 6 }} />Demo-only sandbox</strong>
        These tests operate on a separate <code>audit_demo_events</code> table. They do not modify your real <code>audit_events</code> history. Disable <code>DEMO_MODE</code> before production deployment.
      </div>

      {error && <div className="error">{error}</div>}

      <div className={`security-status ${status === "valid" ? "valid" : status === "invalid" ? "invalid" : ""}`}>
        <div>
          <strong>
            {status === "valid" && <><ShieldCheck size={22} style={{ verticalAlign: "-4px", marginRight: 7 }} />AUDIT CHAIN VALID</>}
            {status === "invalid" && <><ShieldAlert size={22} style={{ verticalAlign: "-4px", marginRight: 7 }} />AUDIT CHAIN COMPROMISED</>}
            {!status && "No demo chain initialized"}
          </strong>
          <div className="status-detail">
            {verification ? `${verification.events_checked} events checked · ${verification.invalid_event_ids?.length || 0} integrity violations` : "Set up the demo chain to begin."}
          </div>
        </div>
        <button className="secondary" onClick={setup} disabled={loading}>Setup Clean Chain</button>
      </div>

      <div className="demo-grid">
        <div className="card">
          <div className="row-between">
            <div>
              <h2>Demo Chain</h2>
              <p className="muted">Each event uses the same SHA-256 hash-chain logic as the real audit system.</p>
            </div>
            <button className="secondary" onClick={verify} disabled={loading}>Verify</button>
          </div>

          {events.length === 0 ? (
            <div className="empty">No demo events yet. Click <b>Setup Clean Chain</b>.</div>
          ) : (
            <div>
              {events.map((event) => (
                <div className="demo-event" key={event.id}>
                  <div className="demo-event-head">
                    <div className="demo-event-title">
                      <span className="demo-sequence">{event.sequence}</span>
                      <div>
                        <h3>{event.event_type}</h3>
                        <div className="muted">User: {event.user_id} · {formatDate(event.timestamp)}</div>
                      </div>
                    </div>
                    <code>{String(event.current_hash || "").slice(0, 12)}…</code>
                  </div>
                  <pre className="demo-code">{JSON.stringify(event.event_data, null, 2)}</pre>
                  <div className="demo-event-actions">
                    <button className="small-btn" onClick={() => tamper(event.sequence)} disabled={loading}><Wand2 size={12} /> Modify data</button>
                    <button className="small-btn" onClick={() => changeUser(event.sequence)} disabled={loading}><UserRoundPen size={12} /> Change user</button>
                    <button className="small-btn" onClick={() => remove(event.sequence)} disabled={loading}><Trash2 size={12} /> Delete event</button>
                    <button className="small-btn" onClick={() => insert(event.sequence)} disabled={loading}><AlertTriangle size={12} /> Insert fake event here</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2>What the demo proves</h2>
          <div className="test-list">
            <div className="test-result"><CheckCircle2 size={16} /> A legitimate chain verifies successfully.</div>
            <div className="test-result"><ShieldAlert size={16} /> Changing historical data breaks its hash.</div>
            <div className="test-result"><ShieldAlert size={16} /> Deleting an event breaks the next event's previous-hash link.</div>
            <div className="test-result"><ShieldAlert size={16} /> Injecting a forged event is detected.</div>
            <div className="test-result"><ShieldAlert size={16} /> Changing the recorded actor is detected.</div>
          </div>

          <div className="section">
            <h2>Security test results</h2>
            {tests.length === 0 ? (
              <p className="muted">Run the Security Suite to execute all four tampering scenarios automatically.</p>
            ) : (
              <div className="test-list">
                {tests.map((test, index) => (
                  <div key={`${test.name}-${index}`} className={`test-result ${test.status}`}>
                    {test.status === "pass" ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
                    <div><strong>{test.name}</strong><div className="muted">{test.detail}</div></div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
