# Run from PowerShell with: . .\scripts\Use-AndroidTools.ps1
$biblioTools = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'Codex\toolchains'
$biblioNode = Join-Path $biblioTools 'node-v22.23.5-win-x64'
$biblioJava = Join-Path $biblioTools 'jdk-17.0.21.1+2'
$biblioSdk = Join-Path $biblioTools 'android-sdk'
foreach ($biblioRequired in @("$biblioNode\node.exe", "$biblioNode\npm.cmd", "$biblioJava\bin\java.exe", "$biblioSdk\platform-tools\adb.exe")) {
    if (-not (Test-Path -LiteralPath $biblioRequired)) {
        throw "Outil local introuvable : $biblioRequired"
    }
}
$env:JAVA_HOME = $biblioJava
$env:ANDROID_HOME = $biblioSdk
$env:ANDROID_SDK_ROOT = $biblioSdk
$env:GRADLE_USER_HOME = Join-Path $biblioTools 'gradle'
$env:PATH = "$biblioNode;$biblioJava\bin;$biblioSdk\platform-tools;$biblioSdk\emulator;$env:PATH"
if (Test-Path -LiteralPath "$biblioTools\eas-cli\node_modules\.bin\eas.cmd") {
    $env:PATH = "$biblioTools\eas-cli\node_modules\.bin;$env:PATH"
}
Write-Host 'Outils Biblio Campus disponibles pour cette session PowerShell.'
