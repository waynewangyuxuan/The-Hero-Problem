# TODO TRACKER
This tracker serves as a log of what we need to do in the next iteration of development. sections are separated by time(date granularity). APPEND ONLY.

---

## Architecture Tasks (hero-rush-architect)

### Completed ✓
- [x] Make technology stack decisions (JavaScript + Canvas 2D + Vite + Vitest + npm)
- [x] Create project folder structure
- [x] Initialize package.json and install dependencies
- [x] Configure build tool (Vite with path aliases)
- [x] Set up ESLint and Prettier
- [x] Create HTML entry point and main.js
- [x] Create skeleton files for core systems (Game, GameLoop, EventBus, StateMachine, EntityManager)
- [x] Create entity base classes (Entity, Hero, Tower)
- [x] Create Renderer and InputManager skeletons
- [x] Create utility functions (math.js)
- [x] Create data structure JSON templates (units, towers, levels)
- [x] Update TECHNICAL.md with architecture decisions
- [x] Update PROGRESS.md with completion log
- [x] Create README.md

### Pending
- [ ] Test build runs successfully (npm run dev) - **NEXT**
- [ ] Create ARCHITECTURE.md diagram (optional - visual system relationships)
- [ ] Review and approve other agents' implementations

---

## Game Logic Tasks (game-logic-implementer)

### Priority 1 - Core Systems (Can start immediately)
- [ ] Implement MovementSystem.js
  - Hero movement along paths
  - Update entity positions based on speed and direction
  - Handle waypoint progression
- [ ] Implement CombatSystem.js
  - Damage calculations with armor
  - Attack cooldowns
  - Death handling
  - Emit combat events
- [ ] Implement PathfindingSystem.js
  - A* pathfinding algorithm
  - Path calculation from spawn to towers
  - Obstacle avoidance
- [ ] Implement SpawnSystem.js
  - Spawn heroes at spawn point
  - Budget management
  - Spawn cooldowns per hero type
  - Emit spawn events
- [ ] Implement CollisionSystem.js
  - Range checking for combat
  - Collision detection utilities
- [ ] Implement TargetingSystem.js
  - Tower targeting logic (closest, fastest, highest HP)
  - Target acquisition and tracking

### Priority 2 - Secondary Systems
- [ ] Implement HealingSystem.js
  - Cleric healing logic
  - Radius-based target finding
  - Heal-over-time calculations
- [ ] Integrate systems into Game.js
  - Initialize all systems
  - Call system updates in game loop
  - Wire up event listeners

### Priority 3 - Game Flow
- [ ] Implement level loading logic
  - Load level data from levels.json
  - Spawn towers from level data
  - Set budget from level data
- [ ] Implement win/loss condition checking
  - Victory: All towers destroyed
  - Defeat: Budget exhausted and no heroes alive
- [ ] Implement game state transitions
  - Menu → Playing
  - Playing ↔ Paused
  - Playing → Victory/Defeat

---

## Frontend Tasks (frontend-game-agent)

### Priority 1 - Enhanced Rendering (Can start immediately)
- [ ] Implement rendering layers in `/src/rendering/layers/`
  - BackgroundLayer.js - Map background
  - EntityLayer.js - Heroes and towers
  - EffectsLayer.js - Particles, damage numbers
  - UILayer.js - HUD overlay
- [ ] Enhance Renderer.js
  - Layer management
  - Camera/viewport (if needed)
  - Coordinate layer rendering

### Priority 2 - Visual Effects
- [ ] Implement ParticleSystem.js
  - Spawn/death effects
  - Attack effects
  - Configurable particle emitters
- [ ] Implement DamageNumber.js
  - Floating damage numbers
  - Color coding (damage vs healing)
  - Animation and fade out
- [ ] Implement ScreenShake.js
  - Shake on impacts
  - Configurable intensity and duration

### Priority 3 - UI Components
- [ ] Implement HUD.js
  - Budget display
  - Statistics display
  - Time elapsed
- [ ] Implement UnitSelector.js
  - Hero portraits with costs
  - Selection highlighting
  - Cooldown indicators
- [ ] Implement Menu.js
  - Main menu screen
  - Level selection
  - Start game button
- [ ] Implement GameOverScreen.js
  - Victory/defeat message
  - Statistics summary
  - Restart/menu buttons
- [ ] Implement PauseMenu.js
  - Pause overlay
  - Resume/restart/quit buttons

### Priority 4 - Polish
- [ ] Add sprite loading system (if using sprites)
- [ ] Add health bar improvements
- [ ] Add attack animations
- [ ] Add movement trails
- [ ] Responsive canvas sizing

---

## Content & Polish Tasks (game-content-polisher)

### Priority 1 - Wait for Game Logic
- [ ] Playtest Level 1-3 with implemented systems
- [ ] Balance unit stats based on testing
- [ ] Adjust tower HP and damage

### Priority 2 - Content Creation
- [ ] Design levels 4-10 in levels.json
- [ ] Add obstacles to level layouts
- [ ] Create multiple paths for levels
- [ ] Design puzzle-like levels
- [ ] Add level descriptions and objectives

### Priority 3 - Balance Tuning
- [ ] Tune budget for each level
- [ ] Set par scores (3-star system)
- [ ] Balance hero costs
- [ ] Balance hero stats
- [ ] Balance tower stats

### Priority 4 - Game Feel
- [ ] Add screen shake on impacts
- [ ] Tune particle effects
- [ ] Add sound effect trigger points (even if silent)
- [ ] Add victory/defeat animations
- [ ] Polish UI feedback

