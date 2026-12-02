const SVG_NS = 'http://www.w3.org/2000/svg';
export class SvgRenderer {
  constructor(board) { this.board = board; }
  render(level, state) {
    this.board.replaceChildren();
    const positions = Object.fromEntries(level.nodes.map((node) => [node.id, { x: node.x * 1000, y: node.y * 620 }]));
    for (const edge of level.edges) {
      const line = document.createElementNS(SVG_NS, 'line');
      Object.entries({ x1: positions[edge.from].x, y1: positions[edge.from].y, x2: positions[edge.to].x, y2: positions[edge.to].y }).forEach(([k, v]) => line.setAttribute(k, v));
      line.classList.add('edge'); line.dataset.from = edge.from; line.dataset.to = edge.to; this.board.append(line);
    }
    for (const node of level.nodes) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.classList.add('node'); g.dataset.nodeId = node.id; g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', `Simpul ${node.label}`);
      const circle = document.createElementNS(SVG_NS, 'circle'); circle.classList.add('node__body'); circle.setAttribute('cx', positions[node.id].x); circle.setAttribute('cy', positions[node.id].y); circle.setAttribute('r', 43);
      const hit = document.createElementNS(SVG_NS, 'circle'); hit.classList.add('node__hit-area'); hit.setAttribute('cx', positions[node.id].x); hit.setAttribute('cy', positions[node.id].y); hit.setAttribute('r', 58);
      const text = document.createElementNS(SVG_NS, 'text'); text.classList.add('node__label'); text.setAttribute('x', positions[node.id].x); text.setAttribute('y', positions[node.id].y); text.textContent = node.label;
      g.append(circle, hit, text); this.board.append(g);
    }
    this.update(state);
  }
  update(state) {
    this.board.querySelectorAll('.node').forEach((node) => {
      node.classList.toggle('node--visited', state.visited.includes(node.dataset.nodeId));
      node.classList.toggle('node--target', node.dataset.nodeId === state.level.targetNode);
    });
  }
}
