import { GameState } from './game-state.js';
import { ScoringService } from './scoring-service.js';
import { TreeTraversalRule } from '../rules/tree-traversal-rule.js';
import { BfsRule } from '../rules/bfs-rule.js';

export class GameEngine {
  constructor(deps) { Object.assign(this, deps); this.scoring = new ScoringService(); }
  start(level) {
    this.state = new GameState(level);
    this.rule = level.mode === 'bfs' ? new BfsRule(level) : new TreeTraversalRule(level);
    this.renderer.render(level, this.state);
    this.updateViews('Pilih simpul untuk memulai eksplorasi.');
  }
  selectNode(nodeId) {
  if (!this.state || this.state.finished) return;

  const snapshotBeforeAction = this.state.snapshot();
  const outcome = this.rule.select(nodeId, this.state);

  if (outcome.accepted) {
    this.state.history.push(snapshotBeforeAction);
    this.state.steps += 1;
  }

  this.state.finished = outcome.finished;

  this.renderer.update(this.state);
  this.updateViews(outcome.message);

  if (outcome.finished) {
    this.finish();
  }
}
  updateViews(message) {
    this.hud.update(this.state, message);
    this.queueView.update(this.state);
  }
  undo() {
    const snapshot = this.state?.history.pop();
    if (!snapshot) return;
    this.state.restore(snapshot);
    this.renderer.update(this.state);
    this.updateViews('Langkah terakhir diurungkan.');
  }
  restart() { if (this.state) this.start(this.state.level); }
  finish() {
    const result = this.scoring.calculate(this.state);
    this.progress.saveResult(this.state.level.id, result);
    this.resultView.open(this.state.level, result);
  }
}
