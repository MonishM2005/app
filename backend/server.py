from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# LLM API Key
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Define Models
class Joke(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str
    category: str
    is_favorite: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JokeCreate(BaseModel):
    category: str = "general"

class JokeResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    text: str
    category: str
    is_favorite: bool
    created_at: str

class FavoriteToggle(BaseModel):
    joke_id: str

# Routes
@api_router.get("/")
async def root():
    return {"message": "Dark Jokes API"}

@api_router.post("/jokes/generate", response_model=JokeResponse)
async def generate_joke(input: JokeCreate):
    try:
        # Initialize LLM chat
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"joke-gen-{uuid.uuid4()}",
            system_message="You are a dark humor comedian. Generate a single dark joke based on the category provided. The joke should be edgy, unexpected, and clever. Keep it concise (2-4 sentences max). Only return the joke text, no explanations or commentary."
        )
        chat.with_model("openai", "gpt-5.2")
        
        # Create prompt based on category
        category_prompts = {
            "death": "Generate a dark joke about death or mortality.",
            "existential": "Generate a dark existential or nihilistic joke.",
            "society": "Generate a dark joke about society or human nature.",
            "relationships": "Generate a dark joke about relationships or dating.",
            "general": "Generate a dark joke on any topic."
        }
        
        prompt = category_prompts.get(input.category, category_prompts["general"])
        user_message = UserMessage(text=prompt)
        
        # Get joke from LLM
        joke_text = await chat.send_message(user_message)
        
        # Create joke object
        joke = Joke(
            text=joke_text,
            category=input.category
        )
        
        # Save to database
        doc = joke.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.jokes.insert_one(doc)
        
        # Return response
        return JokeResponse(
            id=joke.id,
            text=joke.text,
            category=joke.category,
            is_favorite=joke.is_favorite,
            created_at=doc['created_at']
        )
    except Exception as e:
        logging.error(f"Error generating joke: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate joke: {str(e)}")

@api_router.get("/jokes", response_model=List[JokeResponse])
async def get_all_jokes():
    jokes = await db.jokes.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for joke in jokes:
        if isinstance(joke['created_at'], str):
            pass
        else:
            joke['created_at'] = joke['created_at'].isoformat()
    
    return jokes

@api_router.get("/jokes/favorites", response_model=List[JokeResponse])
async def get_favorite_jokes():
    jokes = await db.jokes.find({"is_favorite": True}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for joke in jokes:
        if isinstance(joke['created_at'], str):
            pass
        else:
            joke['created_at'] = joke['created_at'].isoformat()
    
    return jokes

@api_router.post("/jokes/favorite")
async def toggle_favorite(input: FavoriteToggle):
    # Find the joke
    joke = await db.jokes.find_one({"id": input.joke_id}, {"_id": 0})
    
    if not joke:
        raise HTTPException(status_code=404, detail="Joke not found")
    
    # Toggle favorite status
    new_status = not joke.get('is_favorite', False)
    
    # Update in database
    await db.jokes.update_one(
        {"id": input.joke_id},
        {"$set": {"is_favorite": new_status}}
    )
    
    return {"success": True, "is_favorite": new_status}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()