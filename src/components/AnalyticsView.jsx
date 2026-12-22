import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Download, Trash2, BarChart3, Clock, Eye, Activity } from "lucide-react";
import { formatDuration } from "../utils/storage";

export default function AnalyticsView({ sessions, onClearSessions }) {
  const handleExportCSV = () => {
    if (sessions.length === 0) return;

    const headers = [
      "Session ID",
      "Start Time",
      "End Time",
      "Duration (sec)",
      "Blink Count",
      "Avg Blink Rate (/min)",
      "Long Closures",
      "Breaks Taken",
    ];

    const rows = sessions.map((s) => [
      s.id,
      s.startTime,
      s.endTime,
      s.durationSeconds,
      s.blinkCount,
      s.avgBlinkRate,
      s.longClosures,
      s.breaksTaken || 0,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `focuspulse-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (sessions.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "48px 24px" }}>
        <BarChart3 size={36} style={{ opacity: 0.45, marginBottom: "12px" }} />
        <h3>No Analytics Data Yet</h3>
        <p style={{ color: "var(--text-secondary)", marginTop: "6px", fontSize: "0.92rem" }}>
          Complete at least one monitoring session (≥10s) and click{" "}
          <strong>Stop &amp; Save</strong> to see charts and export CSV.
        </p>
      </div>
    );
  }

  const totalDurationSec = sessions.reduce((sum, s) => sum + s.durationSeconds, 0);
  const totalBlinks = sessions.reduce((sum, s) => sum + s.blinkCount, 0);
  const avgRate = Math.round(
    sessions.reduce((sum, s) => sum + s.avgBlinkRate, 0) / sessions.length
  );

  // Reverse so charts read oldest -> newest left-to-right
  const chartData = [...sessions]
    .slice(0, 15)
    .reverse()
    .map((s, idx) => ({
      name: `#${idx + 1}`,
      date: new Date(s.endTime).toLocaleDateString(),
      blinkRate: s.avgBlinkRate,
      durationMin: Number((s.durationSeconds / 60).toFixed(1)),
      blinks: s.blinkCount,
    }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <div className="grid-4">
        <div className="card stat-card">
          <div className="stat-header">
            <span>Total Sessions</span>
            <BarChart3 size={16} />
          </div>
          <div className="stat-value">{sessions.length}</div>
          <div className="stat-note">Stored locally in browser</div>
        </div>
        <div className="card stat-card">
          <div className="stat-header">
            <span>Total Screen Time</span>
            <Clock size={16} />
          </div>
          <div className="stat-value">{formatDuration(totalDurationSec)}</div>
          <div className="stat-note">Combined session duration</div>
        </div>
        <div className="card stat-card">
          <div className="stat-header">
            <span>Total Blinks</span>
            <Eye size={16} />
          </div>
          <div className="stat-value">{totalBlinks}</div>
          <div className="stat-note">Across all saved sessions</div>
        </div>
        <div className="card stat-card">
          <div className="stat-header">
            <span>Avg Blink Rate</span>
            <Activity size={16} />
          </div>
          <div className="stat-value">{avgRate}/m</div>
          <div className="stat-note">Average across sessions</div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="card">
          <h3 style={{ marginBottom: "14px" }}>Blink Rate Trend (/min)</h3>
          <div style={{ width: "100%", height: "240px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    color: "var(--text)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="blinkRate"
                  name="Blinks/min"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: "14px" }}>Session Duration (min)</h3>
          <div style={{ width: "100%", height: "240px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={12} />
                <YAxis stroke="var(--text-secondary)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                    color: "var(--text)",
                  }}
                />
                <Bar
                  dataKey="durationMin"
                  name="Minutes"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "14px",
          }}
        >
          <h3>Session History ({sessions.length})</h3>
          <div className="camera-controls">
            <button className="btn-primary" onClick={handleExportCSV}>
              <Download size={15} /> Export CSV
            </button>
            <button className="btn-danger" onClick={onClearSessions}>
              <Trash2 size={15} /> Clear All
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border)" }}>
                <th style={{ padding: "10px 8px" }}>Date &amp; Time</th>
                <th style={{ padding: "10px 8px" }}>Duration</th>
                <th style={{ padding: "10px 8px" }}>Blinks</th>
                <th style={{ padding: "10px 8px" }}>Avg Rate</th>
                <th style={{ padding: "10px 8px" }}>Long Closures</th>
                <th style={{ padding: "10px 8px" }}>Breaks</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "10px 8px" }}>
                    {new Date(s.endTime).toLocaleString()}
                  </td>
                  <td style={{ padding: "10px 8px", fontFamily: "var(--mono)" }}>
                    {formatDuration(s.durationSeconds)}
                  </td>
                  <td style={{ padding: "10px 8px", fontFamily: "var(--mono)" }}>
                    {s.blinkCount}
                  </td>
                  <td style={{ padding: "10px 8px", fontFamily: "var(--mono)" }}>
                    {s.avgBlinkRate}/m
                  </td>
                  <td style={{ padding: "10px 8px", fontFamily: "var(--mono)" }}>
                    {s.longClosures}
                  </td>
                  <td style={{ padding: "10px 8px", fontFamily: "var(--mono)" }}>
                    {s.breaksTaken || 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}