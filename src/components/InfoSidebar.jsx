import React from 'react';
import { Code2, Cpu, Activity } from './Icons';

export function InfoSidebar({
  title,
  summary,
  narration,
  pseudocode = [],
  activeLine = -1,
  metrics = [],
  telemetry = [],
}) {
  return (
    <aside className="side-column">
      {/* Live Narration */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">
            <Activity size={16} color="var(--accent-terracotta)" />
            Live Execution Step
          </span>
        </div>
        <div className="narration-box">{narration}</div>
        {telemetry.length > 0 && (
          <div className="metrics-grid" style={{ marginTop: 12 }}>
            {telemetry.map((item) => (
              <div key={item.label} className="metric-card">
                <div className="metric-label">{item.label}</div>
                <div className="metric-value" style={{ color: item.color || 'var(--text-primary)' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pseudocode */}
      {pseudocode.length > 0 && (
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <Code2 size={16} color="var(--vis-blue)" />
              Pseudocode
            </span>
          </div>
          <div className="code-block">
            {pseudocode.map((line, idx) => (
              <div key={idx} className={`code-line ${idx === activeLine ? 'active' : ''}`}>
                <span className="code-ln">{idx + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complexity & Concept */}
      <div className="panel">
        <div className="panel-header">
          <span className="panel-title">
            <Cpu size={16} color="var(--vis-sage)" />
            {title}
          </span>
        </div>
        <p
          style={{
            fontSize: '0.82rem',
            lineHeight: 1.55,
            color: 'var(--text-secondary)',
            marginBottom: metrics.length > 0 ? 12 : 0,
          }}
        >
          {summary}
        </p>
        {metrics.length > 0 && (
          <div className="metrics-grid">
            {metrics.map((m) => (
              <div key={m.label} className="metric-card">
                <div className="metric-label">{m.label}</div>
                <div className="metric-value">{m.value}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
