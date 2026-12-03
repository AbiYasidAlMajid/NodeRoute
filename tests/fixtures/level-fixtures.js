export function createValidTreeLevel() {
  return {
    id: 'tree-test',
    title: 'Tree untuk Pengujian',
    mode: 'preorder',
    modeLabel: 'Tree Traversal · Pre-order',
    objective: 'Kunjungi semua simpul menggunakan pre-order.',
    nodes: [
      { id: 'A', label: 'A', x: 0.5, y: 0.15 },
      { id: 'B', label: 'B', x: 0.25, y: 0.5 },
      { id: 'C', label: 'C', x: 0.75, y: 0.5 }
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'A', to: 'C' }
    ],
    optimalOrder: ['A', 'B', 'C'],
    scoring: {
      threeStarsMaxDeviations: 0,
      twoStarsMaxDeviations: 2
    },
    conceptSummary: 'Pre-order mengunjungi root, lalu cabang kiri dan kanan.'
  };
}

export function createValidBfsLevel() {
  return {
    id: 'bfs-test',
    title: 'BFS untuk Pengujian',
    mode: 'bfs',
    modeLabel: 'Graph Traversal · BFS',
    objective: 'Temukan target dengan membangun Queue.',
    startNode: 'A',
    targetNode: 'D',
    nodes: [
      { id: 'A', label: 'A', x: 0.1, y: 0.5 },
      { id: 'B', label: 'B', x: 0.4, y: 0.25 },
      { id: 'C', label: 'C', x: 0.4, y: 0.75 },
      { id: 'D', label: 'D', x: 0.8, y: 0.5 }
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'A', to: 'C' },
      { from: 'B', to: 'D' }
    ],
    scoring: {
      threeStarsMaxInvalidAttempts: 0,
      twoStarsMaxInvalidAttempts: 2,
      twoStarsMaxHints: 2
    },
    conceptSummary: 'BFS menggunakan Queue untuk menjelajah graph per lapisan.'
  };
}

export function cloneLevel(level) {
  return JSON.parse(JSON.stringify(level));
}
