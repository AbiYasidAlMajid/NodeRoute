import test from 'node:test';
import assert from 'node:assert/strict';
import { GameEngine } from '../src/core/game-engine.js';
import {
  createTreeEngineLevel,
  createBfsEngineLevel,
  createEngineDependencies
} from './fixtures/game-engine-fixtures.js';

function setupTreeEngine() {
  const { dependencies, calls } = createEngineDependencies();
  const engine = new GameEngine(dependencies);
  const level = createTreeEngineLevel();
  engine.start(level);
  return { engine, level, calls };
}

function setupBfsEngine() {
  const { dependencies, calls } = createEngineDependencies();
  const engine = new GameEngine(dependencies);
  const level = createBfsEngineLevel();
  engine.start(level);
  return { engine, level, calls };
}

test('start membuat state awal Tree', () => {
  const { engine, calls } = setupTreeEngine();
  assert.deepEqual(engine.state.visited, []);
  assert.deepEqual(engine.state.queue, []);
  assert.equal(engine.state.steps, 0);
  assert.equal(calls.rendererRender.length, 1);
});

test('start membuat state awal BFS', () => {
  const { engine } = setupBfsEngine();
  assert.deepEqual(engine.state.queue, ['A']);
  assert.deepEqual(engine.state.discovered, ['A']);
  assert.equal(engine.state.currentNode, null);
});

test('Tree mencatat langkah optimal dan penyimpangan', () => {
  const { engine } = setupTreeEngine();
  engine.selectNode('A');
  assert.equal(engine.state.deviations, 0);
  engine.selectNode('C');
  assert.equal(engine.state.deviations, 1);
  assert.equal(engine.state.steps, 2);
});

test('Tree menolak node duplikat tanpa menambah history', () => {
  const { engine } = setupTreeEngine();
  engine.selectNode('A'); engine.selectNode('A');
  assert.deepEqual(engine.state.visited, ['A']);
  assert.equal(engine.state.history.length, 1);
});

test('BFS memproses depan Queue lalu menerima tetangga baru', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  assert.equal(engine.state.currentNode, 'A');
  assert.deepEqual(engine.state.queue, []);
  assert.deepEqual(engine.state.visited, ['A']);
  assert.deepEqual(engine.state.availableNeighbors, ['B', 'C']);

  engine.selectNode('B');
  engine.selectNode('C');
  assert.deepEqual(engine.state.queue, ['B', 'C']);
  assert.deepEqual(engine.state.discovered, ['A', 'B', 'C']);
  assert.deepEqual(engine.state.availableNeighbors, []);

  engine.finishBfsExpansion();
  assert.equal(engine.state.currentNode, null);
});

test('BFS menerima urutan tetangga pilihan pemain', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.selectNode('C');
  engine.selectNode('B');
  assert.deepEqual(engine.state.queue, ['C', 'B']);
  engine.finishBfsExpansion();
  engine.processBfsFront();
  assert.equal(engine.state.currentNode, 'C');
});

test('BFS menolak node yang bukan tetangga current node', () => {
  const { engine, calls } = setupBfsEngine();
  engine.processBfsFront();
  engine.selectNode('D');
  assert.equal(engine.state.invalidAttempts, 1);
  assert.deepEqual(engine.state.discovered, ['A']);
  assert.match(calls.hudUpdate.at(-1).message, /bukan tetangga langsung/i);
});

test('aksi BFS sebelum proses depan ditolak dan dicatat', () => {
  const { engine } = setupBfsEngine();
  engine.selectNode('B');
  assert.equal(engine.state.invalidAttempts, 1);
  assert.equal(engine.state.history.length, 0);
  assert.deepEqual(engine.state.queue, ['A']);
});

test('BFS tidak dapat menyelesaikan ekspansi jika tetangga masih tersisa', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.selectNode('B');
  engine.finishBfsExpansion();
  assert.equal(engine.state.currentNode, 'A');
  assert.deepEqual(engine.state.availableNeighbors, ['C']);
  assert.equal(engine.state.invalidAttempts, 1);
});

