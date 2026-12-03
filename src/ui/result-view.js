export class ResultView {
  constructor() {
    this.dialog = document.querySelector("#result-dialog");
    this.comparison = document.querySelector("#order-comparison");
    this.playerOrder = document.querySelector("#player-order-result");
    this.optimalOrder = document.querySelector("#optimal-order-result");
  }

  open(level, result) {
    document.querySelector("#result-title").textContent =
      result.stars === 3 ? "Luar biasa!" : "Level selesai!";

    document.querySelector("#result-stars").textContent =
      `${"★".repeat(result.stars)}` + `${"☆".repeat(3 - result.stars)}`;

    const performanceDetail =
      level.mode === "preorder"
        ? `Penyimpangan: ${result.deviations}.`
        : `Percobaan keliru: ${result.invalidAttempts}.`;

    const hintDetail =
      result.hintsUsed > 0
        ? `Petunjuk digunakan: ${result.hintsUsed}.`
        : "Diselesaikan tanpa petunjuk.";

    const detail = `${performanceDetail} ${hintDetail}`;

    document.querySelector("#result-summary").textContent =
      `${result.summary} ${detail}`;

    document.querySelector("#concept-summary").textContent =
      level.conceptSummary;

    this.renderOrderComparison(level, result);
    this.dialog.showModal();
  }

  renderOrderComparison(level, result) {
    const isTreeLevel =
      level.mode === "preorder" && Array.isArray(result.optimalOrder);

    this.comparison.hidden = !isTreeLevel;

    if (!isTreeLevel) {
      this.playerOrder.replaceChildren();
      this.optimalOrder.replaceChildren();
      return;
    }

    const playerTokens = result.playerOrder.map((nodeId, index) => {
      const isCorrect = nodeId === result.optimalOrder[index];

      return this.createOrderToken(nodeId, isCorrect, "player");
    });

    const optimalTokens = result.optimalOrder.map((nodeId) => {
      return this.createOrderToken(nodeId, true, "optimal");
    });

    this.playerOrder.replaceChildren(...playerTokens);
    this.optimalOrder.replaceChildren(...optimalTokens);
  }

  createOrderToken(nodeId, isCorrect, type) {
    const token = document.createElement("span");

    token.className = "comparison-token";
    token.textContent = nodeId;

    if (type === "player") {
      token.classList.add(
        isCorrect ? "comparison-token--correct" : "comparison-token--different",
      );

      token.setAttribute(
        "aria-label",
        isCorrect ? `${nodeId}, posisi sesuai` : `${nodeId}, posisi berbeda`,
      );
    } else {
      token.classList.add("comparison-token--optimal");
      token.setAttribute("aria-label", `${nodeId}, urutan optimal`);
    }

    return token;
  }

  close() {
    this.dialog.close();
  }
}
