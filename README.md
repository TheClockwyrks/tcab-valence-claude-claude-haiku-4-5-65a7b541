# Valence — Tower Defense

A chemistry-themed tower-defense game that runs entirely in the browser. Break down unstable matter before it reaches the collector.

## Installation

```bash
npm ci
```

## Development

```bash
npm run dev
```

Then open http://localhost:5173 in your browser.

## Build

```bash
npm run build
```

This produces a static site in the `dist/` directory ready to serve.

## How to Play

- **Goal:** Break down all matter units before they reach the collector
- **Controls:** Click to select menu items, click on the board to place towers
- **Space:** Start round or pause during gameplay
- **ESC:** Open menu when paused
- **M:** Mute/unmute audio

## Game Mechanics

### Matter Types
- **Atoms:** Basic units with electron shells (hit points)
- **Bonded Clusters:** Multiple atoms held together by bonds
- **Isotopes (Heavy):** Radioactive matter immune to energy damage
- **Inert Matter:** Untargetable until detected

### Towers
- **Emitter/Ionizer/Beam:** Energy damage
- **Cleaver:** Kinetic damage (effective against bonds)
- **Reactor:** Nuclear damage (area blast)
- **Catalyst:** Reveals inert matter, amplifies nearby damage
- **Moderator:** Slows matter

### Economy
- **Energy:** Currency earned by neutralizing matter, spent on towers
- **Integrity:** Health bar — runs out = game over
- **Interest:** 5% of energy earned each round (capped at +50)

## Architecture

- **Canvas-based 2D rendering** using the HTML5 Canvas API
- **Fixed 1280x720 logical resolution** that scales to fit any window
- **Modular TypeScript architecture** with separate simulation and rendering layers
- **Pure game logic** with no external dependencies beyond Vite

## Assets

All visual assets are generated during the build using the asset-generation tools:
- Sprites generated with `draw`
- Animations generated with `draw-sheet`
- Audio generated with `sfx-synth` and `music`
- Particle effects generated with `particle-2d`
