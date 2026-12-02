export class GameState {
  constructor(level) {
    this.reset(level);
  }

  reset(level) {
    this.level = level;
    this.visited = [];
    this.queue = level.mode === 'bfs' ? [level.startNode] : [];
    this.steps = 0;
    this.deviations = 0;
    this.finished = false;
    this.history = [];
  }

  snapshot() {
    return {
      visited: [...this.visited],
      queue: [...this.queue],
      steps: this.steps,
      deviations: this.deviations,
      finished: this.finished
    };
  }

  restore(snapshot) {
    Object.assign(this, {
      ...snapshot,
      visited: [...snapshot.visited],
      queue: [...snapshot.queue]
    });
  }
}