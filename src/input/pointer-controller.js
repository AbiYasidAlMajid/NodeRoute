export class PointerController {
  constructor({ board, engine }) {
    const activate = (target) => { const node = target.closest?.('[data-node-id]'); if (node) engine.selectNode(node.dataset.nodeId); };
    board.addEventListener('pointerup', (event) => activate(event.target));
    board.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(event.target); } });
  }
}
