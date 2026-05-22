@echo off
REM Setup script for Gemini Live API Interview Agent (Windows)

echo ========================================
echo 🎤 Gemini Live API - Interview Agent Setup
echo ========================================
echo.

REM Check Python installation
echo Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found!
    echo.
    echo Please install Python 3.10 or higher:
    echo   Download from: https://www.python.org/downloads/
    echo   Or use: winget install Python.Python.3.12
    pause
    exit /b 1
)

for /f "tokens=2" %%i in ('python --version 2^>^&1') do set PYTHON_VERSION=%%i
echo ✅ Python found: %PYTHON_VERSION%

REM Install Gemini Live dependencies
echo.
echo Installing Gemini Live API dependencies...
echo This may take a few minutes...
echo.

python -m pip install google-genai opencv-python pyaudio pillow mss

if %errorlevel% neq 0 (
    echo.
    echo ❌ Failed to install dependencies
    echo.
    echo Common issues:
    echo   - PyAudio: May need Visual C++ Build Tools
    echo   - OpenCV: Should install automatically
    echo.
    echo Try: pip install --user google-genai opencv-python pyaudio pillow mss
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed successfully!

REM Check Gemini API key
echo.
echo Checking Gemini API key...
if exist .env.local (
    findstr /C:"GEMINI_API_KEY=" .env.local >nul
    if %errorlevel% equ 0 (
        echo ✅ GEMINI_API_KEY found in .env.local
    ) else (
        echo ⚠️  GEMINI_API_KEY not found in .env.local
        echo    Add your key: GEMINI_API_KEY="your_key_here"
        echo    Get it from: https://aistudio.google.com/apikey
    )
) else (
    echo ⚠️  .env.local not found
    echo    Create it and add: GEMINI_API_KEY="your_key_here"
    echo    Get it from: https://aistudio.google.com/apikey
)

REM Test Gemini Live script
echo.
echo Testing Gemini Live script...
python -c "import google.genai; print('✅ google-genai imported successfully')" 2>nul
if %errorlevel% equ 0 (
    echo ✅ Gemini Live API ready!
) else (
    echo ⚠️  Could not import google-genai
    echo    Try: pip install --upgrade google-genai
)

echo.
echo ========================================
echo Setup complete! 🚀
echo.
echo Next steps:
echo   1. Make sure your Gemini API key is in .env.local
echo   2. Start dev server: npm run dev
echo   3. Open: http://localhost:3003/grooming
echo   4. Click 'Execute Synapse' and start talking!
echo.
echo Note: Gemini Live API provides:
echo   ✅ Real-time bidirectional audio
echo   ✅ Lower latency than old system
echo   ✅ Better voice quality
echo   ✅ Automatic speech detection
echo.
pause
