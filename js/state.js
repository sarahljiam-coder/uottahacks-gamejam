export const state = {
  stationResults: {},
  timerRunning: false,
  startTime: null,
  elapsedMs: 0,
  remainingMs: 0,
  timerExpired: false,
  deliveryResult: null,
};

export function storeStationResult(stationId, result) {
  state.stationResults[stationId] = result;
}