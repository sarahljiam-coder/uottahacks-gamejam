import { showScreen } from "./screens.js";
import { storeStationResult } from "./state.js";
import { startStation } from "./stations/stub.js";
import { startWorld } from "./world.js";

const startButton = document.querySelector("#start-button");
const optionsButton = document.querySelector("#options-button");
const backToMenuButton = document.querySelector("#back-to-menu-button");
const resultsButton = document.querySelector("#show-results-button");
const backToGameButton = document.querySelector("#back-to-game-button");
const exitGameButton = document.querySelector("#exit-game-button");
const exitDialog = document.querySelector("#exit-dialog");
const cancelExitButton = document.querySelector("#cancel-exit-button");
const confirmExitButton = document.querySelector("#confirm-exit-button");
const worldCanvas = document.querySelector("#world-canvas");
const stationRoot = document.querySelector("#station-root");
const stationPrompt = document.querySelector("#station-prompt");
const gameControls = document.querySelector("#game-controls");

let worldSession = null;
let stationOpen = false;

function updateStationPrompt(station) {
  stationPrompt.hidden = station === null;
  stationPrompt.textContent = station ? `Press E to enter ${station.title}` : "";
}

function closeStationView() {
  stationOpen = false;
  stationRoot.replaceChildren();
  stationRoot.hidden = true;
  stationPrompt.hidden = true;
  gameControls.classList.remove("station-open");
  gameControls.removeAttribute("aria-hidden");
}

function completeStation(station, result) {
  if (!stationOpen) {
    return;
  }

  storeStationResult(station.id, result);
  closeStationView();
  worldSession?.resume();
  worldCanvas.focus();
}

function enterStation(station) {
  if (stationOpen || worldSession === null) {
    return;
  }

  stationOpen = true;
  worldSession.pause();
  gameControls.classList.add("station-open");
  gameControls.setAttribute("aria-hidden", "true");
  stationRoot.hidden = false;

  startStation(
    { id: 1, stationId: station.id, stationName: station.title },
    stationRoot,
    (result) => completeStation(station, result),
  );
}

function enterGame() {
  showScreen("game");
  if (worldSession === null) {
    worldSession = startWorld(worldCanvas, {
      onNearbyStationChange: updateStationPrompt,
      onStationEnter: enterStation,
    });
  } else {
    worldSession.resume();
  }
}

function stopWorld() {
  worldSession?.stop();
  worldSession = null;
}

startButton.addEventListener("click", enterGame);
optionsButton.addEventListener("click", () => showScreen("options"));
backToMenuButton.addEventListener("click", () => showScreen("start"));
resultsButton.addEventListener("click", () => {
  worldSession?.pause();
  showScreen("results");
});
backToGameButton.addEventListener("click", enterGame);
exitGameButton.addEventListener("click", () => {
  worldSession?.pause();
  exitDialog.showModal();
});
cancelExitButton.addEventListener("click", () => {
  exitDialog.close();
  if (!stationOpen) {
    worldSession?.resume();
  }
});
exitDialog.addEventListener("cancel", () => {
  if (!stationOpen) {
    worldSession?.resume();
  }
});
confirmExitButton.addEventListener("click", () => {
  exitDialog.close();
  closeStationView();
  stopWorld();
  showScreen("start");
  startButton.focus();
});
