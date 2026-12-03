export class HintService {
  getHint(state) {
    const nextLevel = Math.min(state.hintLevel + 1, 3);

    state.hintLevel = nextLevel;
    state.hintsUsed += 1;
    state.highlightedNode = null;

    if (state.level.mode === "preorder") {
      return this.getTreeHint(state, nextLevel);
    }

    if (state.level.mode === "bfs") {
      return this.getBfsHint(state, nextLevel);
    }

    return {
      level: nextLevel,
      title: "Petunjuk",
      message: "Perhatikan kembali tujuan level.",
    };
  }

  getTreeHint(state, level) {
    const nextIndex = state.visited.length;
    const nextNode = state.level.optimalOrder[nextIndex];

    if (!nextNode) {
      return {
        level,
        title: "Pola sudah lengkap",
        message:
          "Semua simpul telah dikunjungi. Bandingkan urutanmu dengan urutan pre-order.",
      };
    }

    if (level === 1) {
      return {
        level,
        title: "Petunjuk konsep",
        message:
          "Pre-order mengunjungi root terlebih dahulu, kemudian cabang kiri, dan terakhir cabang kanan.",
      };
    }

    if (level === 2) {
      return {
        level,
        title: "Petunjuk arah",
        message: this.getTreeDirectionMessage(state, nextNode),
      };
    }

    state.highlightedNode = nextNode;

    return {
      level,
      title: "Petunjuk langsung",
      message: `Coba kunjungi simpul ${nextNode} berikutnya.`,
      nodeId: nextNode,
    };
  }

  getTreeDirectionMessage(state, nextNode) {
    if (state.visited.length === 0) {
      return "Mulailah dari simpul paling atas, yaitu root.";
    }

    const node = state.level.nodes.find((item) => item.id === nextNode);

    if (!node) {
      return "Periksa kembali cabang yang belum selesai.";
    }

    if (node.x < 0.5) {
      return "Periksa bagian kiri pohon yang belum selesai.";
    }

    if (node.x > 0.5) {
      return "Periksa bagian kanan pohon yang belum selesai.";
    }

    return "Periksa simpul root sebelum melanjutkan ke cabang.";
  }

  getBfsHint(state, level) {
    if (!state.currentNode) {
      const frontNode = state.queue[0];

      if (!frontNode) {
        return {
          level,
          title: "Queue kosong",
          message: "Tidak ada simpul yang menunggu untuk diproses.",
        };
      }

      if (level === 1) {
        return {
          level,
          title: "Petunjuk konsep",
          message: "BFS mengambil simpul dari depan Queue.",
        };
      }

      if (level === 2) {
        return {
          level,
          title: "Petunjuk arah",
          message:
            "Gunakan tombol Proses bagian depan untuk memulai pemeriksaan.",
        };
      }

      return {
        level,
        title: "Petunjuk langsung",
        message:
          `Simpul ${frontNode} berada di depan Queue. ` +
          "Tekan Proses bagian depan.",
      };
    }

    const nextNeighbor = state.availableNeighbors[0];

    if (!nextNeighbor) {
      return {
        level,
        title: "Pemeriksaan selesai",
        message:
          "Semua tetangga baru sudah ditemukan. " +
          "Tekan Selesai mencari tetangga.",
      };
    }

    if (level === 1) {
      return {
        level,
        title: "Petunjuk konsep",
        message:
          `Periksa edge yang terhubung langsung ` +
          `dengan ${state.currentNode}.`,
      };
    }

    if (level === 2) {
      return {
        level,
        title: "Petunjuk arah",
        message:
          "Cari tetangga yang belum pernah ditemukan " +
          "dan belum berada di Queue.",
      };
    }

    state.highlightedNode = nextNeighbor;

    return {
      level,
      title: "Petunjuk langsung",
      message:
        `Salah satu tetangga baru yang dapat ` +
        `dimasukkan adalah ${nextNeighbor}.`,
      nodeId: nextNeighbor,
    };
  }

  resetLevel(state) {
    state.hintLevel = 0;
    state.highlightedNode = null;
  }
}
