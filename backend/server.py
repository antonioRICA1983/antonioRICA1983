from fastapi import FastAPI, APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="Wire Cutting Machine API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.esp32_connection: Optional[WebSocket] = None

    async def connect(self, websocket: WebSocket, client_type: str = "web"):
        await websocket.accept()
        if client_type == "esp32":
            self.esp32_connection = websocket
        else:
            self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket, client_type: str = "web"):
        if client_type == "esp32":
            self.esp32_connection = None
        else:
            if websocket in self.active_connections:
                self.active_connections.remove(websocket)

    async def send_to_esp32(self, message: dict):
        if self.esp32_connection:
            await self.esp32_connection.send_text(json.dumps(message))

    async def broadcast_to_web(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except:
                pass

manager = ConnectionManager()

# Data Models
class MachineConfig(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    steps_per_mm: float = Field(default=80.0, description="Passos do motor por mm")
    servo_cut_angle: int = Field(default=90, description="Ângulo do servo para cortar")
    servo_release_angle: int = Field(default=0, description="Ângulo do servo liberado")
    max_speed: int = Field(default=1000, description="Velocidade máxima do motor")
    acceleration: int = Field(default=500, description="Aceleração do motor")
    created_at: datetime = Field(default_factory=datetime.utcnow)

class CutJob(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    length_mm: float = Field(description="Comprimento em mm")
    quantity: int = Field(default=1, description="Quantidade de fios")
    status: str = Field(default="pending", description="pending, processing, completed, failed")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

class CutProfile(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str = Field(description="Nome do perfil")
    lengths: List[float] = Field(description="Lista de comprimentos")
    quantities: List[int] = Field(description="Quantidades correspondentes")
    description: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class MachineStatus(BaseModel):
    is_connected: bool = False
    is_busy: bool = False
    current_job: Optional[str] = None
    position_mm: float = 0.0
    last_update: datetime = Field(default_factory=datetime.utcnow)

class MachineCommand(BaseModel):
    command: str = Field(description="Comando: cut, move, home, stop, calibrate")
    parameters: Dict[str, Any] = Field(default_factory=dict)

# Current machine status
current_status = MachineStatus()

# Routes
@api_router.get("/")
async def root():
    return {"message": "Wire Cutting Machine API", "version": "1.0.0"}

@api_router.get("/status")
async def get_machine_status():
    return current_status

# Configuration endpoints
@api_router.post("/config", response_model=MachineConfig)
async def create_config(config: MachineConfig):
    config_dict = config.dict()
    await db.machine_configs.insert_one(config_dict)
    return config

@api_router.get("/config", response_model=MachineConfig)
async def get_current_config():
    config = await db.machine_configs.find_one(sort=[("created_at", -1)])
    if not config:
        # Create default config
        default_config = MachineConfig()
        await db.machine_configs.insert_one(default_config.dict())
        return default_config
    return MachineConfig(**config)

@api_router.put("/config/{config_id}")
async def update_config(config_id: str, config: MachineConfig):
    config.id = config_id
    result = await db.machine_configs.update_one(
        {"id": config_id}, 
        {"$set": config.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Config not found")
    return config

# Cut job endpoints
@api_router.post("/jobs", response_model=CutJob)
async def create_cut_job(job: CutJob):
    job_dict = job.dict()
    await db.cut_jobs.insert_one(job_dict)
    
    # Send job to ESP32
    await manager.send_to_esp32({
        "type": "new_job",
        "job": job_dict
    })
    
    return job

@api_router.get("/jobs", response_model=List[CutJob])
async def get_cut_jobs(limit: int = 50):
    jobs = await db.cut_jobs.find().sort("created_at", -1).limit(limit).to_list(limit)
    return [CutJob(**job) for job in jobs]

@api_router.get("/jobs/{job_id}", response_model=CutJob)
async def get_cut_job(job_id: str):
    job = await db.cut_jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return CutJob(**job)

@api_router.put("/jobs/{job_id}/status")
async def update_job_status(job_id: str, status: str):
    update_data = {"status": status}
    if status == "completed":
        update_data["completed_at"] = datetime.utcnow()
    
    result = await db.cut_jobs.update_one(
        {"id": job_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Broadcast status update
    await manager.broadcast_to_web({
        "type": "job_status_update",
        "job_id": job_id,
        "status": status
    })
    
    return {"message": "Job status updated"}

# Profile endpoints
@api_router.post("/profiles", response_model=CutProfile)
async def create_profile(profile: CutProfile):
    profile_dict = profile.dict()
    await db.cut_profiles.insert_one(profile_dict)
    return profile

@api_router.get("/profiles", response_model=List[CutProfile])
async def get_profiles():
    profiles = await db.cut_profiles.find().sort("created_at", -1).to_list(100)
    return [CutProfile(**profile) for profile in profiles]

@api_router.delete("/profiles/{profile_id}")
async def delete_profile(profile_id: str):
    result = await db.cut_profiles.delete_one({"id": profile_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"message": "Profile deleted"}

# Machine control endpoints
@api_router.post("/control")
async def send_command(command: MachineCommand):
    await manager.send_to_esp32({
        "type": "command",
        "command": command.command,
        "parameters": command.parameters
    })
    return {"message": f"Command '{command.command}' sent to machine"}

@api_router.post("/calibrate")
async def calibrate_machine(steps_per_mm: float):
    await manager.send_to_esp32({
        "type": "calibrate",
        "steps_per_mm": steps_per_mm
    })
    return {"message": "Calibration command sent"}

# Statistics endpoint
@api_router.get("/statistics")
async def get_statistics():
    total_jobs = await db.cut_jobs.count_documents({})
    completed_jobs = await db.cut_jobs.count_documents({"status": "completed"})
    failed_jobs = await db.cut_jobs.count_documents({"status": "failed"})
    
    # Calculate total length cut
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$group": {
            "_id": None,
            "total_length": {"$sum": {"$multiply": ["$length_mm", "$quantity"]}}
        }}
    ]
    
    result = await db.cut_jobs.aggregate(pipeline).to_list(1)
    total_length = result[0]["total_length"] if result else 0
    
    return {
        "total_jobs": total_jobs,
        "completed_jobs": completed_jobs,
        "failed_jobs": failed_jobs,
        "success_rate": (completed_jobs / total_jobs * 100) if total_jobs > 0 else 0,
        "total_length_cut_mm": total_length,
        "total_length_cut_m": total_length / 1000
    }

# WebSocket endpoints
@app.websocket("/ws/esp32")
async def websocket_esp32(websocket: WebSocket):
    await manager.connect(websocket, "esp32")
    global current_status
    current_status.is_connected = True
    
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            # Update machine status
            if message.get("type") == "status_update":
                current_status.is_busy = message.get("is_busy", False)
                current_status.position_mm = message.get("position_mm", 0.0)
                current_status.current_job = message.get("current_job")
                current_status.last_update = datetime.utcnow()
                
                # Broadcast to web clients
                await manager.broadcast_to_web({
                    "type": "machine_status",
                    "status": current_status.dict()
                })
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, "esp32")
        current_status.is_connected = False

@app.websocket("/ws/web")
async def websocket_web(websocket: WebSocket):
    await manager.connect(websocket, "web")
    try:
        while True:
            data = await websocket.receive_text()
            # Handle any web client messages if needed
    except WebSocketDisconnect:
        manager.disconnect(websocket, "web")

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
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