param(
    [ValidateSet('preview', 'development')]
    [string]$Profile = 'preview'
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\Use-AndroidTools.ps1"
if (-not (Get-Command eas.cmd -ErrorAction SilentlyContinue)) {
    throw 'EAS CLI doit être installé avant de lancer la compilation Expo.'
}
$biblioRoot = Split-Path $PSScriptRoot -Parent
Push-Location $biblioRoot
try {
    # Limit the upload to this source folder, independently of any parent Git repository.
    $env:EAS_NO_VCS = '1'
    $env:EAS_PROJECT_ROOT = $biblioRoot
    eas.cmd build --platform android --profile $Profile
    if ($LASTEXITCODE -ne 0) { throw "La commande Expo a échoué (code $LASTEXITCODE)." }
} finally {
    Pop-Location
}
