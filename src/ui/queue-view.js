export class QueueView {
  update(state) {
    const panel = document.querySelector('#queue-panel'); panel.hidden = state.level.mode !== 'bfs';
    const view = document.querySelector('#queue-view'); view.replaceChildren(...state.queue.map((id) => { const token = document.createElement('span'); token.className = 'queue-token'; token.textContent = id; return token; }));
  }
}
