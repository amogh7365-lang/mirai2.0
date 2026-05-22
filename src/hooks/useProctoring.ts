import { useEffect, useRef, useState } from "react";
import { FaceLandmarker, PoseLandmarker, FilesetResolver, FaceLandmarkerResult, PoseLandmarkerResult } from "@mediapipe/tasks-vision";
import { useMiraiStore } from "@/lib/store";

export function useProctoring(videoRef: React.RefObject<HTMLVideoElement | null>, isActive: boolean) {
  const { updateProctoring } = useMiraiStore();
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
  const poseLandmarkerRef = useRef<any>(null); // PoseLandmarker if available or generic Pose
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }

    const initModels = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        
        faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 2
        });

        const visionPose = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(visionPose, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO"
        });

      } catch (e) {
        console.error("Proctoring Init Error:", e);
      }
    };

    initModels();
  }, [isActive]);

  const detect = async () => {
    if (videoRef.current && faceLandmarkerRef.current && videoRef.current.readyState >= 2) {
      const startTimeMs = performance.now();
      const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
      processFaceResults(results);

      if (poseLandmarkerRef.current) {
        const poseResults = poseLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);
        processPoseResults(poseResults);
      }
    }
    requestRef.current = requestAnimationFrame(detect);
  };

  const processPoseResults = (results: any) => {
    if (!results.landmarks || results.landmarks.length === 0) return;
    
    const alerts: string[] = [];
    let posture: any = 'stable';
    
    const pose = results.landmarks[0];
    const leftShoulder = pose[11];
    const rightShoulder = pose[12];
    
    // Check for excessive movement or leaning
    const shoulderWidth = Math.abs(leftShoulder.x - rightShoulder.x);
    const shoulderCenter = (leftShoulder.x + rightShoulder.x) / 2;
    
    if (shoulderCenter > 0.6 || shoulderCenter < 0.4) {
      posture = 'moving';
      alerts.push("Body Drift Detected");
    }
    
    updateProctoring({ posture, alerts: Array.from(new Set(alerts)) });
  };

  const processFaceResults = (results: FaceLandmarkerResult) => {
    const alerts: string[] = [];
    let gaze: any = 'center';
    let cheatingScore = 0;

    if (results.faceLandmarks.length === 0) {
      updateProctoring({ posture: 'absent' });
      return;
    }

    if (results.faceLandmarks.length > 1) {
      alerts.push("Multiple Faces Detected");
      cheatingScore += 50;
    }

    // Gaze Detection (Simplified)
    // We look at the iris landmarks or the face orientation
    const face = results.faceLandmarks[0];
    const leftEye = face[468]; // Landmark for left iris center
    const rightEye = face[473]; // Landmark for right iris center
    
    // Check if looking significantly left/right
    // (This is heuristic based on standard face mesh points)
    const nose = face[1];
    const horizontalDiff = (leftEye.x + rightEye.x) / 2 - nose.x;
    
    if (horizontalDiff > 0.05) gaze = 'right';
    else if (horizontalDiff < -0.05) gaze = 'left';
    
    if (gaze !== 'center') {
        cheatingScore += 10;
        if (cheatingScore > 30) alerts.push("Gaze Diverted");
    }

    updateProctoring({ 
        gaze, 
        cheatingScore: Math.min(100, cheatingScore), 
        alerts: Array.from(new Set(alerts)),
        posture: 'stable'
    });
  };

  useEffect(() => {
    if (isActive) {
      requestRef.current = requestAnimationFrame(detect);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isActive]);

  return {};
}
