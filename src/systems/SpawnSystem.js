/**
 * @fileoverview Hero spawning system with budget management
 * @module systems/SpawnSystem
 */

import { Hero } from '@entities/Hero.js';
import { EVENTS } from '../config.js';

/**
 * Spawn system for creating heroes with budget and cooldown management
 */
export class SpawnSystem {
  /**
   * @param {import('@core/EntityManager.js').EntityManager} entityManager - Entity manager
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   * @param {Object} unitsData - Units data from units.json
   */
  constructor(entityManager, eventBus, unitsData) {
    this.entityManager = entityManager;
    this.eventBus = eventBus;
    this.unitsData = unitsData;

    // Spawn cooldowns (time until next spawn is allowed for each type)
    this.spawnCooldowns = {};
    this.initializeCooldowns();
  }

  /**
   * Initialize spawn cooldowns for all hero types
   */
  initializeCooldowns() {
    if (!this.unitsData || !this.unitsData.heroes) return;

    for (const heroType in this.unitsData.heroes) {
      this.spawnCooldowns[heroType] = 0;
    }
  }

  /**
   * Update cooldowns
   * @param {number} deltaTime - Time since last update in seconds
   */
  update(deltaTime) {
    // Decrease all cooldowns
    for (const heroType in this.spawnCooldowns) {
      if (this.spawnCooldowns[heroType] > 0) {
        this.spawnCooldowns[heroType] = Math.max(0, this.spawnCooldowns[heroType] - deltaTime);
      }
    }
  }

  /**
   * Attempt to spawn a hero
   * @param {string} heroType - Type of hero to spawn (knight, rogue, cleric)
   * @param {Object} position - Spawn position {x, y}
   * @param {Object} budget - Budget object with current value
   * @returns {import('@entities/Hero.js').Hero|null} Spawned hero or null if failed
   */
  spawnHero(heroType, position, budget) {
    // Validate hero type
    if (!this.unitsData || !this.unitsData.heroes || !this.unitsData.heroes[heroType]) {
      console.error(`Invalid hero type: ${heroType}`);
      return null;
    }

    const heroStats = this.unitsData.heroes[heroType];

    // Check if on cooldown
    if (this.spawnCooldowns[heroType] > 0) {
      console.warn(`Hero type ${heroType} is on cooldown (${this.spawnCooldowns[heroType].toFixed(1)}s remaining)`);
      this.eventBus.emit('spawn.failed', {
        reason: 'cooldown',
        heroType,
        cooldownRemaining: this.spawnCooldowns[heroType],
      });
      return null;
    }

    // Check if enough budget
    if (budget.current < heroStats.cost) {
      console.warn(`Not enough budget to spawn ${heroType} (need ${heroStats.cost}, have ${budget.current})`);
      this.eventBus.emit('spawn.failed', {
        reason: 'insufficient_budget',
        heroType,
        cost: heroStats.cost,
        available: budget.current,
      });
      return null;
    }

    // Create hero
    const heroId = this.entityManager.generateEntityId();
    const hero = new Hero(heroId, heroType, { ...position }, heroStats);

    // Add to entity manager
    this.entityManager.addEntity(hero);

    // Deduct budget
    budget.current -= heroStats.cost;
    budget.spent += heroStats.cost;

    // Set cooldown
    this.spawnCooldowns[heroType] = heroStats.spawnCooldown || 1.0;

    // Emit spawn event
    this.eventBus.emit(EVENTS.ENTITY_SPAWNED, {
      entity: hero,
      heroType,
      cost: heroStats.cost,
      position: { ...position },
    });

    console.log(`Spawned ${heroType} at (${position.x}, ${position.y}) for ${heroStats.cost} gold`);

    return hero;
  }

  /**
   * Check if a hero type can be spawned
   * @param {string} heroType - Type of hero
   * @param {number} currentBudget - Current available budget
   * @returns {Object} Object with canSpawn boolean and reason if false
   */
  canSpawnHero(heroType, currentBudget) {
    if (!this.unitsData || !this.unitsData.heroes || !this.unitsData.heroes[heroType]) {
      return { canSpawn: false, reason: 'invalid_type' };
    }

    const heroStats = this.unitsData.heroes[heroType];

    if (this.spawnCooldowns[heroType] > 0) {
      return {
        canSpawn: false,
        reason: 'cooldown',
        cooldownRemaining: this.spawnCooldowns[heroType],
      };
    }

    if (currentBudget < heroStats.cost) {
      return {
        canSpawn: false,
        reason: 'insufficient_budget',
        cost: heroStats.cost,
        available: currentBudget,
      };
    }

    return { canSpawn: true };
  }

  /**
   * Get remaining cooldown for a hero type
   * @param {string} heroType - Type of hero
   * @returns {number} Remaining cooldown in seconds (0 if ready)
   */
  getCooldown(heroType) {
    return this.spawnCooldowns[heroType] || 0;
  }

  /**
   * Get all cooldowns
   * @returns {Object} Object mapping hero types to cooldown times
   */
  getAllCooldowns() {
    return { ...this.spawnCooldowns };
  }

  /**
   * Reset all cooldowns (useful when restarting level)
   */
  resetCooldowns() {
    for (const heroType in this.spawnCooldowns) {
      this.spawnCooldowns[heroType] = 0;
    }
  }

  /**
   * Get cost of a hero type
   * @param {string} heroType - Type of hero
   * @returns {number} Cost in gold, or 0 if invalid type
   */
  getHeroCost(heroType) {
    if (!this.unitsData || !this.unitsData.heroes || !this.unitsData.heroes[heroType]) {
      return 0;
    }
    return this.unitsData.heroes[heroType].cost;
  }

  /**
   * Get stats for a hero type
   * @param {string} heroType - Type of hero
   * @returns {Object|null} Hero stats or null if invalid
   */
  getHeroStats(heroType) {
    if (!this.unitsData || !this.unitsData.heroes || !this.unitsData.heroes[heroType]) {
      return null;
    }
    return { ...this.unitsData.heroes[heroType] };
  }
}
