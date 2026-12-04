const TREE_MODES = ['preorder', 'inorder', 'postorder'];

export class HintService {
  getHint(state) {
    const nextLevel = Math.min(state.hintLevel + 1, 3);

    state.hintLevel = nextLevel;
    state.hintsUsed += 1;
    state.highlightedNode = null;

    if (TREE_MODES.includes(state.level.mode)) {
      return this.getTreeHint(state, nextLevel);
    }

    if (state.level.mode === 'bfs') {
      return this.getBfsHint(state, nextLevel);
    }

    return {
      level: nextLevel,
      title: 'Petunjuk',
      message: 'Perhatikan kembali tujuan level.'
    };
  }

  getTreeHint(state, level) {
    const nextIndex = state.visited.length;
    const nextNode = state.level.optimalOrder[nextIndex];
    const traversalName = this.getTraversalName(state.level.mode);

    if (!nextNode) {
      return {
        level,
        title: 'Pola sudah lengkap',
        message:
          `Semua simpul telah dikunjungi. Bandingkan urutanmu ` +
          `dengan urutan ${traversalName}.`
      };
    }

    if (level === 1) {
      return {
        level,
        title: 'Petunjuk konsep',
        message: this.getTreeConceptMessage(state.level.mode)
      };
    }

    if (level === 2) {
      return {
        level,
        title: 'Petunjuk arah',
        message: this.getTreeDirectionMessage(state, nextNode)
      };
    }

    state.highlightedNode = nextNode;

    return {
      level,
      title: 'Petunjuk langsung',
      message: `Coba kunjungi simpul ${nextNode} berikutnya.`,
      nodeId: nextNode
    };
  }

  getTraversalName(mode) {
    const labels = {
      preorder: 'pre-order',
      inorder: 'in-order',
      postorder: 'post-order'
    };

    return labels[mode] ?? 'Tree Traversal';
  }

  getTreeConceptMessage(mode) {
    const messages = {
      preorder: 'Pre-order menggunakan pola Root, Kiri, lalu Kanan.',
      inorder: 'In-order menggunakan pola Kiri, Root, lalu Kanan.',
      postorder: 'Post-order menggunakan pola Kiri, Kanan, lalu Root.'
    };

    return (
      messages[mode] ??
      'Perhatikan urutan kunjungan root dan kedua cabangnya.'
    );
  }

  getTreeDirectionMessage(state, nextNode) {
    const node = state.level.nodes.find((item) => item.id === nextNode);

    if (!node) {
      return 'Perhatikan kembali bagian pohon yang belum dikunjungi.';
    }

    if (node.y < 0.25) {
      return (
        'Perhatikan posisi root dan tentukan kapan root dikunjungi ' +
        'pada pola traversal ini.'
      );
    }

    if (node.x < 0.5) {
      return 'Perhatikan bagian kiri pohon yang belum selesai.';
    }

    if (node.x > 0.5) {
      return 'Perhatikan bagian kanan pohon yang belum selesai.';
    }

    return 'Perhatikan kembali urutan root dan kedua cabangnya.';
  }

  getBfsHint(state, level) {
    if (!state.currentNode) {
      const frontNode = state.queue[0];

      if (!frontNode) {
        return {
          level,
          title: 'Queue kosong',
          message: 'Tidak ada simpul yang menunggu untuk diproses.'
        };
      }

      if (level === 1) {
        return {
          level,
          title: 'Petunjuk konsep',
          message: 'BFS mengambil simpul dari depan Queue.'
        };
      }

      if (level === 2) {
        return {
          level,
          title: 'Petunjuk arah',
          message: 'Gunakan tombol Proses bagian depan untuk memulai pemeriksaan.'
        };
      }

      return {
        level,
        title: 'Petunjuk langsung',
        message:
          `Simpul ${frontNode} berada di depan Queue. ` +
          'Tekan Proses bagian depan.'
      };
    }

    const nextNeighbor = state.availableNeighbors[0];

    if (!nextNeighbor) {
      return {
        level,
        title: 'Pemeriksaan selesai',
        message:
          'Semua tetangga baru sudah ditemukan. ' +
          'Tekan Selesai mencari tetangga.'
      };
    }

    if (level === 1) {
      return {
        level,
        title: 'Petunjuk konsep',
        message:
          `Periksa edge yang terhubung langsung dengan ${state.currentNode}.`
      };
    }

    if (level === 2) {
      return {
        level,
        title: 'Petunjuk arah',
        message:
          'Cari tetangga yang belum pernah ditemukan ' +
          'dan belum berada di Queue.'
      };
    }

    state.highlightedNode = nextNeighbor;

    return {
      level,
      title: 'Petunjuk langsung',
      message:
        `Salah satu tetangga baru yang dapat dimasukkan adalah ` +
        `${nextNeighbor}.`,
      nodeId: nextNeighbor
    };
  }

  resetLevel(state) {
    state.hintLevel = 0;
    state.highlightedNode = null;
  }
}
