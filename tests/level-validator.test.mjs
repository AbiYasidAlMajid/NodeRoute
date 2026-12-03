import test from 'node:test';
import assert from 'node:assert/strict';
import { LevelValidator } from '../src/core/level-validator.js';
import { LevelValidationError } from '../src/core/level-validation-error.js';
import { createValidTreeLevel, createValidBfsLevel, cloneLevel } from './fixtures/level-fixtures.js';

const validator = new LevelValidator();
const validate = (level) => () => validator.validate(level);

function expectValidationError(level, pattern) {
  assert.throws(validate(level), (error) => {
    assert.ok(error instanceof LevelValidationError);
    assert.ok(Array.isArray(error.errors));
    assert.match(error.message, pattern);
    return true;
  });
}

test('menerima level Tree yang valid', () => assert.equal(validator.validate(createValidTreeLevel()), true));
test('menerima level BFS yang valid', () => assert.equal(validator.validate(createValidBfsLevel()), true));
test('menolak data utama yang bukan object', () => expectValidationError([], /Data utama level harus berupa object JSON/));

test('menolak field string wajib yang kosong', () => {
  const level = createValidTreeLevel(); level.title = ''; level.objective = '   ';
  assert.throws(validate(level), (error) => {
    assert.match(error.message, /Field "title"/);
    assert.match(error.message, /Field "objective"/);
    return true;
  });
});

test('menolak mode yang belum didukung', () => {
  const level = createValidTreeLevel(); level.mode = 'dijkstra';
  expectValidationError(level, /mode "dijkstra" belum didukung/);
});

test('menolak ID node duplikat', () => {
  const level = createValidTreeLevel(); level.nodes[1].id = 'A';
  expectValidationError(level, /ID node "A" digunakan lebih dari satu kali/);
});

test('menolak koordinat di luar rentang', () => {
  const level = createValidTreeLevel(); level.nodes[0].x = 1.5;
  expectValidationError(level, /rentang 0 sampai 1/);
});

test('menolak edge ke node yang tidak tersedia', () => {
  const level = createValidTreeLevel(); level.edges[0].to = 'Z';
  expectValidationError(level, /node "Z" yang tidak tersedia/);
});

test('menolak self-loop', () => {
  const level = createValidBfsLevel(); level.edges.push({ from: 'A', to: 'A' });
  expectValidationError(level, /dirinya sendiri/);
});

test('menolak edge duplikat termasuk arah terbalik', () => {
  const level = createValidBfsLevel(); level.edges.push({ from: 'B', to: 'A' });
  expectValidationError(level, /menduplikasi edge/);
});

test('menolak scoring yang bukan object', () => {
  const level = createValidTreeLevel(); level.scoring = null;
  expectValidationError(level, /Field "scoring" harus berupa object/);
});

test('menerima scoring BFS baru dengan batas nol', () => {
  const level = createValidBfsLevel();
  assert.equal(level.scoring.threeStarsMaxInvalidAttempts, 0);
  assert.equal(validator.validate(level), true);
});

test('menolak scoring BFS versi lama', () => {
  const level = createValidBfsLevel(); level.scoring = { threeStars: 6, twoStars: 7 };
  assert.throws(validate(level), (error) => {
    assert.match(error.message, /threeStarsMaxInvalidAttempts/);
    assert.match(error.message, /twoStarsMaxInvalidAttempts/);
    assert.match(error.message, /twoStarsMaxHints/);
    return true;
  });
});

test('menolak batas BFS negatif', () => {
  const level = createValidBfsLevel(); level.scoring.twoStarsMaxInvalidAttempts = -1;
  expectValidationError(level, /twoStarsMaxInvalidAttempts.*nol atau lebih/);
});

test('menolak batas hint BFS pecahan', () => {
  const level = createValidBfsLevel(); level.scoring.twoStarsMaxHints = 1.5;
  expectValidationError(level, /twoStarsMaxHints.*bilangan bulat/);
});

test('menolak batas dua bintang BFS yang lebih kecil', () => {
  const level = createValidBfsLevel();
  level.scoring.threeStarsMaxInvalidAttempts = 2;
  level.scoring.twoStarsMaxInvalidAttempts = 1;
  expectValidationError(level, /Batas kesalahan untuk dua bintang tidak boleh lebih kecil/);
});

test('menolak optimalOrder tidak lengkap', () => {
  const level = createValidTreeLevel(); level.optimalOrder = ['A', 'B'];
  expectValidationError(level, /optimalOrder harus memuat setiap node tepat satu kali/);
});

test('menolak Tree yang tidak terhubung', () => {
  const level = createValidTreeLevel(); level.edges = [{ from: 'A', to: 'B' }, { from: 'A', to: 'B' }];
  expectValidationError(level, /Semua node pada Tree harus saling terhubung/);
});

test('menolak start atau target BFS yang tidak tersedia', () => {
  const level = createValidBfsLevel(); level.targetNode = 'Z';
  expectValidationError(level, /targetNode menunjuk node "Z"/);
});

test('menolak BFS tanpa jalur ke target', () => {
  const level = createValidBfsLevel();
  level.edges = [{ from: 'A', to: 'B' }, { from: 'A', to: 'C' }];
  expectValidationError(level, /Tidak ada jalur.*"A".*"D"/);
});

test('mengumpulkan beberapa kesalahan', () => {
  const level = createValidTreeLevel();
  level.title = ''; level.nodes[0].x = 2; level.nodes[1].id = 'A'; level.edges[0].to = 'Z';
  assert.throws(validate(level), (error) => {
    assert.ok(error.errors.length >= 4);
    return true;
  });
});

test('validator tidak mengubah object level', () => {
  const level = createValidTreeLevel(); const before = cloneLevel(level);
  validator.validate(level); assert.deepEqual(level, before);
});
