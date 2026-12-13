@echo off
cd /d "%~dp0"
set ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe
echo.
echo  1. Connect the Android phone by USB cable (USB debugging must be on).
echo  2. Accept "Allow USB debugging?" on the phone if it asks.
echo.
"%ADB%" wait-for-device
"%ADB%" reverse tcp:8000 tcp:8000
if errorlevel 1 (
  echo Could not connect to the phone. Check the cable and USB debugging, then run this again.
  pause
  exit /b 1
)
echo  Phone connected. On the phone, open Chrome and go to:
echo.
echo      http://localhost:8000/?app=1
echo.
echo  Then Chrome menu (three dots) ^> "Add to Home screen" ^> Install.
echo  Keep this window open while installing or updating. Close it to stop.
echo.
"%ADB%" shell am start -a android.intent.action.VIEW -d "http://localhost:8000/?app=1" com.android.chrome >nul 2>&1
python -m http.server 8000 --bind 127.0.0.1
