import { showScreen } from "./screens.js";
import { state, storeStationResult } from "./state.js";
import { startStation } from "./stations/stub.js";
import { playSoundEffect } from "./audio.js";
import { createLevelTimer } from "./timer.js";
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
const timerDisplay = document.querySelector("#timer-display");
const LEVEL_CONFIG = { id: 1, timeTarget: 90 };
const DELIVERY_SOUND_URL = new URL(
  "../assets/sound_effects/dragon-studio-christmas-twinkle-effect-451850.mp3",
  import.meta.url,
).href;

let worldSession = null;
let stationOpen = false;

function formatTime(elapsedMs) {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

const levelTimer = createLevelTimer(state, LEVEL_CONFIG.timeTarget, (remainingMs) => {
  timerDisplay.textContent = formatTime(remainingMs);
  timerDisplay.classList.toggle("timer-expired", state.timerExpired);
});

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
  stationPrompt.textContent = `Gift delivered with ${formatTime(remainingMs)} remaining`;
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
    { ...LEVEL_CONFIG, stationId: station.id, stationName: station.title },
    stationRoot,
    (result) => completeStation(station, result),
  );
}

function enterGame() {
  showScreen("game");
  if (worldSession === null) {
    levelTimer.reset();
    state.stationResults = {};
    state.deliveryResult = null;
    worldSession = startWorld(worldCanvas, {
      onNearbyStationChange: updateStationPrompt,
      onStationEnter: enterStation,
      onSleighSubmit: submitGift,
    });
  } else {
    worldSession.resume();
  }
}

function stopWorld() {
  levelTimer.stop();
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
