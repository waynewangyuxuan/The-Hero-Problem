/**
 * @fileoverview Game configuration constants
 * @module config
 */

/**
 * Game configuration object
 * @constant {Object}
 */
export const CONFIG = {
  // Canvas settings
  CANVAS: {
    WIDTH: 800,
    HEIGHT: 600,
    BACKGROUND_COLOR: '#2d5016',
  },

  // Game loop settings
  GAME_LOOP: {
    TARGET_FPS: 60,
    MAX_DELTA_TIME: 0.1, // Maximum delta time to prevent spiral of death
  },

  // Performance budgets (milliseconds per frame)
  PERFORMANCE: {
    FRAME_BUDGET: 16.67, // 60 FPS = ~16.67ms per frame
    GAME_LOOP_BUDGET: 10,
    RENDER_BUDGET: 6,
    EVENT_BUDGET: 1,
  },

  // Entity limits
  LIMITS: {
    MAX_HEROES: 50,
    MAX_TOWERS: 10,
    MAX_PROJECTILES: 100,
    MAX_PARTICLES: 200,
  },

  // Spawn system
  SPAWN: {
    COOLDOWN_KNIGHT: 2.0, // seconds
    COOLDOWN_ROGUE: 0.5,
    COOLDOWN_CLERIC: 3.0,
  },

  // UI settings
  UI: {
    HEALTH_BAR_WIDTH: 40,
    HEALTH_BAR_HEIGHT: 4,
    HEALTH_BAR_OFFSET: -10, // pixels above entity
    DAMAGE_NUMBER_DURATION: 1.0, // seconds
    DAMAGE_NUMBER_FLOAT_SPEED: 30, // pixels per second
  },

  // Debug settings
  DEBUG: {
    SHOW_FPS: true,
    SHOW_ENTITY_COUNT: true,
    SHOW_HITBOXES: false,
    SHOW_PATHS: false,
    ENABLE_CONSOLE_LOGS: true,
  },
};

/**
 * Game states enumeration
 * @enum {string}
 */
export const GAME_STATES = {
  LOADING: 'loading',
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  VICTORY: 'victory',
  DEFEAT: 'defeat',
};

/**
 * Entity types enumeration
 * @enum {string}
 */
export const ENTITY_TYPES = {
  HERO: 'hero',
  TOWER: 'tower',
  PROJECTILE: 'projectile',
};

/**
 * Hero subtypes enumeration
 * @enum {string}
 */
export const HERO_TYPES = {
  KNIGHT: 'knight',
  ROGUE: 'rogue',
  CLERIC: 'cleric',
  ARCHER: 'archer',
  BERSERKER: 'berserker',
};

/**
 * Tower subtypes enumeration
 * @enum {string}
 */
export const TOWER_TYPES = {
  ARROW: 'arrow',
  CANNON: 'cannon',
  FROST: 'frost',
  SNIPER: 'sniper',
};

/**
 * Event names enumeration
 * @enum {string}
 */
export const EVENTS = {
  // Entity events
  ENTITY_SPAWNED: 'entity.spawned',
  ENTITY_MOVED: 'entity.moved',
  ENTITY_DAMAGED: 'entity.damaged',
  ENTITY_HEALED: 'entity.healed',
  ENTITY_DIED: 'entity.died',

  // Combat events
  COMBAT_ATTACK: 'combat.attack',
  COMBAT_MISS: 'combat.miss',
  COMBAT_CRITICAL: 'combat.critical',

  // Game flow events
  GAME_STARTED: 'game.started',
  GAME_PAUSED: 'game.paused',
  GAME_RESUMED: 'game.resumed',
  GAME_VICTORY: 'game.victory',
  GAME_DEFEAT: 'game.defeat',

  // UI events
  UI_UNIT_SELECTED: 'ui.unitSelected',
  UI_SPAWN_REQUESTED: 'ui.spawnRequested',
  UI_PAUSE_TOGGLED: 'ui.pauseToggled',
};
