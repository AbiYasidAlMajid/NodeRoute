export class ScoringService {
  calculate(state) {
    if (state.level.mode === "preorder") {
      return this.calculateTreeScore(state);
    }

    if (state.level.mode === "bfs") {
      return this.calculateBfsScore(state);
    }

    return {
      stars: 1,
      steps: state.steps,
      deviations: state.deviations,
      playerOrder: [...state.visited],
      summary: "Level berhasil diselesaikan.",
    };
  }

  calculateTreeScore(state) {
    const { threeStarsMaxDeviations, twoStarsMaxDeviations } =
      state.level.scoring;

    let stars = 1;

    if (state.deviations <= threeStarsMaxDeviations) {
      stars = 3;
    } else if (state.deviations <= twoStarsMaxDeviations) {
      stars = 2;
    }

    let summary;

    if (stars === 3) {
      summary = "Urutanmu sepenuhnya sesuai dengan pola pre-order.";
    } else if (stars === 2) {
      summary =
        `Level selesai dengan ${state.deviations} penyimpangan. ` +
        "Kamu sudah menemukan sebagian besar pola pre-order.";
    } else {
      summary =
        `Level selesai dengan ${state.deviations} penyimpangan. ` +
        "Bandingkan urutanmu dengan pola Root, Kiri, lalu Kanan.";
    }

    return {
      stars,
      steps: state.steps,
      deviations: state.deviations,
      hintsUsed: state.hintsUsed,
      playerOrder: [...state.visited],
      optimalOrder: [...state.level.optimalOrder],
      summary,
    };
  }

  calculateBfsScore(state) {
    const {
      threeStarsMaxInvalidAttempts,
      twoStarsMaxInvalidAttempts,
      twoStarsMaxHints,
    } = state.level.scoring;

    let stars;

    const qualifiesForThreeStars =
      state.invalidAttempts <= threeStarsMaxInvalidAttempts &&
      state.hintsUsed === 0;

    const qualifiesForTwoStars =
      state.invalidAttempts <= twoStarsMaxInvalidAttempts &&
      state.hintsUsed <= twoStarsMaxHints;

    if (qualifiesForThreeStars) {
      stars = 3;
    } else if (qualifiesForTwoStars) {
      stars = 2;
    } else {
      stars = 1;
    }

    let summary;

    if (stars === 3) {
      summary =
        "Kamu menemukan tetangga yang tepat dan " +
        "membangun Queue tanpa bantuan.";
    } else if (stars === 2) {
      summary = "Target ditemukan dengan sedikit percobaan " + "atau bantuan.";
    } else {
      summary =
        "Target ditemukan. Coba kembali dan perhatikan " +
        "edge serta node yang sudah ditemukan.";
    }

    return {
      stars,
      steps: state.steps,
      deviations: 0,
      invalidAttempts: state.invalidAttempts,
      hintsUsed: state.hintsUsed,
      playerOrder: [...state.visited],
      discoveredOrder: [...state.discovered],
      summary,
    };
  }
}
