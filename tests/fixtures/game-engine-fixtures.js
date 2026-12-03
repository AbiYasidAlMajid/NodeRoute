import { createValidTreeLevel, createValidBfsLevel } from './level-fixtures.js';

export function createTreeEngineLevel() {
  return { ...createValidTreeLevel(), id: 'tree-engine-test' };
}

export function createBfsEngineLevel() {
  return { ...createValidBfsLevel(), id: 'bfs-engine-test' };
}

export function createEngineDependencies() {
  const calls = {
    rendererRender: [], rendererUpdate: [], hudUpdate: [], queueUpdate: [],
    hintUpdate: [], hintShow: [], bfsControlsUpdate: [], resultOpen: [], progressSave: []
  };

  const dependencies = {
    renderer: {
      render(level, state) { calls.rendererRender.push({ level, state }); },
      update(state) { calls.rendererUpdate.push({ state }); }
    },
    hud: { update(state, message) { calls.hudUpdate.push({ state, message }); } },
    queueView: { update(state) { calls.queueUpdate.push({ state }); } },
    hintView: {
      update(state) { calls.hintUpdate.push({ state }); },
      show(hint, state) { calls.hintShow.push({ hint, state }); }
    },
    bfsControlsView: { update(state) { calls.bfsControlsUpdate.push({ state }); } },
    resultView: { open(level, result) { calls.resultOpen.push({ level, result }); } },
    progress: { saveResult(levelId, result) { calls.progressSave.push({ levelId, result }); } }
  };

  return { dependencies, calls };
}
