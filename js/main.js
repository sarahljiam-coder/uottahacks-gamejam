import { renderResults, renderWinScreen, showScreen } from "./screens.js";
import { state, storeStationResult } from "./state.js";
import { startStation as startWishlist } from "./stations/wishlist.js";
import { startStation as startWorkshop } from "./stations/workshop.js";
import { startStation as startWrapping } from "./stations/wrapping.js";
import { playSound, setMusicEnabled, startMusic } from "./audio.js";
import { createLevelTimer } from "./timer.js";
import { calculateScore } from "./scoring.js";
import { levels } from "./data/levels.js";
import { startWorld } from "./world.js";

const PLAYABLE_LEVELS = levels;
const STATION_STARTERS = {
  wishlist: startWishlist,
  workshop: startWorkshop,
  wrapping: startWrapping,
};
const startButton = document.querySelector("#start-button");
const optionsButton = document.querySelector("#options-button");
const backToMenuButton = document.querySelector("#back-to-menu-button");
const musicToggleButton = document.querySelector("#music-toggle-button");
const retryLevelButton = document.querySelector("#retry-level-button");
const nextLevelButton = document.querySelector("#next-level-button");
const winMenuButton = document.querySelector("#win-menu-button");
const exitGameButton = document.querySelector("#exit-game-button");
const exitDialog = document.querySelector("#exit-dialog");
const cancelExitButton = document.querySelector("#cancel-exit-button");
const confirmExitButton = document.querySelector("#confirm-exit-button");
const worldCanvas = document.querySelector("#world-canvas");
const stationRoot = document.querySelector("#station-root");
const stationPrompt = document.querySelector("#station-prompt");
const gameControls = document.querySelector("#game-controls");
const timerDisplay = document.querySelector("#timer-display");
const levelNumber = document.querySelector("#level-number");

let worldSession = null;
let stationOpen = false;
let stationCleanup = null;
let currentLevelConfig = null;
let levelTimer = null;

function formatTime(elapsedMs) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateTimerDisplay(remainingMs) {
  timerDisplay.textContent = formatTime(remainingMs);
  timerDisplay.classList.toggle("timer-expired", state.timerExpired);
  if (state.timerExpired && state.levelResult === null) {
    finishLevel(state.elapsedMs, true);
  }
}

function getCurrentLevelConfig() {
  const levelConfig = PLAYABLE_LEVELS[state.currentLevelIndex];
  if (!levelConfig) {
    throw new RangeError(`No level is configured at index ${state.currentLevelIndex}.`);
  }
  return levelConfig;
}

function formatScore(score) {
  return String(Number(score.toFixed(2)));
}

function finishLevel(elapsedMs, timedOut = false) {
  if (state.levelResult !== null) {
    return;
  }

  const scoreResult = timedOut
    ? { score: 0, passed: false }
    : calculateScore(elapsedMs, currentLevelConfig);
  state.levelResult = {
    ...scoreResult,
    elapsedMs,
    levelId: currentLevelConfig.id,
    timedOut,
  };

  closeStationView();
  worldSession?.pause();
  playSound(scoreResult.passed ? "success" : "error");
  if (scoreResult.passed && state.currentLevelIndex === PLAYABLE_LEVELS.length - 1) {
    renderWinScreen();
    return;
  }

  renderResults({
    levelId: currentLevelConfig.id,
    time: formatTime(elapsedMs),
    score: formatScore(scoreResult.score),
    passed: scoreResult.passed,
    timedOut,
    isLastLevel: state.currentLevelIndex === PLAYABLE_LEVELS.length - 1,
  });
}

function updateStationPrompt(station) {
  stationPrompt.hidden = station === null;
  if (station?.id !== "sleigh") {
    stationPrompt.classList.remove("station-prompt--shake");
  }
  if (!station) {
    stationPrompt.textContent = "";
  } else if (station.id === "sleigh") {
    if (state.deliveryResult?.correct) {
      stationPrompt.textContent = `Gift delivered with ${formatTime(state.deliveryResult.remainingMs)} remaining`;
    } else if (state.timerExpired) {
      stationPrompt.textContent = "Time's up!";
    } else {
      stationPrompt.textContent = "Press E to submit your gift";
    }
  } else {
    stationPrompt.textContent = `Press E to enter ${station.title}`;
  }
}

stationPrompt.addEventListener("animationend", (event) => {
  if (event.animationName === "station-prompt-shake") {
    stationPrompt.classList.remove("station-prompt--shake");
  }
});

function isGiftReady() {
  const { wishlist, workshop, wrapping } = state.stationResults;
  return (
    wishlist?.accepted === true &&
    Array.isArray(workshop?.toysMade) &&
    workshop.toysMade.length > 0 &&
    Boolean(wrapping?.wrapper) &&
    Boolean(wrapping?.ribbon)
  );
}

function shakeStationPrompt(message) {
  stationPrompt.textContent = message;
  stationPrompt.classList.remove("station-prompt--shake");
  void stationPrompt.offsetWidth;
  stationPrompt.classList.add("station-prompt--shake");
}

