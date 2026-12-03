import fs from 'node:fs/promises';
import {
  LevelValidator
} from '../src/core/level-validator.js';

const validator = new LevelValidator();

const manifestUrl = new URL(
  '../data/levels.json',
  import.meta.url
);

const manifest = JSON.parse(
  await fs.readFile(
    manifestUrl,
    'utf8'
  )
);

if (!Array.isArray(manifest.levels)) {
  throw new Error(
    'data/levels.json harus memiliki array levels.'
  );
}

let passed = 0;
let failed = 0;

for (const metadata of manifest.levels) {
  const relativePath =
    metadata.file.replace(
      './data/',
      '../data/'
    );

  const fileUrl = new URL(
    relativePath,
    import.meta.url
  );

  try {
    const level = JSON.parse(
      await fs.readFile(
        fileUrl,
        'utf8'
      )
    );

    if (level.id !== metadata.id) {
      throw new Error(
        `ID file "${level.id}" berbeda dari ` +
        `manifest "${metadata.id}".`
      );
    }

    if (level.mode !== metadata.mode) {
      throw new Error(
        `Mode file "${level.mode}" berbeda dari ` +
        `manifest "${metadata.mode}".`
      );
    }

    validator.validate(level);

    passed += 1;

    console.log(
      `OK  ${metadata.id}`
    );
  } catch (error) {
    failed += 1;

    console.error(
      `GAGAL  ${metadata.id}`
    );

    console.error(
      error instanceof Error
        ? error.message
        : error
    );
  }
}

console.log('');
console.log(
  `${passed} level valid, ${failed} level gagal.`
);

if (failed > 0) {
  process.exitCode = 1;
}