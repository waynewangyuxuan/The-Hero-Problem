/**
 * @fileoverview Floating damage number effect
 * @module rendering/effects/DamageNumber
 */

import { CONFIG } from '../../config.js';

/**
 * Floating damage number that rises and fades
 */
export class DamageNumber {
  /**
   * @param {number} damage - Damage amount
   * @param {number} x - Starting X position
   * @param {number} y - Starting Y position
   * @param {boolean} isCritical - Is this a critical hit?
   */
  constructor(damage, x, y, isCritical = false) {
    this.damage = Math.floor(damage);
    this.x = x;
    this.y = y;
    this.startY = y;
    this.isCritical = isCritical;

    this.age = 0;
    this.duration = CONFIG.UI.DAMAGE_NUMBER_DURATION;
    this.floatSpeed = CONFIG.UI.DAMAGE_NUMBER_FLOAT_SPEED;

    // Random horizontal offset for visual variety
    this.offsetX = (Math.random() - 0.5) * 20;
  }

  /**
   * Update damage number
   * @param {number} deltaTime - Time since last update
   * @returns {boolean} True if still alive
   */
  update(deltaTime) {
    this.age += deltaTime;
    this.y -= this.floatSpeed * deltaTime;

    return this.age < this.duration;
  }

  /**
   * Render damage number
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    const progress = this.age / this.duration;
    const opacity = 1 - progress;

    ctx.save();

    // Font size and style
    const fontSize = this.isCritical ? 20 : 16;
    ctx.font = `bold ${fontSize}px sans-serif`;

    // Color based on type
    const color = this.isCritical ? '#ff0' : '#fff';

    // Apply opacity
    ctx.globalAlpha = opacity;

    // Text shadow for visibility
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.strokeText(`-${this.damage}`, this.x + this.offsetX, this.y);

    // Main text
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`-${this.damage}`, this.x + this.offsetX, this.y);

    ctx.restore();
  }
}
