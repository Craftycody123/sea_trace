def build_provenance(batch, shipment_links=None):
    nodes = [
        {"id": f"vessel-{batch.vessel.id}", "type": "vessel", "label": batch.vessel.name},
        {"id": f"batch-{batch.id}", "type": "batch", "label": batch.batch_number},
    ]
    edges = [{"source": f"vessel-{batch.vessel.id}", "target": f"batch-{batch.id}", "label": "caught"}]
    for p in batch.processing_records:
        nid = f"processing-{p.id}"
        nodes.append({"id": nid, "type": "processing", "label": p.facility, "process_type": p.process_type})
        edges.append({"source": f"batch-{batch.id}", "target": nid, "label": "processed"})
    for s in batch.storage_records:
        nid = f"storage-{s.id}"
        nodes.append({"id": nid, "type": "storage", "label": s.facility})
        edges.append({"source": f"batch-{batch.id}", "target": nid, "label": "stored"})
    for link in shipment_links or []:
        nid = f"shipment-{link.shipment.id}"
        nodes.append({"id": nid, "type": "shipment", "label": link.shipment.shipment_number, "destination": link.shipment.destination})
        edges.append({"source": f"batch-{batch.id}", "target": nid, "label": "exported"})
    return {"nodes": nodes, "edges": edges}
