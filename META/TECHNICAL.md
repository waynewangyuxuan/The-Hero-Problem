# Technical Design Document
**Hero Rush: Tower's Last Stand**

---

## Architecture Overview

### Architecture Philosophy
- **Separation of Concerns**: Game logic independent from rendering
- **Event-Driven**: Systems communicate via events, not direct coupling
- **Data-Driven**: Game content defined in JSON, not hardcoded
- **Testable**: Pure functions for game logic, mockable interfaces
- **Scalable**: Easy to add new unit types, towers, levels without refactoring

### High-Level Architecture
```
┌─────────────────────────────────────────────────┐
│                   Main App                       │
│  (Initialization, Game State, Coordination)     │
└───────────┬─────────────────────────────────────┘
            │
    ┌───────┴────────┐
    │                │
┌───▼────┐      ┌───▼────┐
│ Game   │      │Render  │
│ Logic  │◄────►│System  │
│ Layer  │      │        │
└───┬────┘      └───▲────┘
    │               │
    │          ┌────┴────┐
    │          │   UI    │
    │          │ System  │
    │          └─────────┘
    │
┌───▼────────────────┐
│   Data Layer       │
│ (JSON configs)     │
└────────────────────┘
```

### Core Systems

#### 1. Game Loop System
- Fixed timestep updates (60 FPS)
- Delta time handling
- Pause/resume functionality
- State management (menu, playing, paused, game-over)

#### 2. Entity Component System (ECS)
- Entities: Game objects (heroes, towers, projectiles)
- Components: Data (position, health, damage)
- Systems: Logic (movement, combat, spawning)

#### 3. Event System
- Pub/sub pattern for loose coupling
- Events: entity.spawned, entity.damaged, entity.died, wave.started, game.won, etc.

#### 4. Rendering System
- Canvas 2D rendering
- Layer management (background, entities, effects, UI)
- Camera/viewport (if map is larger than screen)

#### 5. Input System
- Mouse clicks for unit selection and spawning
- Keyboard shortcuts (space to pause, R to restart)
- Touch support (mobile-friendly)

#### 6. Audio System (Future)
- Sound effect triggers
- Background music
- Volume control

---

## Technology Stack

### Core Technologies

**Language**: **JavaScript (ES6+) with JSDoc annotations** ✓
- **Rationale**:
  - Faster iteration and prototyping for MVP
  - No compilation step - simpler debugging with direct source
  - JSDoc provides type safety in modern IDEs (VS Code, WebStorm)
  - Lower cognitive overhead for rapid development
  - Can migrate to TypeScript later if type safety becomes critical
  - Industry-standard for browser games

**Rendering**: **Vanilla Canvas 2D API** ✓
- **Rationale**:
  - Full control over rendering pipeline
  - Lightweight - zero framework overhead (~0 KB vs 500+ KB for frameworks)
  - Perfect for 2D game with simple geometric shapes initially
  - Easy to understand, debug, and optimize
  - Sufficient performance for target entity count (100)
  - Can add PixiJS later if performance bottleneck occurs
  - Direct browser API - no learning curve

**Build Tool**: **Vite** ✓
- **Rationale**:
  - Lightning-fast Hot Module Replacement (instant feedback)
  - Zero-config out of the box
  - Native ES modules support (matches our architecture)
  - Excellent development server with instant startup
  - Built-in production optimizations (code splitting, minification)
  - Perfect for vanilla JS projects
  - Active development and strong community

**Testing**: **Vitest** ✓
- **Rationale**:
  - Native Vite integration (shares same config)
  - Jest-compatible API (familiar syntax, easy migration)
  - Extremely fast test execution (instant feedback loop)
  - Built-in coverage reporting with c8/v8
  - ES modules support without configuration
  - TypeScript support if we migrate later

**Package Manager**: **npm** ✓
- **Rationale**:
  - Universal compatibility (comes with Node.js)
  - Well-established ecosystem
  - Sufficient performance for project size
  - No additional tool installation required
  - Standard for most JavaScript projects

### Development Tools
- **Linter**: ESLint
- **Formatter**: Prettier
- **Version Control**: Git
- **CI/CD**: GitHub Actions
- **Hosting**: Vercel / Netlify / GitHub Pages

---

