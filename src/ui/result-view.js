export class ResultView {
  constructor() {
    this.dialog =
      document.querySelector(
        '#result-dialog'
      );

    this.comparison =
      document.querySelector(
        '#order-comparison'
      );

    this.playerOrder =
      document.querySelector(
        '#player-order-result'
      );

    this.optimalOrder =
      document.querySelector(
        '#optimal-order-result'
      );

    this.bfsReflection =
      document.querySelector(
        '#bfs-reflection'
      );

    this.bfsInvalidAttempts =
      document.querySelector(
        '#bfs-invalid-attempts'
      );

    this.bfsHintsUsed =
      document.querySelector(
        '#bfs-hints-used'
      );

    this.bfsDiscoveredOrder =
      document.querySelector(
        '#bfs-discovered-order'
      );

    this.bfsProcessedOrder =
      document.querySelector(
        '#bfs-processed-order'
      );

    this.bfsExplanation =
      document.querySelector(
        '#bfs-fifo-explanation'
      );

    this.reflectionQuestion =
      document.querySelector(
        '#bfs-reflection-question'
      );

    this.reflectionAnswer =
      document.querySelector(
        '#bfs-reflection-answer'
      );

    this.reflectionAnswerText =
      document.querySelector(
        '#bfs-reflection-answer-text'
      );

    this.toggleReflectionButton =
      document.querySelector(
        '#toggle-reflection-answer'
      );

    this.toggleReflectionButton
      .addEventListener(
        'click',
        () => this.toggleReflectionAnswer()
      );
  }

  open(level, result) {
    document
      .querySelector(
        '#result-title'
      )
      .textContent =
        result.stars === 3
          ? 'Luar biasa!'
          : 'Level selesai!';

    document
      .querySelector(
        '#result-stars'
      )
      .textContent =
        `${'★'.repeat(result.stars)}` +
        `${'☆'.repeat(3 - result.stars)}`;

    const performanceDetail =
      level.mode === 'preorder'
        ? `Penyimpangan: ${result.deviations}.`
        : `Percobaan keliru: ${result.invalidAttempts}.`;

    const hintDetail =
      result.hintsUsed > 0
        ? `Petunjuk digunakan: ${result.hintsUsed}.`
        : 'Diselesaikan tanpa petunjuk.';

    document
      .querySelector(
        '#result-summary'
      )
      .textContent =
        `${result.summary} ` +
        `${performanceDetail} ` +
        `${hintDetail}`;

    document
      .querySelector(
        '#concept-summary'
      )
      .textContent =
        level.conceptSummary;

    this.renderOrderComparison(
      level,
      result
    );

    this.renderBfsReflection(
      level,
      result
    );

    this.dialog.showModal();
  }

  renderOrderComparison(
    level,
    result
  ) {
    const isTreeLevel =
      level.mode === 'preorder' &&
      Array.isArray(
        result.optimalOrder
      );

    this.comparison.hidden =
      !isTreeLevel;

    if (!isTreeLevel) {
      this.playerOrder
        .replaceChildren();

      this.optimalOrder
        .replaceChildren();

      return;
    }

    const playerTokens =
      result.playerOrder.map(
        (nodeId, index) => {
          const isCorrect =
            nodeId ===
            result.optimalOrder[index];

          return this.createOrderToken(
            nodeId,
            isCorrect,
            'player'
          );
        }
      );

    const optimalTokens =
      result.optimalOrder.map(
        (nodeId) => {
          return this.createOrderToken(
            nodeId,
            true,
            'optimal'
          );
        }
      );

    this.playerOrder.replaceChildren(
      ...playerTokens
    );

    this.optimalOrder.replaceChildren(
      ...optimalTokens
    );
  }

  renderBfsReflection(
    level,
    result
  ) {
    const isBfs =
      level.mode === 'bfs';

    this.bfsReflection.hidden =
      !isBfs;

    if (!isBfs) {
      this.clearBfsReflection();
      return;
    }

    const discoveredOrder =
      Array.isArray(
        result.discoveredOrder
      )
        ? result.discoveredOrder
        : [];

    const processedOrder =
      Array.isArray(
        result.playerOrder
      )
        ? result.playerOrder
        : [];

    this.bfsInvalidAttempts
      .textContent =
        String(
          result.invalidAttempts ?? 0
        );

    this.bfsHintsUsed
      .textContent =
        String(
          result.hintsUsed ?? 0
        );

    this.renderSequence(
      this.bfsDiscoveredOrder,
      discoveredOrder,
      'ditemukan'
    );

    this.renderSequence(
      this.bfsProcessedOrder,
      processedOrder,
      'diproses'
    );

    this.renderBfsExplanation(
      discoveredOrder,
      processedOrder
    );

    this.resetReflectionAnswer();
  }

  renderSequence(
    container,
    sequence,
    stateLabel
  ) {
    if (sequence.length === 0) {
      const empty =
        document.createElement(
          'span'
        );

      empty.className =
        'reflection-order__empty';

      empty.textContent =
        'Belum ada data.';

      container.replaceChildren(
        empty
      );

      return;
    }

    const elements = [];

    sequence.forEach(
      (nodeId, index) => {
        const token =
          document.createElement(
            'span'
          );

        token.className =
          'reflection-sequence-token';

        token.textContent =
          nodeId;

        token.setAttribute(
          'aria-label',
          `${nodeId}, urutan ` +
          `${index + 1} ${stateLabel}`
        );

        elements.push(token);

        if (
          index <
          sequence.length - 1
        ) {
          const arrow =
            document.createElement(
              'span'
            );

          arrow.className =
            'reflection-sequence-arrow';

          arrow.textContent =
            '→';

          arrow.setAttribute(
            'aria-hidden',
            'true'
          );

          elements.push(arrow);
        }
      }
    );

    container.replaceChildren(
      ...elements
    );
  }

  renderBfsExplanation(
    discoveredOrder,
    processedOrder
  ) {
    const firstDiscovered =
      discoveredOrder[0];

    const firstProcessed =
      processedOrder[0];

    if (
      firstDiscovered &&
      firstProcessed
    ) {
      this.bfsExplanation
        .textContent =
          `${firstDiscovered} ditemukan lebih dahulu ` +
          `dan juga diproses lebih dahulu. ` +
          'Inilah prinsip First In, First Out pada Queue.';
    } else {
      this.bfsExplanation
        .textContent =
          'Queue memakai prinsip First In, First Out. ' +
          'Simpul yang masuk lebih dahulu diproses lebih dahulu.';
    }

    this.reflectionQuestion
      .textContent =
        this.createReflectionQuestion(
          discoveredOrder,
          processedOrder
        );

    this.reflectionAnswerText
      .textContent =
        this.createReflectionAnswer(
          discoveredOrder,
          processedOrder
        );
  }

  createReflectionQuestion(
    discoveredOrder,
    processedOrder
  ) {
    const secondDiscovered =
      discoveredOrder[1];

    const thirdDiscovered =
      discoveredOrder[2];

    const secondProcessed =
      processedOrder[1];

    if (
      secondDiscovered &&
      thirdDiscovered &&
      secondProcessed
    ) {
      return (
        `Mengapa simpul ${secondProcessed} ` +
        `diproses sebelum simpul ${thirdDiscovered}?`
      );
    }

    return (
      'Mengapa urutan simpul yang diproses ' +
      'mengikuti urutan dalam Queue?'
    );
  }

  createReflectionAnswer(
    discoveredOrder,
    processedOrder
  ) {
    const secondDiscovered =
      discoveredOrder[1];

    const thirdDiscovered =
      discoveredOrder[2];

    const secondProcessed =
      processedOrder[1];

    if (
      secondDiscovered &&
      thirdDiscovered &&
      secondProcessed
    ) {
      return (
        `${secondProcessed} masuk ke Queue sebelum ` +
        `${thirdDiscovered}. Queue menggunakan FIFO, ` +
        'sehingga simpul yang masuk lebih dahulu ' +
        'diproses lebih dahulu.'
      );
    }

    return (
      'Queue menggunakan FIFO atau First In, First Out. ' +
      'Simpul yang masuk ke Queue lebih dahulu akan ' +
      'keluar dan diproses lebih dahulu.'
    );
  }

  toggleReflectionAnswer() {
    const willOpen =
      this.reflectionAnswer.hidden;

    this.reflectionAnswer.hidden =
      !willOpen;

    this.toggleReflectionButton
      .setAttribute(
        'aria-expanded',
        String(willOpen)
      );

    this.toggleReflectionButton
      .textContent =
        willOpen
          ? 'Sembunyikan penjelasan'
          : 'Lihat penjelasan';
  }

  resetReflectionAnswer() {
    this.reflectionAnswer.hidden =
      true;

    this.toggleReflectionButton
      .setAttribute(
        'aria-expanded',
        'false'
      );

    this.toggleReflectionButton
      .textContent =
        'Lihat penjelasan';
  }

  clearBfsReflection() {
    this.bfsDiscoveredOrder
      .replaceChildren();

    this.bfsProcessedOrder
      .replaceChildren();

    this.bfsInvalidAttempts
      .textContent =
        '0';

    this.bfsHintsUsed
      .textContent =
        '0';

    this.resetReflectionAnswer();
  }

  createOrderToken(
    nodeId,
    isCorrect,
    type
  ) {
    const token =
      document.createElement(
        'span'
      );

    token.className =
      'comparison-token';

    token.textContent =
      nodeId;

    if (type === 'player') {
      token.classList.add(
        isCorrect
          ? 'comparison-token--correct'
          : 'comparison-token--different'
      );

      token.setAttribute(
        'aria-label',
        isCorrect
          ? `${nodeId}, posisi sesuai`
          : `${nodeId}, posisi berbeda`
      );
    } else {
      token.classList.add(
        'comparison-token--optimal'
      );

      token.setAttribute(
        'aria-label',
        `${nodeId}, urutan optimal`
      );
    }

    return token;
  }

  close() {
    this.resetReflectionAnswer();
    this.dialog.close();
  }
}