import { useEffect, useRef, useState, useCallback } from "react";

// Point to our local Python Relay instead of Google directly to bypass regional blocks
const URL = "ws://127.0.0.1:9001";

export function useGeminiLive(isActive: boolean) {
  const [connected, setConnected] = useState(false);
  const [transcript, setTranscript] = useState<{ role: string; text: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  
  // Audio Playback
  const audioQueueRef = useRef<Int16Array[]>([]);
  const isPlayingRef = useRef(false);

  const connect = useCallback(() => {
    console.log("Connecting to Local Gemini Relay...");
    const ws = new WebSocket(URL);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("Relay Connected");
      setConnected(true);
    };

    ws.onmessage = async (event) => {
      const response = JSON.parse(event.data);
      
      if (response.audio) {
        const audioData = base64ToUint8Array(response.audio);
        const pcmData = new Int16Array(audioData.buffer);
        audioQueueRef.current.push(pcmData);
        if (!isPlayingRef.current) playNextInQueue();
      }
      
      if (response.text) {
        setTranscript(prev => [...prev, { role: "assistant", text: response.text }]);
      }
    };

    ws.onerror = (e) => console.error("Relay WS Error", e);
    ws.onclose = () => {
      setConnected(false);
      stopAudioCapture();
    };
  }, []);

  const startAudioCapture = async () => {
    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const source = audioContextRef.current.createMediaStreamSource(streamRef.current);
      processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);
      
      processorRef.current.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmData = floatTo16BitPCM(inputData);
        if (wsRef.current?.readyState === WebSocket.OPEN) {
          const payload = {
            audio: uint8ArrayToBase64(new Uint8Array(pcmData.buffer))
          };
          wsRef.current.send(JSON.stringify(payload));
        }
      };

      source.connect(processorRef.current);
      processorRef.current.connect(audioContextRef.current.destination);
      setError(null);
    } catch (e: any) {
      console.error("Audio capture failed", e);
      setError(e.name === 'NotAllowedError' ? "Microphone access denied" : e.message);
    }
  };

  const sendVideoFrame = (base64: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
        // Remove data:image/jpeg;base64, prefix
        const clean = base64.split(",")[1] || base64;
        wsRef.current.send(JSON.stringify({ video: clean }));
    }
  }

  const stopAudioCapture = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    processorRef.current?.disconnect();
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close().catch(() => {});
    }
  };

  const playNextInQueue = () => {
    if (audioQueueRef.current.length === 0 || !audioContextRef.current) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const pcm = audioQueueRef.current.shift()!;
    const float32 = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++) float32[i] = pcm[i] / 32768;

    const buffer = audioContextRef.current.createBuffer(1, float32.length, 24000); // Gemini returns 24kHz
    buffer.getChannelData(0).set(float32);
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.onended = playNextInQueue;
    source.start();
  };

  const disconnect = () => {
    wsRef.current?.close();
    stopAudioCapture();
  };

  return { connected, connect, disconnect, startAudioCapture, sendVideoFrame, transcript, error };
}

// Utils
function floatTo16BitPCM(input: Float32Array) {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 32768 : s * 32767;
  }
  return output;
}

function uint8ArrayToBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToUint8Array(base64: string) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
