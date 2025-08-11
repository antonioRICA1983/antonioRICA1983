from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
import aiohttp
import hashlib
import secrets
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="MyRustServer API", description="API para gerenciamento do servidor Rust myrustserver", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer()

# Cache for server status (30-60s)
server_status_cache = {
    "data": None,
    "timestamp": None,
    "cache_duration": 45  # seconds
}

# Configuration from environment
STEAM_API_KEY = os.environ.get('STEAM_API_KEY', 'YOUR_STEAM_API_KEY_HERE')
BATTLEMETRICS_TOKEN = os.environ.get('BATTLEMETRICS_TOKEN', 'YOUR_BATTLEMETRICS_TOKEN_HERE')
TEBEX_SECRET = os.environ.get('TEBEX_SECRET', 'YOUR_TEBEX_SECRET_HERE')
DISCORD_WEBHOOK = os.environ.get('DISCORD_WEBHOOK', 'YOUR_DISCORD_WEBHOOK_HERE')
RCON_HOST = os.environ.get('RCON_HOST', '127.0.0.1')
RCON_PORT = int(os.environ.get('RCON_PORT', '28016'))
RCON_PASSWORD = os.environ.get('RCON_PASSWORD', 'YOUR_RCON_PASSWORD_HERE')
ADMIN_TOKEN = os.environ.get('ADMIN_TOKEN', 'YOUR_SECURE_ADMIN_TOKEN_HERE')
SERVER_IP = os.environ.get('SERVER_IP', 'SEU_IP_PUBLICO_AQUI')
SERVER_PORT = os.environ.get('SERVER_PORT', '28015')

