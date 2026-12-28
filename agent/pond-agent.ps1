# Tells the site that the PC is on and which YT Music song is playing.
# Run with Windows PowerShell:  powershell -ExecutionPolicy Bypass -File agent\pond-agent.ps1
# Use -DryRun to see what would be sent, without sending anything.
param([switch]$DryRun)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\media.ps1"

$config = Get-Content "$PSScriptRoot\config.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$token = if ($config.token) { $config.token } else { (Get-Content (Join-Path $PSScriptRoot $config.tokenFile) -Raw).Trim() }
# outside this PC the token only travels over HTTPS
if ($config.url -notmatch '^(https://|http://(localhost|127\.0\.0\.1)(:|/|$))') { throw "Use an https:// address in config.json" }

$lastBody = $null
$lastSent = [datetime]::MinValue
while ($true) {
    try {
        # only the listed apps: everything else (other tabs, videos) never leaves the PC
        $song = Get-MediaSessions | Where-Object { $_.Playing -and $_.Title -and $config.apps -contains $_.App } | Select-Object -First 1
        $music = if ($song) { @{ title = $song.Title; artist = $song.Artist } } else { $null }
        $body = @{ music = $music } | ConvertTo-Json -Compress

        # send on change, and every 30 seconds to say "still here"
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
