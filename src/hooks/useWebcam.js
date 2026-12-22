import { useState, useRef, useEffect, useCallback } from "react";

export function useWebcam() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [isActive, setIsActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState("idle"); // idle | granted | denied | unavailable
  const [error, setError] = useState(null);
  const [cameraLabel, setCameraLabel] = useState("None");

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsActive(false);
    setIsLoading(false);
    setCameraLabel("None");
  }, []);

  const startCamera = useCallback(async () => {
    setError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissionStatus("unavailable");
      setError(
        "Your browser does not support webcam access (MediaDevices API). Please use Chrome or Edge."
      );
      return;
    }

    setIsLoading(true);

    try {
      // Request lightweight 640x480 resolution to keep CPU/RAM usage low
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        setCameraLabel(videoTrack.label || "Default Webcam");
        // Handle sudden camera disconnect (e.g., USB webcam unplugged)
        videoTrack.onended = () => {
          stopCamera();
          setError("Camera was disconnected. Please reconnect it and start again.");
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setPermissionStatus("granted");
      setIsActive(true);
    } catch (err) {
      stopCamera();

      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setPermissionStatus("denied");
        setError(
          "Camera permission denied. Allow webcam access in your browser address bar and try again."
        );
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        setPermissionStatus("unavailable");
        setError("No webcam detected on this device.");
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        setPermissionStatus("unavailable");
        setError(
          "Your camera is already being used by another app (e.g., Zoom, Teams, or OBS). Close it and try again."
        );
      } else {
        setPermissionStatus("unavailable");
        setError(`Could not access camera: ${err.message || "Unknown error"}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [stopCamera]);

  // Safety cleanup: always release the camera if the component unmounts
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    isActive,
    isLoading,
    permissionStatus,
    error,
    cameraLabel,
    startCamera,
    stopCamera,
  };
}