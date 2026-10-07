def parse_provenance_question(question: str):
    # MVP parser. Production version can replace this with an LLM,
    # but the backend should still validate every generated query.
    q = question.lower()
    if "vessel" in q and "shipment" in q:
        return {"intent": "shipment_vessels"}
    if "batch" in q:
        return {"intent": "batch_lookup"}
    return {"intent": "general_provenance"}
