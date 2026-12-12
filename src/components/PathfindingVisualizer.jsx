import React, { useState, useEffect, useMemo } from 'react';
import { PATHFINDING_ALGORITHMS, generatePathfindingSteps } from '../algorithms/pathfinding';
import { InfoSidebar } from './InfoSidebar';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Sparkles, Trash2 } from './Icons';

const ROWS = 13;
const COLS = 23;

function createInitialWalls() {
  const w = new Set();
  for (let r = 2; r <= 10; r++) {
    if (r !== 6) w.add(`${r},8`);
  }
  for (let r = 1; r <= 9; r++) {
    if (r !== 3) w.add(`${r},15`);
  }
  return w;
}

export function PathfindingVisualizer() {
  const [algoId, setAlgoId] = useState('astar');
  const [start, setStart] = useState([6, 3]);
  const [end, setEnd] = useState([6, 19]);
  const [walls, setWalls] = useState(() => createInitialWalls());
  const [drawMode, setDrawMode] = useState('wall'); // 'wall' | 'start' | 'end'
  const [isMouseDown, setIsMouseDown] = useState(false);

  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1.5);

  const steps = useMemo(
    () => generatePathfindingSteps(algoId, ROWS, COLS, walls, start, end),
    [algoId, walls, start, end]
  );
  const current = steps[Math.min(stepIdx, steps.length - 1)];
  const algoMeta = PATHFINDING_ALGORITHMS[algoId];

  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [algoId, walls, start, end]);

  useEffect(() => {
    const onUp = () => setIsMouseDown(false);
    window.addEventListener('mouseup', onUp);
    return () => window.removeEventListener('mouseup', onUp);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delay = Math.max(15, Math.round(90 / speed));
    const timer = setTimeout(() => {
      setStepIdx((prev) => Math.min(prev + 1, steps.length - 1));
    }, delay);
    return () => clearTimeout(timer);
  }, [isPlaying, stepIdx, steps.length, speed]);

  const handleCellAction = (r, c, isClick = false) => {
    const k = `${r},${c}`;
    const isStart = r === start[0] && c === start[1];
    const isEnd = r === end[0] && c === end[1];

    if (drawMode === 'start' && !isEnd && !walls.has(k)) {
      setStart([r, c]);
      return;
    }
    if (drawMode === 'end' && !isStart && !walls.has(k)) {
      setEnd([r, c]);
      return;
    }
    if (drawMode === 'wall' && !isStart && !isEnd) {
      setWalls((prev) => {
        const next = new Set(prev);
        if (isClick && next.has(k)) next.delete(k);
        else next.add(k);
        return next;
      });
    }
  };

  const handleRandomWalls = () => {
    const next = new Set();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === start[0] && c === start[1]) || (r === end[0] && c === end[1])) continue;
        if (Math.random() < 0.26) next.add(`${r},${c}`);
      }
    }
    setWalls(next);
  };

  return (
    <div className="workspace">
      <div className="main-column">
        {/* Top Controls */}
        <div className="panel toolbar">
          <div className="pill-select">
            {Object.values(PATHFINDING_ALGORITHMS).map((algo) => (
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
            <div className="pill-select">
              <button
                className={`pill-option ${drawMode === 'wall' ? 'active' : ''}`}
                onClick={() => setDrawMode('wall')}
              >
                Draw Wall
              </button>
              <button
                className={`pill-option ${drawMode === 'start' ? 'active' : ''}`}
                onClick={() => setDrawMode('start')}
              >
                Move Start
              </button>
              <button
                className={`pill-option ${drawMode === 'end' ? 'active' : ''}`}
                onClick={() => setDrawMode('end')}
              >
                Move Target
              </button>
            </div>
            <button className="btn" onClick={handleRandomWalls}>
              <Sparkles size={14} /> Random Walls
            </button>
            <button className="btn btn-rose" onClick={() => setWalls(new Set())}>
              <Trash2 size={14} /> Clear Walls
            </button>
          </div>
        </div>

        {/* Grid Stage */}
        <div className="stage">
          <div className="panel-header" style={{ marginBottom: 12 }}>
            <div className="legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-sage)' }} />
                Start (S)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--accent-terracotta)' }} />
                Target (T)
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-slate)' }} />
                Wall
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-amber-dim)', border: '1px solid rgba(226, 164, 76, 0.65)' }} />
                Frontier
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-blue-dim)', border: '1px solid rgba(107, 140, 174, 0.45)' }} />
                Visited
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--vis-sage)' }} />
                Shortest Path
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

          <div
            className="path-grid"
            style={{ gridTemplateColumns: `repeat(${COLS}, 24px)` }}
            onMouseLeave={() => setIsMouseDown(false)}
          >
            {Array.from({ length: ROWS }, (_, r) =>
              Array.from({ length: COLS }, (_, c) => {
                const k = `${r},${c}`;
                const isStart = r === start[0] && c === start[1];
                const isEnd = r === end[0] && c === end[1];
                const isWall = walls.has(k);
                const isPath = current.path.has(k);
                const isFrontier = current.frontier.has(k);
                const isVisited = current.visited.has(k);

                let cls = 'grid-cell';
                if (isStart) cls += ' start';
                else if (isEnd) cls += ' end';
                else if (isWall) cls += ' wall';
                else if (isPath) cls += ' path';
                else if (isFrontier) cls += ' frontier';
                else if (isVisited) cls += ' visited';

                return (
                  <div
                    key={k}
                    className={cls}
                    onMouseDown={() => {
                      setIsMouseDown(true);
                      handleCellAction(r, c, true);
                    }}
                    onMouseEnter={() => {
                      if (isMouseDown) handleCellAction(r, c, false);
                    }}
                  >
                    {isStart ? 'S' : isEnd ? 'T' : ''}
                  </div>
                );
              })
            )}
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
              {isPlaying ? 'Pause' : stepIdx >= steps.length - 1 ? 'Replay' : 'Run Search'}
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
              min="0.5"
              max="4"
              step="0.5"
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
          { label: 'Cells Visited', value: current.visitedCount, color: 'var(--accent-primary)' },
          {
            label: 'Path Length',
            value: current.pathLength > 0 ? `${current.pathLength} steps` : '—',
            color: 'var(--accent-amber)',
          },
        ]}
        metrics={[
          { label: 'Time Complexity', value: algoMeta.timeComplexity },
          { label: 'Space Complexity', value: algoMeta.spaceComplexity },
          { label: 'Shortest Path', value: algoMeta.shortestPath },
          { label: 'Grid Size', value: `${ROWS} × ${COLS}` },
        ]}
      />
    </div>
  );
}
