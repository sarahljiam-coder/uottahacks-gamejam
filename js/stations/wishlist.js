import { mountHands } from "../hands.js";
import { playSound } from "../audio.js";

export function startStation(levelConfig, rootElement, onComplete) {
  if (
    !levelConfig ||
    typeof levelConfig.wishlistText !== "string" ||
    !levelConfig.wishlistText.trim()
  ) {
    throw new TypeError("Wishlist station requires a level with wishlist text.");
  }
  if (!rootElement || typeof rootElement.replaceChildren !== "function") {
    throw new TypeError("Wishlist station requires a root element.");
  }
  if (typeof onComplete !== "function") {
    throw new TypeError("Wishlist station requires an onComplete callback.");
  }

  rootElement.replaceChildren();
  const hands = mountHands(rootElement);
  let closed = false;

  function cleanup() {
    if (closed) {
      return;
    }

    closed = true;
    hands.destroy();
    rootElement.replaceChildren();
  }

  const card = document.createElement("section");
  card.className = "wishlist-card station-card";
  card.setAttribute("aria-labelledby", "wishlist-title");

  const eyebrow = document.createElement("p");
  eyebrow.className = "wishlist-eyebrow";
  eyebrow.textContent = "A letter for Santa";

  const title = document.createElement("h2");
  title.id = "wishlist-title";
  title.textContent = "A child's wishlist";

  const wishlist = document.createElement("p");
  wishlist.className = "wishlist-message";
  wishlist.textContent = levelConfig.wishlistText;

  const acceptButton = document.createElement("button");
  acceptButton.className = "button button-primary wishlist-accept";
  acceptButton.type = "button";
  acceptButton.textContent = "Accept challenge";
  acceptButton.addEventListener(
    "click",
    () => {
      playSound("click");
      cleanup();
      onComplete({ accepted: true });
    },
    { once: true },
  );

  card.append(eyebrow, title, wishlist, acceptButton);
  rootElement.append(card);
  acceptButton.focus();

  return cleanup;
}
