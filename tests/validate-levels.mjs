import fs from 'node:fs/promises';
const manifest = JSON.parse(await fs.readFile(new URL('../data/levels.json', import.meta.url)));
for (const item of manifest.levels) {
  const relative = item.file.replace('./data/', '../data/');
  const level = JSON.parse(await fs.readFile(new URL(relative, import.meta.url)));
  const ids = new Set(level.nodes.map((node) => node.id));
  if (ids.size !== level.nodes.length) throw new Error(`${level.id}: ID node tidak unik`);
  for (const edge of level.edges) if (!ids.has(edge.from) || !ids.has(edge.to)) throw new Error(`${level.id}: edge tidak valid`);
  console.log(`OK ${level.id}`);
}
