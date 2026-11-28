import { createPlayer } from "./player.js";

const WORLD_WIDTH = 960;
const WORLD_HEIGHT = 540;
const WALL_SIZE = 24;
const ROOM_BOUNDS = {
  left: WALL_SIZE + 4,
  top: WALL_SIZE + 4,
  right: WORLD_WIDTH - WALL_SIZE - 4,
  bottom: WORLD_HEIGHT - WALL_SIZE - 4,
};

const WALLS = [
  { x: 0, y: 0, width: WORLD_WIDTH, height: WALL_SIZE },
  { x: 0, y: WORLD_HEIGHT - WALL_SIZE, width: WORLD_WIDTH, height: WALL_SIZE },
  { x: 0, y: 0, width: WALL_SIZE, height: WORLD_HEIGHT },
  { x: WORLD_WIDTH - WALL_SIZE, y: 0, width: WALL_SIZE, height: WORLD_HEIGHT },
];

const STATIONS = [
  {
    id: "wishlist",
    title: "Wishlist",
    label: "WISHLIST",
    x: 72,
    y: 72,
    width: 180,
    height: 104,
    color: "#b7984e",
  },
  {
    id: "workshop",
    title: "Workshop",
    label: "WORKSHOP",
    x: 390,
    y: 72,
    width: 180,
    height: 104,
    color: "#a84d42",
  },
  {
    id: "wrapping",
    title: "Wrapping",
    label: "WRAPPING",
    x: 708,
    y: 72,
    width: 180,
    height: 104,
    color: "#4b82a0",
  },
  {
    id: "sleigh",
    title: "Santa's Sleigh",
    label: "SANTA'S SLEIGH",
    x: 390,
    y: 336,
    width: 180,
    height: 104,
    color: "#75916a",
  },
];

const SLEIGH_STATION = STATIONS.find((station) => station.id === "sleigh");
const SLEIGH_COLLISION_OFFSETS = [
  { x: 43, y: 17, width: 85, height: 33 },
  { x: 19, y: 39, width: 127, height: 43 },
  { x: 134, y: 44, width: 26, height: 29 },
  { x: 138, y: 58, width: 25, height: 21 },
  { x: 10, y: 84, width: 153, height: 10 },
];
const STATION_INTERACTION_DISTANCE = 32;
const MAP_DECORATIONS = [
  {
    sourceX: 75,
    sourceY: 98,
    sourceWidth: 74,
    sourceHeight: 13,
    x: 278,
    y: 40,
    width: 90,
    height: 16,
  },
  {
    sourceX: 75,
    sourceY: 98,
    sourceWidth: 74,
    sourceHeight: 13,
    x: 592,
    y: 40,
    width: 90,
    height: 16,
  },
  {
    sourceX: 4,
    sourceY: 17,
    sourceWidth: 42,
    sourceHeight: 79,
    x: 34,
    y: 220,
    width: 42,
    height: 79,
  },
  {
    sourceX: 244,
    sourceY: 28,
    sourceWidth: 37,
    sourceHeight: 68,
    x: 884,
    y: 224,
    width: 37,
    height: 68,
  },
  {
    sourceX: 101,
    sourceY: 28,
    sourceWidth: 37,
    sourceHeight: 68,
    x: 35,
    y: 345,
    width: 37,
    height: 68,
  },
  {
    sourceX: 147,
    sourceY: 17,
    sourceWidth: 42,
    sourceHeight: 79,
    x: 880,
    y: 340,
    width: 42,
    height: 79,
  },
];
const COLLIDERS = [
  ...WALLS,
  ...STATIONS.filter((station) => station.id !== "sleigh").map(({ x, y, width, height }) => ({
    x,
    y,
    width,
    height,
  })),
  ...SLEIGH_COLLISION_OFFSETS.map((bounds) => ({
    ...bounds,
    x: SLEIGH_STATION.x + bounds.x,
    y: SLEIGH_STATION.y + bounds.y,
  })),
];

