/**
 * @fileoverview Main game class - coordinates all game systems
 * @module core/Game
 */

import { GameLoop } from './GameLoop.js';
import { EventBus } from './EventBus.js';
import { StateMachine } from './StateMachine.js';
import { EntityManager } from './EntityManager.js';
import { Renderer } from '@rendering/Renderer.js';
import { InputManager } from '@input/InputManager.js';
import { PathfindingSystem } from '@systems/PathfindingSystem.js';
import { SpawnSystem } from '@systems/SpawnSystem.js';
import { MovementSystem } from '@systems/MovementSystem.js';
import { TargetingSystem } from '@systems/TargetingSystem.js';
import { CombatSystem } from '@systems/CombatSystem.js';
import { HealingSystem } from '@systems/HealingSystem.js';
import { Tower } from '@entities/Tower.js';
import { GAME_STATES, CONFIG, EVENTS, HERO_TYPES } from '../config.js';
import { HUD } from '../ui/HUD.js';
import { Menu } from '../ui/Menu.js';
import { GameOverScreen } from '../ui/GameOverScreen.js';
import { PauseMenu } from '../ui/PauseMenu.js';

/**
 * Main game class that orchestrates all game systems
 */
export class Game {
  /**
   * @param {HTMLCanvasElement} canvas - The game canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Core systems
    this.eventBus = new EventBus();
    this.stateMachine = new StateMachine(GAME_STATES.LOADING);
    this.entityManager = new EntityManager(this.eventBus);
    this.renderer = new Renderer(this.canvas, this.ctx);
    this.inputManager = new InputManager(this.canvas, this.eventBus);
    this.gameLoop = new GameLoop(this.update.bind(this), this.render.bind(this));

    // Game logic systems (will be initialized after data loads)
    this.pathfindingSystem = null;
    this.spawnSystem = null;
    this.movementSystem = null;
    this.targetingSystem = null;
    this.combatSystem = null;
    this.healingSystem = null;

    // Game data
    this.unitsData = null;
    this.towersData = null;
    this.levelsData = null;

    // Game state
    this.currentLevel = null;
    this.levelData = null;
    this.budget = { current: 0, total: 0, spent: 0 };
    this.statistics = this.createInitialStatistics();
    this.spawnPoint = { x: 50, y: 300 };
    this.selectedUnitType = HERO_TYPES.KNIGHT;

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

    // Initialize systems
    this.setupEventListeners();
  }

  /**
   * Initialize the game
   * @returns {Promise<void>}
   */
  async initialize() {
    console.log('Initializing game...');

    // Load game data (future: load levels, units, etc.)
    await this.loadGameData();

    // Transition to menu state
    this.stateMachine.transitionTo(GAME_STATES.MENU);

    console.log('Game initialized successfully');
  }

  /**
   * Start the game loop
   */
  start() {
    console.log('Starting game...');
    this.gameLoop.start();
  }

  /**
   * Stop the game loop
   */
  stop() {
    console.log('Stopping game...');
    this.gameLoop.stop();
  }

