import { loadJson, saveJson } from '../utils/storage.js';
const KEY = 'noderoute-progress-v1';
export class ProgressService {
  getProgress() { return loadJson(KEY, { version: 1, levels: {} }); }
  saveResult(levelId, result) {
    const progress = this.getProgress();
    const previous = progress.levels[levelId] ?? { stars: 0, bestSteps: Infinity };
    progress.levels[levelId] = { stars: Math.max(previous.stars, result.stars), bestSteps: Math.min(previous.bestSteps, result.steps) };
    saveJson(KEY, progress);
  }
}
