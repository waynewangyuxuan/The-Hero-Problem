/**
 * @fileoverview Healing system for cleric mechanics
 * @module systems/HealingSystem
 */

import { CollisionSystem } from './CollisionSystem.js';
import { EVENTS } from '../config.js';

/**
 * Healing system handles cleric healing mechanics
 */
export class HealingSystem {
  /**
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Update healing for all clerics
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes
   * @param {number} deltaTime - Time since last update in seconds
   */
  update(heroes, deltaTime) {
    // Filter to only clerics (heroes with healing component)
    const clerics = heroes.filter((h) => {
      return h.active && h.isAlive() && h.hasComponent('healing');
    });

    for (const cleric of clerics) {
      this.performHealing(cleric, heroes, deltaTime);
    }
  }

  /**
   * Perform healing for a cleric
   * @param {import('@entities/Hero.js').Hero} cleric - Cleric entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - All heroes
   * @param {number} deltaTime - Time since last update in seconds
   */
  performHealing(cleric, heroes, deltaTime) {
    const healing = cleric.getComponent('healing');
    if (!healing) return;

    const healRadius = healing.healRadius;
    const healRate = healing.healRate;
    const healAmount = healRate * deltaTime;

    // Find all injured allies within radius
    const injuredAllies = this.findInjuredAlliesInRadius(cleric, heroes, healRadius);

    // Store current targets
    healing.targets = injuredAllies;

    // Heal each injured ally
    for (const ally of injuredAllies) {
      // Don't heal self (clerics heal others, not themselves in this design)
      if (ally === cleric) continue;

      const actualHeal = ally.heal(healAmount);

      if (actualHeal > 0) {
        // Emit healing event
        this.eventBus.emit(EVENTS.ENTITY_HEALED, {
          entity: ally,
          healing: actualHeal,
          source: cleric,
        });
      }
    }
  }

  /**
   * Find injured allies within radius of a cleric
   * @param {import('@entities/Hero.js').Hero} cleric - Cleric entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - All heroes
   * @param {number} radius - Heal radius
   * @returns {import('@entities/Hero.js').Hero[]} Injured allies in range
   */
  findInjuredAlliesInRadius(cleric, heroes, radius) {
    const heroesInRadius = CollisionSystem.getEntitiesInRadius(cleric.position, radius, heroes);

    // Filter to only injured allies (HP < max HP)
    return heroesInRadius.filter((hero) => {
      return hero.active && hero.isAlive() && hero.getHealth() < hero.getMaxHealth();
    });
  }

  /**
   * Find all allies within radius (injured or not)
   * @param {import('@entities/Hero.js').Hero} cleric - Cleric entity
   * @param {import('@entities/Hero.js').Hero[]} heroes - All heroes
   * @param {number} radius - Heal radius
   * @returns {import('@entities/Hero.js').Hero[]} Allies in range
   */
  findAlliesInRadius(cleric, heroes, radius) {
    const heroesInRadius = CollisionSystem.getEntitiesInRadius(cleric.position, radius, heroes);

    return heroesInRadius.filter((hero) => {
      return hero.active && hero.isAlive();
    });
  }

  /**
   * Get cleric's heal targets
   * @param {import('@entities/Hero.js').Hero} cleric - Cleric entity
   * @returns {import('@entities/Hero.js').Hero[]} Array of heal targets
   */
  getHealTargets(cleric) {
    const healing = cleric.getComponent('healing');
    return healing ? healing.targets || [] : [];
  }

  /**
   * Check if hero is a healer
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {boolean} True if hero can heal
   */
  isHealer(hero) {
    return hero.hasComponent('healing');
  }

  /**
   * Get heal rate for a healer
   * @param {import('@entities/Hero.js').Hero} healer - Healer entity
   * @returns {number} Heal rate in HP per second, or 0 if not a healer
   */
  getHealRate(healer) {
    const healing = healer.getComponent('healing');
    return healing ? healing.healRate : 0;
  }

  /**
   * Get heal radius for a healer
   * @param {import('@entities/Hero.js').Hero} healer - Healer entity
   * @returns {number} Heal radius in pixels, or 0 if not a healer
   */
  getHealRadius(healer) {
    const healing = healer.getComponent('healing');
    return healing ? healing.healRadius : 0;
  }

  /**
   * Instantly heal an entity
   * @param {import('@entities/Hero.js').Hero} target - Target to heal
   * @param {number} amount - Heal amount
   * @param {import('@entities/Entity.js').Entity} source - Source of healing
   * @returns {number} Actual amount healed
   */
  instantHeal(target, amount, source) {
    if (!target.active || !target.isAlive()) {
      return 0;
    }

    const actualHeal = target.heal(amount);

    if (actualHeal > 0) {
      // Emit healing event
      this.eventBus.emit(EVENTS.ENTITY_HEALED, {
        entity: target,
        healing: actualHeal,
        source,
      });
    }

    return actualHeal;
  }

  /**
   * Calculate total healing output for all healers
   * @param {import('@entities/Hero.js').Hero[]} heroes - All heroes
   * @returns {number} Total healing per second
   */
  getTotalHealingOutput(heroes) {
    let totalHealing = 0;

    for (const hero of heroes) {
      if (hero.active && hero.isAlive() && this.isHealer(hero)) {
        totalHealing += this.getHealRate(hero);
      }
    }

    return totalHealing;
  }
}
