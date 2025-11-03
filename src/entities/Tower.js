/**
 * @fileoverview Tower entity class
 * @module entities/Tower
 */

import { Entity } from './Entity.js';
import { ENTITY_TYPES } from '../config.js';

/**
 * Tower entity (defensive structures that heroes must destroy)
 */
export class Tower extends Entity {
  /**
   * @param {string} id - Unique identifier
   * @param {string} subType - Tower subtype (arrow, cannon, frost, sniper)
   * @param {import('./Entity.js').Vector2} position - Position
   * @param {Object} stats - Tower stats from data
   */
  constructor(id, subType, position, stats) {
    super(id, ENTITY_TYPES.TOWER, position);

    this.subType = subType;

    // Add components
    this.addComponent('health', {
      current: stats.health,
      max: stats.health,
    });

    this.addComponent('combat', {
      damage: stats.damage,
      attackSpeed: stats.attackSpeed || 1.0,
      range: stats.range,
      target: null,
      attackCooldown: 0,
      targeting: stats.targeting || 'closest',
    });

    // Add special abilities if present
    if (stats.special) {
      this.addComponent('special', { ...stats.special });
    }

    // Store original stats
    this.stats = { ...stats };
  }

  /**
   * Update tower
   * @param {number} deltaTime - Time since last update
   */
  update(deltaTime) {
    // Tower logic handled by systems
    // Update attack cooldown here
    const combat = this.getComponent('combat');
    if (combat.attackCooldown > 0) {
      combat.attackCooldown = Math.max(0, combat.attackCooldown - deltaTime);
    }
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
   * Check if tower is alive
   * @returns {boolean} True if alive
   */
  isAlive() {
    return this.active && this.getHealth() > 0;
  }

  /**
   * Take damage
   * @param {number} amount - Damage amount
   * @returns {number} Actual damage taken
   */
  takeDamage(amount) {
    const health = this.getComponent('health');
    const actualDamage = amount;

    health.current = Math.max(0, health.current - actualDamage);

    if (health.current === 0) {
      this.active = false;
    }

    return actualDamage;
  }

  /**
   * Check if tower can attack
   * @returns {boolean} True if ready to attack
   */
  canAttack() {
    const combat = this.getComponent('combat');
    return combat.attackCooldown === 0 && this.isAlive();
  }

  /**
   * Start attack cooldown
   */
  startAttackCooldown() {
    const combat = this.getComponent('combat');
    combat.attackCooldown = 1 / combat.attackSpeed;
  }
}
