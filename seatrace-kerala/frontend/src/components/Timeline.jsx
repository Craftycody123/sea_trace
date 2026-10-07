import { formatDate } from "../utils/helpers";

export default function Timeline({ events = [] }) {
  if (!events.length) return <div className="empty">No timeline events found.</div>;

  return (
    <div className="timeline">
      {events.map((event, index) => (
        <div className="timeline-item" key={event.id || index}>
          <div className="timeline-dot" />
          <div>
            <strong>{event.event_type || event.type || event.action || "Event"}</strong>
            <span>{formatDate(event.timestamp || event.created_at || event.date)}</span>
            <p>{event.description || event.reason || event.message || ""}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
