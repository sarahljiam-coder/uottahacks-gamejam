// Keep screen visibility in one place so buttons only need to choose a screen.
const screens = new Map(
  [...document.querySelectorAll("[data-screen]")].map((screen) => [
    screen.dataset.screen,
    screen,
  ]),
);

const resultsTitle = document.querySelector("#results-title");
const resultsMessage = document.querySelector("#results-message");
const resultsTime = document.querySelector("#results-time");
const resultsScore = document.querySelector("#results-score");
const nextLevelButton = document.querySelector("#next-level-button");

export function showScreen(screenName) {
  const requestedScreen = screens.get(screenName);
  if (!requestedScreen) {
    throw new Error(`Unknown game screen: "${screenName}"`);
  }

  for (const screen of screens.values()) {
    screen.hidden = screen !== requestedScreen;
  }
}

export function renderResults({ levelId, time, score, passed, timedOut, isLastLevel }) {
  resultsTitle.textContent = passed && isLastLevel
    ? "Game complete!"
    : `Level ${levelId} ${passed ? "passed!" : "failed"}`;
  resultsTitle.classList.toggle("results-title--passed", passed);
  resultsTitle.classList.toggle("results-title--failed", !passed);
  resultsMessage.textContent = timedOut
    ? "Time ran out before you delivered the gift."
    : passed && isLastLevel
      ? "You completed all available levels. Great work!"
    : passed
      ? "Great work! Santa received the correct gift."
      : "Your score did not reach the passing score. Try again!";
  resultsTime.textContent = time;
  resultsScore.textContent = score;
  nextLevelButton.hidden = !passed || isLastLevel;
  showScreen("results");
}
