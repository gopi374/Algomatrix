import React, { useState, useEffect, useMemo } from 'react';
import { SEARCHING_ALGORITHMS, generateSearchSteps } from '../algorithms/searching';
import { InfoSidebar } from './InfoSidebar';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Shuffle, Search } from './Icons';

function makeArray(size = 12) {
  const set = new Set();
  while (set.size < size) {
    set.add(Math.floor(Math.random() * 90) + 5);
  }
  return Array.from(set);
}

export function SearchingVisualizer() {
  const [algoId, setAlgoId] = useState('binary');
  const [baseArray, setBaseArray] = useState(() => makeArray(12));
  const [target, setTarget] = useState(() => baseArray[Math.floor(baseArray.length / 2)]);
  const [targetInput, setTargetInput] = useState(() =>
    String(baseArray[Math.floor(baseArray.length / 2)])
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const steps = useMemo(
    () => generateSearchSteps(algoId, baseArray, target),
    [algoId, baseArray, target]
  );
  const current = steps[Math.min(stepIdx, steps.length - 1)];
  const algoMeta = SEARCHING_ALGORITHMS[algoId];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [algoId, baseArray, target]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delay = Math.max(150, Math.round(750 / speed));
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speed]);

  const handleRandomize = () => {
    const next = makeArray(12);
    const pick = next[Math.floor(Math.random() * next.length)];
    setBaseArray(next);
    setTarget(pick);
    setTargetInput(String(pick));
  };

  const handleTargetSubmit = (e) => {
    e.preventDefault();
    const num = Number(targetInput);
    if (Number.isFinite(num)) {
      setTarget(num);
      setStepIdx(0);
      setIsPlaying(true);
    }
  };

  return (
    <div className="workspace">
      <div className="main-column">
        {/* Top Controls */}
        <div className="panel toolbar">
          <div className="pill-select">
            {Object.values(SEARCHING_ALGORITHMS).map((algo) => (
              <button
                key={algo.id}
                className={`pill-option ${algoId === algo.id ? 'active' : ''}`}
                onClick={() => setAlgoId(algo.id)}
              >
                {algo.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleTargetSubmit} className="control-group">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Target:</span>
            <input
              type="number"
              className="input"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              style={{ width: 84 }}
            />
            <button type="submit" className="btn btn-primary">
              <Search size={14} /> Search
            </button>
            <button type="button" className="btn" onClick={handleRandomize}>
              <Shuffle size={14} /> New Array
            </button>
          </form>
        </div>

        {/* Stage */}
        <div className="stage">
          <div className="panel-header">
            <div className="legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-strong)' }} />
                Active Window
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-amber)' }} />
                Checking / Mid
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-emerald)' }} />
                Found
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'rgba(148, 163, 184, 0.2)' }} />
                Eliminated
              </span>
            </div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: 'var(--text-secondary)',
              }}
            >
              Step {stepIdx + 1} / {steps.length}
            </span>
          </div>

          <div className="search-array">
            {current.array.map((val, idx) => {
              const isEliminated = current.eliminated.includes(idx);
              const isFound = current.found === idx;
              const isCurrent = current.current === idx;

              let borderColor = 'var(--border-strong)';
              let background = 'var(--bg-surface)';
              let color = 'var(--text-primary)';

              if (isFound) {
                borderColor = 'var(--vis-sage)';
                background = 'var(--vis-sage-dim)';
                color = 'var(--vis-sage-text)';
              } else if (isCurrent) {
                borderColor = 'var(--vis-amber)';
                background = 'var(--vis-amber-dim)';
                color = 'var(--vis-amber-text)';
              }

              const badges = [];
              if (current.low === idx) badges.push({ label: 'L', bg: 'var(--vis-blue-dim)', fg: 'var(--vis-blue-text)' });
              if (current.mid === idx) badges.push({ label: 'M', bg: 'var(--vis-amber-dim)', fg: 'var(--vis-amber-text)' });
              if (current.high === idx) badges.push({ label: 'H', bg: 'var(--vis-terracotta-dim)', fg: 'var(--vis-terracotta-text)' });

              return (
                <div
                  key={idx}
                  className={`array-cell ${isEliminated ? 'dimmed' : ''}`}
                  onClick={() => {
                    setTarget(val);
                    setTargetInput(String(val));
                  }}
                  style={{ cursor: 'pointer' }}
                  title="Click to set as target"
                >
                  <div className="pointer-badges">
                    {badges.map((b) => (
                      <span
                        key={b.label}
                        className="pointer-badge"
                        style={{ background: b.bg, color: b.fg }}
                      >
                        {b.label}
                      </span>
                    ))}
                  </div>
                  <div
                    className="array-box"
                    style={{
                      borderColor,
                      background,
                      color,
                      transform: isFound || isCurrent ? 'translateY(-4px)' : 'none',
                    }}
                  >
                    {val}
                  </div>
                  <span className="bar-index">[{idx}]</span>
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
            Tip: Click any cell to set its value as the search target.
          </div>
        </div>

        {/* Playback Controls */}
        <div className="panel toolbar">
          <div className="control-group">
            <button
              className="btn btn-icon"
              title="Reset"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
              }}
            >
              <RotateCcw size={15} />
            </button>
            <button
              className="btn btn-icon"
              title="Step Backward"
              disabled={stepIdx === 0}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.max(0, s - 1));
              }}
            >
              <SkipBack size={15} />
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                if (stepIdx >= steps.length - 1) setStepIdx(0);
                setIsPlaying((p) => !p);
              }}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              {isPlaying ? 'Pause' : stepIdx >= steps.length - 1 ? 'Replay' : 'Play'}
            </button>
            <button
              className="btn btn-icon"
              title="Step Forward"
              disabled={stepIdx >= steps.length - 1}
              onClick={() => {
                setIsPlaying(false);
                setStepIdx((s) => Math.min(steps.length - 1, s + 1));
              }}
            >
              <SkipForward size={15} />
            </button>
          </div>

          <label className="range-label">
            Speed: {speed}x
            <input
              type="range"
              min="0.25"
              max="3"
              step="0.25"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="range-input"
            />
          </label>
        </div>
      </div>

      <InfoSidebar
        title={algoMeta.name}
        summary={algoMeta.summary}
        narration={current.message}
        pseudocode={algoMeta.pseudocode}
        activeLine={current.line}
        telemetry={[
          { label: 'Target Value', value: target, color: 'var(--accent-primary)' },
          { label: 'Comparisons', value: current.comparisons, color: 'var(--accent-amber)' },
        ]}
        metrics={[
          { label: 'Best Time', value: algoMeta.timeBest },
          { label: 'Average Time', value: algoMeta.timeAvg },
          { label: 'Worst Time', value: algoMeta.timeWorst },
          { label: 'Requirement', value: algoMeta.requirement },
        ]}
      />
    </div>
  );
}
