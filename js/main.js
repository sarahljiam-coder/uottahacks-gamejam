import { showScreen } from "./screens.js";

const startButton = document.querySelector("#start-button");
const optionsButton = document.querySelector("#options-button");
const backToMenuButton = document.querySelector("#back-to-menu-button");
const resultsButton = document.querySelector("#show-results-button");
const backToGameButton = document.querySelector("#back-to-game-button");

startButton.addEventListener("click", () => showScreen("game"));
optionsButton.addEventListener("click", () => showScreen("options"));
backToMenuButton.addEventListener("click", () => showScreen("start"));
resultsButton.addEventListener("click", () => showScreen("results"));
backToGameButton.addEventListener("click", () => showScreen("game"));
