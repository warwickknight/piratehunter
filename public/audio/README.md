# Pirate Hunter Naval Audio Pack

## License
All included audio assets in this directory are original works released under **CC0 1.0 Universal (Public Domain Dedication)**. No attribution is required.

## Expected Asset Files

Paths are relative to the Vite `public/` directory and resolved via `import.meta.env.BASE_URL` so relative and subpath deployments (such as GitHub Pages) work without hard-coded root URLs.

### Music Loops (`public/audio/music/`, Ogg Vorbis `.ogg`)
- `public/audio/music/port_menu_british.ogg` — Royal Navy port, harbor, drydock, and menu theme (harpsichord, strings, fife, snare, brass).
- `public/audio/music/patrol_escort_british.ogg` — Royal Navy open-sea patrol and escort theme.
- `public/audio/music/port_menu_spanish.ogg` — Spanish Armada port, harbor, drydock, and menu theme (guitar, castanets, brass).
- `public/audio/music/patrol_escort_spanish.ogg` — Spanish Armada open-sea patrol and escort theme.
- `public/audio/music/naval_combat.ogg` — Active broadside and fort engagement theme.
- `public/audio/music/pirate_boss.ogg` — Dread Pirate Brig / Galleon flagship encounter theme (takes precedence over standard combat).

### Sound Effects (`public/audio/sfx/`, WAV `.wav`)
- `public/audio/sfx/bosun_whistle.wav` — Boatswain's pipe call on successful `Full Sail` activation.
- `public/audio/sfx/ship_bell.wav` — Ship's brass bell on Admiralty promotions and contract/mission completion or claim.
- `public/audio/sfx/cannon_01.wav` — Black-powder broadside cannon variant 1.
- `public/audio/sfx/cannon_02.wav` — Black-powder broadside cannon variant 2.
- `public/audio/sfx/cannon_03.wav` — Black-powder broadside cannon variant 3.
- `public/audio/sfx/water_splash.wav` — Cannonball sea impact splash.
- `public/audio/sfx/timber_crunch.wav` — Cannonball hull impact and splintering timber crunch.

## Graceful Fallback
All music tracks and SFX samples are lazy-loaded and cached on demand (never preloaded all at once on page load). If any file is missing or cannot be decoded, `src/audio.js` silently falls back to built-in procedural Web Audio SFX and ocean/wind ambience without interrupting gameplay.
