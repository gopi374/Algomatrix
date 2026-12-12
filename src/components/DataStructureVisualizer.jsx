import React, { useState, useEffect } from 'react';
import { InfoSidebar } from './InfoSidebar';
import { Plus, Trash2, Search, ArrowRight, RotateCcw, Sparkles } from './Icons';

const DS_META = {
  stack: {
    name: 'Stack (LIFO)',
    summary:
      'A Last-In, First-Out linear structure. Elements are added (pushed) and removed (popped) exclusively from the top.',
    pseudocode: [
      'push(x): if full -> overflow; top++; arr[top] = x',
      'pop(): if empty -> underflow; return arr[top--]',
      'peek(): return arr[top]',
    ],
    metrics: [
      { label: 'Push', value: 'O(1)' },
      { label: 'Pop', value: 'O(1)' },
      { label: 'Peek', value: 'O(1)' },
      { label: 'Space', value: 'O(n)' },
    ],
  },
  queue: {
    name: 'Queue (FIFO)',
    summary:
      'A First-In, First-Out linear structure. New elements join at the rear (enqueue) and leave from the front (dequeue).',
    pseudocode: [
      'enqueue(x): append x to rear',
      'dequeue(): if empty -> underflow; remove front',
      'peek(): return front element',
    ],
    metrics: [
      { label: 'Enqueue', value: 'O(1)' },
      { label: 'Dequeue', value: 'O(1)' },
      { label: 'Peek', value: 'O(1)' },
      { label: 'Space', value: 'O(n)' },
    ],
  },
  linkedlist: {
    name: 'Singly Linked List',
    summary:
      'A chain of nodes where each node stores a value and a pointer to the next node. Supports O(1) head insertion and O(n) traversal.',
    pseudocode: [
      'insertHead(x): node.next = head; head = node',
      'insertTail(x): walk to tail; tail.next = node',
      'search(x): curr = head; while curr: check & advance',
      'delete(x): prev.next = curr.next',
    ],
    metrics: [
      { label: 'Insert Head', value: 'O(1)' },
      { label: 'Insert Tail', value: 'O(n)' },
      { label: 'Search', value: 'O(n)' },
      { label: 'Delete', value: 'O(n)' },
    ],
  },
  bst: {
    name: 'Binary Search Tree (BST)',
    summary:
      'A hierarchical tree where every left descendant is smaller than its parent and every right descendant is larger, enabling fast logarithmic lookups.',
    pseudocode: [
      'insert(node, x):',
      '  if node == null: return new Node(x)',
      '  if x < node.val: node.left = insert(node.left, x)',
      '  else if x > node.val: node.right = insert(node.right, x)',
      'search(node, x): compare x and recurse left/right',
    ],
    metrics: [
      { label: 'Search (Avg)', value: 'O(log n)' },
      { label: 'Insert (Avg)', value: 'O(log n)' },
      { label: 'Worst (Skewed)', value: 'O(n)' },
      { label: 'Space', value: 'O(n)' },
    ],
  },
};

/* --- BST Helpers --- */
function insertBst(root, val) {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) return { ...root, left: insertBst(root.left, val) };
  if (val > root.val) return { ...root, right: insertBst(root.right, val) };
  return root;
}

function buildSampleBst() {
  let root = null;
  for (const v of [50, 30, 70, 20, 40, 60, 80]) {
    root = insertBst(root, v);
  }
  return root;
}

function layoutBst(root) {
  const nodes = [];
  const edges = [];
  const traverse = (node, x, y, dx) => {
    if (!node) return;
    nodes.push({ val: node.val, x, y });
    if (node.left) {
      const lx = x - dx;
      const ly = y + 72;
      edges.push({ x1: x, y1: y, x2: lx, y2: ly });
      traverse(node.left, lx, ly, dx * 0.52);
    }
    if (node.right) {
      const rx = x + dx;
      const ry = y + 72;
      edges.push({ x1: x, y1: y, x2: rx, y2: ry });
      traverse(node.right, rx, ry, dx * 0.52);
    }
  };
  traverse(root, 320, 44, 135);
  return { nodes, edges };
}

