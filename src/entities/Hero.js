/**
 * @fileoverview Hero entity class
 * @module entities/Hero
 */

import { Entity } from './Entity.js';
import { ENTITY_TYPES } from '../config.js';

/**
 * Hero entity (player-controlled attackers)
 */
export class Hero extends Entity {
  /**
   * @param {string} id - Unique identifier
   * @param {string} subType - Hero subtype (knight, rogue, cleric)
   * @param {import('./Entity.js').Vector2} position - Initial position
   * @param {Object} stats - Hero stats from data
   */
  constructor(id, subType, position, stats) {
    super(id, ENTITY_TYPES.HERO, position);

    this.subType = subType;

    // Add components based on stats
    this.addComponent('health', {
      current: stats.health,
      max: stats.health,
      armor: stats.armor || 0,
    });

    this.addComponent('movement', {
      speed: stats.speed,
      direction: { x: 0, y: 0 },
      path: [],
      currentWaypoint: 0,
    });

    this.addComponent('combat', {
      damage: stats.damage,
      attackSpeed: stats.attackSpeed || 1.0,
      range: stats.range || 30,
      target: null,
      attackCooldown: 0,
    });

    // Add healing component for clerics
    if (stats.healRate) {
      this.addComponent('healing', {
        healRate: stats.healRate,
        healRadius: stats.healRadius || 100,
        targets: [],
      });
    }

    // Store original stats
    this.stats = { ...stats };
  }

  /**
   * Update hero
   * @param {number} _deltaTime - Time since last update
   */
  update(_deltaTime) {
    // Movement, combat, and healing logic will be handled by systems
    // This is just for entity-specific updates
  }

  /**
   * Get current health
   * @returns {number} Current health
   */
  getHealth() {
    return this.getComponent('health').current;
  }

  /**
   * Get max health
   * @returns {number} Max health
   */
  getMaxHealth() {
    return this.getComponent('health').max;
  }

  /**
   * Check if hero is alive
   * @returns {boolean} True if alive
   */
  isAlive() {
    return this.active && this.getHealth() > 0;
  }

  /**
   * Take damage
   * @param {number} amount - Damage amount
   * @returns {number} Actual damage taken (after armor)
   */
  takeDamage(amount) {
    const health = this.getComponent('health');
    const damageReduction = health.armor / 100;
    const actualDamage = amount * (1 - damageReduction);

    health.current = Math.max(0, health.current - actualDamage);

    if (health.current === 0) {
      this.active = false;
    }

    return actualDamage;
  }

  /**
   * Heal this hero
   * @param {number} amount - Heal amount
   * @returns {number} Actual heal amount
   */
  heal(amount) {
    const health = this.getComponent('health');
    const oldHealth = health.current;
    health.current = Math.min(health.max, health.current + amount);
    return health.current - oldHealth;
  }
}
