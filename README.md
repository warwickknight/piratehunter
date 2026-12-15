# Pirate Hunter

A flat-shaded low-poly 3D mobile-portrait naval action-tactics game built with **Three.js**, **Vite**, and custom **Blender** models.

## Features
- **Open-World Caribbean Archipelago:** Sail out from **Port Royal Harbor** (complete with stone coastal fort, lighthouse, wooden docks, and glowing drydock zone) across 10+ named tropical islands.
- **Custom Low-Poly Fleet (Built in Blender):**
  - Player Flagships: **Sloop → Brig → Frigate → Ship of the Line** (unlockable via rank promotions or instant preview by clicking the Rank badge / pressing `Tab`)
  - Enemies & Allies: **Pirate Sloop**, **Dread Pirate Brig Boss**, and **Merchant Convoy Ship**
- **One-Thumb Controls & Tactical Broadsides:** Drag-to-steer ship's wheel joystick (or `A`/`D` / Arrow keys), directional Wind Compass, glowing port/starboard broadside auto-fire arcs, and active skills (`Full Sail`, `Repair`, `Grape Shot`).
- **Port Royal Bounty & Drydock Loop:** Sink pirate patrols, scoop up floating salvage crates, return to Port Royal's docks to claim Gold & XP rewards, upgrade your ship in the Drydock, and launch **Escort Duty** convoy missions.
- **Dynamic Naval Music & Hybrid Web Audio:** Crossfaded faction-aware 18th-century British Royal Navy & Spanish Armada port/patrol themes, naval combat & pirate boss tracks, lazy-loaded sample SFX (bosun's whistle, ship's bell, black-powder cannons, water splashes, timber crunches), procedural ocean/wind ambience, and automatic procedural SFX fallbacks if audio files are absent (see [public/audio/README.md](public/audio/README.md)).

## Run Locally
```bash
npm install
npm run dev
```
Then open `http://localhost:5173/`.
