# Builds the demo APK (first two lessons of each subject active, a separate app "ICSE Refresher Demo").
# Run from PowerShell in the project folder. Uses the short copy E:\mi because of the Windows path-length limit.
$proj = Split-Path -Parent $PSScriptRoot
$version = (Get-Content "$proj\app.json" -Raw | ConvertFrom-Json).expo.version
Set-Location $proj

$env:ICSE_DEMO = '1'; node scripts/sync-data.js            # bundle only the active lessons
robocopy "$proj\node_modules" E:\mi\node_modules /MIR /MT:32 /NFL /NDL /NJH /NJS /NP | Out-Null
robocopy $proj E:\mi /MIR /XD node_modules dist-apk .git .expo /NFL /NDL /NJH /NJS | Out-Null
Remove-Item Env:\ICSE_DEMO; node scripts/sync-data.js        # put the full content back in the project

Remove-Item -Recurse -Force E:\mi\android -ErrorAction SilentlyContinue
$env:EXPO_PUBLIC_DEMO = '1'; $env:ICSE_CMAKE_DIR = 'E:/ci'; $env:JAVA_HOME = 'E:\Android Studio\jbr'
Set-Location E:\mi
npx expo prebuild --platform android --no-install
Set-Location E:\mi\android
.\gradlew.bat assembleRelease --no-daemon
Remove-Item Env:\EXPO_PUBLIC_DEMO

$apk = Get-ChildItem E:\mi\android\app\build\outputs\apk\release\*.apk | Select-Object -First 1
New-Item -ItemType Directory -Force "$proj\dist-apk" | Out-Null
Copy-Item $apk.FullName "$proj\dist-apk\ICSE-Refresher-Demo-$version.apk" -Force
Write-Host "Built dist-apk\ICSE-Refresher-Demo-$version.apk"
