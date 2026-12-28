# Starts the script (hidden) when you log in to Windows. Run it yourself, after publishing the site.
# To undo:  powershell -ExecutionPolicy Bypass -File agent\install.ps1 -Remove
param([switch]$Remove)
$link = Join-Path ([Environment]::GetFolderPath('Startup')) 'froge-pond-agent.lnk'
if ($Remove) {
    if (Test-Path $link) { Remove-Item $link }
    "Autostart removed."
    return
}
$shortcut = (New-Object -ComObject WScript.Shell).CreateShortcut($link)
$shortcut.TargetPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$shortcut.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$PSScriptRoot\pond-agent.ps1`""
$shortcut.WorkingDirectory = $PSScriptRoot
$shortcut.WindowStyle = 7
$shortcut.Save()
"The script will now start with Windows."
