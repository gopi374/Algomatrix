# Algomatrix

**Algomatrix** is an interactive visual notebook for learning Data Structures and Algorithms step by step. Designed with a warm, distraction-free editorial aesthetic and a light/dark theme toggle, it lets you inspect every comparison, swap, pointer movement, and graph traversal at your own pace.

---

## Features

### 1. Sorting Visualizer
- **Algorithms**: Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, and Quick Sort.
- **Playback Controls**: Play/Pause, Step Forward, Step Backward, Reset, and adjustable speed (`0.25x`–`4x`).
- **Input Options**: Adjustable array size (`5`–`28`), Random / Nearly Sorted / Reversed presets, and custom comma-separated input.
- **Live Telemetry**: Tracks comparisons and swaps/writes in real time.

### 2. Searching Visualizer
- **Algorithms**: Linear Search and Binary Search.
- **Visual Cues**: Displays `L` (low), `M` (mid), and `H` (high) pointer badges, dims eliminated search windows, and lets you click any cell to set it as the search target.

### 3. Data Structures Playground
- **Stack (LIFO)**: Push, Pop, Peek, and Clear with a `TOP` indicator and overflow/underflow feedback.
- **Queue (FIFO)**: Enqueue, Dequeue, Peek Front, and Clear with `FRONT` and `REAR` markers.
- **Singly Linked List**: Insert Head, Insert Tail, animated node-by-node Search, and Delete.
- **Binary Search Tree (BST)**: Interactive SVG tree with Insert, animated root-to-node Search, Sample Tree reset, and Inorder, Preorder, Postorder, and Level-Order traversal animations.

### 4. Graph & Pathfinding Visualizer
- **Algorithms**: Breadth-First Search (BFS), Depth-First Search (DFS), Dijkstra's Algorithm, and A* Search.
- **Interactive 13×23 Grid**: Click and drag to draw walls, reposition Start (`S`) and Target (`T`) cells, generate random walls, and step through frontier expansion and shortest-path reconstruction.

### 5. Educational Companion & Theme
- **Live Execution Narration**: Plain-English explanation of what is happening at each step.
- **Synchronized Pseudocode**: Highlights the currently executing line of pseudocode.
- **Complexity Reference**: Displays best/average/worst time complexity, space complexity, and key algorithm properties.
- **Light & Dark Themes**: Warm paper (`#faf8f5`) light mode and warm charcoal (`#161412`) dark mode with a terracotta (`#e07a5f`) interactive accent, persisted in `localStorage`.

---

## Tech Stack

- **React 19** + **Vite 6**
- **Vanilla CSS** with CSS custom properties (`Source Sans 3` + `JetBrains Mono`)
- Zero external runtime UI/icon dependencies (custom inline SVG icons)

---

## Project Structure

```text
src/
├── algorithms/
│   ├── pathfinding.js             # BFS, DFS, Dijkstra, and A* step generators
│   ├── searching.js               # Linear & Binary Search step generators
│   └── sorting.js                 # Bubble, Selection, Insertion, Merge, Quick Sort generators
├── components/
│   ├── DataStructureVisualizer.jsx
│   ├── Icons.jsx
│   ├── InfoSidebar.jsx            # Live narration, pseudocode highlighter, and complexity card
│   ├── PathfindingVisualizer.jsx
│   ├── SearchingVisualizer.jsx
│   └── SortingVisualizer.jsx
├── App.jsx                        # Main shell, module navigation, and light/dark theme toggle
├── index.css                      # Warm paper & dark charcoal theme system
└── main.jsx
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Run ESLint
npm run lint
```