---

## QA Tasks (hero-rush-qa)

### Priority 1 - Wait for Systems
- [ ] Wait for game logic systems to be implemented
- [ ] Wait for rendering to be functional

### Priority 2 - Unit Tests
- [ ] Test MovementSystem
- [ ] Test CombatSystem
- [ ] Test PathfindingSystem
- [ ] Test SpawnSystem
- [ ] Test HealingSystem
- [ ] Test math utilities
- [ ] Test EventBus
- [ ] Test StateMachine
- [ ] Test EntityManager

### Priority 3 - Integration Tests
- [ ] Test spawn → move → combat flow
- [ ] Test healer healing nearby heroes
- [ ] Test tower targeting different hero types
- [ ] Test win condition (tower destroyed)
- [ ] Test loss condition (budget exhausted)
- [ ] Test pause/resume functionality

### Priority 4 - E2E Tests
- [ ] Test complete Level 1 playthrough
- [ ] Test different unit compositions
- [ ] Test edge cases (no budget, all heroes dead)
- [ ] Performance test (60 FPS with 100 entities)

### Priority 5 - Quality Gates
- [ ] Set up coverage requirements (>80% for logic)
- [ ] Create code review checklist
- [ ] Security audit (XSS, CSP, input validation)
- [ ] Performance benchmarks

---

## DevOps Tasks (hero-rush-devops)

### Priority 1 - CI/CD Setup (Can start immediately)
- [ ] Create `.github/workflows/ci.yml`
  - Run linting on push
  - Run tests on push
  - Build production bundle
  - Deploy to hosting (Vercel/Netlify/GitHub Pages)
- [ ] Configure deployment platform
- [ ] Set up environment variables

### Priority 2 - Optimization
- [ ] Analyze bundle size
- [ ] Configure code splitting
- [ ] Optimize asset loading
- [ ] Set up asset compression
- [ ] Configure caching headers

### Priority 3 - Developer Experience
- [ ] Add pre-commit hooks (lint + format)
- [ ] Add commit message linting
- [ ] Create deployment documentation
- [ ] Set up staging environment

### Priority 4 - Monitoring
- [ ] Set up error tracking (Sentry or similar)
- [ ] Add performance monitoring
- [ ] Create deployment status badge

---

## Current Status

**Architecture**: ✅ Complete - Foundation ready
**Game Logic**: ⏳ Ready to start (no blockers)
**Frontend**: ⏳ Ready to start (no blockers)
**Content**: ⏳ Waiting for game logic to test
**QA**: ⏳ Waiting for systems to implement
**DevOps**: ⏳ Ready to start (no blockers)

---

## Recommended Order of Operations

1. **hero-rush-architect**: Test build (npm run dev)
2. **game-logic-implementer** + **frontend-game-agent**: Start parallel work
   - Game logic implements systems
   - Frontend implements rendering and UI
3. **hero-rush-devops**: Set up CI/CD pipeline
4. **game-content-polisher**: Wait for playable build, then balance and create content
5. **hero-rush-qa**: Test as systems are implemented
6. **All agents**: Polish and iterate

---

## Notes

- All agents should read META/AGENTS.md, META/GAME_DESIGN.md, META/TECHNICAL.md, and META/REGULATION.md before starting
- Update META/PROGRESS.md frequently as you work
- Check off tasks in this file as you complete them
- Add new tasks as you discover them
- Communicate blockers and dependencies in PROGRESS.md
---

## 2025-11-02 - DevOps Tasks Updated

### Completed ✓
- [x] Create `.github/workflows/ci.yml` - Multi-stage CI/CD pipeline
- [x] Configure deployment platform - Vercel fully configured
- [x] Set up environment variables - .env.example template created
- [x] Analyze bundle size - Automated in CI pipeline
- [x] Configure code splitting - Manual chunks in vite.config.js
- [x] Optimize asset loading - Hashed filenames, organized structure
- [x] Set up asset compression - Terser minification configured
- [x] Configure caching headers - 1 year immutable for assets in vercel.json
- [x] Create deployment documentation - DEPLOYMENT.md comprehensive guide
- [x] Create deployment status badge - Template in README.md
- [x] Enhanced package.json scripts - 10+ new commands
- [x] Build optimizations - Terser, tree shaking, code splitting
- [x] Performance budgets - 500 KB chunk warnings, 2 MB total
- [x] Security headers - CSP, XSS, Frame-Options configured

### Pending (Future Enhancements)
- [ ] Add pre-commit hooks (Husky + lint-staged) - template ready
- [ ] Set up error tracking (Sentry) - documented in DEPLOYMENT.md
- [ ] Add performance monitoring (Lighthouse CI) - template ready
- [ ] Set up Codecov integration - workflow ready, needs token
- [ ] Add Slack notifications - template commented in CI
- [ ] Configure staging environment - can use Vercel preview
- [ ] Add uptime monitoring (UptimeRobot) - after deployment
- [ ] E2E tests in CI - waiting for QA agent

---

## Current Status (Updated 2025-11-02)

**Architecture**: ✅ Complete - Foundation ready
**Game Logic**: ✅ Complete - All systems implemented
**Frontend**: ✅ Complete - UI and rendering done
**Content**: ⏳ Ready to balance
**QA**: ⏳ Ready to test
**DevOps**: ✅ Complete - CI/CD infrastructure ready

---

