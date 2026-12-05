# Builds the full release APK (all lessons, papers and games) as dist-apk\ICSE-Refresher-<version>.apk.
# Run from PowerShell in the project folder. Uses the short copy E:\mi because of the Windows path-length limit.
$proj = Split-Path -Parent $PSScriptRoot
$version = (Get-Content "$proj\app.json" -Raw | ConvertFrom-Json).expo.version
Set-Location $proj

node scripts/sync-data.js                                   # bundle the current ../app content
# node_modules is mirrored on its own: excluding folders named 'android' there would break the Expo config plugins.
robocopy "$proj\node_modules" E:\mi\node_modules /MIR /MT:32 /NFL /NDL /NJH /NJS /NP | Out-Null
robocopy $proj E:\mi /MIR /XD node_modules dist-apk .git .expo /NFL /NDL /NJH /NJS | Out-Null
Remove-Item -Recurse -Force E:\mi\android -ErrorAction SilentlyContinue
$env:ICSE_CMAKE_DIR = 'E:/ci'; $env:JAVA_HOME = 'E:\Android Studio\jbr'
Set-Location E:\mi
npx expo prebuild --platform android --no-install
Set-Location E:\mi\android
.\gradlew.bat assembleRelease --no-daemon

$apk = Get-ChildItem E:\mi\android\app\build\outputs\apk\release\*.apk | Select-Object -First 1
New-Item -ItemType Directory -Force "$proj\dist-apk" | Out-Null
Copy-Item $apk.FullName "$proj\dist-apk\ICSE-Refresher-$version.apk" -Force
Write-Host "Built dist-apk\ICSE-Refresher-$version.apk"
