@echo off
:: Linea magica para situarse en la carpeta correcta
cd /d "%~dp0"

title Robu_clean-pc TOTAL Platinum
color 0C

echo ========================================================
echo.
echo    ROBU_CLEAN-PC: SÑOR TRAGABUCHES PLATINUM EDITION
echo.
echo ========================================================
echo [!] MODO ADMINISTRADOR ACTIVADO
echo.

echo [+] Sincronizando dependencias en %~dp0...
call npm.cmd install --no-audit --no-fund
cd client
call npm.cmd install --no-audit --no-fund
cd ..

echo.
echo [+] Sincronizando Nucleos del Sistema...
start /b cmd /c "node server/index.js"

echo.
echo [+] Desplegando Consola de Mando...
cd client
call npx.cmd vite --host

pause
