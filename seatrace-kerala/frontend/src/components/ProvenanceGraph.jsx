export default function ProvenanceGraph({ data }) {
  const nodes = data?.nodes || [
    { label: "Vessel", value: data?.vessel || "—" },
    { label: "Catch", value: data?.catch || data?.landing || "—" },
    { label: "Batch", value: data?.batch || "—" },
    { label: "Processing", value: data?.processing || "—" },
    { label: "Storage", value: data?.storage || "—" },
    { label: "Shipment", value: data?.shipment || "—" }
  ];

  return (
    <div className="provenance-flow">
      {nodes.map((node, i) => (
        <div className="prov-node-wrap" key={`${node.label}-${i}`}>
          <div className="prov-node">
            <small>{node.label}</small>
            <strong>{node.value}</strong>
          </div>
          {i < nodes.length - 1 && <div className="prov-arrow">→</div>}
        </div>
      ))}
    </div>
  );
}
