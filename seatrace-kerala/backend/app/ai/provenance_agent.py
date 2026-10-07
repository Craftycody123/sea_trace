from .query_parser import parse_provenance_question

def answer_question(question, context):
    intent = parse_provenance_question(question)
    return {
        "question": question,
        "intent": intent["intent"],
        "answer": "Structured provenance query generated. Results are based only on validated backend data.",
        "data": context,
    }
