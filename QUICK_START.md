# Interview Agent - Quick Start Guide

## 🚀 Start Using It NOW (2 minutes)

### Step 1: Start the Server
```bash
npm run dev
```

### Step 2: Open the Interview Page
```
http://localhost:3003/grooming
```

### Step 3: Use It!
1. Click the microphone button 🎤
2. Speak your question
3. AI responds with voice 🔊

**That's it!** The current system (Groq + Edge TTS) is working.

---

## 🔧 If Voice Doesn't Work

### Check Browser Console
1. Press `F12` to open DevTools
2. Click "Console" tab
3. Look for errors in red

### Common Issues & Fixes

#### Issue: "Microphone permission denied"
**Fix**: Click the 🔒 icon in address bar → Allow microphone

#### Issue: "No audio playing"
**Fix**: 
- Check volume is not muted
- Try different browser (Chrome works best)
- Check console for audio errors

#### Issue: "Microphone button disabled"
**Fix**: Already fixed! Just refresh the page

---

## 🎯 What Works Right Now

✅ **Text Mode**: Type and get AI responses
✅ **Voice Input**: Speak and AI hears you
✅ **Voice Output**: AI speaks back to you
✅ **Different Personas**: Architect, Coach, Peer
✅ **Real-time Transcription**: See what you said

---

## 🔮 Future Upgrade: Gemini Live API

**Status**: Code ready, waiting for billing to be enabled

**When enabled, you'll get**:
- ⚡ <1 second latency (vs current 2-5s)
- 🎙️ Can interrupt AI mid-speech
- 🎵 Better voice quality
- 📹 Camera support

**To enable**:
1. Go to https://console.cloud.google.com/billing
2. Enable billing
3. Run: `python test_gemini_live.py`
4. If it works, integrate into web app

---

## 📝 Quick Commands

### Test Everything
```bash
# Test standard Gemini API
python test_standard_gemini.py

# Test Live API (needs billing)
python test_gemini_live.py

# Start web app
npm run dev
```

### Check Logs
```bash
# Browser: Press F12 → Console tab
# Server: Check terminal where npm run dev is running
```

---

## 🆘 Need Help?

1. **Check**: `FINAL_STATUS_AND_NEXT_STEPS.md` for detailed info
2. **Check**: Browser console (F12) for errors
3. **Check**: Server terminal for backend errors

---

## 🎉 You're All Set!

The interview agent is working. Just visit:
```
http://localhost:3003/grooming
```

And start interviewing! 🚀
