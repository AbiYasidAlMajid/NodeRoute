export class ScoringService {
  calculate(state) {
    if (state.level.mode === 'preorder') {
      return this.calculateTreeScore(state);
    }

    if (state.level.mode === 'bfs') {
      return this.calculateBfsScore(state);
    }

    return {
      stars: 1,
      steps: state.steps,
      deviations: state.deviations,
      summary: 'Level berhasil diselesaikan.'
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
      summary =
        'Urutanmu sepenuhnya sesuai dengan pola pre-order.';
    } else if (stars === 2) {
      summary =
        `Level selesai dengan ${state.deviations} penyimpangan. ` +
        'Kamu sudah menemukan sebagian besar pola pre-order.';
    } else {
      summary =
        `Level selesai dengan ${state.deviations} penyimpangan. ` +
        'Coba bandingkan urutanmu dengan pola Root, Kiri, lalu Kanan.';
    }

    return {
      stars,
      steps: state.steps,
      deviations: state.deviations,
      summary
    };
  }

  calculateBfsScore(state) {
    const { threeStars, twoStars } = state.level.scoring;

    let stars = 1;

    if (state.steps <= threeStars) {
      stars = 3;
    } else if (state.steps <= twoStars) {
      stars = 2;
    }

    let summary;

    if (stars === 3) {
      summary =
        'Target ditemukan dengan pemrosesan Queue yang efisien.';
    } else if (stars === 2) {
      summary =
        'Target ditemukan. Perhatikan kembali urutan simpul dalam Queue.';
    } else {
      summary =
        'Target ditemukan. Coba ulangi untuk memahami pola pencarian per lapisan.';
    }

    return {
      stars,
      steps: state.steps,
      deviations: 0,
      summary
    };
  }
}