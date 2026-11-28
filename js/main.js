import { showScreen } from "./screens.js";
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

let worldSession = null;

function enterGame() {
  showScreen("game");
  if (worldSession === null) {
    worldSession = startWorld(worldCanvas);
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
  worldSession?.resume();
});
exitDialog.addEventListener("cancel", () => worldSession?.resume());
confirmExitButton.addEventListener("click", () => {
  exitDialog.close();
  stopWorld();
  showScreen("start");
  startButton.focus();
});
