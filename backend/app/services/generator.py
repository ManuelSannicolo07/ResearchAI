import os
from dotenv import load_dotenv
from google import genai
import app.config as config


load_dotenv()


class GeminiGenerator:
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise ValueError(
                "GEMINI_API_KEY not found. Check your .env file."
            )

        self.model_name = os.getenv(
            "GEMINI_MODEL",
            config.BASE_AI_MODEL
        )

        self.client = genai.Client(api_key=api_key)
    
    def generate_answer(self, question: str, context: str):
        
        if not question or not question.strip():
            raise ValueError("Question is empty")
        
        if not context or not context.strip():
            return ("I could not find relevant information in the "
                "provided documents to answer this question.")
            
        prompt = config.PROMPT
        prompt = prompt.replace("{context}", context)
        prompt = prompt.replace("{question}", question)
        
        response = self.client.interactions.create(
            model = self.model_name,
            input = prompt,
            store=False
        )
        
        answer = response.output_text
        
        if not answer:
            raise RuntimeError(f"{self.model_name} returned an empty response")
        
        return answer.strip()
            