## Project Structure
```
hero-rush/
├── public/                    # Static assets
│   ├── assets/
│   │   ├── images/           # Sprites, backgrounds
│   │   ├── audio/            # Sound effects, music
│   │   └── fonts/            # Custom fonts
│   └── index.html
│
├── src/
│   ├── main.js               # Entry point
│   ├── config.js             # Game configuration constants
│   │
│   ├── core/                 # Core game systems
│   │   ├── Game.js           # Main game class
│   │   ├── GameLoop.js       # Game loop with fixed timestep
│   │   ├── EventBus.js       # Event pub/sub system
│   │   ├── StateMachine.js   # Game state management
│   │   └── EntityManager.js  # Entity lifecycle management
│   │
│   ├── entities/             # Game entities
│   │   ├── Entity.js         # Base entity class
│   │   ├── Hero.js           # Hero entity
│   │   ├── Tower.js          # Tower entity
│   │   └── Projectile.js     # Projectile entity (future)
│   │
│   ├── components/           # Entity components (ECS pattern)
│   │   ├── Transform.js      # Position, rotation, scale
│   │   ├── Health.js         # HP, max HP, armor
│   │   ├── Movement.js       # Speed, direction, path
│   │   ├── Combat.js         # Damage, attack speed, range
│   │   └── Healing.js        # Heal rate, heal radius
│   │
│   ├── systems/              # Game logic systems
│   │   ├── MovementSystem.js      # Handle entity movement
│   │   ├── CombatSystem.js        # Handle combat logic
│   │   ├── PathfindingSystem.js   # Calculate paths to towers
│   │   ├── SpawnSystem.js         # Spawn heroes
│   │   ├── HealingSystem.js       # Healer logic
│   │   ├── CollisionSystem.js     # Collision detection
│   │   └── TargetingSystem.js     # Tower targeting logic
│   │
│   ├── rendering/            # Rendering layer
│   │   ├── Renderer.js       # Main renderer
│   │   ├── Camera.js         # Viewport/camera control
│   │   ├── layers/
│   │   │   ├── BackgroundLayer.js
│   │   │   ├── EntityLayer.js
│   │   │   ├── EffectsLayer.js
│   │   │   └── UILayer.js
│   │   └── effects/
│   │       ├── ParticleSystem.js
│   │       ├── DamageNumber.js
│   │       └── ScreenShake.js
│   │
│   ├── ui/                   # UI components
│   │   ├── HUD.js            # Heads-up display
│   │   ├── UnitSelector.js   # Hero selection panel
│   │   ├── Menu.js           # Main menu
│   │   ├── GameOverScreen.js # Victory/defeat screen
│   │   └── PauseMenu.js      # Pause overlay
│   │
│   ├── input/                # Input handling
│   │   ├── InputManager.js   # Mouse/keyboard/touch input
│   │   └── Controls.js       # Control mappings
│   │
│   ├── data/                 # Game content (JSON)
│   │   ├── units.json        # Hero unit definitions
│   │   ├── towers.json       # Tower definitions
│   │   ├── levels.json       # Level layouts
│   │   └── config.json       # Game balance config
│   │
│   ├── utils/                # Utility functions
│   │   ├── math.js           # Vector math, distance calc
│   │   ├── pathfinding.js    # A* algorithm
│   │   ├── collision.js      # Collision helpers
│   │   └── loader.js         # Asset loading
│   │
│   └── audio/                # Audio system (future)
│       ├── AudioManager.js
│       └── SoundPool.js
│
├── tests/                    # Test files
│   ├── unit/                 # Unit tests
│   │   ├── systems/
│   │   ├── entities/
│   │   └── utils/
│   ├── integration/          # Integration tests
│   └── e2e/                  # End-to-end tests
│
├── META/                     # Project documentation
│   ├── META.md
│   ├── GAME_DESIGN.md
│   ├── TECHNICAL.md          # This file
│   ├── REGULATION.md
│   ├── PROGRESS.md
│   ├── TODO.md
│   └── AGENTS.md
│
├── .github/
│   └── workflows/
│       └── ci.yml            # CI/CD pipeline
│
├── package.json
├── vite.config.js            # Build configuration
├── .eslintrc.json            # Linting rules
├── .prettierrc               # Formatting rules
├── .gitignore
└── README.md
```

---

## Data Structures

### Core Entity Structure
```javascript
class Entity {
  constructor(id, type, position) {
    this.id = id;              // Unique identifier
    this.type = type;          // 'hero' | 'tower' | 'projectile'
    this.position = position;  // {x, y}
    this.components = {};      // Component map
    this.active = true;        // Is entity active?
  }
}
```

