/**
 * @fileoverview Collision detection and spatial query utilities
 * @module systems/CollisionSystem
 */

/**
 * Collision detection system for range checks and spatial queries
 */
export class CollisionSystem {
  /**
   * Calculate distance between two points
   * @param {Object} pos1 - First position {x, y}
   * @param {Object} pos2 - Second position {x, y}
   * @returns {number} Distance between points
   */
  static distance(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calculate squared distance (faster than distance, useful for comparisons)
   * @param {Object} pos1 - First position {x, y}
   * @param {Object} pos2 - Second position {x, y}
   * @returns {number} Squared distance
   */
  static distanceSquared(pos1, pos2) {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return dx * dx + dy * dy;
  }

  /**
   * Check if two entities are within a given range
   * @param {import('@entities/Entity.js').Entity} entity1 - First entity
   * @param {import('@entities/Entity.js').Entity} entity2 - Second entity
   * @param {number} range - Maximum distance
   * @returns {boolean} True if entities are within range
   */
  static isInRange(entity1, entity2, range) {
    const distSq = this.distanceSquared(entity1.position, entity2.position);
    return distSq <= range * range;
  }

  /**
   * Check if a point is within a circle
   * @param {Object} point - Point position {x, y}
   * @param {Object} center - Circle center {x, y}
   * @param {number} radius - Circle radius
   * @returns {boolean} True if point is inside circle
   */
  static pointInCircle(point, center, radius) {
    const distSq = this.distanceSquared(point, center);
    return distSq <= radius * radius;
  }

  /**
   * Find all entities within a radius of a position
   * @param {Object} position - Center position {x, y}
   * @param {number} radius - Search radius
   * @param {import('@entities/Entity.js').Entity[]} entities - Array of entities to search
   * @returns {import('@entities/Entity.js').Entity[]} Entities within radius
   */
  static getEntitiesInRadius(position, radius, entities) {
    const result = [];
    const radiusSq = radius * radius;

    for (const entity of entities) {
      if (!entity.active) continue;

      const distSq = this.distanceSquared(position, entity.position);
      if (distSq <= radiusSq) {
        result.push(entity);
      }
    }

    return result;
  }

  /**
   * Find the closest entity to a position
   * @param {Object} position - Reference position {x, y}
   * @param {import('@entities/Entity.js').Entity[]} entities - Array of entities to search
   * @returns {import('@entities/Entity.js').Entity|null} Closest entity or null
   */
  static getClosestEntity(position, entities) {
    let closest = null;
    let minDistSq = Infinity;

    for (const entity of entities) {
      if (!entity.active) continue;

      const distSq = this.distanceSquared(position, entity.position);
      if (distSq < minDistSq) {
        minDistSq = distSq;
        closest = entity;
      }
    }

    return closest;
  }

  /**
   * Find the closest entity within a maximum range
   * @param {Object} position - Reference position {x, y}
   * @param {import('@entities/Entity.js').Entity[]} entities - Array of entities to search
   * @param {number} maxRange - Maximum search range
   * @returns {import('@entities/Entity.js').Entity|null} Closest entity within range or null
   */
  static getClosestEntityInRange(position, entities, maxRange) {
    let closest = null;
    let minDistSq = maxRange * maxRange;

    for (const entity of entities) {
      if (!entity.active) continue;

      const distSq = this.distanceSquared(position, entity.position);
      if (distSq < minDistSq) {
        minDistSq = distSq;
        closest = entity;
      }
    }

    return closest;
  }

  /**
   * Check if two circles collide
   * @param {Object} pos1 - First circle position {x, y}
   * @param {number} radius1 - First circle radius
   * @param {Object} pos2 - Second circle position {x, y}
   * @param {number} radius2 - Second circle radius
   * @returns {boolean} True if circles overlap
   */
  static circleCollision(pos1, radius1, pos2, radius2) {
    const distSq = this.distanceSquared(pos1, pos2);
    const radiusSum = radius1 + radius2;
    return distSq <= radiusSum * radiusSum;
  }

  /**
   * Get normalized direction vector from one position to another
   * @param {Object} from - Start position {x, y}
   * @param {Object} to - End position {x, y}
   * @returns {Object} Normalized direction vector {x, y}
   */
  static getDirection(from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.sqrt(dx * dx + dy * dy);

    if (length === 0) {
      return { x: 0, y: 0 };
    }

    return {
      x: dx / length,
      y: dy / length,
    };
  }

  /**
   * Check if a position is within map bounds
   * @param {Object} position - Position to check {x, y}
   * @param {number} width - Map width
   * @param {number} height - Map height
   * @returns {boolean} True if position is within bounds
   */
  static isInBounds(position, width, height) {
    return position.x >= 0 && position.x <= width && position.y >= 0 && position.y <= height;
  }
}
