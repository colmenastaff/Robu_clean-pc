@echo off
title Robu_clean-pc DEBUG
echo Ejecutando diagnostico... > debug_log.txt
echo.
echo [1] Verificando Node.js... >> debug_log.txt
node -v >> debug_log.txt 2>&1
echo [2] Verificando NPM... >> debug_log.txt
npm -v >> debug_log.txt 2>&1
echo [3] Intentando instalacion... >> debug_log.txt
npm install >> debug_log.txt 2>&1
echo.
echo Diagnostico completado. Revisa el archivo debug_log.txt
pause
