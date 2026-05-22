# 🎤 Voice Troubleshooting Guide

## Issues Fixed

### 1. ✅ Microphone Button Was Disabled
**Problem**: The microphone button had `disabled` attribute, making it unclickable.

**Fix**: Removed the `disabled` attribute and added proper click handler.

### 2. ✅ Added Better Audio Playback Error Handling
**Problem**: Audio playback failures were silent.

**Fix**: Added alerts and console logs to show when audio is blocked by browser.

### 3. ✅ Added Comprehensive VAD Logging
**Problem**: Hard to debug voice detection issues.

**Fix**: Added detailed console logs throughout the VAD process.

## How Voice Works Now

### Voice Input (Automatic VAD)
1. Click "Execute Synapse" to start session
2. VAD (Voice Activity Detection) is **always active** when session is running
3. Just **speak** - the system automatically detects when you start and stop talking
4. After you stop speaking (950ms silence), it processes your audio
5. You'll see the transcription and hear the AI response

### Voice Output (TTS)
1. After AI generates text response
2. Python script converts it to speech using Edge TTS
3. Audio plays automatically in browser
4. If blocked, you'll see an alert

## Testing Steps

### Step 1: Check Browser Console
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for these logs:

**Good signs:**
```
VAD: Starting capture...
VAD: Requesting microphone access...
VAD: Microphone access granted
VAD: Starting volume monitoring...
```

**When you speak:**
```
VAD: Speech detected, starting recording...
VAD: Silence detected, stopping recording...
VAD: Recording stopped, processing audio...
submitTurn called { userText: "", audioB64: "data:audio/webm;base64..." }
Voice path: sending audio to /api/voice
```

**When AI responds:**
```
Voice API response status: 200
Voice API response data: { hasText: true, hasAudio: true, error: undefined }
Playing audio response...
Audio playback started successfully
```

### Step 2: Test Text Mode First
Before testing voice, make sure text mode works:

1. Type: "What is React?"
2. Press Enter
3. You should see streaming response

**If text doesn't work**, check:
- Browser console for errors
- Network tab for failed requests
- Groq API key in `.env.local`

### Step 3: Test Voice Input
1. Click "Execute Synapse"
2. Select "Audio" mode
3. **Just speak** - don't click anything
4. Watch console for "Speech detected"
5. Stop speaking and wait 1 second
6. Watch console for "Silence detected"

**If VAD doesn't detect speech:**
- Check microphone permissions in browser
- Check console for "Microphone access failed"
- Try speaking louder
- Check microphone is working in system settings

### Step 4: Test Voice Output
1. After AI responds to your voice
2. Check console for "Playing audio response..."
3. Listen for audio

**If no audio plays:**
- Check console for "Audio playback blocked"
- Click anywhere on page to enable audio
- Check browser audio settings
- Check system volume

## Common Issues

### Issue 1: "Microphone access failed"
**Cause**: Browser blocked microphone access

**Solutions**:
1. Click the 🔒 icon in address bar
2. Allow microphone access
3. Refresh page
4. Try again

### Issue 2: "Audio playback blocked by browser"
**Cause**: Browser autoplay policy blocks audio

**Solutions**:
1. Click anywhere on the page first
2. Enable autoplay in browser settings
3. Chrome: Settings → Privacy → Site Settings → Sound → Allow

### Issue 3: VAD not detecting speech
**Cause**: Microphone sensitivity too low or mic not working

**Solutions**:
1. Speak louder and clearer
2. Check microphone in system settings
3. Try different microphone
4. Adjust `speechThreshold` in `useSimpleVAD.ts` (lower = more sensitive)

### Issue 4: Voice response has no audio
**Cause**: Python script failed or TTS error

**Solutions**:
1. Check terminal for Python errors
2. Test Python script directly:
   ```bash
   echo '{"prompt":"test","input":"hello","persona":"architect"}' | python src/scripts/cosy_reply.py
   ```
3. Check if `edge-tts` is installed:
   ```bash
   pip list | grep edge-tts
   ```
4. Reinstall if needed:
   ```bash
   pip install edge-tts
   ```

