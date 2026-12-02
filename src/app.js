import { LevelLoader } from './core/level-loader.js';
import { GameEngine } from './core/game-engine.js';
import { ProgressService } from './core/progress-service.js';
import { ScreenController } from './ui/screen-controller.js';
import { HudView } from './ui/hud-view.js';
import { QueueView } from './ui/queue-view.js';
import { ResultView } from './ui/result-view.js';
import { SvgRenderer } from './rendering/svg-renderer.js';
import { PointerController } from './input/pointer-controller.js';

const levelLoader = new LevelLoader();
const progress = new ProgressService();
const screens = new ScreenController();
const hud = new HudView();
const queueView = new QueueView();
const resultView = new ResultView();
const renderer = new SvgRenderer(document.querySelector('#game-board'));
const engine = new GameEngine({ renderer, hud, queueView, resultView, progress });
new PointerController({ board: document.querySelector('#game-board'), engine });

async function bootstrap() {
  try {
    const manifest = await levelLoader.loadManifest();
    screens.renderLevelList(manifest.levels, progress.getProgress(), async (levelId) => {
      const level = await levelLoader.loadLevel(levelId, manifest.levels);
      screens.show('game');
      engine.start(level);
    });
  } catch (error) {
    console.error(error);
    document.querySelector('#level-list').textContent = 'Data level gagal dimuat. Jalankan proyek melalui server lokal.';
  }
}

document.querySelector('#start-button').addEventListener('click', () => screens.show('levels'));
document.querySelectorAll('[data-action="home"]').forEach((el) => el.addEventListener('click', () => screens.show('home')));
document.querySelectorAll('[data-action="levels"]').forEach((el) => el.addEventListener('click', () => screens.show('levels')));
document.querySelector('#undo-button').addEventListener('click', () => engine.undo());
document.querySelector('#restart-button').addEventListener('click', () => engine.restart());
document.querySelector('#retry-button').addEventListener('click', () => { resultView.close(); engine.restart(); });
document.querySelector('#continue-button').addEventListener('click', () => { resultView.close(); screens.show('levels'); bootstrap(); });

bootstrap();
