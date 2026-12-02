export class ResultView {
  constructor() {
    this.dialog = document.querySelector('#result-dialog');
  }

  open(level, result) {
    document.querySelector('#result-title').textContent =
      result.stars === 3
        ? 'Luar biasa!'
        : 'Level selesai!';

    document.querySelector('#result-stars').textContent =
      `${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}`;

    const detail =
      level.mode === 'preorder'
        ? `Penyimpangan: ${result.deviations}.`
        : `Simpul diproses: ${result.steps}.`;

    document.querySelector('#result-summary').textContent =
      `${result.summary} ${detail}`;

    document.querySelector('#concept-summary').textContent =
      level.conceptSummary;

    this.dialog.showModal();
  }

  close() {
    this.dialog.close();
  }
}