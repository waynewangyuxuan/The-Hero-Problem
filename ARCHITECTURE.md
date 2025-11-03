# Hero Rush: Tower's Last Stand - Architecture Documentation

**Version**: 1.0.0
**Date**: 2025-11-02
**Author**: hero-rush-architect

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Architecture Patterns](#architecture-patterns)
4. [System Diagram](#system-diagram)
5. [Core Systems](#core-systems)
6. [Data Flow](#data-flow)
7. [Module Dependencies](#module-dependencies)
8. [Integration Guide](#integration-guide)
9. [Performance Considerations](#performance-considerations)
10. [Extension Points](#extension-points)

---

## Overview

Hero Rush is a reverse tower defense game built with a modular, event-driven architecture. The game separates concerns between:
- **Game Logic** (pure game mechanics)
- **Rendering** (visual presentation)
- **Input** (user interaction)
- **Data** (game content)

This separation allows parallel development, easy testing, and future extensibility.

---

## Technology Stack

### Core Stack
```
Language:  JavaScript (ES6+) with JSDoc
Rendering: Canvas 2D API
Build:     Vite 5.x
Testing:   Vitest
Linting:   ESLint + Prettier
Package:   npm
```

### Rationale
- **JavaScript**: Fast iteration, no compilation, JSDoc provides type hints
- **Canvas 2D**: Full control, lightweight, sufficient for 2D gameplay
- **Vite**: Instant HMR, zero-config, modern tooling
- **Vitest**: Native Vite integration, Jest-compatible API

---

## Architecture Patterns

### 1. Hybrid ECS (Entity Component System)
```
Entity (class)
  ├─ Components (data objects)
  │    ├─ health { current, max, armor }
  │    ├─ movement { speed, direction, path }
  │    ├─ combat { damage, attackSpeed, range }
  │    └─ healing { healRate, healRadius } [optional]
  └─ Methods (behavior)
       ├─ update(deltaTime)
       ├─ takeDamage(amount)
       └─ destroy()

Systems (modules)
  ├─ MovementSystem → updates entity positions
  ├─ CombatSystem → handles damage calculations
  ├─ PathfindingSystem → calculates paths
  └─ [more systems...]
```

**Benefits**:
- Flexible entity composition
- Reusable systems
- Easy to test
- Clear separation of data and logic

### 2. Event-Driven Communication
```
InputManager → EventBus → Systems → EventBus → Renderer
```

**Events**:
- `entity.spawned` - Entity created
- `entity.damaged` - Entity took damage
- `entity.died` - Entity destroyed
- `combat.attack` - Attack performed
- `game.victory` - Level won
- (see config.js EVENTS for full list)

**Benefits**:
- Loose coupling between systems
- Easy to add new features
- Simplified testing with event mocks

### 3. Fixed Timestep Game Loop
```
Fixed Update (60 FPS) → Game Logic
Variable Render → Visual Presentation
```

**Benefits**:
- Consistent physics across devices
- Deterministic gameplay
- Smooth rendering with interpolation

---

## System Diagram

```
┌─────────────────────────────────────────────────┐
│                    Main App                      │
│             (main.js → Game.js)                  │
└────────────────┬────────────────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼───┐   ┌───▼────┐   ┌──▼─────┐
│ Input │   │  Core  │   │Render  │
│Manager│   │Systems │   │System  │
└───┬───┘   └───┬────┘   └───▲────┘
    │           │            │
    │       ┌───▼───────┐    │
    │       │ EventBus  │◄───┤
    │       └───┬───────┘    │
    │           │            │
    └──────►┌──▼──────┐     │
            │ Entity  │     │
            │ Manager │     │
            └──┬──────┘     │
               │            │
          ┌────▼────┐       │
          │Entities │───────┘
          │(Heroes, │
          │ Towers) │
          └─────────┘
```

---

## Core Systems

### GameLoop (`/src/core/GameLoop.js`)
Fixed timestep game loop for consistent updates.

**Responsibilities**:
- Maintain 60 FPS update rate
- Handle delta time accumulation
- Separate update and render cycles
- Track FPS for debugging

**Key Methods**:
- `start()` - Begin game loop
- `stop()` - Pause game loop
- `animate(currentTime)` - Main loop function
- `getFPS()` - Get current frame rate

### EventBus (`/src/core/EventBus.js`)
Publish-subscribe event system for decoupled communication.

**Responsibilities**:
- Register event listeners
- Emit events with data
- Manage listener lifecycle

**Key Methods**:
- `on(event, callback)` - Subscribe to event
- `emit(event, data)` - Publish event
- `off(event, callback)` - Unsubscribe
- `once(event, callback)` - One-time subscription

### StateMachine (`/src/core/StateMachine.js`)
Manages game states (menu, playing, paused, victory, defeat).

**Responsibilities**:
- Track current game state
- Validate state transitions
- Trigger callbacks on state changes

**Key Methods**:
- `transitionTo(state)` - Change state
- `getCurrentState()` - Get current state
- `onEnter(state, callback)` - Register enter callback
- `onExit(state, callback)` - Register exit callback

### EntityManager (`/src/core/EntityManager.js`)
Manages entity lifecycle and queries.

**Responsibilities**:
- Add/remove entities
- Update all active entities
- Query entities by type
- Handle entity death

**Key Methods**:
- `addEntity(entity)` - Spawn entity
- `removeEntity(id)` - Destroy entity
- `getEntitiesByType(type)` - Query by type
- `update(deltaTime)` - Update all entities

### Game (`/src/core/Game.js`)
Main orchestrator that coordinates all systems.

**Responsibilities**:
- Initialize all subsystems
- Coordinate game loop
- Manage game state
- Handle win/loss conditions

**Key Methods**:
- `initialize()` - Setup game
- `start()` - Begin gameplay
- `update(deltaTime)` - Update logic
- `render(deltaTime)` - Draw frame

---

## Data Flow

### Spawning a Hero
```
1. User clicks canvas
   ↓
2. InputManager emits 'input.click'
   ↓
3. SpawnSystem handles event
   ↓
4. Creates Hero entity with components
   ↓
5. EntityManager adds hero, emits 'entity.spawned'
   ↓
6. PathfindingSystem calculates path
   ↓
7. Renderer draws hero on next frame
```

### Combat Interaction
```
1. GameLoop calls update(deltaTime)
   ↓
2. MovementSystem moves heroes toward towers
   ↓
3. CollisionSystem detects hero in tower range
   ↓
4. CombatSystem applies damage
   ↓
5. EventBus emits 'entity.damaged'
   ↓
6. Entity health decreases
   ↓
7. If health === 0, emit 'entity.died'
   ↓
8. Renderer shows damage numbers
```

### State Management
```
Game State: MENU
  ↓ (user presses Space)
EventBus emits 'game.started'
  ↓
StateMachine transitions to PLAYING
  ↓
Game loads level, spawns towers
  ↓
User spawns heroes
  ↓
Heroes attack towers
  ↓
Tower destroyed → emit 'game.victory'
  ↓
StateMachine transitions to VICTORY
```

---

## Module Dependencies

### Dependency Graph
```
main.js
 └─ Game.js
     ├─ GameLoop.js
     ├─ EventBus.js
     ├─ StateMachine.js
     ├─ EntityManager.js
     │   └─ Entity.js
     │       ├─ Hero.js
     │       └─ Tower.js
     ├─ Renderer.js
     └─ InputManager.js
```

### Import Aliases
Configured in `vite.config.js`:
```javascript
@core      → /src/core
@entities  → /src/entities
@systems   → /src/systems
@rendering → /src/rendering
@ui        → /src/ui
@input     → /src/input
@utils     → /src/utils
@data      → /src/data
```

**Usage**:
```javascript
import { Game } from '@core/Game.js';
import { Hero } from '@entities/Hero.js';
import { distance } from '@utils/math.js';
```

---

## Integration Guide

### For Game Logic Implementers

**Step 1**: Create a system in `/src/systems/`
```javascript
// MovementSystem.js
export class MovementSystem {
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  update(entities, deltaTime) {
    for (const entity of entities) {
      // Update position based on movement component
      const movement = entity.getComponent('movement');
      if (movement) {
        entity.position.x += movement.direction.x * movement.speed * deltaTime;
        entity.position.y += movement.direction.y * movement.speed * deltaTime;

        this.eventBus.emit('entity.moved', { entity });
      }
    }
  }
}
```

**Step 2**: Register system in `Game.js`
```javascript
import { MovementSystem } from '@systems/MovementSystem.js';

constructor(canvas) {
  // ... existing code ...
  this.movementSystem = new MovementSystem(this.eventBus);
}

update(deltaTime) {
  const entities = this.entityManager.getAllEntities();
  this.movementSystem.update(entities, deltaTime);
}
```

### For Frontend Developers

**Step 1**: Create rendering layer in `/src/rendering/layers/`
```javascript
// EntityLayer.js
export class EntityLayer {
  render(ctx, entities) {
    for (const entity of entities) {
      this.renderEntity(ctx, entity);
    }
  }

  renderEntity(ctx, entity) {
    // Custom rendering logic
  }
}
```

**Step 2**: Integrate with Renderer
```javascript
import { EntityLayer } from './layers/EntityLayer.js';

constructor(canvas, ctx) {
  this.entityLayer = new EntityLayer();
}

renderEntities(entities) {
  this.entityLayer.render(this.ctx, entities);
}
```

### For Content Designers

**Edit JSON files** in `/src/data/`:

**units.json**:
```json
{
  "heroes": {
    "newHero": {
      "name": "New Hero",
      "health": 300,
      "speed": 100,
      "damage": 25,
      "cost": 120
    }
  }
}
```

**levels.json**:
```json
{
  "levels": [
    {
      "id": 4,
      "name": "New Level",
      "budget": 1500,
      "towers": [...]
    }
  ]
}
```

---

## Performance Considerations

### Target Metrics
- **FPS**: Solid 60
- **Entities**: 100+ simultaneous
- **Load Time**: < 3 seconds
- **Bundle Size**: < 2 MB

### Optimization Strategies

**1. Fixed Timestep**
- Consistent physics regardless of frame rate
- Separates update and render loops

**2. Object Pooling (Future)**
- Reuse entity objects for projectiles/particles
- Reduces garbage collection

**3. Spatial Partitioning (If Needed)**
- Only check collisions for nearby entities
- Use grid or quadtree for large entity counts

**4. Event Throttling**
- Avoid emitting excessive events per frame
- Batch similar events

**5. Render Optimization**
- Only redraw changed regions (future)
- Cull off-screen entities
- Use sprite batching

---

## Extension Points

### Adding New Entity Types
1. Extend `Entity` class
2. Define components in constructor
3. Add to entity type enum in `config.js`
4. Implement custom behavior in `update()`

### Adding New Systems
1. Create system class in `/src/systems/`
2. Accept `eventBus` in constructor
3. Implement `update(entities, deltaTime)` method
4. Register in `Game.js`

### Adding New Events
1. Define event name in `config.js` EVENTS
2. Emit from system: `eventBus.emit(EVENT_NAME, data)`
3. Listen in other systems: `eventBus.on(EVENT_NAME, callback)`

### Adding New UI Screens
1. Create component in `/src/ui/`
2. Implement `render(ctx)` method
3. Hook into game state changes via StateMachine

### Backend Integration (Future)
Current architecture supports future backend:
```javascript
// Add API client
import { ApiClient } from '@utils/api.js';

// Save score
async function saveScore(level, score) {
  await ApiClient.post('/scores', { level, score });
}

// Load player data
async function loadProgress() {
  return await ApiClient.get('/user/progress');
}
```

---

## File Structure Reference

```
/src/
  core/               Core game engine
    Game.js           Main orchestrator
    GameLoop.js       Fixed timestep loop
    EventBus.js       Event system
    StateMachine.js   State management
    EntityManager.js  Entity lifecycle

  entities/           Game entities
    Entity.js         Base entity class
    Hero.js           Hero entity
    Tower.js          Tower entity

  systems/            Game logic systems
    [to be implemented by game-logic-implementer]

  rendering/          Rendering layer
    Renderer.js       Main renderer
    layers/           Rendering layers
    effects/          Visual effects

  ui/                 UI components
    [to be implemented by frontend-game-agent]

  input/              Input handling
    InputManager.js   Mouse/keyboard/touch

  data/               Game content
    units.json        Hero definitions
    towers.json       Tower definitions
    levels.json       Level layouts

  utils/              Utilities
    math.js           Vector math, distance, etc.

  config.js           Constants and enums
  main.js             Entry point
```

---

## Next Steps

1. **game-logic-implementer**: Implement systems in `/src/systems/`
2. **frontend-game-agent**: Enhance rendering and implement UI
3. **game-content-polisher**: Balance and design content
4. **hero-rush-qa**: Write tests for all systems
5. **hero-rush-devops**: Set up CI/CD and deployment

---

**Document Status**: Complete
**Last Updated**: 2025-11-02
**Maintained By**: hero-rush-architect
**Review Cycle**: After major architectural changes
