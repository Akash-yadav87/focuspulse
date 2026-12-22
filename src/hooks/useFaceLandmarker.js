import { useState, useEffect, useRef, useCallback } from "react";
import { FilesetResolver, FaceLandmarker } from "@mediapipe/tasks-vision";
import {
  LEFT_EYE_INDICES,
  RIGHT_EYE_INDICES,
  drawEyeLandmarks,
} from "../utils/landmarks";
import {
  calculateEAR,
  MovingAverage,
  estimateHeadOrientation,
} from "../utils/ear";
import { BlinkDetector } from "../utils/blinkDetector";

const TARGET_FPS = 12;
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
const CALIBRATION_STORAGE_KEY = "focuspulse-ear-threshold";

export function useFaceLandmarker(videoRef, canvasRef, isCameraActive, isPaused = false) {
  const landmarkerRef = useRef(null);
  const rafRef = useRef(null);
  const lastProcessTimeRef = useRef(0);
  const fpsCounterRef = useRef({ frames: 0, lastUpdate: performance.now() });

  const smootherRef = useRef(new MovingAverage(3));
  const detectorRef = useRef(
    new BlinkDetector({
      threshold: parseFloat(localStorage.getItem(CALIBRATION_STORAGE_KEY)) || 0.21,
    })
  );
  const calibrationSamplesRef = useRef([]);
  const isCalibratingRef = useRef(false);

  const [modelStatus, setModelStatus] = useState("idle");
  const [modelError, setModelError] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [processingFps, setProcessingFps] = useState(0);

  const [earValue, setEarValue] = useState(null);
  const [eyeState, setEyeState] = useState("UNCERTAIN");
  const [blinkCount, setBlinkCount] = useState(0);
  const [blinkRate, setBlinkRate] = useState(0);
  const [longClosures, setLongClosures] = useState(0);
  const [threshold, setThreshold] = useState(detectorRef.current.threshold);
  const [headOrientation, setHeadOrientation] = useState("Not Detected");
  const [isCalibrating, setIsCalibrating] = useState(false);

  const startCalibration = useCallback(() => {
    if (!isCameraActive || isPaused || modelStatus !== "ready") return;
    calibrationSamplesRef.current = [];
    isCalibratingRef.current = true;
    setIsCalibrating(true);

    setTimeout(() => {
      isCalibratingRef.current = false;
      setIsCalibrating(false);

      const samples = calibrationSamplesRef.current;
      if (samples.length >= 8) {
        const avgOpenEar = samples.reduce((a, b) => a + b, 0) / samples.length;
        const customThreshold = Number((avgOpenEar * 0.75).toFixed(3));
        detectorRef.current.setThreshold(customThreshold);
        setThreshold(customThreshold);
        localStorage.setItem(CALIBRATION_STORAGE_KEY, String(customThreshold));
      }
    }, 3000);
  }, [isCameraActive, isPaused, modelStatus]);

  const resetMetrics = useCallback(() => {
    smootherRef.current.reset();
    detectorRef.current.reset();
    setBlinkCount(0);
    setBlinkRate(0);
    setLongClosures(0);
    setEarValue(null);
    setEyeState("UNCERTAIN");
  }, []);

  // Initialize MediaPipe FaceLandmarker when camera starts
  useEffect(() => {
    if (!isCameraActive) {
      setFaceDetected(false);
      setProcessingFps(0);
      setHeadOrientation("Not Detected");
      setEyeState("UNCERTAIN");
      setEarValue(null);
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }

    let cancelled = false;

    async function initLandmarker() {
      if (landmarkerRef.current) {
        setModelStatus("ready");
        return;
      }

      setModelStatus("loading");
      setModelError(null);

      const loadWithDelegate = async (delegate) => {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        return FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate,
          },
          runningMode: "VIDEO",
          numFaces: 1,
          minFaceDetectionConfidence: 0.5,
          minFacePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        });
      };

      try {
        const fl = await loadWithDelegate("GPU");
        if (!cancelled) {
          landmarkerRef.current = fl;
          setModelStatus("ready");
        } else {
          fl.close();
        }
      } catch {
        try {
          const fl = await loadWithDelegate("CPU");
          if (!cancelled) {
            landmarkerRef.current = fl;
            setModelStatus("ready");
          } else {
            fl.close();
          }
        } catch {
          if (!cancelled) {
            setModelStatus("error");
            setModelError(
              "Could not load MediaPipe Face Landmarker. Check your internet connection."
            );
          }
        }
      }
    }

    initLandmarker();
    return () => {
      cancelled = true;
    };
  }, [isCameraActive, canvasRef]);

  // Throttled detection + EAR + Blink State Machine loop (stops when paused)
  useEffect(() => {
    if (!isCameraActive || modelStatus !== "ready" || isPaused) {
      if (isPaused && canvasRef.current) {
        const ctx = canvasRef.current.getContext("2d");
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
      return;
    }

    const loop = (now) => {
      rafRef.current = requestAnimationFrame(loop);

      if (now - lastProcessTimeRef.current < FRAME_INTERVAL_MS) return;
      lastProcessTimeRef.current = now;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const landmarker = landmarkerRef.current;

      if (!video || !canvas || !landmarker || video.readyState < 2) return;

      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const result = landmarker.detectForVideo(video, now);
      const ctx = canvas.getContext("2d");

      if (result.faceLandmarks && result.faceLandmarks.length > 0) {
        const landmarks = result.faceLandmarks[0];
        setFaceDetected(true);
        drawEyeLandmarks(ctx, landmarks, canvas.width, canvas.height);

        const leftEar = calculateEAR(landmarks, LEFT_EYE_INDICES);
        const rightEar = calculateEAR(landmarks, RIGHT_EYE_INDICES);

        let rawEar = null;
        if (leftEar !== null && rightEar !== null) {
          rawEar = (leftEar + rightEar) / 2;
        } else {
          rawEar = leftEar ?? rightEar;
        }

        const smoothedEar = smootherRef.current.add(rawEar);
        setEarValue(smoothedEar !== null ? Number(smoothedEar.toFixed(3)) : null);

        if (isCalibratingRef.current && smoothedEar !== null) {
          calibrationSamplesRef.current.push(smoothedEar);
        }

        const snapshot = detectorRef.current.update(smoothedEar, now);
        setEyeState(snapshot.eyeState);
        setBlinkCount(snapshot.blinkCount);
        setBlinkRate(snapshot.blinkRatePerMin);
        setLongClosures(snapshot.longClosures);
        setHeadOrientation(estimateHeadOrientation(landmarks));
      } else {
        setFaceDetected(false);
        setEarValue(null);
        setHeadOrientation("Not Detected");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const snapshot = detectorRef.current.update(null, now);
        setEyeState(snapshot.eyeState);
      }

      fpsCounterRef.current.frames += 1;
      if (now - fpsCounterRef.current.lastUpdate >= 1000) {
        setProcessingFps(fpsCounterRef.current.frames);
        fpsCounterRef.current.frames = 0;
        fpsCounterRef.current.lastUpdate = now;
      }
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isCameraActive, modelStatus, isPaused, videoRef, canvasRef]);

  useEffect(() => {
    return () => {
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
        landmarkerRef.current = null;
      }
    };
  }, []);

  return {
    modelStatus,
    modelError,
    faceDetected,
    processingFps,
    earValue,
    eyeState,
    blinkCount,
    blinkRate,
    longClosures,
    threshold,
    headOrientation,
    isCalibrating,
    startCalibration,
    resetMetrics,
  };
}