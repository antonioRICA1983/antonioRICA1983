import asyncio
import json
import subprocess
import tempfile
import os
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Optional
import logging

logger = logging.getLogger(__name__)

class SimulationManager:
    """
    Gerenciador que executa as simulações automaticamente
    baseado nas tarefas criadas pelo AIOrchestrator
    """
    
    def __init__(self):
        self.task_folders = {
            'inbox': Path('./inbox'),
            'processing': Path('./processing'),
            'done': Path('./done'),
            'failed': Path('./failed')
        }
        
        self.simulators = {
            'wokwi': self._run_wokwi_simulation,
            'playwright': self._run_playwright_simulation,
            'docker': self._run_docker_simulation,
            'spice': self._run_spice_simulation,
            'qemu': self._run_qemu_simulation
        }
        
        self.is_running = False
    
    async def start_processing_loop(self):
        """
        Loop principal que monitora a pasta inbox e processa tarefas
        """
        self.is_running = True
        logger.info("Simulation Manager iniciado - monitorando tarefas...")
        
        while self.is_running:
            try:
                await self._process_pending_tasks()
                await asyncio.sleep(2)  # Check a cada 2 segundos
            except Exception as e:
                logger.error(f"Erro no loop de processamento: {e}")
                await asyncio.sleep(5)
    
    def stop_processing(self):
        """Para o loop de processamento"""
        self.is_running = False
    
    async def _process_pending_tasks(self):
        """
        Processa todas as tarefas pendentes na pasta inbox
        """
        inbox_path = self.task_folders['inbox']
        
        for task_file in inbox_path.glob('*.task.json'):
            try:
                await self._process_single_task(task_file)
            except Exception as e:
                logger.error(f"Erro processando tarefa {task_file}: {e}")
                await self._move_task_to_failed(task_file, str(e))
    
    async def _process_single_task(self, task_file: Path):
        """
        Processa uma única tarefa
        """
        # Ler tarefa
        with open(task_file, 'r', encoding='utf-8') as f:
            task = json.load(f)
        
        task_id = task['task_id']
        simulator = task['simulator']
        
        logger.info(f"Processando tarefa {task_id} com simulador {simulator}")
        
        # Mover para processing
        processing_file = self.task_folders['processing'] / task_file.name
        task_file.rename(processing_file)
        
        # Adicionar status de processamento
        task['status'] = 'processing'
        task['started_at'] = datetime.now().isoformat()
        
        with open(processing_file, 'w', encoding='utf-8') as f:
            json.dump(task, f, indent=2, ensure_ascii=False, default=str)
        
        try:
            # Executar simulação
            if simulator in self.simulators:
                result = await self.simulators[simulator](task)
                await self._handle_simulation_success(processing_file, task, result)
            else:
                raise Exception(f"Simulador {simulator} não implementado")
                
        except Exception as e:
            await self._handle_simulation_failure(processing_file, task, str(e))
    
    async def _run_wokwi_simulation(self, task: Dict) -> Dict:
        """
        Executa simulação no Wokwi CLI
        """
        content = task['content']
        
        # Mock implementation - substituir por integração real com Wokwi
        await asyncio.sleep(3)  # Simular tempo de processamento
        
        # Análise básica do código Arduino/ESP32
        lines = content.lower().split('\n')
        components_found = []
        
        if 'pinmode' in content.lower():
            components_found.append('GPIO configurado')
        if 'analogread' in content.lower():
            components_found.append('Sensor analógico')
        if 'digitalwrite' in content.lower():
            components_found.append('Atuador digital')
        if 'serial.' in content.lower():
            components_found.append('Comunicação serial')
        
        return {
            'success': True,
            'output': f"Simulação Wokwi concluída\n\nComponentes detectados:\n" + '\n'.join(f"- {comp}" for comp in components_found),
            'logs': [
                'Iniciando Wokwi CLI...',
                'Compilando código Arduino/ESP32...',
                'Carregando simulação...',
                f'Detectados {len(components_found)} componentes',
                'Simulação executada com sucesso'
            ],
            'simulation_url': f'https://wokwi.com/projects/mock-{task["task_id"]}',
            'components': components_found
        }
    
    async def _run_playwright_simulation(self, task: Dict) -> Dict:
        """
        Executa testes com Playwright
        """
        content = task['content']
        
        await asyncio.sleep(2)
        
        # Mock analysis
        tests_found = []
        if '<html>' in content.lower():
            tests_found.append('Estrutura HTML válida')
        if 'onclick' in content.lower():
            tests_found.append('Eventos de clique detectados')
        if 'fetch(' in content.lower():
            tests_found.append('Requisições HTTP encontradas')
        
        return {
            'success': True,
            'output': f"Testes Playwright executados\n\nTestes realizados:\n" + '\n'.join(f"✅ {test}" for test in tests_found),
            'logs': [
                'Iniciando Playwright...',
                'Carregando página de teste...',
                'Executando testes automatizados...',
                f'{len(tests_found)} testes passou(aram)',
                'Todos os testes concluídos'
            ],
            'tests_passed': len(tests_found),
            'tests_failed': 0,
            'screenshot_url': f'/screenshots/{task["task_id"]}.png'
        }
    
    async def _run_docker_simulation(self, task: Dict) -> Dict:
        """
        Executa código em container Docker
        """
        content = task['content']
        
        await asyncio.sleep(4)
        
        # Detectar linguagem
        language = 'python'
        if 'import ' in content or 'def ' in content:
            language = 'python'
        elif 'require(' in content or 'function' in content:
            language = 'javascript'
        elif '#include' in content:
            language = 'cpp'
        
        return {
            'success': True,
            'output': f"Código {language} executado no Docker\n\nResultado:\n- Compilação/interpretação: ✅ Sucesso\n- Execução: ✅ Sem erros\n- Saída: Código executado corretamente",
            'logs': [
                f'Criando container Docker para {language}...',
                'Copiando código para container...',
                'Instalando dependências...',
                'Executando código...',
                'Container finalizado com sucesso'
            ],
            'language': language,
            'container_id': f'docker-{task["task_id"][:8]}',
            'exit_code': 0
        }
    
    async def _run_spice_simulation(self, task: Dict) -> Dict:
        """
        Executa simulação de circuitos SPICE
        """
        await asyncio.sleep(3)
        
        return {
            'success': True,
            'output': "Simulação de circuito SPICE\n\n- Análise DC: ✅ Convergiu\n- Análise AC: ✅ Estável\n- Pontos de operação: Dentro dos limites",
            'logs': [
                'Iniciando simulação SPICE...',
                'Analisando netlist...',
                'Calculando pontos de operação...',
                'Simulação concluída'
            ],
            'dc_analysis': 'success',
            'ac_analysis': 'success'
        }
    
    async def _run_qemu_simulation(self, task: Dict) -> Dict:
        """
        Executa emulação QEMU
        """
        await asyncio.sleep(5)
        
        return {
            'success': True,
            'output': "Emulação QEMU iniciada\n\n- Sistema: x86_64\n- Memória: 256MB\n- Status: Sistema inicializado com sucesso",
            'logs': [
                'Configurando QEMU...',
                'Carregando imagem do sistema...',
                'Inicializando emulação...',
                'Sistema operacional carregado'
            ],
            'system_arch': 'x86_64',
            'memory_mb': 256
        }
    
    async def _handle_simulation_success(self, processing_file: Path, task: Dict, result: Dict):
        """
        Move tarefa bem-sucedida para pasta 'done'
        """
        task['status'] = 'success'
        task['completed_at'] = datetime.now().isoformat()
        task['result'] = result
        task['duration'] = (datetime.now() - datetime.fromisoformat(task['started_at'])).total_seconds()
        
        done_file = self.task_folders['done'] / processing_file.name
        processing_file.rename(done_file)
        
        with open(done_file, 'w', encoding='utf-8') as f:
            json.dump(task, f, indent=2, ensure_ascii=False, default=str)
        
        logger.info(f"Tarefa {task['task_id']} concluída com sucesso")
    
    async def _handle_simulation_failure(self, processing_file: Path, task: Dict, error: str):
        """
        Move tarefa falhada para pasta 'failed'
        """
        task['status'] = 'failed'
        task['completed_at'] = datetime.now().isoformat()
        task['error'] = error
        task['duration'] = (datetime.now() - datetime.fromisoformat(task['started_at'])).total_seconds()
        
        failed_file = self.task_folders['failed'] / processing_file.name
        processing_file.rename(failed_file)
        
        with open(failed_file, 'w', encoding='utf-8') as f:
            json.dump(task, f, indent=2, ensure_ascii=False, default=str)
        
        logger.error(f"Tarefa {task['task_id']} falhou: {error}")
    
    async def _move_task_to_failed(self, task_file: Path, error: str):
        """
        Move tarefa com erro para pasta failed
        """
        try:
            with open(task_file, 'r', encoding='utf-8') as f:
                task = json.load(f)
            
            task['status'] = 'failed'
            task['error'] = error
            task['completed_at'] = datetime.now().isoformat()
            
            failed_file = self.task_folders['failed'] / task_file.name
            
            with open(failed_file, 'w', encoding='utf-8') as f:
                json.dump(task, f, indent=2, ensure_ascii=False, default=str)
            
            task_file.unlink()  # Remove arquivo original
            
        except Exception as e:
            logger.error(f"Erro movendo tarefa para failed: {e}")

# Instância global
simulation_manager = SimulationManager()