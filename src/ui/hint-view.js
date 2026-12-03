export class HintView {
  constructor() {
    this.content = document.querySelector('#hint-content');
    this.title = document.querySelector('#hint-title');
    this.message = document.querySelector('#hint-message');
    this.progress = document.querySelector('#hint-progress');
    this.counter = document.querySelector('#hint-counter');
  }

  show(hint, state) {
    this.content.hidden = false;
    this.title.textContent = hint.title;
    this.message.textContent = hint.message;

    this.updateProgress(hint.level);
    this.updateCounter(state.hintsUsed);
  }

  update(state) {
    this.updateCounter(state.hintsUsed);

    if (state.hintLevel === 0) {
      this.clear();
    }
  }

  updateCounter(count) {
    this.counter.textContent =
      `${count} ${count === 1 ? 'petunjuk' : 'petunjuk'}`;
  }

  updateProgress(currentLevel) {
    const indicators = [1, 2, 3].map((level) => {
      const indicator = document.createElement('span');

      indicator.className = 'hint-progress__item';
      indicator.textContent = String(level);

      if (level <= currentLevel) {
        indicator.classList.add(
          'hint-progress__item--active'
        );
      }

      if (level === currentLevel) {
        indicator.setAttribute(
          'aria-current',
          'step'
        );
      }

      return indicator;
    });

    this.progress.replaceChildren(...indicators);

    this.progress.setAttribute(
      'aria-label',
      `Petunjuk tingkat ${currentLevel} dari 3`
    );
  }

  clear() {
    this.content.hidden = true;
    this.title.textContent = '';
    this.message.textContent = '';
    this.progress.replaceChildren();
  }
}