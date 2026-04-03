# SHADOW OF LYARI - Game Design Document

**Project:** Prompt-a-thon 2026 Entry
**Genre:** 2D Side-Scrolling Action-Platformer
**Platform:** HTML5 / Canvas / JavaScript (Browser)
**Team Target:** Hackathon (MVP-first approach)

---

## 1. Game Summary

SHADOW OF LYARI is a gritty spy-thriller 2D side-scrolling platformer set in a fictional city inspired by the lawless urban underworlds of South Asia. Players take on the role of undercover operatives infiltrating a sprawling criminal hierarchy that controls every layer of the city -- from street gangs to corrupt police, money launderers, and rogue military officers. The game features 4 playable characters, 5 distinct worlds, boss fights against escalating villains, collectible intel files, and power-ups -- all built on tight Mario-quality platforming controls. Built as an HTML5/Canvas/JavaScript game for the Prompt-a-thon 2026 hackathon, extending a base Mario-style platformer into a cinematic espionage experience.

---

## 2. Core Design Pillars

| Pillar | What It Means in Practice |
|---|---|
| **Tight Platforming** | Mario-quality controls: responsive input, coyote time, jump buffering, variable jump height. The game must feel good before it looks good. |
| **Cinematic Espionage Storytelling** | Brief cutscene panels between levels, mission briefings, betrayal twists. Inspired by Dhurandhar-style thriller tone but fully original. |
| **Lyari Underworld Atmosphere** | Dense urban environments -- narrow alleys, rooftop chases, dimly lit compounds, corrupt checkpoints. The city is a character. |
| **Character-Driven Progression** | Each of the 4 agents plays differently and has a personal arc tied to the story. Unlocking characters changes how you approach levels. |
| **Hidden Depth** | Secret paths, breakable walls, hidden intel files, lore terminals, alternate routes. Reward curious players. |

---

## 3. Story Summary

**Hamza Ali Mazari**, an undercover Indian intelligence operative, is inserted into a gang-controlled fictional city to dismantle its criminal infrastructure from the inside out. The city operates under layers of power: street gangs answer to corrupt police, who answer to money men, who answer to military handlers, who answer to a hidden mastermind known only as **Bade Sahab**.

Hamza builds a network of assets:
- **Rizwan** -- a gang insider with street knowledge and fast fists, looking for a way out.
- **Aalam Bhai** -- a juice stall owner who is actually a deep-cover intel broker, providing mission briefings and safe houses.
- **A mysterious fourth agent** -- revealed in the final act as **Jameel Jamali**, a mastermind operative who has been orchestrating events from the shadows.

Together, they dismantle the hierarchy level by level:

1. **Rehman Dakait** (gang kingpin) -- Worlds 1-2
2. **SP Chaudhary Aslam** (corrupt police chief) -- World 3
3. **Javed Khanani** (money laundering kingpin) -- World 4
4. **Major Iqbal** (rogue military officer) -- World 5
5. **Bade Sahab** (final hidden mastermind) -- World 5 finale

The story culminates in a choice: expose the network publicly or burn it from within. Both endings are playable.

---

## 4. Characters

### Hamza Ali Mazari (The Operative)
- **Role:** All-rounder, primary protagonist
- **Playstyle:** Balanced speed, jump height, and combat. Access to all weapon types.
- **Unlock:** Available from start
- **Signature:** Wall-jump proficiency, standard dash

### Rizwan (The Street Ghost)
- **Role:** Gang insider, fast melee specialist
- **Playstyle:** Fastest movement speed, knife-based melee combos, lower health pool. Excels in close quarters.
- **Unlock:** After World 1 boss
- **Signature:** Chain dash (3 rapid dashes), knife throw

### Aalam Bhai (The Broker)
- **Role:** Support / intel specialist
- **Playstyle:** Slower movement but can reveal hidden paths, mark enemies, and deploy distractions (thrown items). Higher health.
- **Unlock:** After World 2
- **Signature:** Intel Vision (reveals secrets within radius), decoy throw

### Jameel Jamali (The Phantom)
- **Role:** Mastermind, secret agent
- **Playstyle:** Stealth-focused. Can go temporarily invisible, perform silent takedowns, and bypass security. Glass cannon -- high damage, low health.
- **Unlock:** Revealed and unlocked in World 5, Act 2. Retroactively playable in all prior worlds.
- **Signature:** Shadow Step (short-range teleport), stealth cloak

---

## 5. Villain Hierarchy

### Main Villains (Boss Fights)

