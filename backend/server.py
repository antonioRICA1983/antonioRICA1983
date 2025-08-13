from fastapi import FastAPI, APIRouter, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
import logging
import uuid
from datetime import datetime
import asyncio

# Imports locais
from ai_orchestrator import orchestrator
from simulation_manager import simulation_manager

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI(title="IA Assistant with Auto Simulation")
api_router = APIRouter(prefix="/api")

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Models
class ChatMessage(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    chat_id: str
    content: str
    message_type: str = Field(alias="type")  # 'user' ou 'assistant'
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    attachments: Optional[List[Dict]] = None
    search_results: Optional[List[Dict]] = None
    simulation_task_id: Optional[str] = None

class ChatMessageCreate(BaseModel):
    content: str
    attachments: Optional[List[Dict]] = None
    model_id: Optional[str] = None

class SimulationStatus(BaseModel):
    task_id: str
    status: str
    simulator: Optional[str] = None
    progress: Optional[int] = None
    result: Optional[Dict] = None

# Startup event - iniciar simulation manager
@app.on_event("startup")
async def startup_event():
    # Iniciar o loop do simulation manager em background
    asyncio.create_task(simulation_manager.start_processing_loop())
    logger.info("Simulation Manager iniciado em background")

@app.on_event("shutdown")
async def shutdown_event():
    simulation_manager.stop_processing()
    client.close()

# Routes básicas
@api_router.get("/")
async def root():
    return {"message": "IA Assistant API with Auto Simulation"}

@api_router.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "simulation_manager": "running" if simulation_manager.is_running else "stopped",
        "simulators_available": list(orchestrator.simulators.keys())
    }

# Endpoint principal para processar mensagens
@api_router.post("/chats/{chat_id}/messages")
async def process_message(
    chat_id: str, 
    message: ChatMessageCreate,
    background_tasks: BackgroundTasks
) -> Dict[str, Any]:
    """
    Processa mensagem do usuário e decide automaticamente se deve simular
    """
    
    # 1. Salvar mensagem do usuário
    user_message = {
        "id": str(uuid.uuid4()),
        "chat_id": chat_id,
        "content": message.content,
        "type": "user",
        "timestamp": datetime.utcnow(),
        "attachments": message.attachments
    }
    
    await db.messages.insert_one(user_message)
    
    # 2. Processar com AI Orchestrator (AUTOMÁTICO)
    auto_result = await orchestrator.process_message_auto(
        message.content, 
        message.attachments or []
    )
    
    # 3. Gerar resposta da IA
    if auto_result['needs_simulation']:
        ai_response = auto_result['response']
        simulation_task_id = auto_result.get('task_id')
    else:
        # Resposta normal da IA sem simulação
        ai_response = f"""Entendi sua mensagem: "{message.content}"

Com base no modelo selecionado, posso ajudar com informações detalhadas. 

**Recursos disponíveis:**
- ✅ Pesquisa web automática
- ✅ Análise de imagens  
- ✅ Simulação automática de código
- ✅ Integração com Ollama local

Não detectei código que necessite simulação automática. Se quiser testar algo específico, me envie o código!"""
        simulation_task_id = None
    
    # 4. Salvar resposta da IA
    assistant_message = {
        "id": str(uuid.uuid4()),
        "chat_id": chat_id,
        "content": ai_response,
        "type": "assistant", 
        "timestamp": datetime.utcnow(),
        "simulation_task_id": simulation_task_id,
        "analysis": auto_result.get('analysis', {})
    }
    
    await db.messages.insert_one(assistant_message)
    
    return {
        "user_message": user_message,
        "ai_response": assistant_message,
        "simulation_created": auto_result['task_created'],
        "task_id": simulation_task_id
    }

# Endpoint para verificar status de simulação
@api_router.get("/simulation/{task_id}/status")
async def get_simulation_status(task_id: str) -> Dict[str, Any]:
    """
    Retorna o status atual de uma simulação
    """
    task_status = orchestrator.get_task_status(task_id)
    
    if not task_status:
        raise HTTPException(status_code=404, detail="Tarefa não encontrada")
    
    return {
        "task_id": task_id,
        "status": task_status['status'],
        "task_data": task_status['task_data']
    }

# Endpoint para listar simuladores disponíveis  
@api_router.get("/simulators")
async def list_simulators():
    """
    Lista todos os simuladores disponíveis e suas capacidades
    """
    simulators_info = []
    
    for sim_name, sim_config in orchestrator.simulators.items():
        simulators_info.append({
            "id": sim_name,
            "name": sim_name.upper(),
            "description": sim_config['description'],
            "patterns": sim_config['patterns'],
            "file_extensions": sim_config['file_extensions'],
            "status": "available"  # TODO: check real status
        })
    
    return {"simulators": simulators_info}

# Endpoint para forçar criação manual de tarefa de simulação
@api_router.post("/simulation/create")
async def create_manual_simulation(
    content: str,
    simulator: Optional[str] = None,
    attachments: Optional[List[Dict]] = None
):
    """
    Cria manualmente uma tarefa de simulação (override automático)
    """
    if simulator:
        # Forçar simulador específico
        task = {
            "task_id": str(uuid.uuid4())[:12],
            "type": "simulation", 
            "simulator": simulator,
            "created_at": datetime.now().isoformat(),
            "content": content,
            "attachments": attachments or [],
            "manual_override": True
        }
        
        task_file = Path('./inbox') / f"{task['task_id']}.task.json"
        with open(task_file, 'w', encoding='utf-8') as f:
            import json
            json.dump(task, f, indent=2, ensure_ascii=False, default=str)
        
        return {"task_id": task['task_id'], "message": "Tarefa criada manualmente"}
    
    else:
        # Usar detecção automática
        task_id = orchestrator.create_simulation_task(content, attachments)
        
        if task_id:
            return {"task_id": task_id, "message": "Tarefa criada automaticamente"}
        else:
            raise HTTPException(
                status_code=400, 
                detail="Não foi possível detectar simulador adequado"
            )

# Endpoint para análise de código sem executar
@api_router.post("/analyze")
async def analyze_code(content: str, attachments: Optional[List[Dict]] = None):
    """
    Apenas analisa o código e retorna que simulador seria usado
    """
    analysis = orchestrator.analyze_content(content, attachments)
    return {
        "analysis": analysis,
        "would_auto_simulate": orchestrator.should_auto_simulate(content, attachments)
    }

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)