### Hero Entity Data
```javascript
{
  id: "hero_001",
  type: "hero",
  subType: "knight",         // 'knight' | 'rogue' | 'cleric'
  position: { x: 100, y: 300 },
  
  // Components
  health: {
    current: 500,
    max: 500,
    armor: 30              // Damage reduction %
  },
  
  movement: {
    speed: 50,             // pixels per second
    direction: { x: 1, y: 0 },
    path: [],              // Array of waypoints
    currentWaypoint: 0
  },
  
  combat: {
    damage: 20,
    attackSpeed: 1.0,      // attacks per second
    range: 30,             // melee range
    target: null,          // Current target entity
    attackCooldown: 0
  },
  
  healing: {               // Only for clerics
    healRate: 50,          // HP per second
    healRadius: 100,       // pixels
    targets: []            // Nearby allies
  },
  
  stats: {
    cost: 150,             // Gold cost to spawn
    spawnTime: 0           // Timestamp of spawn
  }
}
```

### Tower Entity Data
```javascript
{
  id: "tower_001",
  type: "tower",
  subType: "arrow",          // 'arrow' | 'cannon' | 'frost' | 'sniper'
  position: { x: 400, y: 300 },
  
  health: {
    current: 2000,
    max: 2000
  },
  
  combat: {
    damage: 40,
    attackSpeed: 1.0,        // attacks per second
    range: 300,              // pixels
    target: null,            // Current target
    attackCooldown: 0,
    targeting: "closest"     // 'closest' | 'fastest' | 'highest_hp'
  },
  
  special: {                 // Tower-specific abilities
    aoe: false,
    aoeSplashRadius: 0,
    slow: false,
    slowPercent: 0,
    slowDuration: 0
  }
}
```

### Level Data Structure
```javascript
{
  id: 1,
  name: "The Awakening",
  description: "Your first stand against the defenders",
  
  budget: 1000,              // Starting gold
  
  spawnPoint: { x: 50, y: 300 },
  
  towers: [
    {
      type: "arrow",
      position: { x: 400, y: 300 },
      health: 2000
    }
  ],
  
  obstacles: [               // Future: walls, rocks
    {
      type: "wall",
      position: { x: 200, y: 200 },
      size: { width: 50, height: 100 }
    }
  ],
  
  map: {
    width: 800,
    height: 600,
    background: "grassland"
  },
  
  objectives: {
    primary: "Destroy the tower",
    secondary: "Complete under 800 gold"
  },
  
  par: {                     // 3-star requirements
    goldRemaining: 300,
    timeSeconds: 60,
    heroesLost: 5
  }
}
```

### Game State Structure
```javascript
{
  state: "playing",          // 'menu' | 'playing' | 'paused' | 'victory' | 'defeat'
  
  currentLevel: 1,
  
  budget: {
    total: 1000,
    spent: 350,
    remaining: 650
  },
  
  units: {
    heroes: [],              // Array of hero entities
    towers: [],              // Array of tower entities
    projectiles: []          // Array of projectile entities
  },
  
  spawnCooldowns: {
    knight: 0,               // Seconds until can spawn again
    rogue: 0,
    cleric: 0
  },
  
  statistics: {
    heroesSpawned: 15,
    heroesDied: 3,
    damageDealt: 5000,
    timeElapsed: 45.2
  },
  
  selectedUnit: "knight"     // Currently selected unit type
}
```

---

## System Integration Points

### Event Flow
```
User Input → Input System → Event Bus → Game Systems → State Update → Renderer
```

### Key Events
```javascript
// Entity Events
'entity.spawned'       → { entity }
'entity.moved'         → { entity, oldPos, newPos }
'entity.damaged'       → { entity, damage, source }
'entity.healed'        → { entity, healing, source }
'entity.died'          → { entity, killer }

// Combat Events
'combat.attack'        → { attacker, target, damage }
'combat.miss'          → { attacker, target }
'combat.critical'      → { attacker, target, damage }

// Game Flow Events
'game.started'         → { level }
'game.paused'          → {}
'game.resumed'         → {}
'game.victory'         → { level, stats }
'game.defeat'          → { level, stats }

// UI Events
'ui.unitSelected'      → { unitType }
'ui.spawnRequested'    → { unitType, position }
'ui.pauseToggled'      → {}
```

### System Dependencies

#### MovementSystem
- **Inputs**: Entity positions, paths, speeds
- **Outputs**: Updated positions, movement events
- **Dependencies**: PathfindingSystem (for initial paths)

