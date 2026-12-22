const SESSIONS_KEY = "focuspulse-sessions";
const SETTINGS_KEY = "focuspulse-settings";

export const DEFAULT_SETTINGS = {
  workMinutes: 50,
  breakMinutes: 5,
  notificationsEnabled: true,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session) {
  const existing = loadSessions();
  const updated = [session, ...existing].slice(0, 200); // Keep latest 200 sessions locally
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function clearAllSessions() {
  localStorage.removeItem(SESSIONS_KEY);
}

export function formatDuration(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, "0");
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}