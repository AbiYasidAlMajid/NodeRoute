export class HudView {
  update(state, message) {
    document.querySelector("#game-title").textContent = state.level.title;

    document.querySelector("#game-mode").textContent = state.level.modeLabel;

    document.querySelector("#game-objective").textContent =
      state.level.objective;

    document.querySelector("#step-counter").textContent =
      `Langkah: ${state.steps}`;

    document.querySelector("#feedback").textContent = message;

    const deviationCounter = document.querySelector("#deviation-counter");

    const isTreeLevel = ["preorder", "inorder", "postorder"].includes(
      state.level.mode,
    );

    deviationCounter.hidden = !isTreeLevel;
    deviationCounter.textContent = `Penyimpangan: ${state.deviations}`;

    const order = document.querySelector("#visit-order");

    const items = state.visited.map((id) => {
      const item = document.createElement("li");
      item.textContent = id;
      return item;
    });

    order.replaceChildren(...items);

    document.querySelector("#undo-button").disabled =
      state.history.length === 0;
  }
}
