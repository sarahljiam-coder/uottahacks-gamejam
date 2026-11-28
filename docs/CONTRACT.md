# Game integration contract

## Station API

Each station exports:

```js
export function startStation(levelConfig, rootElement, onComplete) {
  // Draw the station into rootElement.
}
```

`rootElement` is the `#station-root` element. Stations own their view and
clear it when finished. They may return a cleanup function so the game can
close a station safely if the level times out.

Stations do not start, stop, or calculate the level timer.

## Station results

- Wishlist: `{ accepted: true }`
- Workshop: `{ toysMade: ["teddy", ...] }`
- Wrapping:
  `{ wrapper: { color, pattern }, ribbon: { color }, matchesWishlist: boolean }`

The game stores each result by station ID. The timer starts only after the
wishlist returns `accepted: true`.

## Level configuration

Each level has an ID, wishlist text, toy definitions, concrete wrapping
requirements, a time target in seconds, and a passing score:

```js
{
  id: 1,
  wishlistText: "I want a teddy bear wrapped in green paper with polka dots and a red ribbon.",
  toys: [{ id: "teddy", parts: ["body", "head", "arms", "legs"] }],
  wrapRequirements: {
    wrapper: { color: "green", pattern: "polka-dot" },
    ribbon: { color: "red" },
  },
  timeTarget: 90,
  passScore: 600,
}
```

Wishlist wording may be indirect, but it must describe the values stored in
`wrapRequirements`.

## Game state and scoring

The game owns level progression, station results, and timer state. A level uses
one timer: it starts on wishlist acceptance and stops after a correct delivery.
Submitting an unfinished or incorrect gift keeps the timer running.

The score is `max(0, 1000 - 10 * secondsOverTarget)`. A level passes when the
score is at least its `passScore`.

## Shared station helpers and audio

- `mountHands(rootElement)` adds the table and cursor-following mitten and
  returns an object with `isGrabbing()` and `destroy()`.
- `playSound(name)` accepts `click`, `grab`, `drop`, `snip`, `wrap`, `accept`,
  `deliver`, `success`, or `error`.
- `setMusicEnabled(boolean)` controls the synthesized background melody.
