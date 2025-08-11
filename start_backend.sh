#!/bin/bash
echo "Iniciando backend do MyRustServer Website..."
cd backend
source venv/bin/activate
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload
