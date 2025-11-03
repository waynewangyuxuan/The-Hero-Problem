# UI Integration Guide

This guide explains how to integrate the UI components into the Game.js main game loop.

## Overview

Four UI components have been created and are ready for integration:
- `HUD.js` - In-game heads-up display
- `Menu.js` - Main menu screen
- `GameOverScreen.js` - Victory/defeat screen
- `PauseMenu.js` - Pause overlay

## Step 1: Import UI Components

Add these imports to `/src/core/Game.js`:

```javascript
import { HUD } from '../ui/HUD.js';
import { Menu } from '../ui/Menu.js';
import { GameOverScreen } from '../ui/GameOverScreen.js';
import { PauseMenu } from '../ui/PauseMenu.js';
```

## Step 2: Initialize UI Components

In the `Game` constructor, create instances of each UI component:

```javascript
constructor(canvas) {
  // ... existing code ...

  // UI Components
  this.hud = new HUD(this.canvas, this.ctx, this.eventBus);
  this.menu = new Menu(this.canvas, this.ctx, this.eventBus);
  this.gameOverScreen = new GameOverScreen(this.canvas, this.ctx, this.eventBus);
  this.pauseMenu = new PauseMenu(this.canvas, this.ctx, this.eventBus);

  // Track spawn cooldowns for HUD
  this.spawnCooldowns = {
    knight: 0,
    rogue: 0,
    cleric: 0,
  };
}
```

## Step 3: Setup Event Listeners

Add UI event listeners in `setupEventListeners()`:

```javascript
setupEventListeners() {
  // ... existing event listeners ...

  // UI Events
  this.eventBus.on('ui.unitSelected', (data) => this.handleUnitSelected(data));
  this.eventBus.on('menu.startLevel', (data) => this.startLevel(data.levelId));
  this.eventBus.on('game.returnToMenu', () => this.returnToMenu());

  // Input events for UI
  this.eventBus.on('input.click', (data) => this.handleUIClick(data));
  this.eventBus.on('input.mousemove', (data) => this.handleMouseMove(data));
}
```

## Step 4: Update Loop

In the `update()` method, update UI components and renderer:

```javascript
update(deltaTime) {
  const currentState = this.stateMachine.getCurrentState();

  // Update renderer effects
  this.renderer.update(deltaTime);

  // Update HUD during gameplay
  if (currentState === GAME_STATES.PLAYING) {
    this.hud.update(
      this.budget.current,
      this.statistics,
      this.selectedUnitType,
      this.spawnCooldowns,
      deltaTime
    );

    // Update cooldowns
    this.updateCooldowns(deltaTime);

    // Update statistics
    this.statistics.timeElapsed += deltaTime;

    // ... existing game logic update ...
  }
}
```

## Step 5: Render Loop

Replace the render methods with UI component rendering:

```javascript
render(deltaTime) {
  const currentState = this.stateMachine.getCurrentState();

  // Clear canvas
  this.renderer.clear();

  switch (currentState) {
    case GAME_STATES.MENU:
      this.menu.render();
      break;

    case GAME_STATES.PLAYING:
      this.renderPlayingState(deltaTime);
      break;

    case GAME_STATES.PAUSED:
      this.renderPlayingState(deltaTime);
      this.pauseMenu.render();
      break;

    case GAME_STATES.VICTORY:
    case GAME_STATES.DEFEAT:
      this.renderPlayingState(deltaTime); // Show game in background
      this.gameOverScreen.render();
      break;
  }

  // Debug info
  if (CONFIG.DEBUG.SHOW_FPS) {
    this.renderer.renderDebugInfo(this.gameLoop.getFPS());
  }
}

renderPlayingState(deltaTime) {
  // Render spawn point
  this.renderer.renderSpawnPoint(this.spawnPoint);

  // Render entities
  const entities = this.entityManager.getAllEntities();
  this.renderer.renderEntities(entities);

  // Render spawn preview if unit selected
  if (this.selectedUnitType) {
    const mousePos = this.inputManager.getMousePosition();
    this.renderer.renderSpawnPreview(mousePos, this.selectedUnitType);
  }

  // Render visual effects
  this.renderer.renderEffects();

  // Render HUD
  this.hud.render();
}
```

## Step 6: Input Handling

Add methods to handle UI interactions:

```javascript
handleUIClick({ x, y }) {
  const currentState = this.stateMachine.getCurrentState();

  switch (currentState) {
    case GAME_STATES.MENU:
      this.menu.handleClick(x, y);
      break;

    case GAME_STATES.PLAYING:
      // Check if HUD handled it (unit selection)
      if (this.hud.handleClick(x, y)) {
        return; // HUD handled it
      }
      // Otherwise, treat as spawn click
      this.handleSpawnClick(x, y);
      break;

    case GAME_STATES.PAUSED:
      this.pauseMenu.handleClick(x, y);
      break;

    case GAME_STATES.VICTORY:
    case GAME_STATES.DEFEAT:
      this.gameOverScreen.handleClick(x, y);
      break;
  }
}

handleMouseMove({ x, y }) {
  const currentState = this.stateMachine.getCurrentState();

  switch (currentState) {
    case GAME_STATES.MENU:
      this.menu.handleMouseMove(x, y);
      break;

    case GAME_STATES.PLAYING:
      this.hud.handleMouseMove(x, y);
      break;

    case GAME_STATES.PAUSED:
      this.pauseMenu.handleMouseMove(x, y);
      break;

    case GAME_STATES.VICTORY:
    case GAME_STATES.DEFEAT:
      this.gameOverScreen.handleMouseMove(x, y);
      break;
  }
}

handleUnitSelected({ unitType }) {
  this.selectedUnitType = unitType;
  console.log(`Selected unit: ${unitType}`);
}

handleSpawnClick(x, y) {
  if (!this.selectedUnitType) return;

  // Validate spawn (near spawn point, can afford, not on cooldown)
  // ... spawn logic ...
}
```

## Step 7: Cooldown Management

Add cooldown tracking:

```javascript
updateCooldowns(deltaTime) {
  for (const type in this.spawnCooldowns) {
    if (this.spawnCooldowns[type] > 0) {
      this.spawnCooldowns[type] = Math.max(0, this.spawnCooldowns[type] - deltaTime);
    }
  }
}

startCooldown(unitType) {
  const cooldownKey = `COOLDOWN_${unitType.toUpperCase()}`;
  this.spawnCooldowns[unitType] = CONFIG.SPAWN[cooldownKey];
}
```

## Step 8: Game Over Integration

Update victory/defeat handlers:

```javascript
handleVictory() {
  this.stateMachine.transitionTo(GAME_STATES.VICTORY);

  // Set game over screen data
  this.gameOverScreen.setGameOver(true, {
    heroesSpawned: this.statistics.heroesSpawned,
    heroesDied: this.statistics.heroesDied,
    damageDealt: this.statistics.damageDealt,
    timeElapsed: this.statistics.timeElapsed,
    goldSpent: this.budget.spent,
    goldRemaining: this.budget.current,
  });
}

handleDefeat() {
  this.stateMachine.transitionTo(GAME_STATES.DEFEAT);

  // Set game over screen data
  this.gameOverScreen.setGameOver(false, {
    heroesSpawned: this.statistics.heroesSpawned,
    heroesDied: this.statistics.heroesDied,
    damageDealt: this.statistics.damageDealt,
    timeElapsed: this.statistics.timeElapsed,
    goldSpent: this.budget.spent,
    goldRemaining: this.budget.current,
  });
}

returnToMenu() {
  this.currentLevel = null;
  this.stateMachine.transitionTo(GAME_STATES.MENU);
  this.entityManager.clear();
  this.renderer.clearEffects();
}
```

## Step 9: Visual Effects Integration

Connect game events to visual effects:

```javascript
setupEventListeners() {
  // ... existing listeners ...

  // Visual effect triggers
  this.eventBus.on(EVENTS.ENTITY_SPAWNED, (data) => {
    const color = data.entity.subType === 'knight' ? '#60a5fa'
                : data.entity.subType === 'rogue' ? '#4ade80'
                : '#fbbf24';
    this.renderer.addParticleEffect('spawn', data.entity.position.x, data.entity.position.y, color);
  });

  this.eventBus.on(EVENTS.ENTITY_DAMAGED, (data) => {
    this.renderer.addDamageNumber(data.damage, data.entity.position.x, data.entity.position.y);
    this.renderer.addParticleEffect('hit', data.entity.position.x, data.entity.position.y, '#ff0');
  });

  this.eventBus.on(EVENTS.ENTITY_DIED, (data) => {
    const color = data.entity.type === 'tower' ? '#f87171' : '#666';
    this.renderer.addParticleEffect('death', data.entity.position.x, data.entity.position.y, color);

    if (data.entity.type === 'tower') {
      this.renderer.shakeScreen(15, 0.5);
      this.renderer.flash('#f00', 0.3);
    }
  });
}
```

## Complete Integration Checklist

- [ ] Import all UI components
- [ ] Initialize UI components in constructor
- [ ] Add UI event listeners
- [ ] Update renderer in update loop
- [ ] Update HUD with game state
- [ ] Render UI components in render loop
- [ ] Handle UI input (clicks, mouse moves)
- [ ] Connect unit selection events
- [ ] Track and update spawn cooldowns
- [ ] Pass statistics to HUD
- [ ] Set game over screen data
- [ ] Connect visual effects to game events
- [ ] Test all UI interactions
- [ ] Verify visual effects appear correctly

## Testing

After integration, test:

1. **Menu Flow:**
   - Start game shows menu
   - Click levels to select
   - Click start button begins gameplay

2. **Gameplay HUD:**
   - Budget updates when spending
   - Hero buttons show costs
   - Cooldowns count down
   - Statistics update in real-time
   - Unit selection highlights

3. **Pause Menu:**
   - Space/ESC pauses game
   - Resume button works
   - Restart button works
   - Menu button returns to menu

4. **Game Over:**
   - Victory shows correct stats
   - Defeat shows correct stats
   - Star rating appears (victory only)
   - Restart and menu buttons work

5. **Visual Effects:**
   - Particles appear on spawn
   - Damage numbers float up
   - Hit effects flash
   - Death effects burst
   - Screen shakes on tower death
   - Spawn preview follows mouse

## Troubleshooting

**UI not responding to clicks:**
- Check that input events are being emitted
- Verify handleUIClick is being called
- Check z-order of UI rendering

**Visual effects not appearing:**
- Verify renderEffects() is being called
- Check that events are being emitted
- Ensure renderer.update() is called

**Statistics not updating:**
- Verify statistics object is being mutated
- Check that HUD.update() is receiving latest data
- Ensure statistics are updated before HUD render

**Cooldowns not working:**
- Check CONFIG.SPAWN values
- Verify startCooldown() is called after spawn
- Ensure updateCooldowns() is in update loop

## Notes

- All UI components are stateless - they render based on data passed to them
- The Renderer owns all visual effects - UI just triggers them via methods
- Input flows through EventBus to maintain decoupling
- Game state drives UI state, not the reverse
