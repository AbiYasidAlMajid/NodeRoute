export class TreeTraversalRule {
  constructor(level) {
    this.level = level;
  }

  select(nodeId, state) {
    if (state.visited.includes(nodeId)) {
      return {
        accepted: false,
        finished: false,
        message: 'Simpul itu sudah dikunjungi. Coba simpul lain.'
      };
    }

    const currentIndex = state.visited.length;
    const expectedNode = this.level.optimalOrder[currentIndex];
    const isOptimalChoice = nodeId === expectedNode;

    state.visited.push(nodeId);

    if (!isOptimalChoice) {
      state.deviations += 1;
    }

    const finished = state.visited.length === this.level.nodes.length;

    if (isOptimalChoice) {
      return {
        accepted: true,
        finished,
        message: `Bagus! Simpul ${nodeId} sesuai dengan pola pre-order.`
      };
    }

    return {
      accepted: true,
      finished,
      message:
        `Simpul ${nodeId} tetap dikunjungi. Namun, pada posisi ini ` +
        `pola pre-order akan mengunjungi simpul ${expectedNode}.`
    };
  }
}