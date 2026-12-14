
from app.services.rag_pipeline import ResearchAssistant


if __name__ == "__main__":

    assistant = ResearchAssistant()

    question = input("\nAsk ResearchAI a question: ")

    print("\nResearchAI is thinking...\n")

    result = assistant.ask(
        question=question,
        top_k=5
    )

    print("=" * 70)
    print("RESEARCHAI")
    print("=" * 70)

    print("\nQUESTION:")
    print(result["question"])

    print("\nANSWER:")
    print(result["answer"])

    print("\nSOURCES:")

    for source in result["sources"]:

        print(
            f"- {source['document_name']} "
            f"| Page {source['page_number']} "
            f"| Distance: {source['distance']:.4f}"
        )

    print("\nRetrieved chunks:", result["retrieved_chunks"])
    print("=" * 70)