  /**
   * Update game logic
   * @param {number} deltaTime - Time since last update in seconds
   */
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
        deltaTime,
      );

      // Update cooldowns
      this.updateCooldowns(deltaTime);

      // Update statistics
      this.statistics.timeElapsed += deltaTime;

      // Get entity lists
      const heroes = this.entityManager.getHeroes();
      const towers = this.entityManager.getTowers();

      // Update game systems
      if (this.spawnSystem) {
        this.spawnSystem.update(deltaTime);
      }

      if (this.targetingSystem) {
        this.targetingSystem.update(towers, heroes);
      }

      if (this.combatSystem) {
        this.combatSystem.update(heroes, towers, deltaTime);
      }

      if (this.movementSystem) {
        this.movementSystem.update(heroes, deltaTime);
      }

      if (this.healingSystem) {
        this.healingSystem.update(heroes, deltaTime);
      }

      // Update all entities
      this.entityManager.update(deltaTime);

      // Check win/loss conditions
      this.checkGameConditions();
    }
  }

  /**
   * Render the game
   * @param {number} deltaTime - Time since last render in seconds
   */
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
    default:
      break;
    }

    // Render debug info if enabled
    if (CONFIG.DEBUG.SHOW_FPS) {
      this.renderer.renderDebugInfo(this.gameLoop.getFPS());
    }
  }

  /**
   * Render the playing state
   * @param {number} _deltaTime - Time since last render (unused)
   */
  renderPlayingState(_deltaTime) {
    // Render spawn point
    this.renderer.renderSpawnPoint(this.spawnPoint);

    // Render all entities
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

  /**
   * Load game data from JSON files
   * @returns {Promise<void>}
   */
  async loadGameData() {
    try {
      // Load all data files
      const [unitsResponse, towersResponse, levelsResponse] = await Promise.all([
        fetch('/src/data/units.json'),
        fetch('/src/data/towers.json'),
        fetch('/src/data/levels.json'),
      ]);

      this.unitsData = await unitsResponse.json();
      this.towersData = await towersResponse.json();
      this.levelsData = await levelsResponse.json();

      // Initialize game systems with loaded data
      this.pathfindingSystem = new PathfindingSystem(10);
      this.spawnSystem = new SpawnSystem(this.entityManager, this.eventBus, this.unitsData);
      this.movementSystem = new MovementSystem(this.eventBus);
      this.targetingSystem = new TargetingSystem();
      this.combatSystem = new CombatSystem(this.eventBus);
      this.healingSystem = new HealingSystem(this.eventBus);

      console.log('Game data loaded successfully');
      console.log('Units:', Object.keys(this.unitsData.heroes));
      console.log('Towers:', Object.keys(this.towersData.towers));
      console.log('Levels:', this.levelsData.levels.length);
    } catch (error) {
      console.error('Failed to load game data:', error);
      throw error;
    }
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Listen for keyboard input (handled by InputManager)
    this.eventBus.on('input.keydown', (data) => this.handleKeyDown(data));
    this.eventBus.on('input.mousedown', (data) => this.handleMouseDown(data));

    // Listen for game events
    this.eventBus.on(EVENTS.GAME_VICTORY, () => this.handleVictory());
    this.eventBus.on(EVENTS.GAME_DEFEAT, () => this.handleDefeat());
    this.eventBus.on('game.restart', () => this.restartGame());
    this.eventBus.on(EVENTS.UI_PAUSE_TOGGLED, () => this.togglePause());
    this.eventBus.on(EVENTS.UI_SPAWN_REQUESTED, (data) => this.handleSpawnRequest(data));

    // UI Events
    this.eventBus.on('ui.unitSelected', (data) => this.handleUnitSelected(data));
    this.eventBus.on('menu.startLevel', (data) => this.startLevel(data.levelId));
    this.eventBus.on('game.returnToMenu', () => this.returnToMenu());

    // Input events for UI
    this.eventBus.on('input.click', (data) => this.handleUIClick(data));
    this.eventBus.on('input.mousemove', (data) => this.handleMouseMove(data));

    // Listen for entity events
    this.eventBus.on(EVENTS.ENTITY_SPAWNED, (data) => {
      if (data.entity.type === 'hero') {
        this.statistics.heroesSpawned++;
        // Visual effect
        const color = data.entity.subType === 'knight' ? '#60a5fa' :
          data.entity.subType === 'rogue' ? '#4ade80' : '#fbbf24';
        this.renderer.addParticleEffect('spawn', data.entity.position.x, data.entity.position.y, color);
      }
    });

    this.eventBus.on(EVENTS.ENTITY_DIED, (data) => {
      if (data.entity.type === 'hero') {
        this.statistics.heroesDied++;
      }
      // Death visual effect
      const color = data.entity.type === 'tower' ? '#f87171' : '#666';
      this.renderer.addParticleEffect('death', data.entity.position.x, data.entity.position.y, color);

      if (data.entity.type === 'tower') {
        this.renderer.shakeScreen(15, 0.5);
        this.renderer.flash('#f00', 0.3);
      }
    });

    this.eventBus.on(EVENTS.ENTITY_DAMAGED, (data) => {
      this.renderer.addDamageNumber(data.damage, data.entity.position.x, data.entity.position.y);
      this.renderer.addParticleEffect('hit', data.entity.position.x, data.entity.position.y, '#ff0');

      if (data.entity.type === 'tower') {
        this.statistics.damageDealt += data.damage;
      }
    });
  }

  /**
   * Check game win/loss conditions
   */
  checkGameConditions() {
    const towers = this.entityManager.getTowers();
    const heroes = this.entityManager.getHeroes();

    // Victory: All towers destroyed (HP <= 0)
    const allTowersDestroyed = towers.every((tower) => !tower.isAlive());

    if (allTowersDestroyed && towers.length > 0) {
      this.eventBus.emit(EVENTS.GAME_VICTORY, {
        level: this.currentLevel,
        stats: { ...this.statistics },
        budgetRemaining: this.budget.current,
      });
      return;
    }

    // Defeat: Budget exhausted AND no heroes alive
    const budgetExhausted = this.budget.current === 0;
    const noHeroesAlive = heroes.every((hero) => !hero.isAlive());

    if (budgetExhausted && noHeroesAlive && heroes.length > 0) {
      this.eventBus.emit(EVENTS.GAME_DEFEAT, {
        level: this.currentLevel,
        stats: { ...this.statistics },
      });
      return;
    }
  }

  /**
   * Handle game victory
   */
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

  /**
   * Handle game defeat
   */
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

  /**
   * Handle key down events
   * @param {Object} data - Key event data
   */
  handleKeyDown(data) {
    const currentState = this.stateMachine.getCurrentState();

    // Space to start game from menu
    if (data.code === 'Space' && currentState === GAME_STATES.MENU) {
      this.startLevel(1); // Start level 1
    }

    // R to restart from game over
    if (data.code === 'KeyR' && (currentState === GAME_STATES.VICTORY || currentState === GAME_STATES.DEFEAT)) {
      this.restartGame();
    }

    // Escape to return to menu from game over
    if (data.code === 'Escape' && (currentState === GAME_STATES.VICTORY || currentState === GAME_STATES.DEFEAT)) {
      this.returnToMenu();
    }

    // Number keys to select unit types (1-3)
    if (currentState === GAME_STATES.PLAYING) {
      if (data.code === 'Digit1' || data.code === 'KeyK') {
        this.selectedUnitType = HERO_TYPES.KNIGHT;
        console.log('Selected: Knight');
      } else if (data.code === 'Digit2' || data.code === 'KeyR') {
        this.selectedUnitType = HERO_TYPES.ROGUE;
        console.log('Selected: Rogue');
      } else if (data.code === 'Digit3' || data.code === 'KeyC') {
        this.selectedUnitType = HERO_TYPES.CLERIC;
        console.log('Selected: Cleric');
      }
    }
  }

  /**
   * Handle mouse down events
   * @param {Object} _data - Mouse event data (unused)
   */
  handleMouseDown(_data) {
    // This is kept for backward compatibility but handleUIClick handles most clicks now
  }

  /**
   * Handle UI click events
   * @param {Object} data - Click data with x, y
   */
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
    default:
      break;
    }
  }

  /**
   * Handle mouse move events
   * @param {Object} data - Mouse move data with x, y
   */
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
    default:
      break;
    }
  }

  /**
   * Handle unit selection from UI
   * @param {Object} data - Unit selection data
   */
  handleUnitSelected({ unitType }) {
    this.selectedUnitType = unitType;
    console.log(`Selected unit: ${unitType}`);
  }

  /**
   * Handle spawn click (when clicking on game area)
   * @param {number} _x - Click X position (unused)
   * @param {number} _y - Click Y position (unused)
   */
  handleSpawnClick(_x, _y) {
    if (!this.selectedUnitType) {
      return;
    }

    // Spawn hero at spawn point when clicking
    this.handleSpawnRequest({
      unitType: this.selectedUnitType,
      position: { ...this.spawnPoint },
    });
  }

  /**
   * Handle spawn request
   * @param {Object} data - Spawn request data
   */
  handleSpawnRequest(data) {
    if (!this.spawnSystem) {
      return;
    }

    const { unitType, position } = data;
    const hero = this.spawnSystem.spawnHero(unitType, position, this.budget);

    if (hero) {
      // Start cooldown for this unit type
      this.startCooldown(unitType);

      if (this.pathfindingSystem && this.movementSystem) {
        // Find nearest tower as target
        const towers = this.entityManager.getTowers();
        if (towers.length > 0) {
          const nearestTower = towers[0]; // For now, just target first tower

          // Calculate path to tower
          const path = this.pathfindingSystem.calculatePath(
            hero.position,
            nearestTower.position,
            [],
            this.levelData?.map?.width || 800,
            this.levelData?.map?.height || 600,
          );

          if (path) {
            this.movementSystem.setPath(hero, path);
          }
        }
      }
    }
  }

  /**
   * Start a level
   * @param {number} levelId - Level ID to start
   */
  startLevel(levelId) {
    console.log(`Starting level ${levelId}...`);

    // Load level data from levels.json
    if (!this.levelsData || !this.levelsData.levels) {
      console.error('Level data not loaded');
      return;
    }

    this.levelData = this.levelsData.levels.find((level) => level.id === levelId);

    if (!this.levelData) {
      console.error(`Level ${levelId} not found`);
      return;
    }

    this.currentLevel = levelId;
    this.budget = {
      current: this.levelData.budget,
      total: this.levelData.budget,
      spent: 0,
    };
    this.statistics = this.createInitialStatistics();
    this.spawnPoint = { ...this.levelData.spawnPoint };

    // Clear entities
    this.entityManager.clear();

    // Spawn towers from level data
    this.spawnTowers(this.levelData.towers);

    // Reset spawn system cooldowns
    if (this.spawnSystem) {
      this.spawnSystem.resetCooldowns();
    }

    // Transition to playing state
    this.stateMachine.transitionTo(GAME_STATES.PLAYING);

    console.log(`Level ${levelId} started: ${this.levelData.name}`);
    console.log(`Budget: ${this.budget.current} gold`);
    console.log(`Towers: ${this.levelData.towers.length}`);
  }

  /**
   * Spawn towers for current level
   * @param {Object[]} towerConfigs - Tower configurations from level data
   */
  spawnTowers(towerConfigs) {
    if (!this.towersData || !this.towersData.towers) {
      console.error('Tower data not loaded');
      return;
    }

    for (const config of towerConfigs) {
      const towerStats = this.towersData.towers[config.type];

      if (!towerStats) {
        console.error(`Tower type ${config.type} not found`);
        continue;
      }

      // Create tower entity
      const towerId = this.entityManager.generateEntityId();
      const tower = new Tower(towerId, config.type, { ...config.position }, {
        ...towerStats,
        health: config.health || towerStats.health,
      });

      // Add to entity manager
      this.entityManager.addEntity(tower);

      console.log(`Spawned ${config.type} tower at (${config.position.x}, ${config.position.y})`);
    }
  }

  /**
   * Restart the current game
   */
  restartGame() {
    if (this.currentLevel) {
      this.startLevel(this.currentLevel);
    } else {
      this.stateMachine.transitionTo(GAME_STATES.MENU);
    }
  }

  /**
   * Toggle pause state
   */
  togglePause() {
    const currentState = this.stateMachine.getCurrentState();

    if (currentState === GAME_STATES.PLAYING) {
      this.stateMachine.transitionTo(GAME_STATES.PAUSED);
      console.log('Game paused');
    } else if (currentState === GAME_STATES.PAUSED) {
      this.stateMachine.transitionTo(GAME_STATES.PLAYING);
      console.log('Game resumed');
    }
  }

  /**
   * Create initial statistics object
   * @returns {Object} Statistics object
   */
  createInitialStatistics() {
    return {
      heroesSpawned: 0,
      heroesDied: 0,
      damageDealt: 0,
      timeElapsed: 0,
    };
  }

  /**
   * Update spawn cooldowns
   * @param {number} deltaTime - Time elapsed since last update
   */
  updateCooldowns(deltaTime) {
    for (const type in this.spawnCooldowns) {
      if (this.spawnCooldowns[type] > 0) {
        this.spawnCooldowns[type] = Math.max(0, this.spawnCooldowns[type] - deltaTime);
      }
    }
  }

  /**
   * Start cooldown for a unit type
   * @param {string} unitType - Unit type to start cooldown for
   */
  startCooldown(unitType) {
    const cooldownKey = `COOLDOWN_${unitType.toUpperCase()}`;
    this.spawnCooldowns[unitType] = CONFIG.SPAWN[cooldownKey];
  }

  /**
   * Return to main menu
   */
  returnToMenu() {
    this.currentLevel = null;
    this.stateMachine.transitionTo(GAME_STATES.MENU);
    this.entityManager.clear();
    this.renderer.clearEffects();
  }
}
