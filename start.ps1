# Start Backend
Write-Host "Iniciando servidor de Robu_clean-pc..." -ForegroundColor Cyan
Start-Process cmd -ArgumentList "/c node server/index.js" -NoNewWindow

# Start Frontend
Write-Host "Iniciando interfaz de Robu_clean-pc..." -ForegroundColor Green
cd client
cmd /c npm run dev
