import { useEffect, useRef, useState } from "react";

export function useSimpleVAD(isActive: boolean, onSpeechEnd: (audioB64: string) => void) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechThreshold = 0.05; // Adjust this for sensitivity
  const silenceDuration = 950; // ms to wait after last speech before triggering
  const lastSpeechTime = useRef(Date.now());

  useEffect(() => {
    if (!isActive) {
      console.log("VAD: Not active, stopping capture")
      stopCapture();
      return;
    }

    console.log("VAD: Starting capture...")
    const startCapture = async () => {
      try {
        console.log("VAD: Requesting microphone access...")
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        console.log("VAD: Microphone access granted")
        streamRef.current = stream;
        
        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;
        
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        analyserRef.current = analyser;

        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            console.log("VAD: Audio chunk received, size:", e.data.size)
            audioChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = async () => {
          console.log("VAD: Recording stopped, processing audio...")
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          console.log("VAD: Audio blob created, size:", blob.size)
          audioChunksRef.current = [];
          const reader = new FileReader();
          reader.onloadend = () => {
            console.log("VAD: Audio converted to base64, calling onSpeechEnd")
            onSpeechEnd(reader.result as string);
          };
          reader.readAsDataURL(blob);
        };

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let recording = false;

        const checkVolume = () => {
          if (!analyserRef.current || !isActive) return;
          
          analyserRef.current.getByteFrequencyData(dataArray);
          const volume = dataArray.reduce((a, b) => a + b) / dataArray.length / 255;

          if (volume > speechThreshold) {
            if (!recording) {
              recording = true;
              setIsSpeaking(true);
              console.log("VAD: Speech detected, starting recording...")
              recorder.start();
            }
            lastSpeechTime.current = Date.now();
          } else {
            if (recording && Date.now() - lastSpeechTime.current > silenceDuration) {
              recording = false;
              setIsSpeaking(false);
              console.log("VAD: Silence detected, stopping recording...")
              recorder.stop();
            }
          }
          
          requestAnimationFrame(checkVolume);
        };

        console.log("VAD: Starting volume monitoring...")
        checkVolume();
      } catch (err) {
        console.error("SimpleVAD init failed:", err);
        alert(`Microphone access failed: ${err instanceof Error ? err.message : 'Unknown error'}. Please check your browser permissions.`);
      }
    };

    startCapture();
    return () => stopCapture();
  }, [isActive, onSpeechEnd]);

  const stopCapture = () => {
    console.log("VAD: Stopping capture...")
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioContextRef.current?.close();
    if (mediaRecorderRef.current?.state !== 'inactive') {
      mediaRecorderRef.current?.stop();
    }
  };

  return { isSpeaking };
}
