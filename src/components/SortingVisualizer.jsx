import React, { useState, useEffect, useMemo } from 'react';
import { SORTING_ALGORITHMS, generateSortingSteps } from '../algorithms/sorting';
import { InfoSidebar } from './InfoSidebar';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Shuffle } from './Icons';

function makeRandomArray(size) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 88) + 12);
}

function makePresetArray(size, type) {
  if (type === 'reversed') {
    return Array.from({ length: size }, (_, i) => Math.round(95 - (i * 80) / Math.max(1, size - 1)));
  }
  if (type === 'nearly') {
    const arr = Array.from({ length: size }, (_, i) => Math.round(15 + (i * 80) / Math.max(1, size - 1)));
    for (let i = 0; i < Math.max(1, Math.floor(size / 5)); i++) {
      const a = Math.floor(Math.random() * size);
      const b = Math.floor(Math.random() * size);
      [arr[a], arr[b]] = [arr[b], arr[a]];
    }
    return arr;
  }
  return makeRandomArray(size);
}

export function SortingVisualizer() {
  const [algoId, setAlgoId] = useState('bubble');
  const [arraySize, setArraySize] = useState(14);
  const [baseArray, setBaseArray] = useState(() => makeRandomArray(14));
  const [customInput, setCustomInput] = useState('');
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const steps = useMemo(() => generateSortingSteps(algoId, baseArray), [algoId, baseArray]);
  const current = steps[Math.min(stepIdx, steps.length - 1)];
  const algoMeta = SORTING_ALGORITHMS[algoId];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [algoId, baseArray]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delay = Math.max(35, Math.round(360 / speed));
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speed]);

  const handleGenerate = (type = 'random', nextSize = arraySize) => {
    setIsPlaying(false);
    setBaseArray(makePresetArray(nextSize, type));
  };

  const handleSizeChange = (nextSize) => {
    setArraySize(nextSize);
    handleGenerate('random', nextSize);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const parsed = customInput
      .split(/[,\s]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= 1 && n <= 999)
      .slice(0, 28);
    if (parsed.length >= 2) {
      setIsPlaying(false);
      setArraySize(parsed.length);
      setBaseArray(parsed);
    }
  };

  const maxVal = Math.max(...current.array, 1);

  const getBarColor = (idx) => {
    if (current.swapping.includes(idx)) return 'var(--vis-terracotta)';
    if (current.comparing.includes(idx)) return 'var(--vis-amber)';
    if (current.pivot === idx) return 'var(--accent-terracotta)';
    if (current.sorted.includes(idx)) return 'var(--vis-sage)';
    if (current.range && idx >= current.range[0] && idx <= current.range[1]) {
      return 'var(--vis-blue)';
    }
    return 'rgba(107, 140, 174, 0.55)';
  };

  return (
    <div className="workspace">
      <div className="main-column">
        {/* Algorithm & Input Controls */}
        <div className="panel toolbar">
          <div className="pill-select">
            {Object.values(SORTING_ALGORITHMS).map((algo) => (
              <button
                key={algo.id}
                className={`pill-option ${algoId === algo.id ? 'active' : ''}`}
                onClick={() => setAlgoId(algo.id)}
              >
                {algo.name}
              </button>
            ))}
          </div>

          <div className="control-group">
            <button className="btn" onClick={() => handleGenerate('random')}>
              <Shuffle size={14} /> Random
            </button>
            <button className="btn" onClick={() => handleGenerate('nearly')}>
              Nearly Sorted
            </button>
            <button className="btn" onClick={() => handleGenerate('reversed')}>
              Reversed
            </button>
          </div>
        </div>

        {/* Stage */}
        <div className="stage">
          <div className="panel-header" style={{ marginBottom: 8 }}>
            <div className="legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'rgba(107, 140, 174, 0.55)' }} />
                Unsorted
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-amber)' }} />
                Comparing
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-terracotta)' }} />
                Swapping / Pivot
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-sage)' }} />
                Sorted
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

          <div className="bars-container">
            {current.array.map((val, idx) => {
              const heightPct = Math.max(8, Math.round((val / maxVal) * 100));
              const color = getBarColor(idx);
              return (
                <div key={idx} className="bar-wrapper">
                  {arraySize <= 22 && <span className="bar-value">{val}</span>}
                  <div
                    className="bar"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor: color,
                      transform: current.swapping.includes(idx) ? 'translateY(-3px)' : 'none',
                    }}
                  />
                  {arraySize <= 22 && <span className="bar-index">{idx}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Playback & Custom Input Bar */}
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

          <div className="control-group">
            <label className="range-label">
              Size: {arraySize}
              <input
                type="range"
                min="5"
                max="28"
                value={arraySize}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="range-input"
                style={{ width: 90 }}
              />
            </label>
            <label className="range-label">
              Speed: {speed}x
              <input
                type="range"
                min="0.25"
                max="4"
                step="0.25"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="range-input"
                style={{ width: 90 }}
              />
            </label>
          </div>

          <form onSubmit={handleApplyCustom} className="control-group">
            <input
              type="text"
              className="input"
              placeholder="Custom: 42, 17, 8, 99, 23"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              style={{ width: 190 }}
            />
            <button type="submit" className="btn">
              Apply
            </button>
          </form>
        </div>
      </div>

      <InfoSidebar
        title={algoMeta.name}
        summary={algoMeta.summary}
        narration={current.message}
        pseudocode={algoMeta.pseudocode}
        activeLine={current.line}
        telemetry={[
          { label: 'Comparisons', value: current.comparisons, color: 'var(--accent-amber)' },
          { label: 'Swaps / Writes', value: current.swaps, color: 'var(--accent-rose)' },
        ]}
        metrics={[
          { label: 'Best Time', value: algoMeta.timeBest },
          { label: 'Average Time', value: algoMeta.timeAvg },
          { label: 'Worst Time', value: algoMeta.timeWorst },
          { label: 'Space / Stable', value: `${algoMeta.space} · ${algoMeta.stable}` },
        ]}
      />
    </div>
  );
}
