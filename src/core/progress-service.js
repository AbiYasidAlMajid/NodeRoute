import { loadJson, saveJson } from "../utils/storage.js";

const KEY = "noderoute-progress-v1";

const DEFAULT_PROGRESS = {
  version: 1,
  levels: {},
};

export class ProgressService {
  getProgress() {
    return loadJson(KEY, structuredClone(DEFAULT_PROGRESS));
  }

  saveResult(levelId, result) {
    const progress = this.getProgress();

    const previous = progress.levels[levelId];

    progress.levels[levelId] = {
      stars: previous ? Math.max(previous.stars, result.stars) : result.stars,

      bestSteps: previous
        ? Math.min(previous.bestSteps, result.steps)
        : result.steps,
    };

    saveJson(KEY, progress);
  }

  resetProgress() {
    localStorage.removeItem(KEY);

    return this.getProgress();
  }

  hasProgress() {
    const progress = this.getProgress();

    return Object.keys(progress.levels).length > 0;
  }
}
