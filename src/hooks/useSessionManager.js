import { useState, useEffect, useRef, useCallback } from "react";
import { loadSettings, saveSession } from "../utils/storage";

export function useSessionManager() {
  const [settings, setSettings] = useState(loadSettings);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [breakDue, setBreakDue] = useState(false);
  const [breaksTaken, setBreaksTaken] = useState(0);

  const sessionStartRef = useRef(null);
  const lastBreakMarkRef = useRef(0);

  const workIntervalSeconds = settings.workMinutes * 60;

  // Tick timer every second when running and not paused
  useEffect(() => {
    if (!isRunning || isPaused) return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;

        if (next - lastBreakMarkRef.current >= workIntervalSeconds && !breakDue) {
          setBreakDue(true);
          if (
            settings.notificationsEnabled &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("FocusPulse Break Reminder", {
              body: `You've been at your screen for ${settings.workMinutes} minutes. Consider a ${settings.breakMinutes}-minute visual break.`,
            });
          }
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, isPaused, workIntervalSeconds, breakDue, settings]);

  const startSession = useCallback(() => {
    sessionStartRef.current = new Date().toISOString();
    lastBreakMarkRef.current = 0;
    setElapsedSeconds(0);
    setBreakDue(false);
    setBreaksTaken(0);
    setIsPaused(false);
    setIsRunning(true);

    if (
      settings.notificationsEnabled &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }
  }, [settings.notificationsEnabled]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const stopAndSaveSession = useCallback(
    ({ blinkCount = 0, longClosures = 0 } = {}) => {
      if (!isRunning && elapsedSeconds === 0) return null;

      const durationMin = Math.max(elapsedSeconds / 60, 1 / 60);
      const avgBlinkRate =
        elapsedSeconds >= 10 ? Math.round(blinkCount / durationMin) : 0;

      const record = {
        id: `sess-${Date.now()}`,
        startTime: sessionStartRef.current || new Date().toISOString(),
        endTime: new Date().toISOString(),
        durationSeconds: elapsedSeconds,
        blinkCount,
        avgBlinkRate,
        longClosures,
        breaksTaken,
      };

      // Only save meaningful sessions (>= 10 seconds)
      if (elapsedSeconds >= 10) {
        saveSession(record);
      }

      setIsRunning(false);
      setIsPaused(false);
      setBreakDue(false);
      setElapsedSeconds(0);
      sessionStartRef.current = null;
      lastBreakMarkRef.current = 0;

      return record;
    },
    [isRunning, elapsedSeconds, breaksTaken]
  );

  const dismissBreak = useCallback(() => {
    setBreakDue(false);
    lastBreakMarkRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const completeBreak = useCallback(() => {
    setBreaksTaken((prev) => prev + 1);
    setBreakDue(false);
    lastBreakMarkRef.current = elapsedSeconds;
  }, [elapsedSeconds]);

  const refreshSettings = useCallback(() => {
    setSettings(loadSettings());
  }, []);

  const secondsUntilBreak = Math.max(
    0,
    workIntervalSeconds - (elapsedSeconds - lastBreakMarkRef.current)
  );

  return {
    settings,
    isRunning,
    isPaused,
    elapsedSeconds,
    breakDue,
    breaksTaken,
    secondsUntilBreak,
    startSession,
    togglePause,
    stopAndSaveSession,
    dismissBreak,
    completeBreak,
    refreshSettings,
  };
}