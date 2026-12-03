export class LevelValidationError extends Error {
  constructor(levelId, errors) {
    const details = errors
      .map((error, index) => `${index + 1}. ${error}`)
      .join('\n');

    super(
      `Level "${levelId}" tidak valid:\n${details}`
    );

    this.name = 'LevelValidationError';
    this.levelId = levelId;
    this.errors = errors;
  }
}