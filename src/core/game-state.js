export class GameState {
  constructor(level) {
    this.reset(level);
  }

  reset(level) {
    this.level = level;

    this.visited = [];
    this.queue =
      level.mode === 'bfs'
        ? [level.startNode]
        : [];

    this.discovered =
      level.mode === 'bfs'
        ? [level.startNode]
        : [];

    this.currentNode = null;
    this.availableNeighbors = [];

    this.steps = 0;
    this.deviations = 0;
    this.invalidAttempts = 0;

    this.hintLevel = 0;
    this.hintsUsed = 0;
    this.highlightedNode = null;

    this.finished = false;
    this.history = [];
  }

  snapshot() {
    return {
      visited: [...this.visited],
      queue: [...this.queue],
      discovered: [...this.discovered],
      currentNode: this.currentNode,
      availableNeighbors: [
        ...this.availableNeighbors
      ],
      steps: this.steps,
      deviations: this.deviations,
      invalidAttempts: this.invalidAttempts,
      hintLevel: this.hintLevel,
      hintsUsed: this.hintsUsed,
      highlightedNode: this.highlightedNode,
      finished: this.finished
    };
  }

  restore(snapshot) {
    this.visited = [...snapshot.visited];
    this.queue = [...snapshot.queue];
    this.discovered = [
      ...snapshot.discovered
    ];

    this.currentNode =
      snapshot.currentNode;

    this.availableNeighbors = [
      ...snapshot.availableNeighbors
    ];

    this.steps = snapshot.steps;
    this.deviations =
      snapshot.deviations;

    this.invalidAttempts =
      snapshot.invalidAttempts;

    this.hintLevel =
      snapshot.hintLevel;

    this.hintsUsed =
      snapshot.hintsUsed;

    this.highlightedNode =
      snapshot.highlightedNode;

    this.finished =
      snapshot.finished;
  }
}