function drawFloor(context) {
  context.fillStyle = "#316a4e";
  context.fillRect(WALL_SIZE, WALL_SIZE, WORLD_WIDTH - WALL_SIZE * 2, WORLD_HEIGHT - WALL_SIZE * 2);

  const tileSize = 48;
  for (let y = WALL_SIZE, row = 0; y < WORLD_HEIGHT - WALL_SIZE; y += tileSize, row += 1) {
    for (let x = WALL_SIZE, column = 0; x < WORLD_WIDTH - WALL_SIZE; x += tileSize, column += 1) {
      if ((row + column) % 2 === 0) {
        context.fillStyle = "#377453";
        context.fillRect(x, y, tileSize, tileSize);
      }
    }
  }
}

function drawWalls(context) {
  context.fillStyle = "#193b30";
  for (const wall of WALLS) {
    context.fillRect(wall.x, wall.y, wall.width, wall.height);
  }

  context.fillStyle = "#638b68";
  context.fillRect(WALL_SIZE, WALL_SIZE, WORLD_WIDTH - WALL_SIZE * 2, 4);
  context.fillRect(WALL_SIZE, WORLD_HEIGHT - WALL_SIZE - 4, WORLD_WIDTH - WALL_SIZE * 2, 4);
  context.fillRect(WALL_SIZE, WALL_SIZE, 4, WORLD_HEIGHT - WALL_SIZE * 2);
  context.fillRect(WORLD_WIDTH - WALL_SIZE - 4, WALL_SIZE, 4, WORLD_HEIGHT - WALL_SIZE * 2);
}

function drawSleighStation(context, station) {
  const { x, y } = station;

  context.fillStyle = "#203f32";
  context.fillRect(x + 14, y + 90, 145, 5);

  context.fillStyle = "#382016";
  context.fillRect(x + 10, y + 84, 136, 10);
  context.fillRect(x + 143, y + 79, 10, 10);
  context.fillRect(x + 150, y + 71, 10, 12);
  context.fillRect(x + 154, y + 63, 9, 12);
  context.fillRect(x + 149, y + 58, 10, 8);
  context.fillRect(x + 142, y + 60, 10, 7);
  context.fillRect(x + 138, y + 66, 9, 7);
  context.fillStyle = "#bb833d";
  context.fillRect(x + 14, y + 86, 128, 5);
  context.fillRect(x + 145, y + 81, 6, 7);
  context.fillRect(x + 153, y + 73, 5, 8);
  context.fillRect(x + 157, y + 65, 4, 8);
  context.fillRect(x + 150, y + 61, 7, 4);
  context.fillRect(x + 143, y + 63, 7, 4);

  context.fillStyle = "#382016";
  context.fillRect(x + 46, y + 72, 9, 16);
  context.fillRect(x + 116, y + 72, 9, 16);
  context.fillStyle = "#bb833d";
  context.fillRect(x + 49, y + 74, 4, 11);
  context.fillRect(x + 119, y + 74, 4, 11);

  context.fillStyle = "#321b15";
  context.fillRect(x + 25, y + 39, 15, 8);
  context.fillRect(x + 19, y + 46, 16, 25);
  context.fillRect(x + 25, y + 68, 12, 9);
  context.fillRect(x + 34, y + 74, 104, 8);
  context.fillRect(x + 133, y + 69, 13, 9);
  context.fillRect(x + 141, y + 61, 12, 12);
  context.fillRect(x + 148, y + 53, 12, 13);
  context.fillRect(x + 143, y + 47, 12, 9);
  context.fillRect(x + 134, y + 44, 14, 8);
  context.fillStyle = "#b6322c";
  context.fillRect(x + 29, y + 46, 107, 28);
  context.fillRect(x + 37, y + 72, 96, 5);
  context.fillRect(x + 24, y + 49, 9, 18);
  context.fillRect(x + 135, y + 68, 9, 6);
  context.fillRect(x + 144, y + 60, 7, 9);
  context.fillRect(x + 151, y + 54, 7, 10);
  context.fillStyle = "#d94a3b";
  context.fillRect(x + 36, y + 50, 86, 15);
  context.fillRect(x + 40, y + 66, 80, 5);
  context.fillRect(x + 30, y + 52, 5, 13);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 28, y + 43, 108, 5);
  context.fillRect(x + 136, y + 45, 9, 5);
  context.fillRect(x + 144, y + 49, 7, 5);

  context.fillStyle = "#321b15";
  context.fillRect(x + 43, y + 23, 27, 27);
  context.fillRect(x + 72, y + 17, 29, 33);
  context.fillRect(x + 103, y + 27, 25, 23);
  context.fillStyle = "#3e7543";
  context.fillRect(x + 47, y + 27, 19, 19);
  context.fillStyle = "#d94a3b";
  context.fillRect(x + 75, y + 21, 23, 25);
  context.fillStyle = "#4b82a0";
  context.fillRect(x + 107, y + 31, 17, 15);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 53, y + 27, 6, 19);
  context.fillRect(x + 47, y + 33, 19, 5);
  context.fillRect(x + 83, y + 21, 6, 25);
  context.fillRect(x + 75, y + 29, 23, 5);
  context.fillRect(x + 112, y + 31, 6, 15);
  context.fillRect(x + 107, y + 36, 17, 4);
  context.fillStyle = "#fff0a0";
  context.fillRect(x + 82, y + 16, 8, 5);
  context.fillRect(x + 79, y + 13, 14, 3);
}