| Villain | Role | Boss Fight Location | Fight Style |
|---|---|---|---|
| **Rehman Dakait** | Gang kingpin, rules through fear | World 2 finale | Brute melee, throws objects, summons goons in waves |
| **SP Chaudhary Aslam** | Corrupt police superintendent | World 3 finale | Uses riot shield, tear gas zones, calls in backup squads |
| **Javed Khanani** | Money laundering mastermind | World 4 finale | Trap-heavy arena, explosive briefcases, armored vehicle phase |
| **Major Iqbal** | Rogue military officer | World 5 mid-boss | Military hardware, drone strikes, cover-based fight |
| **Bade Sahab** | Hidden mastermind, true final boss | World 5 finale | Multi-phase: dialogue mind games, then combat with all prior villain mechanics combined |

### Sub-Villains (Mini-Bosses per Character Path)
- **Hamza's path:** Lieutenant Farooq (Rehman's enforcer) -- World 1 boss
- **Rizwan's path:** Bilal Shooter (rival gang leader) -- World 2 mini-boss
- **Aalam Bhai's path:** Inspector Qureshi (Aslam's mole) -- World 3 mini-boss
- **Jameel's path:** Agent Siddiqui (double agent) -- World 5 mini-boss

---

## 6. World Structure

### World 1: Arrival (Tutorial + Introduction)
- **Setting:** City outskirts, bus terminal, market streets, Aalam Bhai's juice stall
- **Levels:** 3 standard + 1 boss
- **Teaches:** Movement, jumping, basic combat, collectibles
- **Boss:** Lieutenant Farooq (tutorial boss, teaches dodge mechanics)
- **Tone:** Cautious, observational -- Hamza is learning the city

### World 2: Gang Lines
- **Setting:** Gang compounds, narrow alleys, rooftop chase sequences, knife-fight arenas
- **Levels:** 4 standard + 1 boss
- **Introduces:** Wall-jump, dash combat, enemy variety (knife thugs, lookouts, dogs)
- **Boss:** Rehman Dakait
- **Tone:** Violent, chaotic -- deep in gang territory

### World 3: Trust & Betrayal
- **Setting:** Police checkpoints, raided safehouses, interrogation rooms, sewers
- **Introduces:** Stealth zones, disguise mechanic, ally-betrayal story beats
- **Levels:** 4 standard + 1 boss
- **Boss:** SP Chaudhary Aslam
- **Tone:** Paranoid, tense -- no one can be trusted

### World 4: Money & Power
- **Setting:** Warehouses, shipping docks, corporate offices, underground vaults
- **Introduces:** Hacking mini-game (simple), timed platforming, security systems (lasers, cameras)
- **Levels:** 4 standard + 1 boss
- **Boss:** Javed Khanani
- **Tone:** Sleek, corporate menace -- the clean face of dirty money

### World 5: Collapse
- **Setting:** War-torn streets, military bunkers, rooftop finale, Bade Sahab's compound
- **Introduces:** All mechanics combined, environmental hazards (explosions, collapsing floors)
- **Levels:** 4 standard + 1 mid-boss + 1 final boss
- **Bosses:** Major Iqbal (mid), Bade Sahab (finale)
- **Tone:** Apocalyptic, desperate -- everything falls apart

---

## 7. Core Mechanics

### Movement
```
Action          | Input              | Notes
----------------|--------------------|-----------------------------------------
Run             | Left/Right arrow   | Acceleration curve, not instant max speed
Jump            | Spacebar           | Variable height (hold = higher)
Double Jump     | Spacebar (midair)  | Unlocked per-character
Wall Jump       | Spacebar on wall   | Slight horizontal boost
Dash            | Shift              | Short invincibility frames, cooldown 0.8s
Slide           | Down + Dash        | Pass under low obstacles, damages enemies
Crouch          | Down arrow         | Reduces hitbox, enables stealth
Ledge Grab      | Auto on edge       | Brief hang, press Up to climb or Jump to leap
```

### Combat
- **Melee:** Close-range attack (character-specific animation). 3-hit combo on rapid press.
- **Ranged Pickup:** Throwable items found in levels (bricks, knives, bottles). Not infinite ammo.
- **Stealth Takedown:** Approach unaware enemy from behind while crouching. One-hit KO, silent.
- **Environmental:** Push objects onto enemies, trigger traps, lure enemies into hazards.

### Stealth System (Worlds 3-5)
- **Detection Meter:** Enemies have vision cones (displayed in stealth zones). Filling the meter triggers alarm.
- **Disguise:** Certain levels allow picking up disguises. Reduces detection range.
- **Intel Vision:** Aalam Bhai / Jameel ability -- highlights enemies, secrets, and interactables through walls. Limited duration.

### Collectibles
- **Intel Files:** 5 per level. Unlock lore and story details.
- **Protocol 80 Archives:** 1 per world (hidden). IEEE 80th anniversary content.
- **Health Pickups:** Restore 1 heart. Common drops.
- **Currency (Rupees):** Buy power-ups at Aalam Bhai's stall between levels.

