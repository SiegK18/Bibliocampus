param(
    [ValidateSet('Debug', 'Release')]
    [string]$Variant = 'Release'
)
$ErrorActionPreference = 'Stop'
. "$PSScriptRoot\Use-AndroidTools.ps1"
$biblioRoot = Split-Path $PSScriptRoot -Parent
Push-Location $biblioRoot
try {
    $env:NODE_ENV = if ($Variant -eq 'Release') { 'production' } else { 'development' }
    & '.\android\gradlew.bat' -p android ":app:assemble$Variant" '-PreactNativeArchitectures=armeabi-v7a,arm64-v8a' --console=plain --max-workers=4
    if ($LASTEXITCODE -ne 0) { throw "La compilation Android a échoué (code $LASTEXITCODE)." }
    $biblioVariantFolder = $Variant.ToLowerInvariant()
    Write-Host "APK : $biblioRoot\android\app\build\outputs\apk\$biblioVariantFolder\app-$biblioVariantFolder.apk"
} finally {
    Pop-Location
}
