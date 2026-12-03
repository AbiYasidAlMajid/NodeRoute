export class BfsRule {
  constructor(level) {
    this.level = level;
    this.adjacency =
      this.buildAdjacency(level);
  }

  buildAdjacency(level) {
    const adjacency =
      Object.fromEntries(
        level.nodes.map(
          (node) => [node.id, []]
        )
      );

    for (const edge of level.edges) {
      adjacency[edge.from].push(
        edge.to
      );

      adjacency[edge.to].push(
        edge.from
      );
    }

    return adjacency;
  }

  processFront(state) {
    if (state.currentNode) {
      return {
        accepted: false,
        finished: false,
        message:
          `Selesaikan pemeriksaan tetangga ` +
          `${state.currentNode} terlebih dahulu.`
      };
    }

    if (state.queue.length === 0) {
      return {
        accepted: false,
        finished: false,
        message:
          'Queue kosong. Tidak ada simpul yang dapat diproses.'
      };
    }

    const currentNode =
      state.queue.shift();

    state.currentNode =
      currentNode;

    state.visited.push(
      currentNode
    );

    state.availableNeighbors =
      this.adjacency[currentNode].filter(
        (neighbor) =>
          !state.discovered.includes(
            neighbor
          )
      );

    return {
      accepted: true,
      finished: false,
      message:
        state.availableNeighbors.length > 0
          ? `Simpul ${currentNode} sedang diproses. ` +
            `Temukan semua tetangganya yang belum ditemukan.`
          : `Simpul ${currentNode} tidak memiliki ` +
            `tetangga baru. Selesaikan pemeriksaan ini.`
    };
  }

  selectNeighbor(nodeId, state) {
    if (!state.currentNode) {
      return {
        accepted: false,
        finished: false,
        message:
          'Ambil simpul dari depan Queue terlebih dahulu.'
      };
    }

    if (
      nodeId === state.currentNode
    ) {
      return {
        accepted: false,
        finished: false,
        message:
          `Simpul ${nodeId} adalah simpul yang sedang diproses.`
      };
    }

    if (
      state.discovered.includes(nodeId)
    ) {
      return {
        accepted: false,
        finished: false,
        message:
          `Simpul ${nodeId} sudah ditemukan sebelumnya, ` +
          'jadi tidak perlu dimasukkan lagi ke Queue.'
      };
    }

    if (
      !state.availableNeighbors.includes(
        nodeId
      )
    ) {
      return {
        accepted: false,
        finished: false,
        message:
          `Simpul ${nodeId} bukan tetangga langsung ` +
          `dari ${state.currentNode}.`
      };
    }

    state.discovered.push(nodeId);
    state.queue.push(nodeId);

    state.availableNeighbors =
      state.availableNeighbors.filter(
        (neighbor) =>
          neighbor !== nodeId
      );

    const finished =
      nodeId ===
      this.level.targetNode;

    if (finished) {
      return {
        accepted: true,
        finished: true,
        message:
          `Target ${nodeId} ditemukan dan masuk ke Queue.`
      };
    }

    return {
      accepted: true,
      finished: false,
      message:
        `Simpul ${nodeId} ditemukan dan ` +
        'ditambahkan ke belakang Queue.'
    };
  }

  finishExpansion(state) {
    if (!state.currentNode) {
      return {
        accepted: false,
        finished: false,
        message:
          'Belum ada simpul yang sedang diproses.'
      };
    }

    if (
      state.availableNeighbors.length > 0
    ) {
      return {
        accepted: false,
        finished: false,
        message:
          `Masih ada tetangga ${state.currentNode} ` +
          'yang belum ditemukan.'
      };
    }

    const completedNode =
      state.currentNode;

    state.currentNode = null;
    state.availableNeighbors = [];

    return {
      accepted: true,
      finished: false,
      message:
        state.queue.length > 0
          ? `Pemeriksaan ${completedNode} selesai. ` +
            'Amati Queue dan lanjutkan proses.'
          : `Pemeriksaan ${completedNode} selesai. ` +
            'Queue sekarang kosong.'
    };
  }
}