function drawSleighLabel(context, station) {
  const { x, y, width, label } = station;

  context.fillStyle = "#203f32";
  context.fillRect(x + 22, y - 20, width - 44, 18);
  context.fillStyle = "#fff2d6";
  context.font = "bold 14px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, x + width / 2, y - 11, width - 48);
}

function drawStationSign(context, label, x, y, width, color) {
  context.fillStyle = "#203f32";
  context.fillRect(x - 2, y - 2, width + 4, 18);
  context.fillStyle = color;
  context.fillRect(x, y, width, 14);
  context.fillStyle = "#fff2d6";
  context.font = "bold 9px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, x + width / 2, y + 7, width - 6);
}

function drawWishlistStation(context, station) {
  const { x, y } = station;

  context.fillStyle = "#183a2d";
  context.fillRect(x + 12, y + 16, 156, 80);

  context.fillStyle = "#50321e";
  context.fillRect(x + 24, y + 72, 12, 22);
  context.fillRect(x + 144, y + 72, 12, 22);
  context.fillRect(x + 14, y + 8, 152, 72);
  context.fillStyle = "#a87347";
  context.fillRect(x + 18, y + 12, 144, 64);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 22, y + 16, 136, 56);

  drawStationSign(context, station.label, x + 34, y + 20, 112, "#a33e36");

  context.fillStyle = "#6b432c";
  context.fillRect(x + 29, y + 39, 122, 29);
  context.fillStyle = "#fff0cf";
  context.fillRect(x + 33, y + 41, 114, 23);
  context.fillStyle = "#b9a17c";
  context.fillRect(x + 39, y + 46, 69, 3);
  context.fillRect(x + 39, y + 53, 89, 3);
  context.fillRect(x + 39, y + 60, 55, 2);

  context.fillStyle = "#b6322c";
  context.fillRect(x + 132, y + 48, 7, 7);
  context.fillStyle = "#f0d275";
  context.fillRect(x + 134, y + 50, 3, 3);
  context.fillStyle = "#3e7543";
  context.fillRect(x + 23, y + 23, 7, 4);
  context.fillRect(x + 27, y + 19, 4, 7);
  context.fillRect(x + 149, y + 23, 7, 4);
  context.fillRect(x + 147, y + 19, 4, 7);
  context.fillStyle = "#b6322c";
  context.fillRect(x + 27, y + 24, 4, 4);
  context.fillRect(x + 149, y + 24, 4, 4);

  context.fillStyle = "#69432f";
  context.fillRect(x + 18, y + 76, 144, 5);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 22, y + 77, 136, 2);
}