test('undo membatalkan pemilihan tetangga BFS', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.selectNode('B');
  engine.undo();
  assert.equal(engine.state.currentNode, 'A');
  assert.deepEqual(engine.state.queue, []);
  assert.deepEqual(engine.state.discovered, ['A']);
  assert.deepEqual(engine.state.availableNeighbors, ['B', 'C']);
});

test('undo membatalkan proses depan Queue BFS', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.undo();
  assert.equal(engine.state.currentNode, null);
  assert.deepEqual(engine.state.queue, ['A']);
  assert.deepEqual(engine.state.visited, []);
});

test('restart mengembalikan state BFS ke awal', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront(); engine.selectNode('B'); engine.restart();
  assert.deepEqual(engine.state.queue, ['A']);
  assert.deepEqual(engine.state.discovered, ['A']);
  assert.equal(engine.state.invalidAttempts, 0);
});

test('hint BFS sebelum proses depan tidak menyorot node', () => {
  const { engine } = setupBfsEngine();
  engine.requestHint(); engine.requestHint();
  assert.equal(engine.state.highlightedNode, null);
});

test('hint tingkat tiga BFS menyorot tetangga current node', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.requestHint(); engine.requestHint(); engine.requestHint();
  assert.equal(engine.state.highlightedNode, 'B');
});

test('langkah valid mereset tingkat hint tetapi mempertahankan jumlah hint', () => {
  const { engine } = setupBfsEngine();
  engine.processBfsFront();
  engine.requestHint(); engine.requestHint();
  engine.selectNode('B');
  assert.equal(engine.state.hintLevel, 0);
  assert.equal(engine.state.hintsUsed, 2);
});

function finishBfsToTarget(engine, invalidAttempts = 0) {
  engine.processBfsFront();
  for (let i = 0; i < invalidAttempts; i += 1) engine.selectNode('D');
  engine.selectNode('B');
  engine.selectNode('C');
  engine.finishBfsExpansion();
  engine.processBfsFront();
  engine.selectNode('D');
}

test('BFS membuka hasil ketika target ditemukan', () => {
  const { engine, calls } = setupBfsEngine();
  finishBfsToTarget(engine);
  assert.equal(engine.state.finished, true);
  assert.equal(calls.resultOpen.length, 1);
  assert.equal(calls.progressSave.length, 1);
  assert.deepEqual(calls.resultOpen[0].result.discoveredOrder, ['A', 'B', 'C', 'D']);
});

test('BFS memberi tiga bintang tanpa kesalahan dan hint', () => {
  const { engine, calls } = setupBfsEngine();
  finishBfsToTarget(engine, 0);
  assert.equal(calls.resultOpen[0].result.stars, 3);
});

test('BFS memberi dua bintang setelah satu kesalahan', () => {
  const { engine, calls } = setupBfsEngine();
  finishBfsToTarget(engine, 1);
  assert.equal(calls.resultOpen[0].result.stars, 2);
});

test('BFS memberi satu bintang setelah tiga kesalahan', () => {
  const { engine, calls } = setupBfsEngine();
  finishBfsToTarget(engine, 3);
  assert.equal(calls.resultOpen[0].result.stars, 1);
});

test('Tree selesai menyimpan progres dan membuka hasil', () => {
  const { engine, calls } = setupTreeEngine();
  engine.selectNode('A'); engine.selectNode('B'); engine.selectNode('C');
  assert.equal(engine.state.finished, true);
  assert.equal(calls.progressSave.length, 1);
  assert.equal(calls.resultOpen[0].result.stars, 3);
});

test('input setelah selesai diabaikan', () => {
  const { engine, calls } = setupBfsEngine();
  finishBfsToTarget(engine);
  const updates = calls.rendererUpdate.length;
  engine.selectNode('C');
  engine.processBfsFront();
  assert.equal(calls.rendererUpdate.length, updates);
  assert.equal(calls.resultOpen.length, 1);
});
