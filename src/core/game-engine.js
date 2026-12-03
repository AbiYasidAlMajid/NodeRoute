import { GameState } from "./game-state.js";
import { ScoringService } from "./scoring-service.js";
import { HintService } from "./hint-service.js";
import { TreeTraversalRule } from "../rules/tree-traversal-rule.js";
import { BfsRule } from "../rules/bfs-rule.js";

export class GameEngine {
  constructor(dependencies) {
    Object.assign(this, dependencies);

    this.scoring = new ScoringService();

    this.hints = new HintService();
  }

  start(level) {
    this.state = new GameState(level);

    this.rule =
      level.mode === "bfs" ? new BfsRule(level) : new TreeTraversalRule(level);

    this.renderer.render(level, this.state);

    this.updateViews(
      level.mode === "bfs"
        ? "Amati Queue, lalu proses simpul di bagian depan."
        : "Pilih simpul untuk memulai eksplorasi.",
    );
  }

  selectNode(nodeId) {
    if (!this.state || this.state.finished) {
      return;
    }

    if (this.state.level.mode === "bfs") {
      this.selectBfsNeighbor(nodeId);

      return;
    }

    this.selectTreeNode(nodeId);
  }

  selectTreeNode(nodeId) {
    const snapshot = this.state.snapshot();

    const outcome = this.rule.select(nodeId, this.state);

    this.applyOutcome(outcome, snapshot);
  }

  selectBfsNeighbor(nodeId) {
    const snapshot = this.state.snapshot();

    const outcome = this.rule.selectNeighbor(nodeId, this.state);

    if (!outcome.accepted) {
      this.state.invalidAttempts += 1;
    }

    this.applyOutcome(outcome, snapshot);
  }

  processBfsFront() {
    if (!this.state || this.state.finished || this.state.level.mode !== "bfs") {
      return;
    }

    const snapshot = this.state.snapshot();

    const outcome = this.rule.processFront(this.state);

    if (!outcome.accepted) {
      this.state.invalidAttempts += 1;
    }

    this.applyOutcome(outcome, snapshot);
  }

  finishBfsExpansion() {
    if (!this.state || this.state.finished || this.state.level.mode !== "bfs") {
      return;
    }

    const snapshot = this.state.snapshot();

    const outcome = this.rule.finishExpansion(this.state);

    if (!outcome.accepted) {
      this.state.invalidAttempts += 1;
    }

    this.applyOutcome(outcome, snapshot);
  }

  applyOutcome(outcome, snapshot) {
    if (outcome.accepted) {
      this.state.history.push(snapshot);

      this.state.steps += 1;

      this.hints.resetLevel(this.state);
    }

    this.state.finished = outcome.finished;

    this.renderer.update(this.state);

    this.updateViews(outcome.message);

    if (outcome.finished) {
      this.finish();
    }
  }

  requestHint() {
    if (!this.state || this.state.finished) {
      return;
    }

    const hint = this.hints.getHint(this.state);

    this.renderer.update(this.state);

    this.hintView.show(hint, this.state);
  }

  updateViews(message) {
    this.hud.update(this.state, message);

    this.queueView.update(this.state);

    this.hintView.update(this.state);

    if (this.bfsControlsView) {
      this.bfsControlsView.update(this.state);
    }
  }

  undo() {
    const snapshot = this.state?.history.pop();

    if (!snapshot) {
      return;
    }

    this.state.restore(snapshot);

    this.renderer.update(this.state);

    this.updateViews("Langkah terakhir diurungkan.");
  }

  restart() {
    if (this.state) {
      this.start(this.state.level);
    }
  }

  finish() {
    const result = this.scoring.calculate(this.state);

    this.progress.saveResult(this.state.level.id, result);

    this.resultView.open(this.state.level, result);
  }
}