function submitGift() {
  if (state.deliveryResult?.correct) {
    return;
  }
  if (state.timerExpired) {
    stationPrompt.textContent = "Time's up!";
    return;
  }
  if (!isGiftReady()) {
    shakeStationPrompt("Your gift isn't ready yet!");
    playSound("error");
    return;
  }
  if (state.stationResults.wrapping.matchesWishlist !== true) {
    shakeStationPrompt("Your gift doesn't match the wishlist!");
    playSound("error");
    return;
  }

  const elapsedMs = levelTimer.stop();
  if (state.timerExpired) {
    stationPrompt.textContent = "Time's up!";
    return;
  }

  const remainingMs = state.remainingMs;
  state.deliveryResult = { correct: true, elapsedMs, remainingMs };
  playSound("deliver");
  finishLevel(elapsedMs);
}

function closeStationView() {
  stationCleanup?.();
  stationCleanup = null;
  stationOpen = false;
  stationRoot.replaceChildren();
  stationRoot.hidden = true;
  stationPrompt.hidden = true;
  gameControls.classList.remove("station-open");
  gameControls.removeAttribute("aria-hidden");
}

function exitStation() {
  if (!stationOpen) {
    return;
  }

  closeStationView();
  worldSession?.resume();
  worldCanvas.focus();
}

function handleStationExitKeyDown(event) {
  if (stationOpen && !exitDialog.open && event.key === "Escape") {
    event.preventDefault();
    exitStation();
  }
}

function completeStation(station, result) {
  if (!stationOpen) {
    return;
  }

  storeStationResult(station.id, result);
  if (station.id === "wishlist" && result?.accepted === true) {
    levelTimer.start();
    playSound("accept");
  }
  closeStationView();
  worldSession?.resume();
  worldCanvas.focus();
}

function enterStation(station) {
  if (stationOpen || worldSession === null) {
    return;
  }
  if (station.id !== "wishlist" && state.stationResults.wishlist?.accepted !== true) {
    shakeStationPrompt("Accept the challenge at the Wishlist first!");
    return;
  }

  stationOpen = true;
  worldSession.pause();
  gameControls.classList.add("station-open");
  gameControls.setAttribute("aria-hidden", "true");
  stationRoot.hidden = false;

  const startStation = STATION_STARTERS[station.id];
  if (!startStation) {
    throw new RangeError(`No station is registered for "${station.id}".`);
  }
  stationCleanup = startStation(
    { ...currentLevelConfig, stationId: station.id, stationName: station.title },
    stationRoot,
    (result) => completeStation(station, result),
  );

  const stationCard = stationRoot.querySelector(".station-card");
  if (!stationCard) {
    throw new Error(`The ${station.title} station did not render its card.`);
  }

  const exitStationButton = document.createElement("button");
  exitStationButton.className = "button button-secondary station-exit-button";
  exitStationButton.type = "button";
  exitStationButton.textContent = "Back to map";
  exitStationButton.addEventListener("click", exitStation);
  stationCard.prepend(exitStationButton);
}

function startLevel() {
  const levelConfig = getCurrentLevelConfig();
  closeStationView();
  stopWorld();
  currentLevelConfig = levelConfig;
  state.stationResults = {};
  state.deliveryResult = null;
  state.levelResult = null;
  levelNumber.textContent = `Level ${currentLevelConfig.id}`;
  levelTimer = createLevelTimer(state, currentLevelConfig.timeTarget, updateTimerDisplay);
  levelTimer.reset();
  showScreen("game");
  worldSession = startWorld(worldCanvas, {
    onNearbyStationChange: updateStationPrompt,
    onStationEnter: enterStation,
    onSleighSubmit: submitGift,
  });
}

function stopWorld() {
  levelTimer?.stop();
  worldSession?.stop();
  worldSession = null;
}

function startNewGame() {
  startMusic();
  state.currentLevelIndex = 0;
  startLevel();
}

function updateMusicButton() {
  musicToggleButton.textContent = `Music: ${state.musicOn ? "On" : "Off"}`;
  musicToggleButton.setAttribute("aria-pressed", String(state.musicOn));
}

function startNextLevel() {
  if (
    state.levelResult?.passed !== true ||
    state.currentLevelIndex + 1 >= PLAYABLE_LEVELS.length
  ) {
    return;
  }

  state.currentLevelIndex += 1;
  startLevel();
}

winMenuButton.addEventListener("click", () => {
  stopWorld();
  showScreen("start");
  startButton.focus();
});

startButton.addEventListener("click", startNewGame);
window.addEventListener("keydown", handleStationExitKeyDown);
optionsButton.addEventListener("click", () => showScreen("options"));
backToMenuButton.addEventListener("click", () => showScreen("start"));
musicToggleButton.addEventListener("click", () => {
  state.musicOn = !state.musicOn;
  setMusicEnabled(state.musicOn);
  updateMusicButton();
  playSound("click");
});
retryLevelButton.addEventListener("click", startLevel);
nextLevelButton.addEventListener("click", startNextLevel);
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

updateMusicButton();
