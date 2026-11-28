import { mountHands } from "../hands.js";
import { playSound } from "../audio.js";

function formatPart(part) {
  return part.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

export function startStation(levelConfig, rootElement, onComplete) {
  if (
    !Array.isArray(levelConfig?.toys) ||
    levelConfig.toys.length === 0 ||
    levelConfig.toys.some(
      (toy) =>
        typeof toy.id !== "string" ||
        !Array.isArray(toy.parts) ||
        toy.parts.length === 0 ||
        toy.parts.some((part) => typeof part !== "string"),
    )
  ) {
    throw new TypeError("Workshop station requires toys with at least one named part each.");
  }
  if (!rootElement || typeof rootElement.replaceChildren !== "function") {
    throw new TypeError("Workshop station requires a root element.");
  }
  if (typeof onComplete !== "function") {
    throw new TypeError("Workshop station requires an onComplete callback.");
  }

  const parts = levelConfig.toys.flatMap((toy, toyIndex) =>
    toy.parts.map((part) => ({ toyIndex, part })),
  );
  rootElement.replaceChildren();
  const hands = mountHands(rootElement);
  let nextPartIndex = 0;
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
  card.className = "station-card workshop-card";
  card.setAttribute("aria-labelledby", "workshop-title");
  const eyebrow = createTextElement("p", "wishlist-eyebrow", "Toy workshop");
  const title = createTextElement("h2", "", "Build the toys");
  title.id = "workshop-title";
  card.append(
    eyebrow,
    title,
    createTextElement(
      "p",
      "station-intro",
      "Add each piece in the order shown. Drag a piece to the workbench or select it.",
    ),
  );

  const toyInstructions = document.createElement("ol");
  toyInstructions.className = "toy-instructions";
  levelConfig.toys.forEach((toy, toyIndex) => {
    const instruction = document.createElement("li");
    instruction.textContent = `Toy ${toyIndex + 1}: ${formatPart(toy.id)} - ${toy.parts
      .map(formatPart)
      .join(", ")}`;
    toyInstructions.append(instruction);
  });
  card.append(toyInstructions);

  const palette = document.createElement("div");
  palette.className = "part-palette";
  palette.setAttribute("aria-label", "Toy pieces");

  const workbench = document.createElement("div");
  workbench.className = "assembly-tray";
  workbench.setAttribute("role", "region");
  workbench.setAttribute("aria-label", "Toy assembly workbench");

  const assembledParts = document.createElement("ol");
  assembledParts.className = "assembly-list";
  workbench.append(assembledParts);

  const status = createTextElement("p", "station-status", "");
  status.setAttribute("role", "status");

  const finishButton = document.createElement("button");
  finishButton.className = "button button-primary";
  finishButton.type = "button";
  finishButton.textContent = "Finish building";
  finishButton.disabled = true;

  const partButtons = parts.map(({ toyIndex, part }, index) => {
    const button = document.createElement("button");
    button.className = "part-button";
    button.type = "button";
    button.draggable = true;
    button.textContent = `Toy ${toyIndex + 1}: ${formatPart(part)}`;
    button.addEventListener("click", () => placePart(index));
    button.addEventListener("dragstart", (event) => {
      event.dataTransfer?.setData("text/plain", String(index));
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
      }
      playSound("grab");
    });
    palette.append(button);
    return button;
  });

  function placePart(index) {
    if (closed || partButtons[index].disabled) {
      return;
    }
    if (index !== nextPartIndex) {
      const expected = parts[nextPartIndex];
      status.textContent = `Next, add Toy ${expected.toyIndex + 1}: ${formatPart(expected.part)}.`;
      playSound("error");
      return;
    }

    const part = parts[index];
    assembledParts.append(
      createTextElement(
        "li",
        "assembly-slot assembly-slot--built",
        `Toy ${part.toyIndex + 1}: ${formatPart(part.part)}`,
      ),
    );
    partButtons[index].disabled = true;
    nextPartIndex += 1;
    playSound("drop");

    if (nextPartIndex === parts.length) {
      finishButton.disabled = false;
      status.textContent = "Everything is built. Deliver the toys when you're ready!";
      playSound("success");
      finishButton.focus();
      return;
    }

    const nextPart = parts[nextPartIndex];
    status.textContent = `Built ${nextPartIndex} of ${parts.length}. Next: Toy ${
      nextPart.toyIndex + 1
    }, ${formatPart(nextPart.part)}.`;
  }

  workbench.addEventListener("dragover", (event) => event.preventDefault());
  workbench.addEventListener("drop", (event) => {
    event.preventDefault();
    const index = Number(event.dataTransfer?.getData("text/plain"));
    if (Number.isInteger(index) && index >= 0 && index < parts.length) {
      placePart(index);
    }
  });

  finishButton.addEventListener("click", () => {
    if (nextPartIndex !== parts.length || closed) {
      return;
    }

    const toysMade = levelConfig.toys.map((toy) => toy.id);
    playSound("click");
    cleanup();
    onComplete({ toysMade });
  });

  card.append(palette, workbench, status, finishButton);
  rootElement.append(card);
  status.textContent = `Built 0 of ${parts.length}. Start with Toy 1, ${formatPart(parts[0].part)}.`;

  return cleanup;
}