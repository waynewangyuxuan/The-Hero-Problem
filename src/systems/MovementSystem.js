/**
 * @fileoverview Movement system for hero pathfinding and navigation
 * @module systems/MovementSystem
 */

import { CollisionSystem } from './CollisionSystem.js';
import { EVENTS } from '../config.js';

/**
 * Movement system handles hero movement along paths
 */
export class MovementSystem {
  /**
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(eventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Update all hero movement
   * @param {import('@entities/Hero.js').Hero[]} heroes - Array of heroes to update
   * @param {number} deltaTime - Time since last update in seconds
   */
  update(heroes, deltaTime) {
    for (const hero of heroes) {
      if (!hero.active || !hero.isAlive()) continue;

      const movement = hero.getComponent('movement');
      if (!movement) continue;

      // Check if hero has a path to follow
      if (movement.path && movement.path.length > 0) {
        this.followPath(hero, deltaTime);
      }
    }
  }

  /**
   * Make hero follow its path
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @param {number} deltaTime - Time since last update in seconds
   */
  followPath(hero, deltaTime) {
    const movement = hero.getComponent('movement');
    const currentWaypoint = movement.path[movement.currentWaypoint];

    if (!currentWaypoint) {
      // No more waypoints, path completed
      movement.path = [];
      movement.currentWaypoint = 0;
      movement.direction = { x: 0, y: 0 };
      return;
    }

    // Calculate direction to waypoint
    const direction = CollisionSystem.getDirection(hero.position, currentWaypoint);
    movement.direction = direction;

    // Calculate movement distance
    const moveDistance = movement.speed * deltaTime;

    // Check if we'll reach the waypoint this frame
    const distanceToWaypoint = CollisionSystem.distance(hero.position, currentWaypoint);

    if (distanceToWaypoint <= moveDistance) {
      // Snap to waypoint
      const oldPosition = { ...hero.position };
      hero.position.x = currentWaypoint.x;
      hero.position.y = currentWaypoint.y;

      // Emit movement event
      this.eventBus.emit(EVENTS.ENTITY_MOVED, {
        entity: hero,
        oldPosition,
        newPosition: { ...hero.position },
      });

      // Move to next waypoint
      movement.currentWaypoint++;

      // Check if path is complete
      if (movement.currentWaypoint >= movement.path.length) {
        movement.path = [];
        movement.currentWaypoint = 0;
        movement.direction = { x: 0, y: 0 };

        // Emit path completed event
        this.eventBus.emit('hero.pathCompleted', { hero });
      }
    } else {
      // Move toward waypoint
      const oldPosition = { ...hero.position };
      hero.position.x += direction.x * moveDistance;
      hero.position.y += direction.y * moveDistance;

      // Emit movement event (throttled to reduce spam)
      if (!hero._lastMoveEvent || Date.now() - hero._lastMoveEvent > 100) {
        this.eventBus.emit(EVENTS.ENTITY_MOVED, {
          entity: hero,
          oldPosition,
          newPosition: { ...hero.position },
        });
        hero._lastMoveEvent = Date.now();
      }
    }
  }

  /**
   * Set a hero's path
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @param {Object[]} path - Array of waypoint positions
   */
  setPath(hero, path) {
    const movement = hero.getComponent('movement');
    if (movement) {
      movement.path = path;
      movement.currentWaypoint = 0;
    }
  }

  /**
   * Clear a hero's path
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   */
  clearPath(hero) {
    const movement = hero.getComponent('movement');
    if (movement) {
      movement.path = [];
      movement.currentWaypoint = 0;
      movement.direction = { x: 0, y: 0 };
    }
  }

  /**
   * Check if hero has reached destination
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {boolean} True if hero has no more waypoints
   */
  hasReachedDestination(hero) {
    const movement = hero.getComponent('movement');
    return !movement || !movement.path || movement.path.length === 0;
  }

  /**
   * Get hero's current movement direction
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {Object} Direction vector {x, y}
   */
  getDirection(hero) {
    const movement = hero.getComponent('movement');
    return movement ? { ...movement.direction } : { x: 0, y: 0 };
  }

  /**
   * Get hero's speed
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @returns {number} Speed in pixels per second
   */
  getSpeed(hero) {
    const movement = hero.getComponent('movement');
    return movement ? movement.speed : 0;
  }

  /**
   * Set hero's speed (useful for slow effects)
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @param {number} speed - New speed value
   */
  setSpeed(hero, speed) {
    const movement = hero.getComponent('movement');
    if (movement) {
      movement.speed = Math.max(0, speed);
    }
  }

  /**
   * Apply speed modifier (for slow effects)
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   * @param {number} modifier - Speed modifier (0.5 = 50% speed, 1.0 = normal)
   */
  applySpeedModifier(hero, modifier) {
    const movement = hero.getComponent('movement');
    if (movement) {
      // Store original speed if not already stored
      if (!movement.originalSpeed) {
        movement.originalSpeed = movement.speed;
      }
      movement.speed = movement.originalSpeed * modifier;
    }
  }

  /**
   * Reset speed to original value
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   */
  resetSpeed(hero) {
    const movement = hero.getComponent('movement');
    if (movement && movement.originalSpeed) {
      movement.speed = movement.originalSpeed;
      delete movement.originalSpeed;
    }
  }
}
