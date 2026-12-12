export const PATHFINDING_ALGORITHMS = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    shortestPath: 'Yes (Unweighted)',
    summary:
      'Explores neighbors layer by layer using a FIFO queue, guaranteeing the shortest path on an unweighted grid.',
    pseudocode: [
      'queue.enqueue(start); visited.add(start)',
      'while queue not empty:',
      '  curr = queue.dequeue()',
      '  if curr == target: return reconstructPath()',
      '  for next in neighbors(curr):',
      '    if next not visited and not wall:',
      '      visited.add(next); parent[next] = curr; queue.enqueue(next)',
    ],
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    shortestPath: 'No',
    summary:
      'Dives as deep as possible along each branch using a LIFO stack before backtracking. Does not guarantee the shortest path.',
    pseudocode: [
      'stack.push(start)',
      'while stack not empty:',
      '  curr = stack.pop()',
      '  if curr in visited: continue',
      '  visited.add(curr)',
      '  if curr == target: return reconstructPath()',
      '  for next in neighbors(curr): stack.push(next)',
    ],
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    shortestPath: 'Yes',
    summary:
      'Expands the unvisited node with the smallest known distance from the start node, guaranteeing the shortest path.',
    pseudocode: [
      'dist[start] = 0; pq.push((0, start))',
      'while pq not empty:',
      '  curr = pq.popMin()',
      '  if curr == target: return reconstructPath()',
      '  for next in neighbors(curr):',
      '    if dist[curr] + 1 < dist[next]:',
      '      dist[next] = dist[curr] + 1; pq.push((dist[next], next))',
    ],
  },
  astar: {
    id: 'astar',
    name: 'A* Search',
    timeComplexity: 'O(E)',
    spaceComplexity: 'O(V)',
    shortestPath: 'Yes (Admissible h)',
    summary:
      'Uses f(n) = g(n) + h(n) (Manhattan distance heuristic) to steer exploration directly toward the target while guaranteeing the shortest path.',
    pseudocode: [
      'g[start] = 0; f[start] = h(start, target)',
      'while openSet not empty:',
      '  curr = lowest f-score in openSet',
      '  if curr == target: return reconstructPath()',
      '  for next in neighbors(curr):',
      '    tentative_g = g[curr] + 1',
      '    if tentative_g < g[next]: update g, f & parent',
    ],
  },
};

const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

const keyOf = (r, c) => `${r},${c}`;

function reconstructPath(parent, startKey, endKey) {
  const path = [];
  let curr = endKey;
  while (curr && curr !== startKey) {
    path.push(curr);
    curr = parent.get(curr);
  }
  if (curr === startKey) path.push(startKey);
  return path.reverse();
}

export function generatePathfindingSteps(algorithmId, rows, cols, walls, start, end) {
  const startKey = keyOf(start[0], start[1]);
  const endKey = keyOf(end[0], end[1]);
  const steps = [];

  const getNeighbors = (r, c) => {
    const res = [];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        const k = keyOf(nr, nc);
        if (!walls.has(k)) res.push([nr, nc, k]);
      }
    }
    return res;
  };

  const visited = new Set();
  const parent = new Map();

  const record = (frontierIterable, path = [], line = 1, message = '') => {
    steps.push({
      visited: new Set(visited),
      frontier: new Set(frontierIterable),
      path: new Set(path),
      visitedCount: visited.size,
      pathLength: path.length > 0 ? path.length - 1 : 0,
      line,
      message,
    });
  };

  if (algorithmId === 'bfs') {
    const queue = [[start[0], start[1], startKey]];
    visited.add(startKey);
    record(
      queue.map((q) => q[2]),
      [],
      0,
      `Initialized BFS queue at start (${start[0]}, ${start[1]}).`
    );

    while (queue.length > 0) {
      const [r, c, currKey] = queue.shift();
      if (currKey === endKey) {
        const path = reconstructPath(parent, startKey, endKey);
        record([], path, 3, `Target reached! Shortest path length: ${path.length - 1} steps.`);
        return steps;
      }
      for (const [nr, nc, nk] of getNeighbors(r, c)) {
        if (!visited.has(nk)) {
          visited.add(nk);
          parent.set(nk, currKey);
          queue.push([nr, nc, nk]);
        }
      }
      record(
        queue.map((q) => q[2]),
        [],
        6,
        `Expanded (${r}, ${c}) — ${visited.size} cells visited, ${queue.length} in queue.`
      );
    }
  } else if (algorithmId === 'dfs') {
    const stack = [[start[0], start[1], startKey]];
    record(
      [startKey],
      [],
      0,
      `Initialized DFS stack at start (${start[0]}, ${start[1]}).`
    );

    while (stack.length > 0) {
      const [r, c, currKey] = stack.pop();
      if (visited.has(currKey)) continue;
      visited.add(currKey);

      if (currKey === endKey) {
        const path = reconstructPath(parent, startKey, endKey);
        record([], path, 5, `Target reached via DFS! Path length: ${path.length - 1} steps.`);
        return steps;
      }

      for (const [nr, nc, nk] of getNeighbors(r, c)) {
        if (!visited.has(nk)) {
          if (!parent.has(nk)) parent.set(nk, currKey);
          stack.push([nr, nc, nk]);
        }
      }
      record(
        stack.map((s) => s[2]),
        [],
        6,
        `Visited (${r}, ${c}) — stack depth: ${stack.length}.`
      );
    }
  } else if (algorithmId === 'dijkstra' || algorithmId === 'astar') {
    const gScore = new Map([[startKey, 0]]);
    const fScore = new Map([
      [
        startKey,
        algorithmId === 'astar'
          ? Math.abs(start[0] - end[0]) + Math.abs(start[1] - end[1])
          : 0,
      ],
    ]);
    const open = [[start[0], start[1], startKey]];

    record(
      [startKey],
      [],
      0,
      `Initialized ${PATHFINDING_ALGORITHMS[algorithmId].name} at (${start[0]}, ${start[1]}).`
    );

    while (open.length > 0) {
      open.sort((a, b) => (fScore.get(a[2]) ?? Infinity) - (fScore.get(b[2]) ?? Infinity));
      const [r, c, currKey] = open.shift();
      if (visited.has(currKey)) continue;
      visited.add(currKey);

      if (currKey === endKey) {
        const path = reconstructPath(parent, startKey, endKey);
        record(
          [],
          path,
          3,
          `Target reached! Shortest path length: ${path.length - 1} steps (${visited.size} explored).`
        );
        return steps;
      }

      const currG = gScore.get(currKey) ?? Infinity;
      for (const [nr, nc, nk] of getNeighbors(r, c)) {
        if (visited.has(nk)) continue;
        const tentativeG = currG + 1;
        if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          parent.set(nk, currKey);
          gScore.set(nk, tentativeG);
          const h =
            algorithmId === 'astar'
              ? Math.abs(nr - end[0]) + Math.abs(nc - end[1])
              : 0;
          fScore.set(nk, tentativeG + h);
          open.push([nr, nc, nk]);
        }
      }

      record(
        open.map((o) => o[2]),
        [],
        6,
        `Expanded (${r}, ${c}) with g=${currG} — ${visited.size} cells visited.`
      );
    }
  }

  record([], [], 1, 'No path exists between Start and Target!');
  return steps;
}
