/**
 * @fileoverview Entity manager for entity lifecycle management
 * @module core/EntityManager
 */

import { ENTITY_TYPES } from '../config.js';

/**
 * Manages all game entities (heroes, towers, projectiles)
 */
export class EntityManager {
  /**
   * @param {import('./EventBus.js').EventBus} eventBus - Event bus for entity events
   */
  constructor(eventBus) {
    this.eventBus = eventBus;

    /** @type {Map<string, import('@entities/Entity.js').Entity>} */
    this.entities = new Map();

    /** @type {Map<string, Set<import('@entities/Entity.js').Entity>>} */
    this.entitiesByType = new Map();

    this.nextEntityId = 1;
  }

  /**
   * Add an entity to the manager
   * @param {import('@entities/Entity.js').Entity} entity - Entity to add
   * @returns {import('@entities/Entity.js').Entity} The added entity
   */
  addEntity(entity) {
    this.entities.set(entity.id, entity);

    // Add to type map
    if (!this.entitiesByType.has(entity.type)) {
      this.entitiesByType.set(entity.type, new Set());
    }
    this.entitiesByType.get(entity.type).add(entity);

    // Emit event
    this.eventBus.emit('entity.spawned', { entity });

    return entity;
  }

  /**
   * Remove an entity from the manager
   * @param {string} entityId - ID of entity to remove
   * @returns {boolean} True if entity was removed
   */
  removeEntity(entityId) {
    const entity = this.entities.get(entityId);
    if (!entity) {
      return false;
    }

    // Remove from type map
    const typeSet = this.entitiesByType.get(entity.type);
    if (typeSet) {
      typeSet.delete(entity);
    }

    // Remove from main map
    this.entities.delete(entityId);

    // Cleanup entity
    if (entity.destroy) {
      entity.destroy();
    }

    return true;
  }

  /**
   * Get an entity by ID
   * @param {string} entityId - Entity ID
   * @returns {import('@entities/Entity.js').Entity|undefined} Entity or undefined
   */
  getEntity(entityId) {
    return this.entities.get(entityId);
  }

  /**
   * Get all entities
   * @returns {import('@entities/Entity.js').Entity[]} Array of all entities
   */
  getAllEntities() {
    return Array.from(this.entities.values());
  }

  /**
   * Get entities by type
   * @param {string} type - Entity type
   * @returns {import('@entities/Entity.js').Entity[]} Array of entities
   */
  getEntitiesByType(type) {
    const typeSet = this.entitiesByType.get(type);
    return typeSet ? Array.from(typeSet) : [];
  }

  /**
   * Get all heroes
   * @returns {import('@entities/Hero.js').Hero[]} Array of heroes
   */
  getHeroes() {
    return this.getEntitiesByType(ENTITY_TYPES.HERO);
  }

  /**
   * Get all towers
   * @returns {import('@entities/Tower.js').Tower[]} Array of towers
   */
  getTowers() {
    return this.getEntitiesByType(ENTITY_TYPES.TOWER);
  }

  /**
   * Update all entities
   * @param {number} deltaTime - Time since last update in seconds
   */
  update(deltaTime) {
    // Update all active entities
    for (const entity of this.entities.values()) {
      if (entity.active && entity.update) {
        entity.update(deltaTime);
      }
    }

    // Remove dead entities
    this.removeDeadEntities();
  }

  /**
   * Remove entities that are no longer active
   */
  removeDeadEntities() {
    const toRemove = [];

    for (const [id, entity] of this.entities.entries()) {
      if (!entity.active) {
        toRemove.push(id);
      }
    }

    for (const id of toRemove) {
      this.removeEntity(id);
    }
  }

  /**
   * Generate a unique entity ID
   * @returns {string} Unique entity ID
   */
  generateEntityId() {
    return `entity_${this.nextEntityId++}`;
  }

  /**
   * Get entity count
   * @returns {number} Total number of entities
   */
  getEntityCount() {
    return this.entities.size;
  }

  /**
   * Get entity count by type
   * @param {string} type - Entity type
   * @returns {number} Count of entities of that type
   */
  getEntityCountByType(type) {
    const typeSet = this.entitiesByType.get(type);
    return typeSet ? typeSet.size : 0;
  }

  /**
   * Clear all entities
   */
  clear() {
    // Destroy all entities
    for (const entity of this.entities.values()) {
      if (entity.destroy) {
        entity.destroy();
      }
    }

    this.entities.clear();
    this.entitiesByType.clear();
  }
}
