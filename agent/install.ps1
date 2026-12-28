# Faz o script arrancar (escondido) quando entras no Windows. Corre-o tu, depois de publicar o site.
# Para desfazer:  powershell -ExecutionPolicy Bypass -File agent\install.ps1 -Remove
param([switch]$Remove)
$link = Join-Path ([Environment]::GetFolderPath('Startup')) 'froge-pond-agent.lnk'
if ($Remove) {
    if (Test-Path $link) { Remove-Item $link }
    "Arranque automatico removido."
    return
}
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
$shortcut.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$shortcut.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$PSScriptRoot\pond-agent.ps1`""
$shortcut.WorkingDirectory = $PSScriptRoot
$shortcut.WindowStyle = 7
$shortcut.Save()
"O script passa a arrancar com o Windows."
