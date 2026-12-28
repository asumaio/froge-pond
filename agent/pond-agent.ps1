# Avisa o site que o PC esta ligado e qual a musica do YT Music.
# Correr com o Windows PowerShell:  powershell -ExecutionPolicy Bypass -File agent\pond-agent.ps1
# Usar -DryRun para ver o que seria enviado, sem enviar nada.
param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\media.ps1"

$config = Get-Content "$PSScriptRoot\config.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$token = if ($config.token) { $config.token } else { (Get-Content (Join-Path $PSScriptRoot $config.tokenFile) -Raw).Trim() }
# fora do proprio PC o segredo so viaja por HTTPS
if ($config.url -notmatch '^(https://|http://(localhost|127\.0\.0\.1)(:|/|$))') { throw "Usa um endereco https:// em config.json" }

$lastBody = $null
$lastSent = [datetime]::MinValue
while ($true) {
    try {
        # so as apps da lista: tudo o resto (outros separadores, videos) nunca sai do PC
        $song = Get-MediaSessions | Where-Object { $_.Playing -and $_.Title -and $config.apps -contains $_.App } | Select-Object -First 1
        $music = if ($song) { @{ title = $song.Title; artist = $song.Artist } } else { $null }
        $body = @{ music = $music } | ConvertTo-Json -Compress

        # envia quando muda, e de 30 em 30 segundos para dizer "continuo ligado"
        if ($body -ne $lastBody -or ((Get-Date) - $lastSent).TotalSeconds -ge 30) {
            if ($DryRun) { $body }
            else {
                Invoke-RestMethod -Uri "$($config.url)/api/status" -Method Post -TimeoutSec 10 `
                    -Headers @{ Authorization = "Bearer $token" } -ContentType 'application/json; charset=utf-8' `
                    -Body ([System.Text.Encoding]::UTF8.GetBytes($body)) | Out-Null
            }
            $lastBody = $body
            $lastSent = Get-Date
        }
    } catch {
        Write-Warning $_.Exception.Message
    }
    Start-Sleep -Seconds 10
}
