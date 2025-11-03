/**
 * @fileoverview Base entity class
 * @module entities/Entity
 */

/**
 * @typedef {Object} Vector2
 * @property {number} x - X coordinate
 * @property {number} y - Y coordinate
 */

/**
 * Base class for all game entities
 */
export class Entity {
  /**
   * @param {string} id - Unique identifier
   * @param {string} type - Entity type
   * @param {Vector2} position - Initial position
   */
  constructor(id, type, position) {
    this.id = id;
    this.type = type;
    this.position = { ...position };
    this.active = true;

    /** @type {Object<string, any>} */
    this.components = {};
  }

  /**
   * Add a component to this entity
   * @param {string} name - Component name
   * @param {any} component - Component data
   */
  addComponent(name, component) {
    this.components[name] = component;
  }

  /**
   * Get a component from this entity
   * @param {string} name - Component name
   * @returns {any} Component data or undefined
   */
  getComponent(name) {
    return this.components[name];
  }

  /**
   * Check if entity has a component
   * @param {string} name - Component name
   * @returns {boolean} True if component exists
   */
  hasComponent(name) {
    return name in this.components;
  }

  /**
   * Remove a component from this entity
   * @param {string} name - Component name
   * @returns {boolean} True if component was removed
   */
  removeComponent(name) {
    if (name in this.components) {
      delete this.components[name];
      return true;
    }
    return false;
  }

  /**
   * Update the entity
   * @param {number} _deltaTime - Time since last update in seconds
   */
  update(_deltaTime) {
    // Override in subclasses
  }

  /**
   * Cleanup resources when entity is destroyed
   */
  destroy() {
    this.active = false;
    this.components = {};
  }
}
