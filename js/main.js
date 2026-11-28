import { renderResults, showScreen } from "./screens.js";
import { state, storeStationResult } from "./state.js";
import { startStation } from "./stations/stub.js";
import { playSoundEffect } from "./audio.js";
import { createLevelTimer } from "./timer.js";
import { calculateScore } from "./scoring.js";
import { levels } from "./data/levels.js";
import { startWorld } from "./world.js";

const MAX_LEVELS = 5;
const PLAYABLE_LEVELS = levels.slice(0, MAX_LEVELS);
const startButton = document.querySelector("#start-button");
const optionsButton = document.querySelector("#options-button");
const backToMenuButton = document.querySelector("#back-to-menu-button");
const retryLevelButton = document.querySelector("#retry-level-button");
const nextLevelButton = document.querySelector("#next-level-button");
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
const DELIVERY_SOUND_URL = new URL(
  "../assets/sound_effects/dragon-studio-christmas-twinkle-effect-451850.mp3",
  import.meta.url,
).href;

let worldSession = null;
let stationOpen = false;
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
    return;
  }
  if (state.stationResults.wrapping.matchesWishlist !== true) {
    shakeStationPrompt("Your gift doesn't match the wishlist!");
    return;
  }

  const elapsedMs = levelTimer.stop();
  if (state.timerExpired) {
    stationPrompt.textContent = "Time's up!";
    return;
  }

  const remainingMs = state.remainingMs;
  state.deliveryResult = { correct: true, elapsedMs, remainingMs };
  playSoundEffect(DELIVERY_SOUND_URL);
  finishLevel(elapsedMs);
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
  if (station.id === "wishlist" && result?.accepted === true) {
    levelTimer.start();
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

  startStation(
    { ...currentLevelConfig, stationId: station.id, stationName: station.title },
    stationRoot,
    (result) => completeStation(station, result),
  );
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
  state.currentLevelIndex = 0;
  startLevel();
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

startButton.addEventListener("click", startNewGame);
optionsButton.addEventListener("click", () => showScreen("options"));
backToMenuButton.addEventListener("click", () => showScreen("start"));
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