#### CombatSystem
- **Inputs**: Entity positions, combat stats
- **Outputs**: Damage dealt, entity deaths
- **Dependencies**: TargetingSystem, CollisionSystem

#### PathfindingSystem
- **Inputs**: Start position, goal position, obstacles
- **Outputs**: Array of waypoints
- **Dependencies**: Level data (obstacles, map bounds)

#### SpawnSystem
- **Inputs**: Unit type, spawn position, budget
- **Outputs**: New hero entity, budget deduction
- **Dependencies**: Unit data (from JSON)

#### HealingSystem
- **Inputs**: Healer entities, nearby allies
- **Outputs**: Healing applied, heal events
- **Dependencies**: CollisionSystem (for radius checks)

---

## Rendering Pipeline

### Render Loop
```
1. Clear canvas
2. Render background layer
3. Render entity layer (heroes, towers)
4. Render effects layer (particles, damage numbers)
5. Render UI layer (HUD, menus)
```

### Layer Responsibilities

**Background Layer**:
- Static map background
- Grid/terrain (if applicable)
- Spawn point indicator

**Entity Layer**:
- Hero sprites/shapes
- Tower sprites/shapes
- Health bars above entities
- Selection indicators

**Effects Layer**:
- Damage numbers
- Particle effects (explosions, hits)
- Screen shake
- Visual feedback (flashes, highlights)

**UI Layer**:
- HUD (budget, unit selector)
- Tooltips
- Menus (pause, game over)

### Rendering Optimization
- Only redraw entities that moved/changed
- Cull off-screen entities
- Use sprite batching if using many entities
- Limit particle count for performance

---

## State Management

### State Machine
```
┌──────┐     start      ┌─────────┐
│ Menu │───────────────►│ Playing │
└──────┘                └─────┬───┘
   ▲                          │
   │                   pause  │ resume
   │                    ┌─────▼────┐
   │                    │  Paused  │
   │                    └──────────┘
   │                          │
   │  restart            victory/defeat
   │                    ┌─────▼─────┐
   └────────────────────│ Game Over │
                        └───────────┘
```

### State Transitions
- **Menu → Playing**: Level selected
- **Playing → Paused**: Pause button pressed
- **Paused → Playing**: Resume button pressed
- **Playing → Victory**: Tower destroyed
- **Playing → Defeat**: Budget exhausted and no heroes alive
- **Victory/Defeat → Menu**: Return to menu or restart

---

## Performance Considerations

### Target Performance
- **FPS**: 60 (constant)
- **Max Entities**: 100 simultaneous
- **Load Time**: < 3 seconds
- **Bundle Size**: < 2 MB

### Optimization Strategies
- Use object pooling for frequently spawned entities (projectiles)
- Spatial partitioning for collision detection (if >50 entities)
- Throttle pathfinding calculations (not every frame)
- Cache computed values (distances, directions)
- Use requestAnimationFrame for render loop
- Lazy load assets (load levels on demand)

### Profiling Points
- Game loop execution time
- Rendering time per frame
- Pathfinding algorithm performance
- Memory usage for entity arrays
- Event system overhead

---

## Backend Readiness (Future)

### API Design (Not Implemented Yet)
```
POST /api/auth/login          # User authentication
GET  /api/user/profile        # User data
GET  /api/user/progress       # Level completion
POST /api/scores              # Submit score
GET  /api/leaderboard/:level  # Get leaderboard
```

### Data Persistence
- **LocalStorage** (MVP): Save level progress locally
- **Backend** (Future): Sync progress, leaderboards

### Serialization
Game state should be JSON-serializable for:
- Save/load functionality
- Backend sync
- Replay system (future)

---

## Security Considerations

### Client-Side Security
- Validate all user inputs
- Sanitize data from JSON files
- No `eval()` or `innerHTML` with untrusted data
- CSP headers configured

### Future Backend Security
- JWT authentication
- Rate limiting on API endpoints
- Input validation on server
- Prevent score manipulation

---

## Testing Strategy

### Unit Tests
- **Utils**: Math functions, pathfinding, collision detection
- **Systems**: Combat calculations, spawn logic, movement
- **Components**: Entity creation, state updates

### Integration Tests
- **System Interactions**: Combat + Movement + Health
- **Event Flow**: Input → System → State → Render
- **Game Loop**: Fixed timestep, pause/resume

### E2E Tests
- **User Flows**: Start game → Spawn units → Win level
- **UI Interactions**: Click buttons, select units, pause
- **Edge Cases**: No budget, tower destroyed, all heroes die

