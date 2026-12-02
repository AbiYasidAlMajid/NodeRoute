export class LevelLoader {
  async loadJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Gagal memuat ${path}: ${response.status}`);
    return response.json();
  }
  loadManifest() { return this.loadJson('./data/levels.json'); }
  async loadLevel(levelId, levels) {
    const metadata = levels.find((level) => level.id === levelId);
    if (!metadata) throw new Error(`Level ${levelId} tidak ditemukan.`);
    const level = await this.loadJson(metadata.file);
    this.validate(level);
    return { ...level, metadata };
  }
  validate(level) {
    for (const key of ['id', 'mode', 'title', 'nodes', 'edges', 'scoring']) {
      if (level[key] === undefined) throw new Error(`Field level wajib tidak ada: ${key}`);
    }
  }
}
