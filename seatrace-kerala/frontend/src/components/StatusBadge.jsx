export default function StatusBadge({ status }) {
  const value = status || "UNKNOWN";
  return <span className={`status-badge ${String(value).toLowerCase()}`}>{value}</span>;
}