### Manual Testing Checklist
- [ ] All units spawn correctly
- [ ] Units path to tower
- [ ] Combat damage applies correctly
- [ ] Healers heal nearby units
- [ ] Budget updates properly
- [ ] Victory/defeat triggers correctly
- [ ] UI responsive to all actions
- [ ] Performance stable at 60 FPS

---

## Build & Deployment

### Build Process
```bash
npm run dev        # Development server with HMR
npm run build      # Production build (minified)
npm run preview    # Preview production build
npm run test       # Run tests
npm run lint       # Lint code
```

### Deployment Pipeline
1. Push to main branch
2. GitHub Actions triggers
3. Run tests
4. Build production bundle
5. Deploy to hosting (Vercel/Netlify)
6. Update live site

### Environment Variables
```
VITE_API_URL=https://api.example.com  # Future backend
VITE_ENV=production
```

---

## Open Technical Questions

### For Architecture Agent:
1. JavaScript or TypeScript?
2. Canvas 2D, Phaser, or PixiJS?
3. ECS pattern or traditional OOP?
4. Should we implement object pooling from the start?

### For Game Logic Agent:
5. Fixed timestep of 60 FPS or variable?
6. A* pathfinding or simple direct movement?
7. Separate projectile entities or instant damage?

### For Frontend Agent:
8. Sprite-based or shape-based graphics initially?
9. Responsive design or fixed canvas size?
10. Separate UI framework (React) or vanilla JS?

---

## Change Log

**2025-11-02**: Initial technical design document created
- Defined architecture overview
- Specified data structures
- Outlined system integration
- Established project structure

---

**Document Owner**: Architecture Agent
**Contributors**: Game Logic Agent, Frontend Agent, DevOps Agent
**Status**: Foundation Complete - Tech Stack Decided
**Last Updated**: 2025-11-02 by hero-rush-architect

---

## Architecture Implementation Status

### Completed (2025-11-02)
✓ Technology stack decisions finalized
✓ Project structure created
✓ Build system configured (Vite + ESLint + Prettier)
✓ Core game systems implemented (skeleton):
  - Game.js - Main game orchestrator
  - GameLoop.js - Fixed timestep game loop
  - EventBus.js - Pub/sub event system
  - StateMachine.js - Game state management
  - EntityManager.js - Entity lifecycle management
✓ Entity classes implemented:
  - Entity.js - Base entity class
  - Hero.js - Hero entity with components
  - Tower.js - Tower entity with components
✓ Rendering system skeleton (Renderer.js)
✓ Input system skeleton (InputManager.js)
✓ Utility functions (math.js)
✓ Data files created (units.json, towers.json, levels.json)
✓ Configuration file (config.js) with all constants
✓ HTML entry point with CSP headers
✓ README.md documentation

### Architecture Pattern
**Hybrid ECS with OOP**:
- Entities are classes (Hero, Tower extend Entity)
- Components are data objects attached to entities
- Systems will be implemented as separate modules
- Event-driven communication via EventBus

### Key Architectural Decisions
1. **Modular Design**: Clear separation between core, entities, systems, rendering
2. **Event-Driven**: Systems communicate via EventBus to reduce coupling
3. **Data-Driven**: Game content in JSON files for easy content authoring
4. **Path Aliases**: Configured in vite.config.js for clean imports (@core, @entities, etc.)
5. **Fixed Timestep**: 60 FPS game loop with accumulator for consistent physics

### Next Steps for Other Agents
1. **game-logic-implementer**: Implement systems in src/systems/
   - MovementSystem.js
   - CombatSystem.js
   - PathfindingSystem.js
   - SpawnSystem.js
   - HealingSystem.js
2. **frontend-game-agent**: Enhance rendering in src/rendering/
   - Implement layers (BackgroundLayer, EntityLayer, EffectsLayer, UILayer)
   - Add visual effects (ParticleSystem, DamageNumber, ScreenShake)
   - Implement UI components (HUD, UnitSelector, Menu, GameOverScreen)
3. **game-content-polisher**: Populate data files
   - Balance unit stats in units.json
   - Design levels in levels.json
   - Add more tower types in towers.json
4. **hero-rush-qa**: Create tests in tests/
   - Unit tests for systems and utilities
   - Integration tests for game flow
   - E2E tests for complete gameplay
5. **hero-rush-devops**:
   - Set up CI/CD pipeline (.github/workflows/ci.yml)
   - Configure deployment to hosting platform
   - Optimize production build