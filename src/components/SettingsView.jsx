import { useState } from "react";
import { Save, RotateCcw, Bell, ShieldCheck } from "lucide-react";
import {
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
} from "../utils/storage";

export default function SettingsView({ onSettingsSaved }) {
  const [form, setForm] = useState(loadSettings);
  const [savedNotice, setSavedNotice] = useState("");

  const handleSave = (e) => {
    e.preventDefault();
    const clean = {
      workMinutes: Math.max(1, Math.min(180, Number(form.workMinutes) || 50)),
      breakMinutes: Math.max(1, Math.min(60, Number(form.breakMinutes) || 5)),
      notificationsEnabled: Boolean(form.notificationsEnabled),
    };
    saveSettings(clean);
    setForm(clean);
    onSettingsSaved?.();
    setSavedNotice("Settings saved locally!");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const handleReset = () => {
    saveSettings(DEFAULT_SETTINGS);
    setForm(DEFAULT_SETTINGS);
    onSettingsSaved?.();
    setSavedNotice("Defaults restored (50m / 5m).");
    setTimeout(() => setSavedNotice(""), 2500);
  };

  return (
    <div className="card" style={{ maxWidth: "600px" }}>
      <h3 style={{ marginBottom: "6px" }}>Break Cycle &amp; Reminder Settings</h3>
      <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>
        Customize your work/break intervals. All preferences are stored in your browser.
      </p>

      <form
        onSubmit={handleSave}
        style={{ display: "flex", flexDirection: "column", gap: "16px" }}
      >
        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>
            Work Interval (minutes)
          </span>
          <input
            type="number"
            min="1"
            max="180"
            value={form.workMinutes}
            onChange={(e) => setForm({ ...form, workMinutes: e.target.value })}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              background: "var(--surface-elevated)",
              color: "var(--text)",
              fontSize: "0.95rem",
            }}
          />
        </label>

        <label style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>
            Break Duration (minutes)
          </span>
          <input
            type="number"
            min="1"
            max="60"
            value={form.breakMinutes}
            onChange={(e) => setForm({ ...form, breakMinutes: e.target.value })}
            style={{
              padding: "10px 12px",
              borderRadius: "8px",
              border: "1px solid var(--border)",
              background: "var(--surface-elevated)",
              color: "var(--text)",
              fontSize: "0.95rem",
            }}
          />
        </label>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
            padding: "10px 12px",
            borderRadius: "8px",
            background: "var(--surface-elevated)",
            border: "1px solid var(--border)",
          }}
        >
          <input
            type="checkbox"
            checked={form.notificationsEnabled}
            onChange={(e) =>
              setForm({ ...form, notificationsEnabled: e.target.checked })
            }
          />
          <Bell size={16} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: "0.9rem" }}>
            Enable browser break notifications
          </span>
        </label>

        <div className="camera-controls" style={{ marginTop: "6px" }}>
          <button type="submit" className="btn-primary">
            <Save size={15} /> Save Settings
          </button>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            <RotateCcw size={15} /> Reset Defaults
          </button>
        </div>

        {savedNotice && (
          <div style={{ color: "var(--accent)", fontSize: "0.88rem", fontWeight: 600 }}>
            {savedNotice}
          </div>
        )}
      </form>

      <div className="disclaimer" style={{ marginTop: "20px", padding: "12px 14px" }}>
        <ShieldCheck
          size={14}
          style={{ verticalAlign: "middle", marginRight: "6px", color: "var(--accent)" }}
        />
        Tip: You can set Work Interval to <strong>1 minute</strong> temporarily to test
        the break reminder banner and browser notification quickly.
      </div>
    </div>
  );
}