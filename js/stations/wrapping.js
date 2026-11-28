import { mountHands } from "../hands.js";
import { playSound } from "../audio.js";

const WRAPPER_COLORS = [
  { value: "blue", label: "Blue", swatch: "#3976b8" },
  { value: "green", label: "Green", swatch: "#43834f" },
  { value: "purple", label: "Purple", swatch: "#8153a5" },
  { value: "red", label: "Red", swatch: "#bb433f" },
  { value: "yellow", label: "Yellow", swatch: "#e6bd4b" },
];
const WRAPPER_PATTERNS = [
  { value: "polka-dot", label: "Polka dots" },
  { value: "snowflake", label: "Snowflakes" },
  { value: "striped", label: "Stripes" },
];
const RIBBON_COLORS = [
  { value: "red", label: "Red", swatch: "#bb433f" },
  { value: "white", label: "White", swatch: "#fff8e8" },
  { value: "yellow", label: "Yellow", swatch: "#e6bd4b" },
];

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function createChoiceGroup({ title, name, choices, onSelect, colorChoices = false }) {
  const group = document.createElement("fieldset");
  group.className = "choice-group";
  group.append(createTextElement("legend", "choice-legend", title));

  const options = choices.map((choice) => {
    const button = document.createElement("button");
    button.className = "choice-button";
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${title}: ${choice.label}`);

    const swatch = document.createElement("span");
    swatch.className = colorChoices ? "choice-swatch" : "choice-swatch choice-pattern";
    if (colorChoices) {
      swatch.style.setProperty("--choice-color", choice.swatch);
    } else {
      swatch.dataset.pattern = choice.value;
    }

    button.append(swatch, createTextElement("span", "choice-label", choice.label));
    button.addEventListener("click", () => {
      for (const option of options) {
        option.setAttribute("aria-pressed", String(option === button));
      }
      onSelect(choice.value);
      playSound("click");
    });
    group.append(button);
    return button;
  });

  group.dataset.name = name;
  return group;
}

export function startStation(levelConfig, rootElement, onComplete) {
  if (
    !levelConfig?.wrapRequirements?.wrapper ||
    typeof levelConfig.wrapRequirements.wrapper.color !== "string" ||
    typeof levelConfig.wrapRequirements.wrapper.pattern !== "string" ||
    typeof levelConfig.wrapRequirements.ribbon?.color !== "string"
  ) {
    throw new TypeError("Wrapping station requires concrete wrapper and ribbon requirements.");
  }
  if (!rootElement || typeof rootElement.replaceChildren !== "function") {
    throw new TypeError("Wrapping station requires a root element.");
  }
  if (typeof onComplete !== "function") {
    throw new TypeError("Wrapping station requires an onComplete callback.");
  }

  rootElement.replaceChildren();
  const hands = mountHands(rootElement);
  let wrapperColor = null;
  let wrapperPattern = null;
  let ribbonColor = null;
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
  card.className = "station-card wrapping-card";
  card.setAttribute("aria-labelledby", "wrapping-title");
  const title = createTextElement("h2", "", "Wrap the gift");
  title.id = "wrapping-title";
  card.append(
    createTextElement("p", "wishlist-eyebrow", "Gift wrapping"),
    title,
    createTextElement(
      "p",
      "station-intro",
      "Choose the paper and ribbon that match the wishlist. You can try again if Santa rejects it.",
    ),
  );

  const choices = document.createElement("div");
  choices.className = "wrapping-choices";
  choices.append(
    createChoiceGroup({
      title: "Wrapper color",
      name: "wrapper-color",
      choices: WRAPPER_COLORS,
      colorChoices: true,
      onSelect: (value) => {
        wrapperColor = value;
        updateFinishButton();
      },
    }),
    createChoiceGroup({
      title: "Wrapper pattern",
      name: "wrapper-pattern",
      choices: WRAPPER_PATTERNS,
      onSelect: (value) => {
        wrapperPattern = value;
        updateFinishButton();
      },
    }),
    createChoiceGroup({
      title: "Ribbon color",
      name: "ribbon-color",
      choices: RIBBON_COLORS,
      colorChoices: true,
      onSelect: (value) => {
        ribbonColor = value;
        updateFinishButton();
      },
    }),
  );

  const status = createTextElement("p", "station-status", "Choose a color, pattern, and ribbon.");
  status.setAttribute("role", "status");

  const finishButton = document.createElement("button");
  finishButton.className = "button button-primary";
  finishButton.type = "button";
  finishButton.textContent = "Wrap the gift";
  finishButton.disabled = true;

  function updateFinishButton() {
    finishButton.disabled = !wrapperColor || !wrapperPattern || !ribbonColor;
  }

  finishButton.addEventListener("click", () => {
    if (finishButton.disabled || closed) {
      return;
    }

    const wrapper = { color: wrapperColor, pattern: wrapperPattern };
    const ribbon = { color: ribbonColor };
    const requirements = levelConfig.wrapRequirements;
    const matchesWishlist =
      wrapper.color === requirements.wrapper.color &&
      wrapper.pattern === requirements.wrapper.pattern &&
      ribbon.color === requirements.ribbon.color;

    playSound("wrap");
    cleanup();
    onComplete({ wrapper, ribbon, matchesWishlist });
  });

  card.append(choices, status, finishButton);
  rootElement.append(card);

  return cleanup;
}