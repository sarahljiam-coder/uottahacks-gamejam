const TICK_INTERVAL_MS = 250;

export function createLevelTimer(state, durationSeconds, onTick) {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new RangeError("A level timer needs a positive duration.");
  }

  const durationMs = durationSeconds * 1000;
  let intervalId = null;
  let hasStarted = false;

  function update() {
    if (!state.timerRunning || state.startTime === null) {
      return;
    }

    state.elapsedMs = Math.min(
      durationMs,
      Math.floor(performance.now() - state.startTime),
    );
    state.remainingMs = durationMs - state.elapsedMs;

    if (state.remainingMs === 0) {
      state.timerRunning = false;
      state.timerExpired = true;
      state.startTime = null;
      window.clearInterval(intervalId);
      intervalId = null;
    }

    onTick(state.remainingMs);
  }

  return {
    start() {
      if (hasStarted) {
        return;
      }

      hasStarted = true;
      state.startTime = performance.now();
      state.timerRunning = true;
      state.timerExpired = false;
      update();
      intervalId = window.setInterval(update, TICK_INTERVAL_MS);
    },
    stop() {
      if (!state.timerRunning) {
        return state.elapsedMs;
      }

      update();
      if (state.timerRunning) {
        state.timerRunning = false;
        state.startTime = null;
        window.clearInterval(intervalId);
        intervalId = null;
      }
      return state.elapsedMs;
    },
    reset() {
      window.clearInterval(intervalId);
      intervalId = null;
      hasStarted = false;
      state.timerRunning = false;
      state.startTime = null;
      state.elapsedMs = 0;
      state.remainingMs = durationMs;
      state.timerExpired = false;
      onTick(state.remainingMs);
    },
  };
}