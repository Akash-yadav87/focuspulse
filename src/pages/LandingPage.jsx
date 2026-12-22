import {
  ShieldCheck,
  Eye,
  Clock,
  Cpu,
  ArrowRight,
  CameraOff,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage({ onStart }) {
  return (
    <main className="container">
      <section className="hero">
        <div className="badge">
          <span className="pulse-dot" />
          100% On-Device · Zero Video Uploads
        </div>
        <h1>Privacy-First Screen-Time Awareness &amp; Break Assistant</h1>
        <p className="hero-sub">
          Monitor blinking patterns, face visibility, and continuous screen sessions
          directly in your browser. Engineered for zero latency and complete privacy—no
          servers, no accounts, no cloud storage.
        </p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={onStart}>
            Open Dashboard <ArrowRight size={16} />
          </button>
          <a href="#how-it-works" className="btn-secondary">
            How It Works
          </a>
        </div>
        <div className="hero-meta">
          <span><CheckCircle2 size={14} /> Chrome &amp; Edge Ready</span>
          <span><CheckCircle2 size={14} /> Works Without Dedicated GPU</span>
          <span><CheckCircle2 size={14} /> Local CSV Export</span>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <div className="section-eyebrow">Core Capabilities</div>
          <h2 className="section-title">Built for Focus, Privacy &amp; Speed</h2>
          <p className="section-subtitle">
            Every calculation runs locally using WebAssembly and open web APIs.
          </p>
        </div>
        <div className="grid-3">
          <div className="card card-interactive">
            <div className="card-icon">
              <CameraOff size={20} />
            </div>
            <h3>Zero Cloud Uploads</h3>
            <p>
              Webcam frames stay strictly inside your browser memory and are
              discarded immediately after eye landmark calculations finish.
            </p>
          </div>
          <div className="card card-interactive">
            <div className="card-icon">
              <Eye size={20} />
            </div>
            <h3>Blink &amp; Presence Awareness</h3>
            <p>
              Estimates eye state and face visibility locally using Eye Aspect
              Ratio (EAR) and MediaPipe Face Landmarker.
            </p>
          </div>
          <div className="card card-interactive">
            <div className="card-icon">
              <Clock size={20} />
            </div>
            <h3>Configurable Break Cycles</h3>
            <p>
              Set custom work and break intervals with gentle browser notifications
              so you remember to step away on time.
            </p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="section">
        <div className="section-header">
          <div className="section-eyebrow">Architecture</div>
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Three transparent steps running entirely inside your browser.
          </p>
        </div>
        <div className="grid-3">
          <div className="card card-interactive">
            <span className="step-num">STEP 01</span>
            <h3>Local Camera Access</h3>
            <p>
              Your webcam only activates when you click Start Monitoring. Stopping
              immediately releases every active camera track.
            </p>
          </div>
          <div className="card card-interactive">
            <span className="step-num">STEP 02</span>
            <h3>On-Device Landmark Analysis</h3>
            <p>
              MediaPipe extracts 3D eye coordinates locally at 10–15 FPS via
              WebAssembly to keep CPU and RAM usage lightweight.
            </p>
          </div>
          <div className="card card-interactive">
            <span className="step-num">STEP 03</span>
            <h3>Private Local Insights</h3>
            <p>
              Session summaries stay inside LocalStorage and IndexedDB—with
              one-click CSV export and full data reset options.
            </p>
          </div>
        </div>
      </section>

      <div className="disclaimer">
        <ShieldCheck size={15} style={{ verticalAlign: "middle", marginRight: "8px", color: "var(--accent)" }} />
        <strong>Non-Medical Notice:</strong> FocusPulse is a screen-time awareness utility,
        not a medical device. It does not diagnose eye strain, dry eye disease, fatigue,
        or any medical condition.
      </div>
    </main>
  );
}