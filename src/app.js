import { LevelLoader } from "./core/level-loader.js";
import { GameEngine } from "./core/game-engine.js";
import { ProgressService } from "./core/progress-service.js";
import { ScreenController } from "./ui/screen-controller.js";
import { HudView } from "./ui/hud-view.js";
import { QueueView } from "./ui/queue-view.js";
import { ResultView } from "./ui/result-view.js";
import { SvgRenderer } from "./rendering/svg-renderer.js";
import { PointerController } from "./input/pointer-controller.js";
import { HintView } from "./ui/hint-view.js";
import { ErrorView } from "./ui/error-view.js";
import { BfsControlsView } from "./ui/bfs-controls-view.js";

const bfsControlsView = new BfsControlsView();
const errorView = new ErrorView();
const levelLoader = new LevelLoader();
const progress = new ProgressService();
const screens = new ScreenController();
const hud = new HudView();
const queueView = new QueueView();
const hintView = new HintView();
const resultView = new ResultView();
const renderer = new SvgRenderer(document.querySelector("#game-board"));
const resetProgressButton = document.querySelector("#reset-progress-button");
const resetProgressStatus = document.querySelector("#reset-progress-status");
const engine = new GameEngine({
  renderer,
  hud,
  queueView,
  hintView,
  resultView,
  progress,
  bfsControlsView,
});
new PointerController({ board: document.querySelector("#game-board"), engine });

async function bootstrap() {
  errorView.clear();

  try {
    const manifest = await levelLoader.loadManifest();

    screens.renderLevelList(
      manifest.levels,
      progress.getProgress(),
      async (levelId) => {
        errorView.clear();

        try {
          const level = await levelLoader.loadLevel(levelId, manifest.levels);

          screens.show("game");
          engine.start(level);
        } catch (error) {
          errorView.show(error);
        }
      },
    );
  } catch (error) {
    errorView.show(error);
  }
}

async function resetAllProgress() {
  const hasSavedProgress = progress.hasProgress();

  if (!hasSavedProgress) {
    resetProgressStatus.textContent = "Belum ada progres yang tersimpan.";

    return;
  }

  const confirmed = window.confirm(
    "Reset semua progres NodeRoute?\n\n" +
      "Semua bintang dan catatan terbaik akan dihapus. " +
      "Tindakan ini tidak dapat dibatalkan.",
  );

  if (!confirmed) {
    resetProgressStatus.textContent = "Reset progres dibatalkan.";

    return;
  }

  progress.resetProgress();

  resetProgressStatus.textContent = "Semua progres berhasil direset.";

  await bootstrap();
}

document.querySelector("#start-button").addEventListener("click", () => {
  resetProgressStatus.textContent = "";
  screens.show("levels");
});
document
  .querySelectorAll('[data-action="home"]')
  .forEach((el) => el.addEventListener("click", () => screens.show("home")));
document
  .querySelectorAll('[data-action="levels"]')
  .forEach((el) => el.addEventListener("click", () => screens.show("levels")));
document
  .querySelector("#undo-button")
  .addEventListener("click", () => engine.undo());
document
  .querySelector("#restart-button")
  .addEventListener("click", () => engine.restart());
document.querySelector("#retry-button").addEventListener("click", () => {
  resultView.close();
  engine.restart();
});
document.querySelector("#continue-button").addEventListener("click", () => {
  resultView.close();
  screens.show("levels");
  bootstrap();
});
document
  .querySelector("#hint-button")
  .addEventListener("click", () => engine.requestHint());
document
  .querySelector("#process-front-button")
  .addEventListener("click", () => engine.processBfsFront());
document
  .querySelector("#finish-neighbors-button")
  .addEventListener("click", () => engine.finishBfsExpansion());

resetProgressButton.addEventListener("click", resetAllProgress);

bootstrap();
