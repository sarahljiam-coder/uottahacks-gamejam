export const state = {
  stationResults: {},
};

export function storeStationResult(stationId, result) {
  state.stationResults[stationId] = result;
}