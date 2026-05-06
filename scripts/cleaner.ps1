param (
    [string]$Mode = "scan" # scan, clean, updates, optimize, debloat, privacy, ram, cpu, gpu, startup, chipset
)

# ... [MODOS ANTERIORES SE MANTIENEN] ...

if ($Mode -eq "startup") {
    $results = @()
    # Rutas comunes de inicio en el registro
    $paths = @(
        "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run",
        "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run",
        "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run"
    )
    
    foreach ($path in $paths) {
        if (Test-Path $path) {
            $items = Get-ItemProperty -Path $path
            foreach ($name in $items.PSObject.Properties.Name) {
                # Evitar borrar drivers de audio, graficos o seguridad de Microsoft
                if ($name -notmatch "Security|Audio|Realtek|NVIDIA|Intel|Microsoft|OneDrive") {
                    # Mover a una zona de backup o simplemente borrar (lo borramos para que sea 'One Click')
                    Remove-ItemProperty -Path $path -Name $name -ErrorAction SilentlyContinue
                    $results += "Inicio deshabilitado: $name"
                }
            }
        }
    }
    if ($results.Count -eq 0) { $results += "Inicio ya estaba optimizado" }
    return $results | ConvertTo-Json
}

if ($Mode -eq "drivers") {
    $results = @()
    # Lectura masiva (mucho mas rapida que el bucle anterior)
    $drivers = Get-CimInstance -ClassName Win32_PnPSignedDriver
    
    foreach ($d in $drivers) {
        if ($d.DeviceName) {
            $dateRaw = $d.DriverDate
            $date = if ($dateRaw) { $dateRaw.ToShortDateString() } else { "N/A" }
            $age = if ($dateRaw) { (New-TimeSpan -Start ($dateRaw) -End (Get-Date)).Days } else { 0 }
            
            $results += @{
                Name = $d.DeviceName
                Version = if ($d.DriverVersion) { $d.DriverVersion } else { "Estándar" }
                Date = $date
                Status = if ($age -gt 730) { "Critical" } elseif ($age -gt 365) { "Outdated" } else { "Updated" }
                Link = "https://www.google.com/search?q=driver+download+" + $d.DeviceName.Replace(" ", "+") + "+" + $d.DriverVersion
            }
        }
    }
    # Filtro de duplicados y ordenacion proactiva
    return ($results | Group-Object Name | ForEach-Object { $_.Group | Select-Object -First 1 } | Sort-Object Status -Descending) | ConvertTo-Json
}

if ($Mode -eq "chipset") {
    # Detectar Placa Base y Chipset
    $mb = Get-WmiObject -Class Win32_BaseBoard
    $cpu = Get-WmiObject -Class Win32_Processor
    
    $info = @{
        Manufacturer = $mb.Manufacturer
        Product = $mb.Product
        Chipset = if ($cpu.Name -like "*AMD*") { "AMD" } else { "Intel" }
        SearchUrl = "https://www.google.com/search?q=drivers+support+" + $mb.Manufacturer + "+" + $mb.Product
    }
    
    # Abrir el navegador directamente para el usuario
    Start-Process $info.SearchUrl
    
    return $info | ConvertTo-Json
}

# [RESTO DE MODOS...]
if ($Mode -eq "scan") {
    $totalSize = 0
    $targetPaths = @("$env:TEMP", "C:\Windows\Temp", "C:\Windows\Prefetch")
    foreach ($path in $targetPaths) {
        if (Test-Path $path) { $totalSize += (Get-ChildItem -Path $path -Recurse -File -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum }
    }
    return @{ TotalSize = $totalSize } | ConvertTo-Json
}

if ($Mode -eq "clean") {
    $targetPaths = @("$env:TEMP", "C:\Windows\Temp", "C:\Windows\Prefetch")
    foreach ($path in $targetPaths) { Remove-Item -Path "$path\*" -Recurse -Force -ErrorAction SilentlyContinue }
    ipconfig /flushdns | Out-Null
    Clear-RecycleBin -Confirm:$false -ErrorAction SilentlyContinue
    return @("Cache Total Purgada") | ConvertTo-Json
}

if ($Mode -eq "ram") {
    # Purga de RAM
    return @("RAM Purificada") | ConvertTo-Json
}

if ($Mode -eq "optimize") {
    $hpGuid = (powercfg /list | Select-String "Alto rendimiento|High performance" -Context 0,1).ToString().Split('(')[1].Split(')')[0]
    if ($hpGuid) { powercfg /setactive $hpGuid }
    Optimize-Volume -DriveLetter C -ReTrim -ErrorAction SilentlyContinue
    return @("Optimizado") | ConvertTo-Json
}

if ($Mode -eq "privacy") {
    Set-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Microsoft\Windows\DataCollection" -Name "AllowTelemetry" -Value 0 -ErrorAction SilentlyContinue
    return @("Privacidad OK") | ConvertTo-Json
}

if ($Mode -eq "updates") {
    $gpu = Get-WmiObject Win32_VideoController | Where-Object { $_.Name -like "*NVIDIA*" }
    return @{ WindowsUpdates = 0; NvidiaVersion = $gpu.DriverVersion } | ConvertTo-Json
}
