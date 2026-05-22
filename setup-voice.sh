#!/bin/bash
# Setup script for Mirai Interview Agent Voice System

echo "🎤 Mirai Interview Agent - Voice Setup"
echo "======================================"
echo ""

# Check Python version
echo "Checking Python installation..."
if command -v python3 &> /dev/null; then
    PYTHON_VERSION=$(python3 --version 2>&1 | awk '{print $2}')
    echo "✅ Python found: $PYTHON_VERSION"
    PYTHON_CMD="python3"
elif command -v python &> /dev/null; then
    PYTHON_VERSION=$(python --version 2>&1 | awk '{print $2}')
    echo "✅ Python found: $PYTHON_VERSION"
    PYTHON_CMD="python"
else
    echo "❌ Python not found!"
    echo ""
    echo "Please install Python 3.10 or higher:"
    echo "  - macOS: brew install python3"
    echo "  - Ubuntu: sudo apt install python3"
    echo "  - Windows: Download from python.org"
    exit 1
fi

# Check Python version is 3.10+
MAJOR=$(echo $PYTHON_VERSION | cut -d. -f1)
MINOR=$(echo $PYTHON_VERSION | cut -d. -f2)

if [ "$MAJOR" -lt 3 ] || ([ "$MAJOR" -eq 3 ] && [ "$MINOR" -lt 10 ]); then
    echo "⚠️  Python $PYTHON_VERSION detected. Python 3.10+ recommended."
    echo "   Voice features may not work correctly."
    echo ""
fi

# Install dependencies
echo ""
echo "Installing Python dependencies..."
$PYTHON_CMD -m pip install -r requirements.txt

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Dependencies installed successfully!"
else
    echo ""
    echo "❌ Failed to install dependencies"
    echo "   Try: pip install --user -r requirements.txt"
    exit 1
fi

# Test Groq API key
echo ""
echo "Checking Groq API key..."
if [ -f .env.local ]; then
    if grep -q "GROQ_API_KEY=" .env.local; then
        echo "✅ GROQ_API_KEY found in .env.local"
    else
        echo "⚠️  GROQ_API_KEY not found in .env.local"
        echo "   Add your key: GROQ_API_KEY=\"your_key_here\""
    fi
else
    echo "⚠️  .env.local not found"
    echo "   Create it and add: GROQ_API_KEY=\"your_key_here\""
fi

# Test voice script
echo ""
echo "Testing voice script..."
echo '{"prompt":"You are a test","input":"Hello","persona":"architect"}' | $PYTHON_CMD src/scripts/cosy_reply.py > /tmp/voice_test.json 2>&1

if [ $? -eq 0 ]; then
    if grep -q "text" /tmp/voice_test.json; then
        echo "✅ Voice script working!"
        echo ""
        echo "Response preview:"
        cat /tmp/voice_test.json | head -c 200
        echo "..."
    else
        echo "⚠️  Voice script returned unexpected output"
        cat /tmp/voice_test.json
    fi
else
    echo "❌ Voice script failed"
    echo ""
    echo "Error output:"
    cat /tmp/voice_test.json
fi

echo ""
echo "======================================"
echo "Setup complete! 🚀"
echo ""
echo "Next steps:"
echo "  1. Start dev server: npm run dev"
echo "  2. Open: http://localhost:3000/grooming"
echo "  3. Click 'Execute Synapse' to start interview"
echo "  4. Try both text and voice input!"
echo ""
