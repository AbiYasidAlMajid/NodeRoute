import {
  LevelValidator
} from './level-validator.js';

export class LevelLoader {
  constructor() {
    this.validator = new LevelValidator();
  }

  async loadJson(path) {
    let response;

    try {
      response = await fetch(path);
    } catch (error) {
      throw new Error(
        `Tidak dapat mengakses "${path}". ` +
        'Pastikan server lokal sedang berjalan.',
        {
          cause: error
        }
      );
    }

    if (!response.ok) {
      throw new Error(
        `Gagal memuat "${path}". ` +
        `Status HTTP: ${response.status}.`
      );
    }

    try {
      return await response.json();
    } catch (error) {
      throw new Error(
        `Isi "${path}" bukan JSON yang valid.`,
        {
          cause: error
        }
      );
    }
  }

  async loadManifest() {
    const manifest =
      await this.loadJson('./data/levels.json');

    this.validateManifest(manifest);

    return manifest;
  }

  async loadLevel(levelId, levels) {
    const metadata = levels.find(
      (level) => level.id === levelId
    );

    if (!metadata) {
      throw new Error(
        `Level "${levelId}" tidak ditemukan ` +
        'di dalam manifest.'
      );
    }

    const level =
      await this.loadJson(metadata.file);

    if (level.id !== metadata.id) {
      throw new Error(
        `ID level tidak konsisten. Manifest memakai ` +
        `"${metadata.id}", tetapi file level memakai ` +
        `"${level.id}".`
      );
    }

    if (level.mode !== metadata.mode) {
      throw new Error(
        `Mode level "${level.id}" tidak konsisten. ` +
        `Manifest memakai "${metadata.mode}", tetapi ` +
        `file level memakai "${level.mode}".`
      );
    }

    this.validator.validate(level);

    return {
      ...level,
      metadata
    };
  }

  validateManifest(manifest) {
    const errors = [];

    if (
      !manifest ||
      typeof manifest !== 'object' ||
      Array.isArray(manifest)
    ) {
      throw new Error(
        'Manifest level harus berupa object JSON.'
      );
    }

    if (!Array.isArray(manifest.levels)) {
      throw new Error(
        'Manifest harus memiliki field "levels" ' +
        'berupa array.'
      );
    }

    if (manifest.levels.length === 0) {
      errors.push(
        'Manifest tidak memiliki level.'
      );
    }

    const ids = new Set();

    manifest.levels.forEach(
      (level, index) => {
        const path = `levels[${index}]`;

        if (
          !level ||
          typeof level !== 'object' ||
          Array.isArray(level)
        ) {
          errors.push(
            `${path} harus berupa object.`
          );

          return;
        }

        for (const key of [
          'id',
          'title',
          'worldLabel',
          'mode',
          'description',
          'file'
        ]) {
          if (
            typeof level[key] !== 'string' ||
            !level[key].trim()
          ) {
            errors.push(
              `${path}.${key} harus berupa string ` +
              'yang tidak kosong.'
            );
          }
        }

        if (
          typeof level.id === 'string'
        ) {
          if (ids.has(level.id)) {
            errors.push(
              `ID manifest "${level.id}" ` +
              'digunakan lebih dari satu kali.'
            );
          }

          ids.add(level.id);
        }

        if (
          typeof level.file === 'string' &&
          !level.file.endsWith('.json')
        ) {
          errors.push(
            `${path}.file harus menunjuk file JSON.`
          );
        }
      }
    );

    if (errors.length > 0) {
      throw new Error(
        'Manifest level tidak valid:\n' +
        errors
          .map(
            (error, index) =>
              `${index + 1}. ${error}`
          )
          .join('\n')
      );
    }
  }
}