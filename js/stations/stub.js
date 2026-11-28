const STUB_RESULTS = {
  wishlist: { accepted: true },
  workshop: { toysMade: ["placeholder-toy"] },
  wrapping: {
    wrapper: { color: "green", pattern: "dots" },
    ribbon: { color: "red" },
    matchesWishlist: true,
  },
};

export function startStation(levelConfig, rootElement, onComplete) {
  const popup = document.createElement("section");
  popup.className = "station-popup";
  popup.setAttribute("role", "dialog");
  popup.setAttribute("aria-modal", "true");
  popup.setAttribute("aria-labelledby", "station-popup-title");

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Station preview";

  const title = document.createElement("h2");
  title.id = "station-popup-title";
  title.textContent = levelConfig.stationName;

  const message = document.createElement("p");
  message.textContent =
    "This is a temporary station popup. Finish the test to return to the workshop.";

  const completeButton = document.createElement("button");
  completeButton.className = "button button-primary";
  completeButton.id = "complete-station-button";
  completeButton.type = "button";
  completeButton.textContent =
    levelConfig.stationId === "wishlist" ? "Accept challenge" : "Finish test station";
  completeButton.addEventListener(
    "click",
    () =>
      onComplete(
        STUB_RESULTS[levelConfig.stationId] ?? {
          completed: true,
          stationId: levelConfig.stationId,
        },
      ),
    { once: true },
  );

  popup.append(eyebrow, title, message, completeButton);
  rootElement.replaceChildren(popup);
  completeButton.focus();
}
