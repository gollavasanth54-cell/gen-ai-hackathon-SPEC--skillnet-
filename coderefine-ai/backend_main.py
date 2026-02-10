
import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import google.generativeai as genai

# Setup FastAPI
app = FastAPI(title="CodeRefine API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# AI Client Setup
# Use process.env.API_KEY or your environment variable provider
GEMINI_API_KEY = os.getenv("API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

# Models
class ReviewRequest(BaseModel):
    language: str
    code: str

class ReviewResponse(BaseModel):
    issues: List[str]
    optimizations: List[str]
    optimized_code: str
    quality_score: float
    output_prediction: str

@app.post("/review-code", response_model=ReviewResponse)
async def review_code(request: ReviewRequest):
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty")
    
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key not configured on server")

    prompt = f"""
    Act as a senior software architect. Review the following {request.language} code.
    Return a STRICT JSON response with the following keys:
    - issues (List[str]): List of bugs, syntax issues, or bad practices.
    - optimizations (List[str]): List of performance or readability improvements.
    - optimized_code (str): The rewritten full code.
    - quality_score (float): Score 0-10.
    - output_prediction (str): The simulated console output.

    Code to review:
    {request.code}
    """

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json",
            )
        )
        
        result_json = json.loads(response.text)
        return ReviewResponse(**result_json)
    
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
