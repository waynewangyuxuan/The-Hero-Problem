/**
 * @fileoverview Targeting system for tower target selection
 * @module systems/TargetingSystem
 */

import { CollisionSystem } from './CollisionSystem.js';

/**
 * Targeting system for tower AI
 */
export class TargetingSystem {
  /**
   * Update tower targets
   * @param {import('@entities/Tower.js').Tower[]} towers - Array of towers
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of potential targets
   */
  update(towers, heroes) {
    // Filter to only active, alive heroes
    const validTargets = heroes.filter((h) => h.active && h.isAlive());

    for (const tower of towers) {
      if (!tower.active || !tower.isAlive()) {
        continue;
      }

      const combat = tower.getComponent('combat');
      if (!combat) continue;

      // Find target based on tower's targeting strategy
      const target = this.findTarget(tower, validTargets);

      // Update tower's target
      combat.target = target;
    }
  }

  /**
   * Find best target for a tower based on its targeting strategy
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of valid targets
   * @returns {import('@entities/Hero.js').Hero|null} Best target or null
   */
  findTarget(tower, heroes) {
    const combat = tower.getComponent('combat');
    const range = combat.range;
    const targeting = combat.targeting || 'closest';

    // Filter heroes within range
    const heroesInRange = heroes.filter((hero) => {
      return CollisionSystem.isInRange(tower, hero, range);
    });

    if (heroesInRange.length === 0) {
      return null;
    }

    // Select target based on strategy
    switch (targeting) {
    case 'closest':
      return this.getClosestTarget(tower, heroesInRange);

    case 'fastest':
      return this.getFastestTarget(heroesInRange);

    case 'highest_hp':
      return this.getHighestHPTarget(heroesInRange);

    case 'lowest_hp':
      return this.getLowestHPTarget(heroesInRange);

    default:
      return this.getClosestTarget(tower, heroesInRange);
    }
  }

  /**
   * Get closest hero to tower
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @returns {import('@entities/Hero.js').Hero|null} Closest hero
   */
  getClosestTarget(tower, heroes) {
    return CollisionSystem.getClosestEntity(tower.position, heroes);
  }

  /**
   * Get fastest hero (highest speed)
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @returns {import('@entities/Hero.js').Hero|null} Fastest hero
   */
  getFastestTarget(heroes) {
    if (heroes.length === 0) return null;

    let fastest = heroes[0];
    let maxSpeed = this.getHeroSpeed(fastest);

    for (let i = 1; i < heroes.length; i++) {
      const speed = this.getHeroSpeed(heroes[i]);
      if (speed > maxSpeed) {
        maxSpeed = speed;
        fastest = heroes[i];
      }
    }

    return fastest;
  }

  /**
   * Get hero with highest HP
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @returns {import('@entities/Hero.js').Hero|null} Hero with highest HP
   */
  getHighestHPTarget(heroes) {
    if (heroes.length === 0) return null;

    let target = heroes[0];
    let maxHP = target.getHealth();

    for (let i = 1; i < heroes.length; i++) {
      const hp = heroes[i].getHealth();
      if (hp > maxHP) {
        maxHP = hp;
        target = heroes[i];
      }
    }

    return target;
  }

  /**
   * Get hero with lowest HP
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @returns {import('@entities/Hero.js').Hero|null} Hero with lowest HP
   */
  getLowestHPTarget(heroes) {
    if (heroes.length === 0) return null;

    let target = heroes[0];
    let minHP = target.getHealth();

    for (let i = 1; i < heroes.length; i++) {
      const hp = heroes[i].getHealth();
      if (hp < minHP) {
        minHP = hp;
        target = heroes[i];
      }
    }

    return target;
  }

  /**
   * Get hero's movement speed
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {number} Hero speed
   */
  getHeroSpeed(hero) {
    const movement = hero.getComponent('movement');
    return movement ? movement.speed : 0;
  }

  /**
   * Check if target is still valid for a tower
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   * @param {import('@entities/Hero.js').Hero} target - Target entity
   * @returns {boolean} True if target is still valid
   */
  isValidTarget(tower, target) {
    if (!target || !target.active || !target.isAlive()) {
      return false;
    }

    const combat = tower.getComponent('combat');
    if (!combat) return false;

    // Check if target is still in range
    return CollisionSystem.isInRange(tower, target, combat.range);
  }

  /**
   * Get all heroes in range of a tower
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @returns {import('@entities/Hero.js').Hero[]} Heroes in range
   */
  getHeroesInRange(tower, heroes) {
    const combat = tower.getComponent('combat');
    if (!combat) return [];

    const validTargets = heroes.filter((h) => h.active && h.isAlive());

    return validTargets.filter((hero) => {
      return CollisionSystem.isInRange(tower, hero, combat.range);
    });
  }

  /**
   * Get distance to target
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {number} Distance in pixels
   */
  getDistanceToTarget(tower, hero) {
    return CollisionSystem.distance(tower.position, hero.position);
  }
}