### Safehouses (Checkpoints)
- Mid-level checkpoints styled as safe rooms. Touch to activate.
- Between worlds: Aalam Bhai's stall serves as hub -- buy items, review intel, get briefings.

### Polish & Game Feel
- **Coyote Time:** 6 frames after leaving a ledge where jump still registers
- **Jump Buffer:** 6 frames before landing where jump input is queued
- **Hit-Stop:** 3-frame pause on enemy hit for impact feel
- **Screen Shake:** On boss attacks, explosions, heavy landings
- **Parallax Scrolling:** 3-4 background layers per level at different scroll speeds
- **Squash & Stretch:** On player jump/land sprites
- **Camera:** Slight lead in movement direction, smooth follow

---

## 8. MVP Scope (Hackathon Target)

The hackathon deliverable is a vertical slice, not the full game.

### MVP Includes:
- [x] **World 1 only** (3 levels + 1 boss fight)
- [x] **Hamza only** (1 playable character)
- [x] Core movement: run, jump, double-jump, wall-jump, dash, slide
- [x] Basic melee combat (3-hit combo)
- [x] 3 enemy types: Patrol Thug, Knife Thrower, Lookout (alerts others)
- [x] 1 boss fight: Lieutenant Farooq
- [x] Collectibles: Intel files + health pickups
- [x] HUD: Health bar, intel counter, timer
- [x] Parallax scrolling backgrounds (3 layers)
- [x] Title screen + game over screen
- [x] IEEE 80th anniversary easter eggs (Protocol 80 archive in World 1)
- [x] Coyote time + jump buffer (non-negotiable for feel)

### MVP Excludes (Post-Hackathon):
- [ ] Worlds 2-5
- [ ] Characters: Rizwan, Aalam Bhai, Jameel
- [ ] Stealth system, disguise, intel vision
- [ ] Full story cutscenes (MVP uses text briefings only)
- [ ] Shop system
- [ ] Multiple endings
- [ ] Audio (stretch goal for hackathon if time permits)

### Stretch Goals (If Time Permits During Hackathon):
1. Add background music (1 track) and basic SFX
2. Add Rizwan as second playable character
3. Add World 1 secret path with Protocol 80 archive
4. Animated cutscene panels (static images with text)

---

## 9. IEEE Computer Society 80th Anniversary Integration

These elements celebrate the IEEE Computer Society's 80th anniversary (founded 1946) and are woven into gameplay rather than feeling tacked on.

### Protocol 80 Collectible Archives
- 1 hidden collectible per world (5 total), placed in secret areas
- Each contains a real milestone from computing history tied to IEEE
- Collecting all 5 unlocks the hidden Archive Room bonus level
- Visual: Glowing blue data chip with "80" etched on it

### Legacy Terminals
- Hidden retro-styled computer terminals scattered through levels
- Interacting displays a brief (2-3 sentence) computing history fact
- Styled as old CRT monitors with green text
- Examples: ENIAC, first transistor, ARPANET, IEEE 802.11 standard

### Founders' Records (Intel Files)
- Special subset of intel files (1 per world) styled as declassified dossiers
- Content references IEEE milestones framed as in-world "classified intelligence"
- Example: "Project ENIAC -- Subject demonstrated computational capability exceeding all known assets. Recommend full surveillance." (1946 reference)

### End-Credits Tribute
- After final boss, a scrolling tribute to IEEE Computer Society's 80-year legacy
- Formatted as an in-world "intelligence briefing" summarizing 80 years of computing milestones
- Player character walks right through a timeline corridor as credits scroll

### Hidden Archive Room (Bonus Level)
- Unlocked by collecting all 5 Protocol 80 archives
- Museum-style platforming level with no enemies
- Platforms are labeled with computing milestones (1946, 1969, 1991, etc.)
- Reaching the end awards a special "Protocol 80 Operative" badge on the title screen

---

## 10. Progression System

### Collectibles Summary

| Collectible | Per Level | Purpose |
|---|---|---|
| Intel Files | 5 | Unlock lore, story details, completion percentage |
| Protocol 80 Archives | 1 per world | IEEE content, unlock Archive Room |
| Founders' Records | 1 per world | Special IEEE-themed intel |
| Health Pickups | Variable | Restore 1 HP, common drops from enemies/crates |
| Rupees | Variable | Currency for shop (post-MVP) |

### Power-Ups

| Power-Up | Duration | Effect |
|---|---|---|
| **Speed Boost** | 10 seconds | 1.5x movement speed, faster dash recharge |
| **Shield** | 1 hit | Absorbs next damage instance, then breaks |
| **Double Damage** | 15 seconds | All attacks deal 2x damage |
| **Stealth Cloak** | 8 seconds | Enemies cannot detect player (Worlds 3-5) |

