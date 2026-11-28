export const state = {
  currentLevelIndex: 0,
  stationResults: {},
  timerRunning: false,
  startTime: null,
  elapsedMs: 0,
  remainingMs: 0,
  timerExpired: false,
  deliveryResult: null,
  levelResult: null,
  musicOn: true,
};

export function storeStationResult(stationId, result) {
  state.stationResults[stationId] = result;
}