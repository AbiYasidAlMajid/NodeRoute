export class BfsControlsView {
  constructor() {
    this.panel =
      document.querySelector(
        '#bfs-controls'
      );

    this.phaseMessage =
      document.querySelector(
        '#bfs-phase-message'
      );

    this.processButton =
      document.querySelector(
        '#process-front-button'
      );

    this.finishButton =
      document.querySelector(
        '#finish-neighbors-button'
      );

    this.currentDisplay =
      document.querySelector(
        '#current-node-display'
      );
  }

  update(state) {
    const isBfs =
      state.level.mode === 'bfs';

    this.panel.hidden = !isBfs;

    if (!isBfs) {
      return;
    }

    const hasCurrentNode =
      Boolean(state.currentNode);

    this.processButton.hidden =
      hasCurrentNode;

    this.processButton.disabled =
      state.queue.length === 0;

    this.finishButton.hidden =
      !hasCurrentNode;

    this.currentDisplay.hidden =
      !hasCurrentNode;

    if (!hasCurrentNode) {
      this.phaseMessage.textContent =
        state.queue.length > 0
          ? 'Ambil simpul dari depan Queue untuk mulai memeriksa tetangganya.'
          : 'Queue kosong.';

      this.currentDisplay.textContent =
        '';

      return;
    }

    this.currentDisplay.textContent =
      `Sedang diproses: ${state.currentNode}`;

    if (
      state.availableNeighbors.length > 0
    ) {
      this.phaseMessage.textContent =
        `Amati graph dan temukan semua tetangga ` +
        `${state.currentNode} yang belum ditemukan.`;
    } else {
      this.phaseMessage.textContent =
        `Semua tetangga baru dari ${state.currentNode} ` +
        'sudah ditemukan. Selesaikan pemeriksaan.';
    }
  }
}