function drawWorkshopStation(context, station) {
  const { x, y } = station;

  context.fillStyle = "#183a2d";
  context.fillRect(x + 10, y + 14, 160, 80);

  context.fillStyle = "#50321e";
  context.fillRect(x + 22, y + 68, 13, 26);
  context.fillRect(x + 145, y + 68, 13, 26);
  context.fillRect(x + 15, y + 8, 150, 69);
  context.fillStyle = "#a87347";
  context.fillRect(x + 19, y + 12, 142, 60);
  context.fillStyle = "#6c422c";
  context.fillRect(x + 24, y + 25, 132, 39);
  context.fillStyle = "#347453";
  context.fillRect(x + 28, y + 29, 124, 31);

  drawStationSign(context, station.label, x + 47, y + 13, 86, "#a33e36");

  context.fillStyle = "#28583e";
  context.fillRect(x + 31, y + 31, 14, 4);
  context.fillRect(x + 39, y + 35, 18, 3);
  context.fillRect(x + 48, y + 31, 11, 4);
  context.fillStyle = "#b6322c";
  context.fillRect(x + 34, y + 31, 4, 4);
  context.fillRect(x + 53, y + 32, 4, 4);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 31, y + 38, 6, 6);
  context.fillRect(x + 48, y + 38, 6, 6);

  context.fillStyle = "#382016";
  context.fillRect(x + 68, y + 42, 43, 13);
  context.fillRect(x + 75, y + 37, 25, 8);
  context.fillStyle = "#b6322c";
  context.fillRect(x + 71, y + 39, 30, 11);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 97, y + 41, 11, 8);
  context.fillRect(x + 79, y + 34, 4, 7);
  context.fillStyle = "#382016";
  context.fillRect(x + 73, y + 51, 9, 8);
  context.fillRect(x + 97, y + 51, 9, 8);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 75, y + 53, 5, 4);
  context.fillRect(x + 99, y + 53, 5, 4);

  context.fillStyle = "#754a31";
  context.fillRect(x + 124, y + 39, 4, 19);
  context.fillRect(x + 118, y + 36, 16, 5);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 120, y + 37, 11, 2);
  context.fillStyle = "#fff0a0";
  context.fillRect(x + 137, y + 32, 5, 5);
  context.fillRect(x + 135, y + 34, 9, 2);

  context.fillStyle = "#69432f";
  context.fillRect(x + 18, y + 72, 144, 7);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 22, y + 73, 136, 2);
}

function drawWrappingStation(context, station) {
  const { x, y } = station;

  context.fillStyle = "#183a2d";
  context.fillRect(x + 10, y + 14, 160, 80);

  context.fillStyle = "#50321e";
  context.fillRect(x + 23, y + 69, 13, 25);
  context.fillRect(x + 144, y + 69, 13, 25);
  context.fillRect(x + 13, y + 9, 154, 70);
  context.fillStyle = "#a87347";
  context.fillRect(x + 17, y + 13, 146, 61);
  context.fillStyle = "#a33e36";
  context.fillRect(x + 23, y + 20, 134, 45);
  context.fillStyle = "#d94a3b";
  context.fillRect(x + 27, y + 24, 126, 37);

  context.fillStyle = "#fff0cf";
  context.fillRect(x + 31, y + 30, 18, 30);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 29, y + 28, 22, 6);
  context.fillRect(x + 29, y + 56, 22, 6);
  context.fillStyle = "#3e7543";
  context.fillRect(x + 34, y + 34, 3, 22);
  context.fillRect(x + 41, y + 34, 3, 22);

  context.fillStyle = "#382016";
  context.fillRect(x + 69, y + 34, 38, 27);
  context.fillStyle = "#e5b24f";
  context.fillRect(x + 73, y + 38, 30, 19);
  context.fillStyle = "#43834f";
  context.fillRect(x + 76, y + 39, 24, 17);
  context.fillStyle = "#fff0a0";
  context.fillRect(x + 85, y + 39, 6, 17);
  context.fillRect(x + 76, y + 45, 24, 5);
  context.fillRect(x + 82, y + 33, 7, 7);
  context.fillRect(x + 88, y + 33, 7, 7);
  context.fillStyle = "#b6322c";
  context.fillRect(x + 84, y + 35, 9, 6);

  context.fillStyle = "#754a31";
  context.fillRect(x + 121, y + 34, 4, 23);
  context.fillRect(x + 113, y + 38, 20, 4);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 116, y + 39, 14, 2);
  context.fillStyle = "#fff0cf";
  context.fillRect(x + 117, y + 47, 13, 3);
  context.fillStyle = "#382016";
  context.fillRect(x + 115, y + 51, 5, 5);
  context.fillRect(x + 127, y + 51, 5, 5);

  context.fillStyle = "#69432f";
  context.fillRect(x + 18, y + 73, 144, 8);
  context.fillStyle = "#d5aa68";
  context.fillRect(x + 22, y + 74, 136, 2);
  drawStationSign(context, station.label, x + 49, y + 72, 82, "#347453");
}

