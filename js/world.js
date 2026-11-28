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

function drawStation(context, station) {
  const { x, y, width, height, label, color } = station;

  if (station.id === "sleigh") {
    drawSleighStation(context, station);
    return;
  }

  context.fillStyle = "#203f32";
  context.fillRect(x + 5, y + 7, width, height);

  context.fillStyle = "#69432f";
  context.fillRect(x, y, width, height - 10);
  context.fillStyle = "#a87347";
  context.fillRect(x + 4, y + 4, width - 8, height - 18);

  context.fillStyle = color;
  context.fillRect(x + 10, y + 10, width - 20, 30);

  context.fillStyle = "#fff2d6";
  context.font = "bold 14px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(label, x + width / 2, y + 25, width - 24);

  context.fillStyle = "#754a31";
  context.fillRect(x + 22, y + 52, width - 44, 5);
  context.fillRect(x + 32, y + 66, width - 64, 5);
}

function drawWorld(context) {
  drawFloor(context);
  drawWalls(context);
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

    drawWorld(context);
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
