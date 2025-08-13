import json
import os
import asyncio
import hashlib
from datetime import datetime
from pathlib import Path
from typing import Dict, List, Optional, Any
from dataclasses import dataclass
import re

@dataclass
class TaskResult:
    task_id: str
    status: str  # 'success', 'failed', 'running'
    simulator: str
    output: str
    logs: List[str]
    duration: float
    created_at: datetime

class AIOrchestrator:
    """
    Orquestrador IA que analisa código/perguntas e decide automaticamente 
    qual simulador usar, criando tarefas JSON automaticamente.
    """
    
    def __init__(self):
        self.task_folders = {
            'inbox': Path('./inbox'),
            'processing': Path('./processing'),
            'done': Path('./done'),
            'failed': Path('./failed')
        }
        
        # Criar pastas se não existirem
        for folder in self.task_folders.values():
            folder.mkdir(exist_ok=True)
            
        self.simulators = {
            'wokwi': {
                'patterns': [r'arduino', r'esp32', r'sensor', r'actuator', r'pinMode', r'digitalWrite', r'analogRead'],
                'file_extensions': ['.ino', '.cpp', '.c'],
                'description': 'Simulação de microcontroladores'
            },
            'playwright': {
                'patterns': [r'<html>', r'react', r'javascript', r'<div', r'onclick', r'getElementById', r'fetch\('],
                'file_extensions': ['.html', '.js', '.jsx', '.ts', '.tsx'],
                'description': 'Testes de aplicações web'
            },
            'docker': {
                'patterns': [r'python', r'import\s+', r'def\s+', r'class\s+', r'npm', r'require\(', r'#include'],
                'file_extensions': ['.py', '.js', '.cpp', '.java'],
                'description': 'Execução de código genérico'
            },
            'spice': {
                'patterns': [r'resistor', r'capacitor', r'transistor', r'circuit', r'voltage', r'current', r'ohm'],
                'file_extensions': ['.cir', '.asc', '.net'],
                'description': 'Simulação de circuitos eletrônicos'
            },
            'qemu': {
                'patterns': [r'kernel', r'boot', r'assembly', r'os', r'system', r'embedded'],
                'file_extensions': ['.s', '.asm', '.img', '.bin'],
                'description': 'Emulação de sistemas'
            }
        }
    
    def analyze_content(self, content: str, attachments: List[Dict] = None) -> Dict[str, Any]:
        """
        Analisa o conteúdo e decide automaticamente que simulador usar
        """
        content_lower = content.lower()
        detected_simulators = []
        confidence_scores = {}
        
        # Análise por padrões de texto
        for sim_name, sim_config in self.simulators.items():
            score = 0
            matches = []
            
            for pattern in sim_config['patterns']:
                pattern_matches = re.findall(pattern, content_lower, re.IGNORECASE)
                if pattern_matches:
                    score += len(pattern_matches)
                    matches.extend(pattern_matches)
            
            if score > 0:
                confidence_scores[sim_name] = score
                detected_simulators.append({
                    'simulator': sim_name,
                    'score': score,
                    'matches': matches,
                    'description': sim_config['description']
                })
        
        # Análise por arquivos anexados
        if attachments:
            for attachment in attachments:
                file_name = attachment.get('name', '').lower()
                for sim_name, sim_config in self.simulators.items():
                    for ext in sim_config['file_extensions']:
                        if file_name.endswith(ext):
                            if sim_name in confidence_scores:
                                confidence_scores[sim_name] += 5
                            else:
                                confidence_scores[sim_name] = 5
                                detected_simulators.append({
                                    'simulator': sim_name,
                                    'score': 5,
                                    'matches': [f'file: {file_name}'],
                                    'description': sim_config['description']
                                })
        
        # Ordenar por confiança
        detected_simulators.sort(key=lambda x: x['score'], reverse=True)
        
        return {
            'needs_simulation': len(detected_simulators) > 0,
            'recommended_simulator': detected_simulators[0]['simulator'] if detected_simulators else None,
            'all_detections': detected_simulators,
            'confidence_scores': confidence_scores
        }
    
    def should_auto_simulate(self, content: str, attachments: List[Dict] = None) -> bool:
        """
        Decide se deve automaticamente criar uma tarefa de simulação
        """
        analysis = self.analyze_content(content, attachments)
        
        # Auto-simular se:
        # 1. Detectou código com alta confiança
        # 2. Usuário pediu explicitamente para testar/simular
        # 3. Há arquivos de código anexados
        
        high_confidence = analysis['confidence_scores'].get(analysis['recommended_simulator'], 0) >= 3
        explicit_request = any(word in content.lower() for word in [
            'teste', 'simula', 'roda', 'executa', 'verifica', 'testa'
        ])
        has_code_files = attachments and any(
            att['name'].endswith(('.py', '.js', '.ino', '.cpp', '.html')) 
            for att in attachments
        )
        
        return high_confidence or explicit_request or has_code_files
    
    def create_simulation_task(self, 
                             content: str, 
                             attachments: List[Dict] = None,
                             user_id: str = "user") -> Optional[str]:
        """
        Cria automaticamente uma tarefa de simulação
        """
        analysis = self.analyze_content(content, attachments)
        
        if not analysis['needs_simulation']:
            return None
        
        task_id = hashlib.md5(f"{content}{datetime.now().isoformat()}".encode()).hexdigest()[:12]
        
        task = {
            "task_id": task_id,
            "type": "simulation",
            "simulator": analysis['recommended_simulator'],
            "created_at": datetime.now().isoformat(),
            "user_id": user_id,
            "content": content,
            "attachments": attachments or [],
            "analysis": analysis,
            "auto_created": True,
            "priority": "normal"
        }
        
        # Salvar na pasta inbox
        task_file = self.task_folders['inbox'] / f"{task_id}.task.json"
        with open(task_file, 'w', encoding='utf-8') as f:
            json.dump(task, f, indent=2, ensure_ascii=False, default=str)
        
        return task_id
    
    def get_task_status(self, task_id: str) -> Optional[Dict]:
        """
        Verifica status de uma tarefa
        """
        # Procurar em todas as pastas
        for status, folder in self.task_folders.items():
            task_file = folder / f"{task_id}.task.json"
            if task_file.exists():
                with open(task_file, 'r', encoding='utf-8') as f:
                    task_data = json.load(f)
                
                return {
                    'task_id': task_id,
                    'status': status,
                    'task_data': task_data
                }
        
        return None
    
    def generate_simulation_response(self, content: str, attachments: List[Dict] = None) -> str:
        """
        Gera resposta automática sobre a simulação que será executada
        """
        analysis = self.analyze_content(content, attachments)
        
        if not analysis['needs_simulation']:
            return "Não detectei código que necessite simulação automática."
        
        simulator = analysis['recommended_simulator']
        simulator_info = self.simulators[simulator]
        detections = analysis['all_detections'][0]  # Melhor detecção
        
        # Criar tarefa automaticamente
        task_id = self.create_simulation_task(content, attachments)
        
        response = f"""🔧 **Simulação Automática Iniciada**

**Análise do Código:**
- Simulador Selecionado: **{simulator_info['description']}**
- Elementos Detectados: {', '.join(detections['matches'][:3])}
- Confiança: {detections['score']}/10

**Task ID:** `{task_id}`

**Processo Automático:**
1. ✅ Código analisado e categorizado
2. ⏳ Tarefa criada na fila de processamento  
3. ⏳ Orquestrador selecionando simulador
4. ⏳ Aguardando execução...

*O resultado aparecerá automaticamente quando a simulação for concluída*

**Simuladores Disponíveis:**"""

        for sim_name, sim_config in self.simulators.items():
            status = "🔄 Executando..." if sim_name == simulator else "⚪ Disponível"
            response += f"\n- {sim_config['description']}: {status}"
        
        return response
    
    async def process_message_auto(self, message: str, attachments: List[Dict] = None) -> Dict[str, Any]:
        """
        Processa mensagem e decide automaticamente se deve simular
        """
        result = {
            'needs_simulation': False,
            'task_created': False,
            'task_id': None,
            'response': '',
            'analysis': {}
        }
        
        # Verificar se deve auto-simular
        if self.should_auto_simulate(message, attachments):
            result['needs_simulation'] = True
            result['response'] = self.generate_simulation_response(message, attachments)
            result['analysis'] = self.analyze_content(message, attachments)
            
            # Criar tarefa
            task_id = self.create_simulation_task(message, attachments)
            if task_id:
                result['task_created'] = True
                result['task_id'] = task_id
        
        return result

# Instância global do orquestrador
orchestrator = AIOrchestrator()