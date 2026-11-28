Elf Gift-Wrap Game: Project Context
Repo: uottahacks-gamejam. Paste this whole doc into Claude, then say who you are and which issue you are on (for example: 'I'm Person 2, working on P2-04, here is my current code') and what you need help with.

## Running the game

Open this folder in VS Code and run `index.html` with Live Server (or another local
HTTP server). Do not open the HTML file directly: browser ES modules need a server.

- Move with WASD or the arrow keys.
- Walk up to a station and press E.
- Use the mouse or keyboard to build toys and choose wrapping.
- Music starts after pressing Play; use Settings to toggle it.

The title screen uses the provided CraftXmas font, and other interface text uses
SantaNortPole. The game still uses synthesized Web Audio tones. These fonts are
for this private learning project; verify their terms before sharing or
deploying the game.

1. What we're building
A Christmas-themed pixel-art browser game for a hackathon. It is our first hackathon, the team is two people, and both of us have little coding experience, so we rely on AI help. Please explain code in plain language, give small steps, and add comments.
You play one of Santa's elves. In each level you read a kid's wishlist, build the toy(s), wrap the gift, and deliver it to Santa's sleigh as fast as you can. Faster means more points. Each level has a minimum score needed to pass.
2. Tech approach (assumed, change if needed)
• Plain HTML, CSS and JavaScript. No framework and no build step. Hosted on GitHub Pages.
• Use ES modules (import/export). Modules do not work when opening index.html by double-clicking, so run it with VS Code Live Server or any local server.
• The map is top-down and drawn on an HTML canvas.
• Each station is a first-person view of a table, built as an HTML overlay inside a div with id station-root that covers the map. It uses a background image plus clickable and draggable images.
• Mittens: two mitten sprites follow the mouse cursor (the real cursor is hidden). Clicking swaps to a closed, grabbing mitten. This gives the first-person feel cheaply.
• Pixel crispness: CSS image-rendering: pixelated, and imageSmoothingEnabled = false on the canvas.
• Art: we are NOT drawing our own sprites (not enough time). We use free third-party assets. Until real assets are in, use placeholders such as colored rectangles.
3. Gameplay flow
1.  Top-down map. The elf walks around a workshop room (arrow keys or WASD). There are four locations: Wishlist, Workshop, Wrapping, and Santa's Sleigh.
2.  Enter a station. Walk up to a location and press a key (for example E). The view switches to a first-person scene of a table with the elf's mittens visible.
3.  Wishlist station. The player reads the kid's wishlist and clicks 'Accept challenge'. The level timer starts here.
4.  Workshop station. The player builds the toy(s) by dragging parts with the mittens.
5.  Wrapping station. The player chooses the wrapper (color and pattern) and ribbon to match the wishlist, then wraps the gift.
6.  Santa's sleigh. The player walks to the sleigh and submits the gift. The timer stops, the score is calculated, and the results screen shows total time, score, and pass or fail.
4. Design rules
• One timer per level. It starts when the wishlist station reports accepted, and stops when a correct gift is submitted at the sleigh. There are no per-stage timers.
• Scoring (proposed formula, owner may adjust): full points if total time is at or under the level's timeTarget, with points dropping for each extra second, never below 0. Pass if score is at least the level's passScore. Example: score = max(0, 1000 - 10 * secondsOverTarget).
• Submitting too early: if the gift is not made and wrapped yet, show a 'your gift isn't ready!' message and keep the timer running.
• Wrong gift at the sleigh (assumed, not final): it is rejected with a message, the timer keeps running, and the player has to fix it. Alternatives were a point penalty or instant fail.
• Difficulty rises by level through (a) toy complexity, (b) the number of toys, and (c) vaguer wrapping wishlist wording.
• Wishlist wording example. Level 1 (clear): 'I want a green wrapper with a polka-dot design and a red ribbon.' Later level (vague): 'I want a pine-tree coloured wrapper, I don't like stripes, and my ribbon has to be bold and make christmas colors with my wrapper.' Each vague wishlist must still map to concrete, checkable requirements in levels.js.
• UX: cute sound effects, and a music on/off toggle.
5. Team split and golden rules
• Person 1 = game framework: world map, player, timer, scoring, screens, level flow, audio, world art, deployment.
• Person 2 = station content: the three stations, the mittens/hands system, level data, wishlist wording, station art.
• Rule 1: each person only edits their own files and folders (listed below). This is how we avoid merge conflicts.
• Rule 2: image files cannot be merged by git, so every asset folder has exactly one owner.
• Rule 3: if you need a change in the other person's file, make an issue or message them. Do not edit it.
• Rule 4: shared contracts (section 7) are only changed together, in docs/CONTRACT.md.
6. Files to create and who owns them
uottahacks-gamejam/
├── README.md
├── docs/
│   └── CONTRACT.md              (written together in Issue 0)
├── index.html                   P1
├── css/
│   ├── core.css                 P1
│   └── stations.css             P2
├── js/
│   ├── main.js                  P1
│   ├── state.js                 P1
│   ├── world.js                 P1
│   ├── player.js                P1
│   ├── timer.js                 P1
│   ├── scoring.js               P1
│   ├── screens.js               P1
│   ├── audio.js                 P1
│   ├── hands.js                 P2
│   ├── stations/
│   │   ├── wishlist.js          P2
│   │   ├── workshop.js          P2
│   │   └── wrapping.js          P2
│   └── data/
│       └── levels.js            P2
└── assets/
    ├── world/                   P1  (+ CREDITS.md)
    ├── ui/                      P1  (+ CREDITS.md)
    ├── audio/                   P1  (+ CREDITS.md)
    └── stations/                P2  (+ CREDITS.md)
File
Owner
Purpose
index.html
P1
Page skeleton: canvas, #station-root div, HUD container, script tags
css/core.css
P1
Styles for the page, HUD, screens, pixel scaling
css/stations.css
P2
Styles for station overlays, mittens, draggable items
js/main.js
P1
Game loop, screen switching, wires stations to state, calls timer and scoring
js/state.js
P1
Current level index, timer values, current gift, music setting
js/world.js
P1
Map layout, collision, station zones, sleigh zone
js/player.js
P1
Elf position, movement, sprite animation
js/timer.js
P1
The single level timer
js/scoring.js
P1
Turns total time and correctness into a score and pass/fail
js/screens.js
P1
Start, results, and pass/fail screens
js/audio.js
P1
Music, sound effects, playSound(), on/off toggle
js/hands.js
P2
Mittens that follow the cursor, grab and release
js/stations/wishlist.js
P2
Wishlist station
js/stations/workshop.js
P2
Toy-building station
js/stations/wrapping.js
P2
Gift-wrapping station
js/data/levels.js
P2
All level definitions
7. The contract between P1 and P2
Station function. Each station file exports one function:
export function startStation(levelConfig, rootElement, onComplete) { ... }
rootElement is the empty #station-root div. The station draws everything inside it and clears it when finished. Stations know nothing about time or score.
What each station passes to onComplete:
• Wishlist: { accepted: true }
• Workshop: { toysMade: [ ... ] } (list of toy ids or descriptions that were built)
• Wrapping: { wrapper: {...}, ribbon: {...}, matchesWishlist: true or false }
P1's main.js stores these results in state.js. P2 never edits state.js.
State shape:
state = {
  currentLevelIndex: 0,
  stationResults: {},
  timerRunning: false,
  startTime: null,
  elapsedMs: 0,
  remainingMs: 0,
  timerExpired: false,
  deliveryResult: null,
  levelResult: null,
  musicOn: true,
}
Level shape in levels.js (proposed):
{
  id: 1,
  wishlistText: 'I want a teddy bear. Wrap it in a green wrapper with polka dots and a red ribbon.',
  toys: [ { id: 'teddy', parts: ['body', 'head', 'arms', 'legs'] } ],
  wrapRequirements: { wrapper: { color: 'green', pattern: 'polka-dot' }, ribbon: { color: 'red' } },
  timeTarget: 90,
  passScore: 600
}
Audio: audio.js exposes playSound('name'). Agreed sound names: click, grab, drop, snip, wrap, accept, deliver, success, error. The current effects and background melody are synthesized in the browser so the prototype does not rely on unverified third-party audio. If P2 needs a new name, make an issue for P1.
Hands API: `hands.js` exports `mountHands(rootElement)`, which adds the table and cursor-following mitten and returns an object with `isGrabbing()` and `destroy()`.
8. Assets
• Free assets only: Kenney.nl (mostly CC0), itch.io (filter by free, search 'christmas pixel art free', 'winter tileset'), OpenGameArt.org (check each license).
• Pick one pixel style and one tile size (16x16 is the most common) so everything looks consistent. Decide this in Issue 0.
• Check the hackathon's rules on third-party assets.
• Time-box asset hunting to about 1 to 1.5 hours per person, and do not keep searching once a pack is chosen.
• Each asset folder has its own CREDITS.md listing pack name, author, link, and license.
• Mittens fallbacks, in order: a glove or hand sprite from a UI pack, a tinted cursor-style hand, or simple red rounded shapes with a white cuff drawn in CSS.
• Use placeholders in code until real assets exist, then swap by using the same filename.
9. Issues
Format: ID. Title (owner), then files touched, dependencies, what it does, and done-when.
Issue 0. Scaffold, contract, and style decision (both, about 30 min, do first)
• Files: all folders and stub files, docs/CONTRACT.md
• What: P1 creates the folder structure and empty stub files. Together write docs/CONTRACT.md using section 7 of this doc. Agree on the visual style and tile size. Merge to main before anything else.
• Done when: both people can pull main and see the structure and contract, and neither needs to edit the other's files.
Person 1 issues (framework)
P1-01. Game shell and screen manager
• Files: index.html, css/core.css, js/main.js, js/screens.js
• Depends on: Issue 0
• What: Build the page skeleton with the canvas, #station-root, and a HUD area. Add start, game, and results screens with switching between them.
• Done when: clicking Start shows the game screen, and a placeholder button leads to the results screen and back.
P1-02. Top-down world and elf movement
• Files: js/world.js, js/player.js
• Depends on: P1-01
• What: Draw a placeholder room with four marked locations. A placeholder elf moves with arrow keys or WASD and cannot walk through walls.
• Done when: the elf walks around the room smoothly and is blocked by walls.
P1-03. Station zones and entering a station
• Files: js/world.js, js/main.js
• Depends on: P1-02, P2-02 (can use a stub station first)
• What: Show a 'Press E' prompt near a station. On E, hide the map, show #station-root, and call that station's startStation. When onComplete fires, store the result in state and return to the map.
• Done when: walking to a stub station, pressing E, finishing it, and returning to the map all work.
P1-04. Level timer
• Files: js/timer.js, js/main.js, css/core.css
• Depends on: P1-03
• What: One timer per level. Start it when the wishlist onComplete reports accepted: true. Show it live in the HUD. Stop it when a correct gift is submitted.
• Done when: the HUD timer starts on Accept, keeps running between stations, and stops at delivery.
P1-05. Santa's sleigh submit zone
• Files: js/world.js, js/main.js
• Depends on: P1-04
• What: Add the sleigh location. Pressing E there tries to submit the gift. If it is not made and wrapped, show 'your gift isn't ready!' and keep the timer running. If it does not match the wishlist, reject with a message and keep the timer running. If it is correct, stop the timer, play the deliver sound, and trigger scoring.
• Done when: all three outcomes (not ready, wrong, correct) behave as described.
P1-06. Scoring and pass/fail
• Files: js/scoring.js
• Depends on: P1-04, P2-01
• What: Convert total elapsed time into one score using the level's timeTarget (see formula in section 4), and compare it with passScore.
• Done when: a function takes elapsed time and a level config and returns { score, passed }.
P1-07. Results screen
• Files: js/screens.js, css/core.css
• Depends on: P1-05, P1-06
• What: Show total time, score, and pass or fail, with Retry and Next Level buttons (Next only if passed).
• Done when: finishing a level shows the correct results and both buttons work.
P1-08. Level progression
• Files: js/main.js, js/state.js
• Depends on: P1-07, P2-01
• What: Track the current level, load its config from levels.js, reset state between levels, and show an end-of-game screen after the last level.
• Done when: the player can play through all levels in order, and Retry resets the level cleanly.
P1-09. Audio system
• Files: js/audio.js, index.html
• Depends on: P1-01
• What: Use Web Audio to synthesize background music and the agreed named sound effects, with a music on/off toggle. Start music after the Play button so browsers allow playback.
• Done when: the music toggles and each sound name plays its effect without external audio files.
P1-10. Source and integrate world assets
• Files: assets/world/, assets/ui/, assets/*/CREDITS.md
• Depends on: P1-02 (can happen earlier if blocked)
• What: Find free assets for the elf (with walk frames), floor and wall tiles, station icons, sleigh, and HUD icons. Replace the placeholders and record credits.
• Done when: the map uses real art and CREDITS.md is filled in.
P1-11. Deploy to GitHub Pages and integration test
• Files: repo settings, README.md
• Depends on: most other issues
• What: Turn on GitHub Pages (main branch, root), confirm the game loads at the Pages link, and play through the full game once from a clean browser.
• Done when: a link works for anyone and the full game is playable there.
Person 2 issues (station content)
P2-01. Level data
• Files: js/data/levels.js
• Depends on: Issue 0
• What: Define the first 3 levels using the level shape in section 7, with initial timeTarget and passScore guesses.
• Done when: levels.js exports an array of 3 complete level objects.
P2-02. Station view framework (hands and table)
• Files: js/hands.js, css/stations.css
• Depends on: Issue 0
• What: Build the shared first-person layout: a table background and mittens that follow the cursor (hide the real cursor), with grab and release states. All three stations reuse this. Use placeholder shapes first.
• Done when: inside a test station, mittens follow the mouse and change when clicking.
P2-03. Wishlist station
• Files: js/stations/wishlist.js, css/stations.css
• Depends on: P2-01, P2-02
• What: Show the level's wishlist text. An 'Accept challenge' button calls onComplete({ accepted: true }), which starts the timer in P1's code.
• Done when: the wishlist appears, and pressing Accept returns to the map with the timer running.
P2-04. Workshop station, basic
• Files: js/stations/workshop.js, css/stations.css
• Depends on: P2-02, P2-01
• What: One toy built by dragging parts onto the table in the right order using the mittens. Play the grab, drop, and click sounds via playSound.
• Done when: completing the toy calls onComplete({ toysMade: [...] }).
P2-05. Workshop: multiple toys and difficulty
• Files: js/stations/workshop.js, js/data/levels.js
• Depends on: P2-04
• What: Support several toys per level and more complex toys (more parts) at higher levels, driven by the level config.
• Done when: level 1 and level 3 give clearly different workshop challenges.
P2-06. Wrapping station, basic
• Files: js/stations/wrapping.js, css/stations.css
• Depends on: P2-02, P2-01
• What: Let the player pick a wrapper (color and pattern) and ribbon, then wrap the gift. Play the wrap sound.
• Done when: finishing calls onComplete with the chosen wrapper and ribbon.
P2-07. Wrapping matching logic
• Files: js/stations/wrapping.js
• Depends on: P2-06
• What: Compare the player's choices with the level's wrapRequirements and include matchesWishlist: true or false in onComplete.
• Done when: correct choices give true and wrong choices give false, for each level.
P2-08. Vague wishlist wording
• Files: js/data/levels.js, js/stations/wishlist.js
• Depends on: P2-01, P2-07
• What: Write clear wording for level 1 and progressively vaguer wording for later levels, such as describing colors indirectly or by exclusion. Each vague wishlist must still map to a concrete answer in wrapRequirements.
• Done when: a player can solve each level from the wording alone, with later levels needing thought.
P2-09. Source and integrate station assets
• Files: assets/stations/, assets/stations/CREDITS.md
• Depends on: P2-04, P2-06 (can happen earlier if blocked)
• What: Find free assets for table backgrounds, mittens, toy parts, wrapping papers, and ribbons. Replace placeholders and record credits.
• Done when: stations use real art and CREDITS.md is filled in.
P2-10. Playtest and balance (both people)
• Files: js/data/levels.js
• Depends on: a playable full loop
• What: Have someone who has not seen the game play it. Tune timeTarget and passScore for each level so passing feels achievable but not trivial. Fix the top 3 confusing problems.
• Done when: a new player can complete level 1 without help.
10. Suggested order of work
1.  Issue 0 together.
2.  P1: 01, 02, 03. P2: 01, 02, 03. Result: a walkable map and one working station.
3.  P1: 04, 05, 06. P2: 04, 06, 07. Result: a full loop from wishlist to sleigh.
4.  P1: 07, 08, 09. P2: 05, 08. Result: multiple levels, results screen, and sound.
5.  Asset sourcing (P1-10, P2-09) once the core loop works, or earlier if someone is blocked.
6.  Final together: P1-11 deploy, P2-10 playtest and balance, and demo prep.
Rough estimate: 10 to 13 hours per person, including 1 to 1.5 hours of asset hunting. If time is short, cut extra toys per level and fancy wording first, and keep one great level over several weak ones.
11. Git workflow
• Each person works on their own branch (person1-dev, person2-dev) and merges into main only when something works.
• Pull from main before every work session.
• Never edit the other person's files or asset folders.
• Commit small and often, with short messages like 'added timer'.
• Project board columns: Todo, In Progress, Done. Every issue has an assignee.
12. Open decisions and assumptions
• Wrong gift at the sleigh: reject and keep timer running (assumed).
• Exact scoring formula: proposed above, P1 can adjust.
• Visual style and tile size: decided in Issue 0.
• Hackathon length and any rules about third-party assets: to confirm.
13. How to ask Claude for help on an issue
Paste this document, then add something like:
I'm [Person 1 or Person 2], working on [issue ID and title]. I'm a beginner. Here is my current code for [file name]: [paste code]. I need help with [specific goal or error message]. Please only change the files I own, follow the contract in section 7, explain what each part does, and give me one small step at a time.
