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

    this.phaseElements = [
      ...document.querySelectorAll(
        '[data-bfs-phase]'
      )
    ];

    this.phaseIndicator =
      document.querySelector(
        '#bfs-phase-indicator'
      );
  }

  update(state) {
    const isBfs =
      state.level.mode === 'bfs';

    this.panel.hidden = !isBfs;

    if (!isBfs) {
      return;
    }

    const activePhase =
      this.getActivePhase(state);

    this.updatePhaseIndicator(
      activePhase
    );

    this.updateControls(
      state,
      activePhase
    );
  }

  getActivePhase(state) {
    if (!state.currentNode) {
      return 'queue';
    }

    if (
      state.availableNeighbors.length > 0
    ) {
      return 'neighbors';
    }

    return 'finish';
  }

  updatePhaseIndicator(activePhase) {
    const phaseOrder = [
      'queue',
      'neighbors',
      'finish'
    ];

    const activeIndex =
      phaseOrder.indexOf(activePhase);

    this.phaseElements.forEach(
      (element) => {
        const phase =
          element.dataset.bfsPhase;

        const phaseIndex =
          phaseOrder.indexOf(phase);

        const isActive =
          phase === activePhase;

        const isCompleted =
          phaseIndex < activeIndex;

        element.classList.toggle(
          'bfs-phase--active',
          isActive
        );

        element.classList.toggle(
          'bfs-phase--completed',
          isCompleted
        );

        if (isActive) {
          element.setAttribute(
            'aria-current',
            'step'
          );
        } else {
          element.removeAttribute(
            'aria-current'
          );
        }
      }
    );

    const phaseLabels = {
      queue: 'Proses Queue',
      neighbors: 'Cari Tetangga',
      finish: 'Selesaikan Pemeriksaan'
    };

    this.phaseIndicator.setAttribute(
      'aria-label',
      `Fase BFS aktif: ${phaseLabels[activePhase]}`
    );
  }

  updateControls(state, activePhase) {
    const hasCurrentNode =
      Boolean(state.currentNode);

    this.processButton.hidden =
      activePhase !== 'queue';

    this.processButton.disabled =
      activePhase !== 'queue' ||
      state.queue.length === 0;

    this.finishButton.hidden =
      activePhase === 'queue';

    this.finishButton.disabled =
      activePhase !== 'finish';

    this.currentDisplay.hidden =
      !hasCurrentNode;

    if (activePhase === 'queue') {
      this.phaseMessage.textContent =
        state.queue.length > 0
          ? 'Amati Queue, lalu ambil simpul dari bagian depan.'
          : 'Queue kosong. Tidak ada simpul yang menunggu.';

      this.currentDisplay.textContent =
        '';

      return;
    }

    this.currentDisplay.textContent =
      `Sedang diproses: ${state.currentNode}`;

    if (activePhase === 'neighbors') {
      this.phaseMessage.textContent =
        `Amati edge pada graph. Temukan semua tetangga ` +
        `${state.currentNode} yang belum pernah ditemukan.`;

      return;
    }

    this.phaseMessage.textContent =
      `Semua tetangga baru dari ${state.currentNode} ` +
      'sudah ditemukan. Selesaikan pemeriksaan untuk melanjutkan.';
  }
}