function getBstTraversal(root, mode) {
  const order = [];
  if (!root) return order;
  if (mode === 'inorder') {
    const dfs = (n) => {
      if (!n) return;
      dfs(n.left);
      order.push(n.val);
      dfs(n.right);
    };
    dfs(root);
  } else if (mode === 'preorder') {
    const dfs = (n) => {
      if (!n) return;
      order.push(n.val);
      dfs(n.left);
      dfs(n.right);
    };
    dfs(root);
  } else if (mode === 'postorder') {
    const dfs = (n) => {
      if (!n) return;
      dfs(n.left);
      dfs(n.right);
      order.push(n.val);
    };
    dfs(root);
  } else {
    const q = [root];
    while (q.length) {
      const curr = q.shift();
      order.push(curr.val);
      if (curr.left) q.push(curr.left);
      if (curr.right) q.push(curr.right);
    }
  }
  return order;
}

export function DataStructureVisualizer() {
  const [dsType, setDsType] = useState('stack');
  const [inputVal, setInputVal] = useState('');
  const [narration, setNarration] = useState('Select an operation below to interact with the Stack.');
  const [activeLine, setActiveLine] = useState(-1);

  // Stack state
  const [stack, setStack] = useState([14, 29, 42]);
  const [stackHighlight, setStackHighlight] = useState(null);

  // Queue state
  const [queue, setQueue] = useState([10, 25, 38]);
  const [queueHighlight, setQueueHighlight] = useState(null);

  // Linked List state
  const [list, setList] = useState([12, 27, 45, 63]);
  const [llActiveIdx, setLlActiveIdx] = useState(null);
  const [llFoundIdx, setLlFoundIdx] = useState(null);

  // BST state
  const [bstRoot, setBstRoot] = useState(() => buildSampleBst());
  const [bstVisited, setBstVisited] = useState([]);
  const [bstActive, setBstActive] = useState(null);
  const [bstFound, setBstFound] = useState(null);
  const [traversalOutput, setTraversalOutput] = useState([]);

  useEffect(() => {
    setActiveLine(-1);
    setLlActiveIdx(null);
    setLlFoundIdx(null);
    setBstVisited([]);
    setBstActive(null);
    setBstFound(null);
    setTraversalOutput([]);
    setNarration(`Switched to ${DS_META[dsType].name}. Try inserting, searching, or removing elements.`);
  }, [dsType]);

  const parseVal = () => {
    const trimmed = inputVal.trim();
    if (trimmed === '') return Math.floor(Math.random() * 90) + 10;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  /* --- Stack Actions --- */
  const handlePush = () => {
    const val = parseVal();
    if (val === null) return;
    if (stack.length >= 7) {
      setActiveLine(0);
      setNarration('Stack Overflow! Maximum visual capacity (7) reached.');
      return;
    }
    const next = [...stack, val];
    setStack(next);
    setStackHighlight(next.length - 1);
    setActiveLine(0);
    setInputVal('');
    setNarration(`Pushed ${val} onto the top of the stack (size = ${next.length}).`);
  };

  const handlePop = () => {
    if (stack.length === 0) {
      setActiveLine(1);
      setNarration('Stack Underflow! The stack is already empty.');
      return;
    }
    const popped = stack[stack.length - 1];
    setStack(stack.slice(0, -1));
    setStackHighlight(null);
    setActiveLine(1);
    setNarration(`Popped ${popped} from the top of the stack.`);
  };

  const handlePeekStack = () => {
    if (stack.length === 0) {
      setNarration('Stack is empty — nothing to peek.');
      return;
    }
    setStackHighlight(stack.length - 1);
    setActiveLine(2);
    setNarration(`Peek: top element is ${stack[stack.length - 1]}.`);
  };

  /* --- Queue Actions --- */
  const handleEnqueue = () => {
    const val = parseVal();
    if (val === null) return;
    if (queue.length >= 8) {
      setNarration('Queue visual limit (8) reached. Dequeue an item first.');
      return;
    }
    const next = [...queue, val];
    setQueue(next);
    setQueueHighlight(next.length - 1);
    setActiveLine(0);
    setInputVal('');
    setNarration(`Enqueued ${val} at the rear of the queue.`);
  };

  const handleDequeue = () => {
    if (queue.length === 0) {
      setActiveLine(1);
      setNarration('Queue Underflow! No elements left to dequeue.');
      return;
    }
    const front = queue[0];
    setQueue(queue.slice(1));
    setQueueHighlight(0);
    setActiveLine(1);
    setNarration(`Dequeued ${front} from the front of the queue.`);
  };

  /* --- Linked List Actions --- */
  const animateListTraversal = (targetVal, onDone) => {
    setLlFoundIdx(null);
    setLlActiveIdx(null);
    let idx = 0;
    const step = () => {
      if (idx >= list.length) {
        setLlActiveIdx(null);
        onDone(-1);
        return;
      }
      setLlActiveIdx(idx);
      if (list[idx] === targetVal) {
        setLlFoundIdx(idx);
        onDone(idx);
        return;
      }
      idx++;
      setTimeout(step, 340);
    };
    step();
  };

  const handleLlInsertHead = () => {
    const val = parseVal();
    if (val === null) return;
    setList([val, ...list.slice(0, 8)]);
    setLlActiveIdx(0);
    setLlFoundIdx(0);
    setActiveLine(0);
    setInputVal('');
    setNarration(`Inserted ${val} at HEAD in O(1) time.`);
  };

  const handleLlInsertTail = () => {
    const val = parseVal();
    if (val === null) return;
    if (list.length >= 9) {
      setNarration('Visual limit (9 nodes) reached.');
      return;
    }
    const next = [...list, val];
    setList(next);
    setLlActiveIdx(next.length - 1);
    setLlFoundIdx(next.length - 1);
    setActiveLine(1);
    setInputVal('');
    setNarration(`Traversed to tail and appended ${val}.`);
  };

  const handleLlSearch = () => {
    const val = parseVal();
    if (val === null) return;
    setActiveLine(2);
    setNarration(`Traversing from HEAD to search for ${val}...`);
    animateListTraversal(val, (foundIdx) => {
      if (foundIdx >= 0) {
        setNarration(`Found ${val} at node index ${foundIdx}!`);
      } else {
        setNarration(`Reached NULL — ${val} is not in the linked list.`);
      }
    });
  };

  const handleLlDelete = () => {
    const val = parseVal();
    if (val === null) return;
    setActiveLine(3);
    const idx = list.indexOf(val);
    if (idx === -1) {
      setNarration(`Value ${val} not found in the linked list.`);
      return;
    }
    setList(list.filter((_, i) => i !== idx));
    setLlActiveIdx(null);
    setLlFoundIdx(null);
    setInputVal('');
    setNarration(`Unlinked and deleted node ${val} (was at index ${idx}).`);
  };

  /* --- BST Actions --- */
  const handleBstInsert = () => {
    const val = parseVal();
    if (val === null) return;
    setBstRoot((prev) => insertBst(prev, val));
    setBstFound(val);
    setBstActive(val);
    setActiveLine(1);
    setInputVal('');
    setNarration(`Inserted ${val} into the Binary Search Tree.`);
  };

  const handleBstSearch = () => {
    const val = parseVal();
    if (val === null || !bstRoot) return;
    setActiveLine(4);
    setBstVisited([]);
    setBstFound(null);
    setTraversalOutput([]);

    const path = [];
    let curr = bstRoot;
    let found = false;
    while (curr) {
      path.push(curr.val);
      if (curr.val === val) {
        found = true;
        break;
      }
      curr = val < curr.val ? curr.left : curr.right;
    }

    let i = 0;
    const tick = () => {
      if (i >= path.length) {
        setBstActive(null);
        setNarration(
          found
            ? `Found ${val} after visiting ${path.length} node(s)!`
            : `${val} is not in the BST (reached null after ${path.length} comparisons).`
        );
        if (found) setBstFound(val);
        return;
      }
      const nodeVal = path[i];
      setBstActive(nodeVal);
      setBstVisited((v) => [...v, nodeVal]);
      setNarration(`Comparing target ${val} with node ${nodeVal}...`);
      i++;
      setTimeout(tick, 420);
    };
    tick();
  };

  const handleBstTraverse = (mode) => {
    if (!bstRoot) return;
    const order = getBstTraversal(bstRoot, mode);
    setBstVisited([]);
    setBstFound(null);
    setTraversalOutput([]);
    setNarration(`Running ${mode.toUpperCase()} traversal...`);

    let i = 0;
    const tick = () => {
      if (i >= order.length) {
        setBstActive(null);
        setNarration(`${mode.toUpperCase()} traversal complete: [${order.join(' → ')}]`);
        return;
      }
      const v = order[i];
      setBstActive(v);
      setBstVisited((prev) => [...prev, v]);
      setTraversalOutput((prev) => [...prev, v]);
      i++;
      setTimeout(tick, 380);
    };
    tick();
  };

  const bstLayout = dsType === 'bst' ? layoutBst(bstRoot) : { nodes: [], edges: [] };
  const meta = DS_META[dsType];

  return (
    <div className="workspace">
      <div className="main-column">
        {/* DS Selector */}
        <div className="panel toolbar">
          <div className="pill-select">
            {Object.entries(DS_META).map(([id, info]) => (
              <button
                key={id}
                className={`pill-option ${dsType === id ? 'active' : ''}`}
                onClick={() => setDsType(id)}
              >
                {info.name}
              </button>
            ))}
          </div>

          <div className="control-group">
            <input
              type="number"
              className="input"
              placeholder="Value (or random)"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              style={{ width: 150 }}
            />
          </div>
        </div>

        {/* Visualization Stage */}
        <div className="stage">
          {dsType === 'stack' && (
            <div className="ds-stage-center">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                TOP ↑ (Last-In, First-Out)
              </div>
              <div className="stack-container">
                {stack.length === 0 ? (
                  <div style={{ margin: 'auto', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    Empty Stack
                  </div>
                ) : (
                  stack.map((val, idx) => (
                    <div
                      key={`${idx}-${val}`}
                      className={`stack-item ${stackHighlight === idx ? 'highlight' : ''}`}
                    >
                      <span>{val}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {idx === stack.length - 1 ? 'TOP' : `[${idx}]`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {dsType === 'queue' && (
            <div className="ds-stage-center">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: '100%',
                  maxWidth: 520,
                  fontSize: '0.76rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>← DEQUEUE (Front)</span>
                <span>ENQUEUE (Rear) ←</span>
              </div>
              <div className="queue-track">
                {queue.length === 0 ? (
                  <div style={{ margin: 'auto', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    Empty Queue
                  </div>
                ) : (
                  queue.map((val, idx) => (
                    <div
                      key={`${idx}-${val}`}
                      className={`queue-item ${queueHighlight === idx ? 'highlight' : ''}`}
                    >
                      <span>{val}</span>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        {idx === 0 ? 'FRONT' : idx === queue.length - 1 ? 'REAR' : `[${idx}]`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {dsType === 'linkedlist' && (
            <div className="ds-stage-center">
              <div className="ll-track">
                <span
                  className="pointer-badge"
                  style={{
                    background: 'var(--accent-primary-dim)',
                    color: 'var(--accent-primary)',
                    padding: '5px 9px',
                    fontSize: '0.75rem',
                  }}
                >
                  HEAD
                </span>
                <ArrowRight size={16} color="var(--text-muted)" />
                {list.map((val, idx) => (
                  <div key={`${idx}-${val}`} className="ll-node-group">
                    <div
                      className={`ll-node ${llFoundIdx === idx ? 'found' : ''} ${
                        llActiveIdx === idx ? 'active' : ''
                      }`}
                    >
                      <div className="ll-data">{val}</div>
                      <div className="ll-next">next</div>
                    </div>
                    <ArrowRight size={16} color="var(--text-muted)" />
                  </div>
                ))}
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                  }}
                >
                  NULL
                </span>
              </div>
            </div>
          )}

          {dsType === 'bst' && (
            <div className="ds-stage-center" style={{ justifyContent: 'flex-start' }}>
              <svg width="100%" viewBox="0 0 640 310" style={{ maxHeight: 310 }}>
                {bstLayout.edges.map((e, i) => (
                  <line
                    key={i}
                    x1={e.x1}
                    y1={e.y1}
                    x2={e.x2}
                    y2={e.y2}
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                  />
                ))}
                {bstLayout.nodes.map((n) => {
                  const isFound = bstFound === n.val;
                  const isActive = bstActive === n.val;
                  const isVisited = bstVisited.includes(n.val);

                  let fill = 'var(--bg-panel)';
                  let stroke = 'var(--border-strong)';
                  let textColor = 'var(--text-primary)';

                  if (isFound) {
                    fill = 'var(--vis-sage-dim)';
                    stroke = 'var(--vis-sage)';
                    textColor = 'var(--vis-sage-text)';
                  } else if (isActive) {
                    fill = 'var(--vis-amber-dim)';
                    stroke = 'var(--vis-amber)';
                    textColor = 'var(--vis-amber-text)';
                  } else if (isVisited) {
                    fill = 'var(--vis-blue-dim)';
                    stroke = 'var(--vis-blue)';
                    textColor = 'var(--vis-blue-text)';
                  }

                  return (
                    <g key={n.val}>
                      <circle
                        cx={n.x}
                        cy={n.y}
                        r="20"
                        fill={fill}
                        stroke={stroke}
                        strokeWidth="2.2"
                      />
                      <text
                        x={n.x}
                        y={n.y + 5}
                        textAnchor="middle"
                        fill={textColor}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="13"
                        fontWeight="600"
                      >
                        {n.val}
                      </text>
                    </g>
                  );
                })}
              </svg>
              {traversalOutput.length > 0 && (
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    color: 'var(--accent-primary)',
                    background: 'var(--bg-surface)',
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  Output: [{traversalOutput.join(' → ')}]
                </div>
              )}
            </div>
          )}
        </div>

        {/* Operations Toolbar */}
        <div className="panel toolbar">
          {dsType === 'stack' && (
            <div className="control-group">
              <button className="btn btn-primary" onClick={handlePush}>
                <Plus size={14} /> Push
              </button>
              <button className="btn btn-rose" onClick={handlePop}>
                <Trash2 size={14} /> Pop
              </button>
              <button className="btn" onClick={handlePeekStack}>
                Peek
              </button>
              <button
                className="btn"
                onClick={() => {
                  setStack([]);
                  setNarration('Cleared stack.');
                }}
              >
                <RotateCcw size={14} /> Clear
              </button>
            </div>
          )}

          {dsType === 'queue' && (
            <div className="control-group">
              <button className="btn btn-emerald" onClick={handleEnqueue}>
                <Plus size={14} /> Enqueue
              </button>
              <button className="btn btn-rose" onClick={handleDequeue}>
                <Trash2 size={14} /> Dequeue
              </button>
              <button
                className="btn"
                onClick={() => {
                  if (queue.length === 0) setNarration('Queue is empty.');
                  else {
                    setQueueHighlight(0);
                    setActiveLine(2);
                    setNarration(`Peek: front element is ${queue[0]}.`);
                  }
                }}
              >
                Peek Front
              </button>
              <button
                className="btn"
                onClick={() => {
                  setQueue([]);
                  setNarration('Cleared queue.');
                }}
              >
                <RotateCcw size={14} /> Clear
              </button>
            </div>
          )}

          {dsType === 'linkedlist' && (
            <div className="control-group">
              <button className="btn btn-primary" onClick={handleLlInsertHead}>
                <Plus size={14} /> Insert Head
              </button>
              <button className="btn btn-emerald" onClick={handleLlInsertTail}>
                <Plus size={14} /> Insert Tail
              </button>
              <button className="btn" onClick={handleLlSearch}>
                <Search size={14} /> Search
              </button>
              <button className="btn btn-rose" onClick={handleLlDelete}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}

          {dsType === 'bst' && (
            <div className="control-group" style={{ width: '100%', justifyContent: 'space-between' }}>
              <div className="control-group">
                <button className="btn btn-primary" onClick={handleBstInsert}>
                  <Plus size={14} /> Insert
                </button>
                <button className="btn" onClick={handleBstSearch}>
                  <Search size={14} /> Search
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setBstRoot(buildSampleBst());
                    setBstVisited([]);
                    setBstActive(null);
                    setBstFound(null);
                    setTraversalOutput([]);
                    setNarration('Reset to balanced sample BST.');
                  }}
                >
                  <Sparkles size={14} /> Sample Tree
                </button>
                <button
                  className="btn btn-rose"
                  onClick={() => {
                    setBstRoot(null);
                    setBstVisited([]);
                    setTraversalOutput([]);
                    setNarration('Cleared BST.');
                  }}
                >
                  <Trash2 size={14} /> Clear
                </button>
              </div>
              <div className="control-group">
                <button className="btn" onClick={() => handleBstTraverse('inorder')}>
                  Inorder
                </button>
                <button className="btn" onClick={() => handleBstTraverse('preorder')}>
                  Preorder
                </button>
                <button className="btn" onClick={() => handleBstTraverse('postorder')}>
                  Postorder
                </button>
                <button className="btn" onClick={() => handleBstTraverse('level')}>
                  Level-Order
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <InfoSidebar
        title={meta.name}
        summary={meta.summary}
        narration={narration}
        pseudocode={meta.pseudocode}
        activeLine={activeLine}
        metrics={meta.metrics}
      />
    </div>
  );
}
