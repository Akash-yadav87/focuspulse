import { useRef, useState } from "react";
import {
  Clock,
  Eye,
  Activity,
  Camera,
  CameraOff,
  AlertCircle,
  ShieldCheck,
  Play,
  Square,
  Pause,
  ScanFace,
  RotateCcw,
  SlidersHorizontal,
  Bell,
  Check,
  BarChart3,
  Settings,
  Monitor,
} from "lucide-react";
import StatCard from "../components/StatCard";
import AnalyticsView from "../components/AnalyticsView";
import SettingsView from "../components/SettingsView";
import { useWebcam } from "../hooks/useWebcam";
import { useFaceLandmarker } from "../hooks/useFaceLandmarker";
import { useSessionManager } from "../hooks/useSessionManager";
import {
  formatDuration,
  loadSessions,
  clearAllSessions,
} from "../utils/storage";

export default function DashboardPage() {
  const canvasRef = useRef(null);
  const [activeTab, setActiveTab] = useState("monitor"); // monitor | analytics | settings
  const [sessions, setSessions] = useState(loadSessions);
  const [saveMessage, setSaveMessage] = useState("");

  const {
    videoRef,
    isActive,
    isLoading,
    permissionStatus,
    error,
    cameraLabel,
    startCamera,
    stopCamera,
  } = useWebcam();

  const {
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
  } = useSessionManager();

  const {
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
  } = useFaceLandmarker(videoRef, canvasRef, isActive, isPaused);

  const handleStart = async () => {
    setSaveMessage("");
    await startCamera();
    startSession();
  };

  const handleStop = () => {
    const record = stopAndSaveSession({ blinkCount, longClosures });
    stopCamera();
    resetMetrics();

    if (record && record.durationSeconds >= 10) {
      setSessions(loadSessions());
      setSaveMessage(
        `Session saved! (${formatDuration(record.durationSeconds)} · ${record.blinkCount} blinks) — View in Analytics tab.`
      );
    } else {
      setSaveMessage(
        "Session not saved (minimum 10 seconds required to record a session)."
      );
    }
  };

  const handleClearSessions = () => {
    clearAllSessions();
    setSessions([]);
    setSaveMessage("All saved sessions cleared.");
  };

  const faceLabel = !isActive
    ? "Inactive"
    : isPaused
    ? "Paused"
    : modelStatus === "loading"
    ? "Loading..."
    : faceDetected
    ? "Detected"
    : "Not Visible";

  return (
    <main className="container dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Monitoring Dashboard</h1>
          <p>
            Real-time EAR, blink detection, analytics &amp; break reminders—100% local.
          </p>
        </div>

        <div className="camera-controls">
          <button
            className={activeTab === "monitor" ? "btn-primary" : "btn-secondary"}
            onClick={() => setActiveTab("monitor")}
          >
            <Monitor size={15} /> Monitor
          </button>
          <button
            className={activeTab === "analytics" ? "btn-primary" : "btn-secondary"}
            onClick={() => setActiveTab("analytics")}
          >
            <BarChart3 size={15} /> Analytics ({sessions.length})
          </button>
          <button
            className={activeTab === "settings" ? "btn-primary" : "btn-secondary"}
            onClick={() => setActiveTab("settings")}
          >
            <Settings size={15} /> Settings
          </button>
        </div>
      </div>

      {saveMessage && (
        <div
          className="break-banner"
          style={{ marginBottom: "16px", padding: "12px 16px" }}
        >
          <span>{saveMessage}</span>
          <button
            className="btn-secondary"
            onClick={() => setSaveMessage("")}
            style={{ padding: "5px 10px", fontSize: "0.8rem" }}
          >
            OK
          </button>
        </div>
      )}

      {activeTab === "analytics" && (
        <AnalyticsView
          sessions={sessions}
          onClearSessions={handleClearSessions}
        />
      )}

      {activeTab === "settings" && (
        <SettingsView onSettingsSaved={refreshSettings} />
      )}

      {activeTab === "monitor" && (
        <>
          <div
            className="camera-controls"
            style={{ marginBottom: "16px", justifyContent: "space-between" }}
          >
            <div className={`status-pill ${isActive && !isPaused ? "active" : ""}`}>
              <span
                className="status-dot"
                style={
                  isActive && !isPaused
                    ? { background: "var(--accent)" }
                    : undefined
                }
              />
              {!isActive
                ? "Monitoring Idle"
                : isPaused
                ? "Session Paused"
                : "Camera Active (Local)"}
            </div>

            <div className="camera-controls">
              {!isActive ? (
                <button
                  className="btn-primary"
                  onClick={handleStart}
                  disabled={isLoading}
                >
                  <Play size={15} />
                  {isLoading ? "Starting..." : "Start Monitoring"}
                </button>
              ) : (
                <>
                  <button className="btn-secondary" onClick={togglePause}>
                    {isPaused ? <Play size={15} /> : <Pause size={15} />}
                    {isPaused ? "Resume" : "Pause"}
                  </button>
                  <button className="btn-danger" onClick={handleStop}>
                    <Square size={15} />
                    Stop &amp; Save
                  </button>
                </>
              )}
            </div>
          </div>

          {breakDue && (
            <div className="break-banner" role="alert">
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Bell size={18} style={{ color: "var(--accent)" }} />
                <div>
                  <strong>Time for a visual break!</strong>{" "}
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    You have been on screen for {settings.workMinutes}m. Consider looking
                    away for {settings.breakMinutes}m.
                  </span>
                </div>
              </div>
              <div className="break-banner-actions">
                <button className="btn-primary" onClick={completeBreak}>
                  <Check size={15} /> Mark Break Done
                </button>
                <button className="btn-secondary" onClick={dismissBreak}>
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <div className="grid-4">
            <StatCard
              label="Session Duration"
              value={formatDuration(elapsedSeconds)}
              note={
                isRunning
                  ? isPaused
                    ? "Paused"
                    : `Next break in ${formatDuration(secondsUntilBreak)}`
                  : `Cycle: ${settings.workMinutes}m / ${settings.breakMinutes}m`
              }
              icon={Clock}
            />
            <StatCard
              label="Blink Count"
              value={isActive ? blinkCount : "--"}
              note={`Rate: ${isActive ? `${blinkRate}/m` : "--"} · Long: ${isActive ? longClosures : 0}`}
              icon={Eye}
            />
            <StatCard
              label="Eye State (EAR)"
              value={isActive ? (isPaused ? "PAUSED" : eyeState) : "--"}
              note={`EAR: ${earValue ?? "--"} (Thr: ${threshold})`}
              icon={ScanFace}
            />
            <StatCard
              label="Head Orientation"
              value={isActive ? (isPaused ? "Paused" : headOrientation) : "Inactive"}
              note="Landmark-based estimate"
              icon={Activity}
            />
          </div>

          <div className="panel-grid">
            <div className="card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <h3>Camera Preview &amp; Eye Landmarks</h3>
                <span className={`status-pill ${isActive && !isPaused ? "active" : ""}`}>
                  {isActive ? <Camera size={13} /> : <CameraOff size={13} />}
                  {isActive ? (isPaused ? "PAUSED" : `${processingFps} FPS`) : "Inactive"}
                </span>
              </div>

              <div className="camera-container">
                <video
                  ref={videoRef}
                  className="camera-video"
                  muted
                  playsInline
                  style={{
                    display: isActive ? "block" : "none",
                    opacity: isPaused ? 0.5 : 1,
                  }}
                />
                <canvas
                  ref={canvasRef}
                  className="landmark-canvas"
                  style={{ display: isActive && !isPaused ? "block" : "none" }}
                />

                {isActive && (
                  <div className="camera-overlay-badge">
                    <span className="camera-live-dot" />
                    {isPaused
                      ? "SESSION PAUSED"
                      : isCalibrating
                      ? "CALIBRATING... KEEP EYES OPEN"
                      : modelStatus === "loading"
                      ? "LOADING MEDIAPIPE..."
                      : faceDetected
                      ? `LIVE · ${eyeState}`
                      : "LIVE · NO FACE"}
                  </div>
                )}

                {!isActive && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "24px",
                      color: "var(--text-secondary)",
                    }}
                  >
                    <CameraOff size={32} style={{ marginBottom: "10px", opacity: 0.55 }} />
                    <p style={{ fontSize: "0.9rem" }}>
                      Click <strong>Start Monitoring</strong> to begin a session.
                      <br />
                      Sessions ≥10s are saved locally when you stop.
                    </p>
                  </div>
                )}
              </div>

              <div className="camera-controls" style={{ marginTop: "14px" }}>
                <button
                  className="btn-secondary"
                  onClick={startCalibration}
                  disabled={!isActive || isPaused || modelStatus !== "ready" || isCalibrating}
                >
                  <SlidersHorizontal size={15} />
                  {isCalibrating ? "Calibrating (3s)..." : "Calibrate Open Eyes"}
                </button>
                <button
                  className="btn-secondary"
                  onClick={resetMetrics}
                  disabled={!isActive && blinkCount === 0}
                >
                  <RotateCcw size={15} />
                  Reset Blink Count
                </button>
              </div>

              {(error || modelError) && (
                <div className="error-banner" role="alert">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: "2px" }} />
                  <span>{error || modelError}</span>
                </div>
              )}
            </div>

            <div className="card">
              <h3>Device &amp; Session Status</h3>
              <ul className="info-list">
                <li className="info-row">
                  <span>Permission Status</span>
                  <span style={{ textTransform: "capitalize" }}>{permissionStatus}</span>
                </li>
                <li className="info-row">
                  <span>Active Camera</span>
                  <span
                    style={{
                      maxWidth: "170px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={cameraLabel}
                  >
                    {cameraLabel}
                  </span>
                </li>
                <li className="info-row">
                  <span>Face Visibility</span>
                  <span>{faceLabel}</span>
                </li>
                <li className="info-row">
                  <span>Head Orientation</span>
                  <span>{isActive ? (isPaused ? "Paused" : headOrientation) : "--"}</span>
                </li>
                <li className="info-row">
                  <span>EAR Threshold</span>
                  <span>{threshold}</span>
                </li>
                <li className="info-row">
                  <span>Breaks Completed</span>
                  <span>{breaksTaken}</span>
                </li>
              </ul>

              <div
                className="disclaimer"
                style={{ marginTop: "16px", padding: "12px 14px" }}
              >
                <ShieldCheck
                  size={14}
                  style={{
                    verticalAlign: "middle",
                    marginRight: "6px",
                    color: "var(--accent)",
                  }}
                />
                Clicking <strong>Stop &amp; Save</strong> stores summary metrics
                locally in your browser (minimum 10s).
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}