export class QueueView {
  update(state) {
    const panel = document.querySelector("#queue-panel");
    const view = document.querySelector("#queue-view");
    const nextMessage = document.querySelector("#queue-next");

    const isBfs = state.level.mode === "bfs";

    panel.hidden = !isBfs;

    if (!isBfs) {
      view.replaceChildren();
      nextMessage.textContent = "";
      return;
    }

    const tokens = state.queue.map((nodeId, index) => {
      const token = document.createElement("span");

      token.className = "queue-token";
      token.textContent = nodeId;

      if (index === 0) {
        token.classList.add("queue-token--front");
        token.setAttribute(
          "aria-label",
          `${nodeId}, bagian depan Queue, diproses berikutnya`,
        );
      } else {
        token.setAttribute("aria-label", `${nodeId}, menunggu dalam Queue`);
      }

      return token;
    });

    view.replaceChildren(...tokens);

    if (state.queue.length === 0) {
      nextMessage.textContent = "Queue kosong.";
      view.setAttribute("aria-label", "Queue kosong");
      return;
    }

    const nextNode = state.queue[0];

    nextMessage.textContent = state.currentNode
      ? "Tetangga baru masuk dari belakang Queue."
      : "Queue menentukan urutan pemrosesan dengan prinsip FIFO.";

    view.setAttribute(
      "aria-label",
      `Isi Queue dari depan ke belakang: ${state.queue.join(", ")}`,
    );
  }
}
