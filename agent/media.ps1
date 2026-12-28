# Lê o que o Windows diz que está a tocar (precisa do Windows PowerShell 5.1: powershell.exe).
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]

$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1

function Wait-WinRt($operation, [type]$type) {
    $task = $asTask.MakeGenericMethod($type).Invoke($null, @($operation))
    if (-not $task.Wait(5000)) { throw "o Windows não respondeu a tempo" }
    $task.Result
}

$script:manager = Wait-WinRt ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

function Get-MediaSessions {
    foreach ($s in $script:manager.GetSessions()) {
        try {
            $p = Wait-WinRt ($s.TryGetMediaPropertiesAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties])
            [pscustomobject]@{
                App     = $s.SourceAppUserModelId
                Playing = "$($s.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing'
                Title   = $p.Title
                Artist  = $p.Artist
                Album   = $p.AlbumTitle
            }
        } catch { Write-Verbose $_ }
    }
}