Power-ups are found in breakable crates or purchased at Aalam Bhai's stall.

### Checkpoint System (Safehouses)
- Each level has 1-2 safehouse checkpoints
- Dying respawns at last safehouse with full health
- Collectibles already picked up are retained on death
- Boss fights have a checkpoint at the boss room entrance (no re-traversal)

### Character Unlock Flow
```
Start          -> Hamza available
World 1 clear  -> Rizwan unlocked
World 2 clear  -> Aalam Bhai unlocked
World 5, Act 2 -> Jameel revealed and unlocked (all worlds replayable with Jameel)
```

---

## 11. Audio Plan

### Music
- **Title Screen:** Dark ambient drone with distant city sounds
- **World 1:** Low-key tension, acoustic guitar + tabla undertones
- **World 2:** Faster percussion, aggressive bass, chase energy
- **World 3:** Paranoid synth pads, radio static, heartbeat pulse
- **World 4:** Slick electronic, corporate thriller vibes
- **World 5:** Full orchestral tension, war drums, climactic
- **Boss Battles:** Distinct high-energy track with phase transitions

### Sound Effects Priority List (MVP)
1. Player footsteps (surface-dependent if possible)
2. Jump / land
3. Melee hit (impact + enemy reaction)
4. Enemy alert sound
5. Collectible pickup
6. Damage taken
7. Death / respawn
8. UI navigation clicks
9. Boss entrance roar/cue
10. Checkpoint activation

### Audio Sources
- Primary: Royalty-free libraries (Freesound, OpenGameArt)
- Secondary: AI-generated ambient tracks (Suno, similar tools)
- All audio must be web-compatible formats (MP3/OGG)
- Keep total audio payload under 5MB for fast browser loading

---

## 12. Art Direction

### Style
- **Stylized pixel art**, 16-32px character sprites
- Not retro for retro's sake -- modern pixel art with expressive animation
- Characters have distinct silhouettes readable at small sizes (Hamza: jacket, Rizwan: bandana, Aalam Bhai: apron, Jameel: hood)

### Color Palette
- **Primary:** Deep blues (#1a1a2e, #16213e), dark grays (#0f3460)
- **Accent:** Amber/orange (#e94560) for danger, pickups, and interactive elements
- **World-specific shifts:**
  - World 1: Warm dust tones (arrival, daylight)
  - World 2: Red-tinged darkness (gang territory, neon)
  - World 3: Cold blue-gray (police, institutional)
  - World 4: Green-gold (money, corporate)
  - World 5: Ash and fire (destruction)

### Sprite Specifications
- Player character: 32x32 base, with animation frames for idle (4), run (6), jump (3), attack (4), dash (3), death (4)
- Enemies: 32x32 base, idle (2), patrol (4), attack (3), death (3)
- Boss sprites: 64x64 or 96x96, more animation frames
- Tiles: 16x16 tileset per world

### Background Layers (Parallax)
```
Layer 0 (far):   Sky / skyline silhouette       -- scrolls at 0.1x
Layer 1:         Distant buildings               -- scrolls at 0.3x
Layer 2:         Mid-ground structures / props   -- scrolls at 0.6x
Layer 3 (near):  Foreground details (wires, etc) -- scrolls at 1.2x (slight overdrive)
```

### Environmental Details
- Flickering neon signs, swaying wires, drifting smoke particles
- Animated water in sewer levels (World 3)
- Parallax dust/fog layers in gang territory (World 2)
- Falling debris particles in war zone (World 5)
- All environmental animations: simple 2-4 frame loops to keep sprite sheet size manageable

---

## Appendix: File Structure Reference

```
project/
  index.html              -- Entry point
  src/
    game.js               -- Main game loop, canvas setup
    player.js             -- Player class, movement, combat
    enemies.js            -- Enemy types, AI, spawning
    levels.js             -- Level data, tile maps
    boss.js               -- Boss fight logic
    collectibles.js       -- Intel files, power-ups, Protocol 80
    camera.js             -- Camera follow, screen shake
    ui.js                 -- HUD, menus, dialogue
    audio.js              -- Sound manager
    input.js              -- Keyboard/gamepad input handler
    physics.js            -- Collision detection, gravity
    particles.js          -- Visual effects (dust, sparks, smoke)
  assets/
    sprites/              -- Character and enemy sprite sheets
    tiles/                -- Tileset images per world
    backgrounds/          -- Parallax layer images
    audio/                -- Music and SFX files
    ui/                   -- Menu graphics, HUD elements
  docs/
    GAME_DESIGN_DOCUMENT.md  -- This file
```

---

*Document version: 1.0 | Prompt-a-thon 2026 | Last updated: 2026-04-02*
