@echo off
echo Iniciando backend do MyRustServer Website...
cd backend
python -m uvicorn server:app --host 0.0.0.0 --port 8001 --reload
pause
