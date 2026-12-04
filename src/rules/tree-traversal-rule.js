export class TreeTraversalRule {
  constructor(level) {
    this.level = level;
  }

  select(nodeId, state) {
    if (
      state.visited.includes(nodeId)
    ) {
      return {
        accepted: false,
        finished: false,
        message:
          'Simpul itu sudah dikunjungi. Coba simpul lain.'
      };
    }

    const currentIndex =
      state.visited.length;

    const expectedNode =
      this.level.optimalOrder[
        currentIndex
      ];

    const isOptimalChoice =
      nodeId === expectedNode;

    state.visited.push(nodeId);

    if (!isOptimalChoice) {
      state.deviations += 1;
    }

    const finished =
      state.visited.length ===
      this.level.nodes.length;

    return {
      accepted: true,
      finished,
      message:
        this.createFeedback(
          nodeId,
          expectedNode,
          isOptimalChoice
        )
    };
  }

  createFeedback(
    selectedNode,
    expectedNode,
    isOptimalChoice
  ) {
    const traversalName =
      this.getTraversalName();

    if (isOptimalChoice) {
      return (
        `Bagus! Simpul ${selectedNode} sesuai ` +
        `dengan pola ${traversalName}.`
      );
    }

    return (
      `Simpul ${selectedNode} tetap dikunjungi. ` +
      `Pada posisi ini, pola ${traversalName} ` +
      `akan mengunjungi simpul ${expectedNode}.`
    );
  }

  getTraversalName() {
    const labels = {
      preorder: 'pre-order',
      inorder: 'in-order',
      postorder: 'post-order'
    };

    return (
      labels[this.level.mode] ??
      'tree traversal'
    );
  }
}