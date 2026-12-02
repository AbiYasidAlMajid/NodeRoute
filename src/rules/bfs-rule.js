export class BfsRule {
  constructor(level) {
    this.level = level;
    this.adjacency = this.buildAdjacency(level);
  }

  buildAdjacency(level) {
    const adjacency = Object.fromEntries(
      level.nodes.map((node) => [node.id, []])
    );

    for (const edge of level.edges) {
      adjacency[edge.from].push(edge.to);
      adjacency[edge.to].push(edge.from);
    }

    return adjacency;
  }

  select(nodeId, state) {
    if (state.visited.includes(nodeId)) {
      return {
        accepted: false,
        finished: false,
        message: `Simpul ${nodeId} sudah diperiksa.`
      };
    }

    const frontNode = state.queue[0];

    if (!frontNode) {
      return {
        accepted: false,
        finished: false,
        message: 'Queue sudah kosong. Tidak ada simpul yang dapat diproses.'
      };
    }

    if (nodeId !== frontNode) {
      const isInQueue = state.queue.includes(nodeId);

      if (isInQueue) {
        return {
          accepted: false,
          finished: false,
          message:
            `Simpul ${nodeId} memang sudah berada di Queue, ` +
            `tetapi simpul ${frontNode} berada paling depan dan harus diproses lebih dahulu.`
        };
      }

      return {
        accepted: false,
        finished: false,
        message:
          `Simpul ${nodeId} belum masuk Queue. ` +
          `Proses simpul ${frontNode} yang berada paling depan.`
      };
    }

    state.queue.shift();
    state.visited.push(nodeId);

    const neighbors = this.adjacency[nodeId];

    for (const neighbor of neighbors) {
      const alreadyVisited = state.visited.includes(neighbor);
      const alreadyQueued = state.queue.includes(neighbor);

      if (!alreadyVisited && !alreadyQueued) {
        state.queue.push(neighbor);
      }
    }

    const finished = nodeId === this.level.targetNode;

    if (finished) {
      return {
        accepted: true,
        finished: true,
        message: `Target ${nodeId} ditemukan dengan mengikuti urutan FIFO.`
      };
    }

    const nextNode = state.queue[0];

    return {
      accepted: true,
      finished: false,
      message: nextNode
        ? `Simpul ${nodeId} selesai diproses. Berikutnya adalah simpul ${nextNode}.`
        : `Simpul ${nodeId} selesai diproses. Queue sekarang kosong.`
    };
  }
}