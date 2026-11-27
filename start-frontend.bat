@echo off
title Lead Management - React Frontend
cd frontend
if not exist node_modules (
    echo Installing dependencies...
    call npm install
)
echo Starting React Vite Frontend on http://127.0.0.1:5173 ...
call npm run dev
pause
