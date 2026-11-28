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

const STATION_INTERACTION_DISTANCE = 32;
const COLLIDERS = [
  ...WALLS,
  ...STATIONS.map(({ x, y, width, height }) => ({ x, y, width, height })),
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

function drawStation(context, station) {
  const { x, y, width, height, label, color } = station;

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
