# G1651: Luthier Astrolabe

- **Game ID:** G1651
- **Developer:** Akshithaa K S
- **Genre:** Strategy
- **Difficulty:** Hard
- **Total Levels:** 5
- **Technologies:** HTML5 Canvas, CSS3, Vanilla JavaScript, Web Audio API

## Description
Players operate soundboard-fret astrolabe rigs across acoustic workshop benches, working to align altitude rings on each unit and triangulate star bearings before dawn as ambient temperature cycles between expansion and contraction phases while dissonant string tension blocks routes.

## Gameplay Objective & Core Mechanics
- **Altitude Ring Alignment:** Approach an astrolabe rig (`E`), align the brass altitude ring (`Q`/`R`, `Shift` for fine `1°` steps), and confirm (`Space`).
- **Star Bearing Triangulation:** After altitude alignment, rotate the celestial bearing ring (`Z`/`X`) and confirm (`Space`). Confirming the required number of rigs triangulates the target star via geometric ray-ray intersection.
- **Temperature Expansion & Contraction:** Ambient temperature cycles between Expansion (warm orange lighting, positive drift) and Contraction (cool blue lighting, negative drift), requiring recalibration if a rig drifts outside tolerance.
- **Dissonant String Tension:** Tension accumulates over time and on misaligned attempts. High tension activates vibrating red/orange string barriers; visit Tuning Pegs (`F`) to release tension.
- **Dawn Countdown & Scoring:** Complete triangulation before the `MM:SS` dawn timer reaches `00:00`.

## Levels (All 5 Unlocked by Default)
1. **Level 1: First Alignment** (Beginner) — 2 rigs, `180s`, `8°` tolerance, no active barriers.
2. **Level 2: Dissonant Workshop** (Advanced) — 3 rigs, `150s`, `6°` tolerance, 1 active barrier.
3. **Level 3: Thermal Distortion** (Hard) — 4 rigs, `140s`, `5°` tolerance, 2 barriers, heated/cold thermal zones.
4. **Level 4: Harmonic Chaos** (Expert) — 5 rigs, `130s`, `4°` tolerance, 3 barriers, rapid thermal cycles.
5. **Level 5: The Final Constellation** (Master) — 5 rigs, `120s`, `3°` tolerance, 4 barriers, maximum thermal drift.

## Keyboard Controls
- `WASD` / `Arrow Keys`: Move luthier
- `E`: Interact with nearby astrolabe rig
- `Q` / `R`: Rotate altitude ring (anticlockwise / clockwise)
- `Z` / `X`: Rotate bearing ring (anticlockwise / clockwise)
- `Shift`: Fine `1°` ring adjustment
- `Space`: Confirm altitude alignment or star bearing
- `F`: Release string tension at Tuning Pegs
- `Esc`: Close instrument interaction panel
- `P`: Pause / Resume game
- `M`: Mute / Unmute audio
- `H`: Toggle collision debug overlay

## Project Structure
```
luthier-astrolabe/
├── index.html
├── style.css
├── game.js
├── levels.js
├── tests.html
├── README.md
├── .gitignore
└── assets/
    ├── audio/.gitkeep
    ├── backgrounds/.gitkeep
    └── sprites/.gitkeep
```

## Local Execution & Testing
1. Serve the project folder with any static HTTP server (e.g. `python -m http.server 8000` or VS Code Live Server) or open `index.html` directly in a modern browser.
2. Open `tests.html` in a browser to run the 18 automated deterministic logic tests (`PASS`/`FAIL` indicators) covering unrestricted level access and core mechanics.

## GitHub Pages Deployment
1. Push the repository to GitHub on the `main` branch.
2. In repository **Settings → Pages**, set Source to **Deploy from a branch** (`main`, `/ (root)`).
3. All asset paths are relative (`assets/backgrounds/...`), requiring no build step.
