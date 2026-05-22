@echo off
REM Setup script for Mirai Interview Agent Voice System (Windows)

echo ========================================
echo 🎤 Mirai Interview Agent - Voice Setup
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

REM Install dependencies
echo.
echo Installing Python dependencies...
python -m pip install -r requirements.txt

if %errorlevel% neq 0 (
    echo.
    echo ❌ Failed to install dependencies
    echo    Try: pip install --user -r requirements.txt
    pause
    exit /b 1
)

echo.
echo ✅ Dependencies installed successfully!

REM Check Groq API key
echo.
echo Checking Groq API key...
if exist .env.local (
    findstr /C:"GROQ_API_KEY=" .env.local >nul
    if %errorlevel% equ 0 (
        echo ✅ GROQ_API_KEY found in .env.local
    ) else (
        echo ⚠️  GROQ_API_KEY not found in .env.local
        echo    Add your key: GROQ_API_KEY="your_key_here"
    )
) else (
    echo ⚠️  .env.local not found
    echo    Create it and add: GROQ_API_KEY="your_key_here"
)

REM Test voice script
echo.
echo Testing voice script...
echo {"prompt":"You are a test","input":"Hello","persona":"architect"} | python src/scripts/cosy_reply.py > voice_test.json 2>&1

if %errorlevel% equ 0 (
    findstr /C:"text" voice_test.json >nul
    if %errorlevel% equ 0 (
        echo ✅ Voice script working!
        echo.
        echo Response preview:
        type voice_test.json | more
    ) else (
        echo ⚠️  Voice script returned unexpected output
        type voice_test.json
    )
) else (
    echo ❌ Voice script failed
    echo.
    echo Error output:
    type voice_test.json
)

del voice_test.json 2>nul

echo.
echo ========================================
echo Setup complete! 🚀
echo.
echo Next steps:
echo   1. Start dev server: npm run dev
echo   2. Open: http://localhost:3000/grooming
echo   3. Click 'Execute Synapse' to start interview
echo   4. Try both text and voice input!
echo.
pause
