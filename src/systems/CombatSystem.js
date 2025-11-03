/**
 * @fileoverview Combat system for damage calculations and attacks
 * @module systems/CombatSystem
 */

import { CollisionSystem } from './CollisionSystem.js';
import { EVENTS } from '../config.js';

/**
 * Combat system handles all damage dealing and combat interactions
 */
export class CombatSystem {
  /**
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Update combat for all entities
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @param {import('@entities/Tower.js').Tower[]} towers - Array of towers
   * @param {number} deltaTime - Time since last update in seconds
   */
  update(heroes, towers, deltaTime) {
    // Update tower attacks on heroes
    this.updateTowerAttacks(towers, heroes, deltaTime);

    // Update hero attacks on towers
    this.updateHeroAttacks(heroes, towers, deltaTime);
  }

  /**
   * Update tower attacks
   * @param {import('@entities/Tower.js').Tower[]} towers - Array of towers
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @param {number} deltaTime - Time since last update in seconds
   */
  updateTowerAttacks(towers, heroes, deltaTime) {
    for (const tower of towers) {
      if (!tower.active || !tower.isAlive()) continue;

      const combat = tower.getComponent('combat');
      if (!combat) continue;

      // Check if tower has a valid target
      if (!combat.target || !combat.target.active || !combat.target.isAlive()) {
        continue;
      }

      // Check if target is still in range
      if (!CollisionSystem.isInRange(tower, combat.target, combat.range)) {
        combat.target = null;
        continue;
      }

      // Check if tower can attack
      if (!tower.canAttack()) {
        continue;
      }

      // Attack the target
      this.attack(tower, combat.target);

      // Start attack cooldown
      tower.startAttackCooldown();
    }
  }

  /**
   * Update hero attacks on towers
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @param {import('@entities/Tower.js').Tower[]} towers - Array of towers
   * @param {number} deltaTime - Time since last update in seconds
   */
  updateHeroAttacks(heroes, towers, deltaTime) {
    // Find all alive towers
    const aliveTowers = towers.filter((t) => t.active && t.isAlive());

    for (const hero of heroes) {
      if (!hero.active || !hero.isAlive()) continue;

      const combat = hero.getComponent('combat');
      if (!combat) continue;

      // Update attack cooldown
      if (combat.attackCooldown > 0) {
        combat.attackCooldown = Math.max(0, combat.attackCooldown - deltaTime);
      }

      // Find nearest tower in range
      const nearestTower = CollisionSystem.getClosestEntityInRange(
        hero.position,
        aliveTowers,
        combat.range
      );

      if (nearestTower) {
        // Hero is in range of a tower
        combat.target = nearestTower;

        // Attack if cooldown is ready
        if (combat.attackCooldown === 0) {
          this.attack(hero, nearestTower);

          // Set attack cooldown
          combat.attackCooldown = 1 / combat.attackSpeed;
        }
      } else {
        // No tower in range
        combat.target = null;
      }
    }
  }

  /**
   * Execute an attack from attacker to target
   * @param {import('@entities/Entity.js').Entity} attacker - Attacking entity
   * @param {import('@entities/Entity.js').Entity} target - Target entity
   */
  attack(attacker, target) {
    const attackerCombat = attacker.getComponent('combat');
    if (!attackerCombat) return;

    const damage = attackerCombat.damage;

    // Apply damage to target
    const actualDamage = target.takeDamage ? target.takeDamage(damage) : 0;

    // Emit combat event
    this.eventBus.emit(EVENTS.COMBAT_ATTACK, {
      attacker,
      target,
      damage: actualDamage,
    });

    // Emit damage event
    this.eventBus.emit(EVENTS.ENTITY_DAMAGED, {
      entity: target,
      damage: actualDamage,
      source: attacker,
    });

    // Check if target died
    if (target.getHealth() <= 0) {
      this.handleEntityDeath(target, attacker);
    }
  }

  /**
   * Handle entity death
   * @param {import('@entities/Entity.js').Entity} entity - Entity that died
   * @param {import('@entities/Entity.js').Entity} killer - Entity that dealt killing blow
   */
  handleEntityDeath(entity, killer) {
    entity.active = false;

    // Emit death event
    this.eventBus.emit(EVENTS.ENTITY_DIED, {
      entity,
      killer,
    });

    console.log(`${entity.type} ${entity.id} was killed by ${killer.type} ${killer.id}`);
  }

  /**
   * Apply area-of-effect damage
   * @param {Object} position - Center position {x, y}
   * @param {number} radius - AOE radius
   * @param {number} damage - Damage amount
   * @param {import('@entities/Entity.js').Entity[]} targets - Potential targets
   * @param {import('@entities/Entity.js').Entity} source - Source of damage
   * @returns {import('@entities/Entity.js').Entity[]} Entities that were damaged
   */
  applyAOEDamage(position, radius, damage, targets, source) {
    const entitiesInRadius = CollisionSystem.getEntitiesInRadius(position, radius, targets);
    const damagedEntities = [];

    for (const target of entitiesInRadius) {
      if (!target.active || !target.takeDamage) continue;

      const actualDamage = target.takeDamage(damage);

      // Emit damage event
      this.eventBus.emit(EVENTS.ENTITY_DAMAGED, {
        entity: target,
        damage: actualDamage,
        source,
        aoe: true,
      });

      damagedEntities.push(target);

      // Check if target died
      if (target.getHealth() <= 0) {
        this.handleEntityDeath(target, source);
      }
    }

    return damagedEntities;
  }

  /**
   * Calculate damage with armor reduction
   * @param {number} baseDamage - Base damage amount
   * @param {number} armor - Armor percentage (0-100)
   * @returns {number} Actual damage after reduction
   */
  calculateDamageWithArmor(baseDamage, armor) {
    const damageReduction = Math.min(100, Math.max(0, armor)) / 100;
    return baseDamage * (1 - damageReduction);
  }

  /**
   * Check if entity can attack
   * @param {import('@entities/Entity.js').Entity} entity - Entity to check
   * @returns {boolean} True if entity can attack
   */
  canAttack(entity) {
    const combat = entity.getComponent('combat');
    if (!combat) return false;

    return combat.attackCooldown === 0 && entity.active && entity.isAlive();
  }

  /**
   * Get entity's current target
   * @param {import('@entities/Entity.js').Entity} entity - Entity
   * @returns {import('@entities/Entity.js').Entity|null} Current target
   */
  getTarget(entity) {
    const combat = entity.getComponent('combat');
    return combat ? combat.target : null;
  }

  /**
   * Set entity's target
   * @param {import('@entities/Entity.js').Entity} entity - Entity
   * @param {import('@entities/Entity.js').Entity|null} target - New target
   */
  setTarget(entity, target) {
    const combat = entity.getComponent('combat');
    if (combat) {
      combat.target = target;
    }
  }

  /**
   * Clear entity's target
   * @param {import('@entities/Entity.js').Entity} entity - Entity
   */
  clearTarget(entity) {
    this.setTarget(entity, null);
  }
}
