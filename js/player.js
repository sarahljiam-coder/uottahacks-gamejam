const MOVEMENT_KEYS = new Map([
  ["arrowup", [0, -1]],
  ["w", [0, -1]],
  ["arrowdown", [0, 1]],
  ["s", [0, 1]],
  ["arrowleft", [-1, 0]],
  ["a", [-1, 0]],
  ["arrowright", [1, 0]],
  ["d", [1, 0]],
]);

const SPRITE_BOUNDS = { left: -16, right: 22, top: -54, bottom: 19 };

export function createPlayer() {
  const player = {
    x: 480,
    y: 476,
    radius: 11,
    speed: 220,
  };
  const pressedKeys = new Set();

  function clearInput() {
    pressedKeys.clear();
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (!MOVEMENT_KEYS.has(key)) {
      return;
    }

    event.preventDefault();
    pressedKeys.add(key);
  }

  function handleKeyUp(event) {
    pressedKeys.delete(event.key.toLowerCase());
  }

  function collidesAt(x, y, obstacles) {
    return obstacles.some((obstacle) => {
      const closestX = Math.max(obstacle.x, Math.min(x, obstacle.x + obstacle.width));
      const closestY = Math.max(obstacle.y, Math.min(y, obstacle.y + obstacle.height));
      const distanceX = x - closestX;
      const distanceY = y - closestY;
      return distanceX * distanceX + distanceY * distanceY < player.radius * player.radius;
    });
  }

  function staysInsideRoom(x, y, roomBounds) {
    return (
      x + SPRITE_BOUNDS.left >= roomBounds.left &&
      x + SPRITE_BOUNDS.right <= roomBounds.right &&
      y + SPRITE_BOUNDS.top >= roomBounds.top &&
      y + SPRITE_BOUNDS.bottom <= roomBounds.bottom
    );
  }

  function update(deltaSeconds, obstacles, roomBounds) {
    const horizontal =
      Number(pressedKeys.has("arrowright") || pressedKeys.has("d")) -
      Number(pressedKeys.has("arrowleft") || pressedKeys.has("a"));
    const vertical =
      Number(pressedKeys.has("arrowdown") || pressedKeys.has("s")) -
      Number(pressedKeys.has("arrowup") || pressedKeys.has("w"));
    const length = Math.hypot(horizontal, vertical);

    if (length === 0) {
      return;
    }

    const distance = (player.speed * deltaSeconds) / length;
    const movementX = horizontal * distance;
    const movementY = vertical * distance;

    // Move one axis at a time so the elf can slide along a wall.
    if (
      staysInsideRoom(player.x + movementX, player.y, roomBounds) &&
      !collidesAt(player.x + movementX, player.y, obstacles)
    ) {
      player.x += movementX;
    }
    if (
      staysInsideRoom(player.x, player.y + movementY, roomBounds) &&
      !collidesAt(player.x, player.y + movementY, obstacles)
    ) {
      player.y += movementY;
    }
  }

  function draw(context) {
    const x = Math.round(player.x);
    const y = Math.round(player.y);
    const horizontal =
      Number(pressedKeys.has("arrowright") || pressedKeys.has("d")) -
      Number(pressedKeys.has("arrowleft") || pressedKeys.has("a"));
    const vertical =
      Number(pressedKeys.has("arrowdown") || pressedKeys.has("s")) -
      Number(pressedKeys.has("arrowup") || pressedKeys.has("w"));
    const isMoving = horizontal !== 0 || vertical !== 0;
    const step = isMoving && Math.floor(performance.now() / 180) % 2 === 0 ? 2 : 0;

    context.save();
    context.translate(x, y);

    context.fillStyle = "rgba(15, 35, 27, 0.35)";
    context.fillRect(-12, 15, 24, 4);

    context.fillStyle = "#315538";
    context.fillRect(-7, 5 + step, 5, 8 - step);
    context.fillRect(2, 7 - step, 5, 8 - (2 - step));

    context.fillStyle = "#50306d";
    context.fillRect(-10, 11 + step, 9, 5);
    context.fillRect(1, 13 - step, 9, 5);
    context.fillStyle = "#a86bc1";
    context.fillRect(-9, 11 + step, 5, 2);
    context.fillRect(2, 13 - step, 5, 2);

    context.fillStyle = "#245536";
    context.fillRect(-15 + step, -13, 4, 10);
    context.fillRect(11 - step, -13, 4, 10);
    context.fillStyle = "#e9ae83";
    context.fillRect(-16 + step, -4, 5, 4);
    context.fillRect(11 - step, -4, 5, 4);

    context.fillStyle = "#245536";
    context.fillRect(-11, -16, 22, 21);
    context.fillRect(-8, -19, 16, 4);
    context.fillStyle = "#4d9653";
    context.fillRect(-8, -15, 6, 13);
    context.fillRect(-7, -2, 14, 3);
    context.fillStyle = "#9c3e42";
    context.fillRect(-8, -17, 16, 4);
    context.fillRect(3, -14, 4, 7);
    context.fillStyle = "#f2cb62";
    context.fillRect(-9, 1, 18, 3);
    context.fillRect(-2, 1, 4, 4);
    context.fillStyle = "#fff0b0";
    context.fillRect(-1, 2, 2, 2);

    context.fillStyle = "#d98970";
    context.fillRect(-15, -29, 6, 5);
    context.fillRect(9, -29, 6, 5);
    context.fillStyle = "#f2bf99";
    context.fillRect(-11, -30, 22, 14);
    context.fillRect(-15, -27, 4, 4);
    context.fillRect(11, -27, 4, 4);
    context.fillStyle = "#754536";
    context.fillRect(-9, -30, 18, 4);
    context.fillRect(-6, -23, 3, 3);
    context.fillRect(3, -23, 3, 3);
    context.fillStyle = "#d98970";
    context.fillRect(-4, -18, 8, 2);

    context.fillStyle = "#1e482c";
    context.fillRect(-15, -35, 30, 5);
    context.fillRect(-12, -40, 26, 5);
    context.fillRect(-7, -45, 22, 5);
    context.fillRect(0, -50, 16, 5);
    context.fillRect(7, -54, 9, 4);
    context.fillStyle = "#347648";
    context.fillRect(-13, -35, 26, 3);
    context.fillRect(-10, -40, 22, 3);
    context.fillRect(-5, -45, 17, 3);
    context.fillRect(2, -50, 10, 3);
    context.fillStyle = "#69a85b";
    context.fillRect(-10, -35, 7, 3);
    context.fillRect(-6, -40, 7, 3);
    context.fillRect(0, -45, 6, 3);
    context.fillRect(5, -50, 5, 3);
    context.fillStyle = "#e2b94d";
    context.fillRect(15, -53, 7, 7);
    context.fillStyle = "#fff0a0";
    context.fillRect(16, -52, 3, 3);

    context.restore();
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", clearInput);

  return {
    update,
    draw,
    clearInput,
    getPosition() {
      return { x: player.x, y: player.y };
    },
    destroy() {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearInput);
      clearInput();
    },
  };
}