### Issue 5: Text mode works but voice doesn't
**Cause**: Python environment or dependencies issue

**Solutions**:
1. Check Python version: `python --version` (need 3.10+)
2. Check dependencies: `pip list`
3. Reinstall: `pip install -r requirements.txt`
4. Check terminal for Python errors when voice request is made

## Debug Checklist

### Before Testing
- [ ] Dev server running (http://localhost:3003)
- [ ] Browser console open (F12)
- [ ] Microphone connected and working
- [ ] System audio working
- [ ] Python dependencies installed

### During Testing
- [ ] Click "Execute Synapse"
- [ ] Check console for "VAD: Starting capture..."
- [ ] Check console for "VAD: Microphone access granted"
- [ ] Speak clearly
- [ ] Check console for "VAD: Speech detected"
- [ ] Stop speaking
- [ ] Check console for "VAD: Silence detected"
- [ ] Check console for "Voice API response"
- [ ] Check console for "Playing audio response"
- [ ] Listen for audio

### If Something Fails
1. **Note the exact error message** from console
2. **Check which step failed** (VAD, API, TTS, playback)
3. **Look at terminal** for Python errors
4. **Test components individually**:
   - Text mode (to isolate Groq API)
   - Python script (to isolate voice processing)
   - Browser audio (to isolate playback)

## Advanced Debugging

### Test Python Script Directly
```bash
# Test with text input only
echo '{"prompt":"You are a test","input":"What is 2+2?","persona":"architect"}' | python src/scripts/cosy_reply.py

# Should output JSON with text and audioB64
```

### Test Groq API Directly
```bash
# Test text generation
curl -X POST http://localhost:3003/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}],"model":"llama-3.3-70b-versatile","stream":false}'
```

### Check Microphone in Browser
```javascript
// Run in browser console
navigator.mediaDevices.getUserMedia({ audio: true })
  .then(stream => {
    console.log("Microphone access granted:", stream)
    stream.getTracks().forEach(t => t.stop())
  })
  .catch(err => console.error("Microphone access failed:", err))
```

### Monitor Audio Levels
The VAD logs volume levels. If you see:
- Volume always 0 → Microphone not working
- Volume never exceeds 0.05 → Speak louder or adjust threshold
- Volume detected but no recording → Check MediaRecorder support

## Browser Compatibility

### Recommended
- ✅ Chrome/Edge (best support)
- ✅ Firefox (good support)

### Limited Support
- ⚠️ Safari (may have audio issues)
- ⚠️ Mobile browsers (limited MediaRecorder support)

## Performance Tips

### For Faster Voice Responses
1. Use **Fast** model instead of Deep
2. Keep responses brief (already limited to 150 tokens)
3. Use text mode when speed is critical

### For Better Voice Quality
1. Use good microphone
2. Speak in quiet environment
3. Speak clearly and at normal pace
4. Wait for full silence before system processes

## Getting Help

If you're still having issues:

1. **Check console logs** - Most issues show up here
2. **Check terminal logs** - Python errors appear here
3. **Test components individually** - Isolate the problem
4. **Share error messages** - Include full error from console/terminal

## Quick Reference

### Console Commands
```javascript
// Check if microphone is available
navigator.mediaDevices.enumerateDevices()
  .then(devices => console.log(devices.filter(d => d.kind === 'audioinput')))

// Check if audio can play
new Audio('data:audio/mpeg;base64,//uQx...').play()
  .then(() => console.log("Audio can play"))
  .catch(err => console.error("Audio blocked:", err))
```

### Terminal Commands
```bash
# Check Python
python --version

# Check dependencies
pip list | grep -E "groq|edge-tts|python-dotenv"

# Test voice script
echo '{"prompt":"test","input":"hi","persona":"architect"}' | python src/scripts/cosy_reply.py

# Check dev server
curl http://localhost:3003/api/chat -X POST -H "Content-Type: application/json" -d '{"messages":[{"role":"user","content":"test"}],"model":"llama-3.3-70b-versatile"}'
```

---

**Remember**: Voice is complex! Text mode → Voice input → Voice output. Test each step individually to find where the issue is.
