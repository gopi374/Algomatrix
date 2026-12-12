import React, { useState, useEffect } from 'react';
import { SortingVisualizer } from './components/SortingVisualizer';
import { SearchingVisualizer } from './components/SearchingVisualizer';
import { DataStructureVisualizer } from './components/DataStructureVisualizer';
import { PathfindingVisualizer } from './components/PathfindingVisualizer';
import { BarChart3, Search, Layers, Grid, Sun, Moon } from './components/Icons';

const MODULES = [
  { id: 'sorting', label: 'Sorting', icon: BarChart3 },
  { id: 'searching', label: 'Searching', icon: Search },
  { id: 'datastructures', label: 'Data Structures', icon: Layers },
  { id: 'pathfinding', label: 'Graph & Pathfinding', icon: Grid },
];

export default function App() {
  const [activeModule, setActiveModule] = useState('sorting');
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('algomatrix-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('algomatrix-theme', theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          {/* Hand-drawn style imperfect matrix mark */}
          <div className="brand-mark" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
              <path
                d="M5.5 7.5C11 6.2 24.5 6.8 30 7.4C30.8 14 30.2 23.5 29.6 29.5C22.5 30.2 12 29.6 6.2 29C5.4 22.5 5.8 13.5 5.5 7.5Z"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11.5 24L17.8 11.5L24.5 24"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.8 19.5C16.5 19.2 19.5 19.4 22.2 19.7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div>
            <div className="brand-title">Algomatrix</div>
            <div className="brand-subtitle">A visual notebook for data structures &amp; algorithms</div>
          </div>
        </div>

        <div className="topbar-actions">
          <nav className="module-tabs" aria-label="Algorithm and Data Structure Modules">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  className={`module-tab ${activeModule === mod.id ? 'active' : ''}`}
                  onClick={() => setActiveModule(mod.id)}
                >
                  <Icon size={15} />
                  {mod.label}
                </button>
              );
            })}
          </nav>

          <button
            className="btn btn-icon"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </header>

      {activeModule === 'sorting' && <SortingVisualizer />}
      {activeModule === 'searching' && <SearchingVisualizer />}
      {activeModule === 'datastructures' && <DataStructureVisualizer />}
      {activeModule === 'pathfinding' && <PathfindingVisualizer />}

      <footer className="app-footer">
        Hand-crafted with curiosity for learning algorithms step by step — Algomatrix
        <br />
        Made by ❤️<a style={{ textDecoration: "none", color: "#e07a5f" }} href='https://gopibanjara.netlify.app/'>~gopi</a>
      </footer>
    </div>
  );
}
