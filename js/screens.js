// Keep screen visibility in one place so buttons only need to choose a screen.
const screens = new Map(
  [...document.querySelectorAll("[data-screen]")].map((screen) => [
    screen.dataset.screen,
    screen,
  ]),
);

export function showScreen(screenName) {
  const requestedScreen = screens.get(screenName);
  if (!requestedScreen) {
    throw new Error(`Unknown game screen: "${screenName}"`);
  }

  for (const screen of screens.values()) {
    screen.hidden = screen !== requestedScreen;
  }
}