# Models
class ServerStatus(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = "myrustserver"
    ip: str = SERVER_IP
    port: str = SERVER_PORT
    players_online: int = 0
    max_players: int = 100
    map_name: str = "Procedural Map"
    last_wipe: str = "2025-01-01"
    next_wipe: str = "2025-02-01"
    uptime: str = "0d 0h 0m"
    status: str = "online"
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class Player(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    steam_id: str
    name: str
    avatar_url: Optional[str] = None
    hours_played: int = 0
    last_seen: datetime = Field(default_factory=datetime.utcnow)
    kills: int = 0
    deaths: int = 0
    is_banned: bool = False

class WipeData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: datetime
    map_name: str
    reason: str = "Wipe programado"
    player_count: int = 0
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class NewsItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    author: str = "Admin"
    published: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# Auth dependency
async def verify_admin_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if credentials.credentials != ADMIN_TOKEN:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token de administrador inválido",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return credentials.credentials

# Steam API integration
async def get_steam_player_info(steam_id: str):
    if STEAM_API_KEY == 'YOUR_STEAM_API_KEY_HERE':
        return {
            "personaname": f"Player_{steam_id[-4:]}",
            "avatarfull": "https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg"
        }
    
    try:
        async with aiohttp.ClientSession() as session:
            url = f"http://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key={STEAM_API_KEY}&steamids={steam_id}"
            async with session.get(url) as response:
                data = await response.json()
                if data.get('response', {}).get('players'):
                    return data['response']['players'][0]
    except Exception as e:
        logging.error(f"Erro ao buscar dados Steam: {e}")
    
    return {
        "personaname": f"Player_{steam_id[-4:]}",
        "avatarfull": "https://avatars.steamstatic.com/fef49e7fa7e1997310d705b2a6158ff8dc1cdfeb_full.jpg"
    }

# BattleMetrics integration
async def get_battlemetrics_data():
    if BATTLEMETRICS_TOKEN == 'YOUR_BATTLEMETRICS_TOKEN_HERE':
        return {
            "players": 25,
            "maxPlayers": 100,
            "status": "online"
        }
    
    try:
        async with aiohttp.ClientSession() as session:
            headers = {'Authorization': f'Bearer {BATTLEMETRICS_TOKEN}'}
            # Replace with your actual server ID
            url = f"https://api.battlemetrics.com/servers/YOUR_SERVER_ID"
            async with session.get(url, headers=headers) as response:
                data = await response.json()
                return data.get('data', {}).get('attributes', {})
    except Exception as e:
        logging.error(f"Erro ao buscar dados BattleMetrics: {e}")
    
    return {
        "players": 25,
        "maxPlayers": 100,
        "status": "online"
    }

# Discord webhook
async def send_discord_notification(message: str):
    if DISCORD_WEBHOOK == 'YOUR_DISCORD_WEBHOOK_HERE':
        logging.info(f"Discord notification (simulado): {message}")
        return
    
    try:
        async with aiohttp.ClientSession() as session:
            payload = {"content": message}
            async with session.post(DISCORD_WEBHOOK, json=payload) as response:
                if response.status == 204:
                    logging.info("Notificação Discord enviada com sucesso")
    except Exception as e:
        logging.error(f"Erro ao enviar notificação Discord: {e}")

# RCON simulation (replace with actual RCON implementation)
async def send_rcon_command(command: str):
    # TODO: Implementar conexão RCON real
    logging.info(f"RCON Command (simulado): {command}")
    return f"Executed: {command}"

# API Routes
@api_router.get("/")
async def root():
    return {"message": "MyRustServer API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "ok", "timestamp": datetime.utcnow()}

@api_router.get("/metrics")
async def get_metrics():
    return {
        "uptime": "24h 30m",
        "requests_total": 1234,
        "active_connections": 5,
        "memory_usage": "256MB"
    }

@api_router.get("/server/status", response_model=ServerStatus)
async def get_server_status():
    # Check cache
    now = datetime.utcnow()
    if (server_status_cache["data"] and 
        server_status_cache["timestamp"] and 
        (now - server_status_cache["timestamp"]).seconds < server_status_cache["cache_duration"]):
        return server_status_cache["data"]
    
    # Get fresh data
    battlemetrics_data = await get_battlemetrics_data()
    
    status = ServerStatus(
        players_online=battlemetrics_data.get("players", 25),
        max_players=battlemetrics_data.get("maxPlayers", 100),
        status=battlemetrics_data.get("status", "online")
    )
    
    # Update cache
    server_status_cache["data"] = status
    server_status_cache["timestamp"] = now
    
    return status

@api_router.get("/players", response_model=List[Player])
async def get_players():
    try:
        players = await db.players.find().to_list(1000)
        result = []
        for player_data in players:
            # Get Steam info
            steam_info = await get_steam_player_info(player_data["steam_id"])
            player_data["name"] = steam_info.get("personaname", player_data.get("name", "Unknown"))
            player_data["avatar_url"] = steam_info.get("avatarfull", player_data.get("avatar_url"))
            result.append(Player(**player_data))
        return result
    except Exception as e:
        logging.error(f"Erro ao buscar players: {e}")
        return []

@api_router.post("/players", response_model=Player)
async def add_player(steam_id: str):
    # Check if player already exists
    existing = await db.players.find_one({"steam_id": steam_id})
    if existing:
        return Player(**existing)
    
    # Get Steam info
    steam_info = await get_steam_player_info(steam_id)
    
    player = Player(
        steam_id=steam_id,
        name=steam_info.get("personaname", f"Player_{steam_id[-4:]}"),
        avatar_url=steam_info.get("avatarfull")
    )
    
    await db.players.insert_one(player.dict())
    return player

@api_router.get("/wipes", response_model=List[WipeData])
async def get_wipes():
    try:
        wipes = await db.wipes.find().sort("date", -1).to_list(100)
        return [WipeData(**wipe) for wipe in wipes]
    except Exception as e:
        logging.error(f"Erro ao buscar wipes: {e}")
        return []

@api_router.post("/wipes", response_model=WipeData)
async def add_wipe(wipe_data: WipeData, _: str = Depends(verify_admin_token)):
    wipe_dict = wipe_data.dict()
    await db.wipes.insert_one(wipe_dict)
    
    # Send Discord notification
    await send_discord_notification(f"🔄 Novo wipe realizado: {wipe_data.map_name} - {wipe_data.reason}")
    
    return wipe_data

@api_router.get("/news", response_model=List[NewsItem])
async def get_news():
    try:
        news = await db.news.find({"published": True}).sort("created_at", -1).to_list(100)
        return [NewsItem(**item) for item in news]
    except Exception as e:
        logging.error(f"Erro ao buscar notícias: {e}")
        return []

@api_router.post("/news", response_model=NewsItem)
async def create_news(news_item: NewsItem, _: str = Depends(verify_admin_token)):
    news_dict = news_item.dict()
    await db.news.insert_one(news_dict)
    
    if news_item.published:
        await send_discord_notification(f"📰 Nova notícia publicada: {news_item.title}")
    
    return news_item

# Tebex webhook
@api_router.post("/webhooks/tebex")
async def tebex_webhook(payload: Dict[Any, Any]):
    # Verify Tebex signature (implement proper verification)
    try:
        if payload.get("type") == "payment.completed":
            player_steam_id = payload.get("player", {}).get("uuid")
            package_name = payload.get("package", {}).get("name")
            
            # Execute RCON command to give items
            rcon_command = f"oxide.grant user {player_steam_id} {package_name}"
            await send_rcon_command(rcon_command)
            
            # Send Discord notification
            await send_discord_notification(f"💰 Compra processada: {package_name} para player {player_steam_id}")
            
            return {"status": "processed"}
    except Exception as e:
        logging.error(f"Erro no webhook Tebex: {e}")
        raise HTTPException(status_code=400, detail="Erro ao processar webhook")

# Vote tracking
@api_router.post("/vote")
async def process_vote(steam_id: str, site: str):
    try:
        # Log the vote
        vote_data = {
            "id": str(uuid.uuid4()),
            "steam_id": steam_id,
            "site": site,
            "timestamp": datetime.utcnow(),
            "reward_given": False
        }
        await db.votes.insert_one(vote_data)
        
        # Give reward via RCON
        rcon_command = f"oxide.grant user {steam_id} vip.kit"
        await send_rcon_command(rcon_command)
        
        # Update vote as rewarded
        await db.votes.update_one(
            {"id": vote_data["id"]},
            {"$set": {"reward_given": True}}
        )
        
        await send_discord_notification(f"🗳️ Voto recebido de {steam_id} no site {site}")
        
        return {"status": "success", "message": "Voto processado e recompensa enviada"}
    except Exception as e:
        logging.error(f"Erro ao processar voto: {e}")
        raise HTTPException(status_code=400, detail="Erro ao processar voto")

# Admin routes
@api_router.get("/admin/stats")
async def admin_stats(_: str = Depends(verify_admin_token)):
    try:
        total_players = await db.players.count_documents({})
        total_votes = await db.votes.count_documents({})
        total_news = await db.news.count_documents({})
        
        return {
            "total_players": total_players,
            "total_votes": total_votes,
            "total_news": total_news,
            "server_uptime": "24h 30m"
        }
    except Exception as e:
        logging.error(f"Erro ao buscar estatísticas admin: {e}")
        raise HTTPException(status_code=500, detail="Erro interno")

@api_router.post("/admin/rcon")
async def admin_rcon_command(command: str, _: str = Depends(verify_admin_token)):
    try:
        result = await send_rcon_command(command)
        return {"command": command, "result": result}
    except Exception as e:
        logging.error(f"Erro no comando RCON: {e}")
        raise HTTPException(status_code=400, detail="Erro ao executar comando RCON")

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