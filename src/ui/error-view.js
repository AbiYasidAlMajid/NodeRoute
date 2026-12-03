export class ErrorView {
  constructor() {
    this.container =
      document.querySelector('#level-error');

    this.message =
      document.querySelector(
        '#level-error-message'
      );
  }

  show(error) {
    console.error(error);

    this.container.hidden = false;
    this.message.textContent =
      error instanceof Error
        ? error.message
        : String(error);

    this.container.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  clear() {
    this.container.hidden = true;
    this.message.textContent = '';
  }
}