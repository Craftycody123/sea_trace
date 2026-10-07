import { useState } from "react";
import { api, endpoints } from "../services/api";

function StatusIcon({ passed }) {
  return (
    <span
      style={{
        display: "inline-flex",
        width: 24,
        height: 24,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        fontWeight: 700,
        background: passed ? "#dcfce7" : "#fee2e2",
        color: passed ? "#166534" : "#991b1b",
      }}
    >
      {passed ? "✓" : "!"}
    </span>
  );
}

function RiskBadge({ risk }) {
  const styles = {
    LOW: {
      background: "#dcfce7",
      color: "#166534",
    },
    MEDIUM: {
      background: "#fef3c7",
      color: "#92400e",
    },
    HIGH: {
      background: "#ffedd5",
      color: "#9a3412",
    },
    CRITICAL: {
      background: "#fee2e2",
      color: "#991b1b",
    },
  };

  const style = styles[risk] || styles.MEDIUM;

  return (
    <span
      style={{
        ...style,
        padding: "6px 12px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {risk}
    </span>
  );
}

export default function Compliance() {
  const [batchId, setBatchId] = useState("1");

  const [result, setResult] = useState(null);
  const [aiResult, setAiResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  const [error, setError] = useState("");

  async function loadCompliance() {
    if (!batchId) return;

    setLoading(true);
    setError("");
    setAiResult(null);

    try {
      const data = await api.get(
        endpoints.compliance.check(batchId)
      );

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to load compliance information.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  async function runAIAnalysis() {
    if (!batchId) return;

    setAiLoading(true);
    setError("");

    try {
      const data = await api.post(
        endpoints.compliance.aiAnalysis(batchId),
        {}
      );

      setAiResult(data);
    } catch (err) {
      setError(
        err.message ||
          "Unable to generate compliance readiness analysis."
      );
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="page">
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "32px 24px",
        }}
      >
        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: "#0877b9",
              marginBottom: 6,
            }}
          >
            INTELLIGENT COMPLIANCE
          </div>

          <h1 style={{ margin: 0 }}>
            AI Export Readiness
          </h1>

          <p
            style={{
              color: "#64748b",
              marginTop: 8,
            }}
          >
            Analyze a seafood batch for traceability gaps,
            export readiness and recommended corrective actions.
          </p>
        </div>

        {/* Batch selector */}

        <div
          style={{
            background: "#fff",
            border: "1px solid #dbe3ea",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
          }}
        >
          <label
            style={{
              display: "block",
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Batch ID
          </label>

          <div
            style={{
              display: "flex",
              gap: 10,
            }}
          >
            <input
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              placeholder="Enter batch ID"
              style={{
                flex: 1,
                padding: "11px 13px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
              }}
            />

            <button
              onClick={loadCompliance}
              disabled={loading}
              className="primary-button"
            >
              {loading ? "Analyzing..." : "Analyze Batch"}
            </button>
          </div>
        </div>

        {error && (
          <div
            style={{
              background: "#fee2e2",
              color: "#991b1b",
              border: "1px solid #fecaca",
              borderRadius: 10,
              padding: 14,
              marginBottom: 20,
            }}
          >
            {error}
          </div>
        )}

        {result && (
          <>
            {/* Readiness summary */}

            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <div className="card">
                <div className="muted">
                  Batch
                </div>

                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    marginTop: 6,
                  }}
                >
                  {result.batch_number}
                </div>
              </div>

              <div className="card">
                <div className="muted">
                  Readiness Score
                </div>

                <div
                  style={{
                    fontSize: 32,
                    fontWeight: 900,
                    marginTop: 6,
                  }}
                >
                  {result.score}%
                </div>
              </div>

              <div className="card">
                <div className="muted">
                  Risk Level
                </div>

                <div style={{ marginTop: 10 }}>
                  <RiskBadge risk={result.risk_level} />
                </div>
              </div>

              <div className="card">
                <div className="muted">
                  Export Status
                </div>

                <div
                  style={{
                    marginTop: 8,
                    fontWeight: 800,
                    color: result.ready
                      ? "#166534"
                      : "#991b1b",
                  }}
                >
                  {result.ready
                    ? "✓ EXPORT READY"
                    : "⚠ NOT EXPORT READY"}
                </div>
              </div>
            </div>

            {/* Progress */}

            <div className="card" style={{ marginBottom: 20 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: 8,
                }}
              >
                <strong>
                  Export readiness
                </strong>

                <strong>
                  {result.score}%
                </strong>
              </div>

              <div
                style={{
                  height: 12,
                  background: "#e2e8f0",
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${result.score}%`,
                    height: "100%",
                    background: result.ready
                      ? "#16a34a"
                      : "#f59e0b",
                    transition: "width 0.4s ease",
                  }}
                />
              </div>
            </div>

            {/* Checks */}

            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ marginTop: 0 }}>
                Traceability Requirements
              </h2>

              <div
                style={{
                  display: "grid",
                  gap: 10,
                }}
              >
                {result.checks.map((check) => (
                  <div
                    key={check.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: 12,
                      borderRadius: 8,
                      background: check.passed
                        ? "#f0fdf4"
                        : "#fff7ed",
                    }}
                  >
                    <StatusIcon
                      passed={check.passed}
                    />

                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                        }}
                      >
                        {check.label}
                      </div>

                      <div
                        style={{
                          fontSize: 13,
                          color: "#64748b",
                          marginTop: 3,
                        }}
                      >
                        {check.description}
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#64748b",
                      }}
                    >
                      {check.weight}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI section */}

            <div
              style={{
                background:
                  "linear-gradient(135deg, #f8fbff, #eef7ff)",
                border: "1px solid #bfdbfe",
                borderRadius: 14,
                padding: 24,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 20,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      color: "#0877b9",
                      letterSpacing: "0.08em",
                    }}
                  >
                    AI COMPLIANCE COPILOT
                  </div>

                  <h2
                    style={{
                      margin: "6px 0",
                    }}
                  >
                    Explain export readiness
                  </h2>

                  <p
                    style={{
                      margin: 0,
                      color: "#64748b",
                    }}
                  >
                    Generate an intelligent assessment from
                    the verified traceability records.
                  </p>
                </div>

                <button
                  onClick={runAIAnalysis}
                  disabled={aiLoading}
                  className="primary-button"
                >
                  {aiLoading
                    ? "Generating..."
                    : "Analyze with AI"}
                </button>
              </div>

              {aiResult && (
                <div
                  style={{
                    marginTop: 24,
                    background: "#fff",
                    borderRadius: 12,
                    padding: 20,
                    border: "1px solid #dbeafe",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontSize: 22 }}>
                      🤖
                    </span>

                    <strong
                      style={{
                        fontSize: 18,
                      }}
                    >
                      {aiResult.headline}
                    </strong>

                    <RiskBadge
                      risk={aiResult.risk_level}
                    />
                  </div>

                  <p
                    style={{
                      lineHeight: 1.7,
                      color: "#334155",
                      marginTop: 16,
                    }}
                  >
                    {aiResult.explanation}
                  </p>

                  {aiResult.priority_actions?.length >
                    0 && (
                    <>
                      <h3>
                        Recommended Actions
                      </h3>

                      <ol
                        style={{
                          paddingLeft: 22,
                          lineHeight: 1.8,
                        }}
                      >
                        {aiResult.priority_actions.map(
                          (action, index) => (
                            <li key={index}>
                              {action}
                            </li>
                          )
                        )}
                      </ol>
                    </>
                  )}

                  <div
                    style={{
                      marginTop: 16,
                      fontSize: 12,
                      color: "#64748b",
                    }}
                  >
                    Analysis confidence:{" "}
                    <strong>
                      {aiResult.confidence}
                    </strong>
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                      fontSize: 11,
                      color: "#94a3b8",
                    }}
                  >
                    Based on verified SeaTrace traceability
                    records. The database/rule engine remains
                    the source of truth.
                  </div>
                </div>
              )}
            </div>

            {/* Missing requirements */}

            {result.missing?.length > 0 && (
              <div className="card">
                <h2 style={{ marginTop: 0 }}>
                  Traceability Gaps
                </h2>

                <ul
                  style={{
                    lineHeight: 1.8,
                  }}
                >
                  {result.missing.map((item) => (
                    <li key={item}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}