function drawStation(context, station) {
  if (station.id === "sleigh") {
    drawSleighStation(context, station);
    return;
  }
  if (station.id === "wishlist") {
    drawWishlistStation(context, station);
  } else if (station.id === "workshop") {
    drawWorkshopStation(context, station);
  } else if (station.id === "wrapping") {
    drawWrappingStation(context, station);
  }
}

function drawMapDecorations(context, spriteSheet) {
  if (spriteSheet.naturalWidth === 0) {
    return;
  }

  for (const decoration of MAP_DECORATIONS) {
    context.drawImage(
      spriteSheet,
      decoration.sourceX,
      decoration.sourceY,
      decoration.sourceWidth,
      decoration.sourceHeight,
      decoration.x,
      decoration.y,
      decoration.width,
      decoration.height,
    );
  }
}

function drawWorld(context, spriteSheet) {
  drawFloor(context);
  drawWalls(context);
  drawMapDecorations(context, spriteSheet);
  for (const station of STATIONS) {
    drawStation(context, station);
  }
}

export function startWorld(
  canvas,
  {
    onNearbyStationChange = () => {},
    onStationEnter = () => {},
    onSleighSubmit = () => {},
  } = {},
) {
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not start the workshop: this browser cannot draw on the canvas.");
  }

  context.imageSmoothingEnabled = false;
  const decorationSpriteSheet = new Image();
  decorationSpriteSheet.addEventListener("error", () => {
    console.error("Unable to load map decorations from assets/sprites/Xmas_Decorations.png.");
  });
  decorationSpriteSheet.src = new URL(
    "../assets/sprites/Xmas_Decorations.png",
    import.meta.url,
  ).href;

  const player = createPlayer();
  let animationFrame = 0;
  let previousTime = null;
  let isPaused = false;
  let isStopped = false;
  let nearbyStation = null;

  function setNearbyStation(station) {
    if (station?.id === nearbyStation?.id) {
      return;
    }

    nearbyStation = station;
    onNearbyStationChange(station);
  }

  function findNearbyStation() {
    const { x, y } = player.getPosition();
    return (
      STATIONS.find((station) => {
        const closestX = Math.max(station.x, Math.min(x, station.x + station.width));
        const closestY = Math.max(station.y, Math.min(y, station.y + station.height));
        return Math.hypot(x - closestX, y - closestY) <= STATION_INTERACTION_DISTANCE;
      }) ?? null
    );
  }

  function handleStationKeyDown(event) {
    if (event.key.toLowerCase() !== "e" || event.repeat || isPaused || !nearbyStation) {
      return;
    }

    event.preventDefault();
    if (nearbyStation.id === "sleigh") {
      onSleighSubmit(nearbyStation);
    } else {
      onStationEnter(nearbyStation);
    }
  }

  function drawFrame(currentTime) {
    if (isStopped) {
      return;
    }

    const deltaSeconds =
      previousTime === null ? 0 : Math.min((currentTime - previousTime) / 1000, 0.05);
    previousTime = currentTime;

    if (!isPaused) {
      player.update(deltaSeconds, COLLIDERS, ROOM_BOUNDS);
      setNearbyStation(findNearbyStation());
    }

    drawWorld(context, decorationSpriteSheet);
    player.draw(context);
    drawSleighLabel(context, SLEIGH_STATION);
    animationFrame = window.requestAnimationFrame(drawFrame);
  }

  drawFrame(0);
  window.addEventListener("keydown", handleStationKeyDown);

  return {
    pause() {
      isPaused = true;
      player.clearInput();
      setNearbyStation(null);
    },
    resume() {
      isPaused = false;
      previousTime = null;
      player.clearInput();
    },
    stop() {
      if (isStopped) {
        return;
      }

      isStopped = true;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("keydown", handleStationKeyDown);
      setNearbyStation(null);
      player.destroy();
    },
  };
}
