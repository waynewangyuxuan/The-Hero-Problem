/**
 * @fileoverview Main renderer for the game
 * @module rendering/Renderer
 */

import { CONFIG, ENTITY_TYPES } from '../config.js';
import { ParticleSystem } from './effects/ParticleSystem.js';
import { DamageNumber } from './effects/DamageNumber.js';

/**
 * Main renderer that coordinates all rendering layers
 */
export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas - Game canvas
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  constructor(canvas, ctx) {
    this.canvas = canvas;
    this.ctx = ctx;

    // Visual effects
    this.particleSystem = new ParticleSystem();
    this.damageNumbers = [];

    // Screen shake effect
    this.screenShake = {
      active: false,
      intensity: 0,
      duration: 0,
      elapsed: 0,
    };

    // Flash effect
    this.flashEffect = {
      active: false,
      color: '#fff',
      opacity: 0,
      duration: 0,
      elapsed: 0,
    };
  }

  /**
   * Update visual effects
   * @param {number} deltaTime - Time since last update
   */
  update(deltaTime) {
    // Update particle system
    this.particleSystem.update(deltaTime);

    // Update damage numbers
    this.damageNumbers = this.damageNumbers.filter((dn) => dn.update(deltaTime));

    // Update screen shake
    if (this.screenShake.active) {
      this.screenShake.elapsed += deltaTime;
      if (this.screenShake.elapsed >= this.screenShake.duration) {
        this.screenShake.active = false;
        this.screenShake.elapsed = 0;
      }
    }

    // Update flash effect
    if (this.flashEffect.active) {
      this.flashEffect.elapsed += deltaTime;
      const progress = this.flashEffect.elapsed / this.flashEffect.duration;
      this.flashEffect.opacity = Math.max(0, 1 - progress);

      if (this.flashEffect.elapsed >= this.flashEffect.duration) {
        this.flashEffect.active = false;
        this.flashEffect.elapsed = 0;
      }
    }
  }

  /**
   * Clear the canvas
   */
  clear() {
    this.ctx.save();

    // Apply screen shake if active
    if (this.screenShake.active) {
      const progress = this.screenShake.elapsed / this.screenShake.duration;
      const intensity = this.screenShake.intensity * (1 - progress);
      const offsetX = (Math.random() - 0.5) * intensity;
      const offsetY = (Math.random() - 0.5) * intensity;
      this.ctx.translate(offsetX, offsetY);
    }

    // Background
    this.ctx.fillStyle = CONFIG.CANVAS.BACKGROUND_COLOR;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Grid pattern (subtle)
    this.renderGrid();

    this.ctx.restore();
  }

  /**
   * Render background grid
   */
  renderGrid() {
    const gridSize = 50;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    this.ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y < this.canvas.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  /**
   * Render all entities
   * @param {import('@entities/Entity.js').Entity[]} entities - Array of entities
   */
  renderEntities(entities) {
    for (const entity of entities) {
      if (!entity.active) {
        continue;
      }

      switch (entity.type) {
      case ENTITY_TYPES.HERO:
        this.renderHero(entity);
        break;
      case ENTITY_TYPES.TOWER:
        this.renderTower(entity);
        break;
      default:
        break;
      }
    }
  }

  /**
   * Render a hero
   * @param {import('@entities/Hero.js').Hero} hero - Hero entity
   */
  renderHero(hero) {
    const { x, y } = hero.position;

    this.ctx.save();

    // Color and size based on hero type
    const heroStyles = {
      knight: { color: '#60a5fa', radius: 18, outline: '#3b82f6' },
      rogue: { color: '#4ade80', radius: 12, outline: '#22c55e' },
      cleric: { color: '#fbbf24', radius: 15, outline: '#f59e0b' },
    };

    const style = heroStyles[hero.subType] || { color: '#fff', radius: 15, outline: '#ccc' };

    // Shadow
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 20, style.radius * 0.8, style.radius * 0.3, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Outline glow
    this.ctx.strokeStyle = style.outline;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(x, y, style.radius, 0, Math.PI * 2);
    this.ctx.stroke();

    // Main body
    this.ctx.fillStyle = style.color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, style.radius, 0, Math.PI * 2);
    this.ctx.fill();

    // Icon/letter
    this.ctx.fillStyle = '#fff';
    this.ctx.font = 'bold 14px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(hero.subType[0].toUpperCase(), x, y);

    // Draw health bar
    this.renderHealthBar(hero);

    this.ctx.restore();
  }

  /**
   * Render a tower
   * @param {import('@entities/Tower.js').Tower} tower - Tower entity
   */
  renderTower(tower) {
    const { x, y } = tower.position;

    this.ctx.save();

    // Tower base (stone platform)
    this.ctx.fillStyle = '#555';
    this.ctx.fillRect(x - 30, y + 10, 60, 10);

    // Tower body
    const gradient = this.ctx.createLinearGradient(x - 25, y - 40, x + 25, y + 20);
    gradient.addColorStop(0, '#ef4444');
    gradient.addColorStop(1, '#991b1b');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(x - 25, y - 40, 50, 60);

    // Tower highlights
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    this.ctx.fillRect(x - 22, y - 37, 10, 54);

    // Tower border
    this.ctx.strokeStyle = '#7f1d1d';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(x - 25, y - 40, 50, 60);

    // Tower top (battlement)
    this.ctx.fillStyle = '#991b1b';
    this.ctx.fillRect(x - 28, y - 43, 56, 5);

    // Windows/details
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.fillRect(x - 8, y - 25, 5, 8);
    this.ctx.fillRect(x - 8, y - 5, 5, 8);
    this.ctx.fillRect(x + 3, y - 25, 5, 8);
    this.ctx.fillRect(x + 3, y - 5, 5, 8);

    // Draw health bar
    this.renderHealthBar(tower);

    // Draw range indicator (if CONFIG.DEBUG.SHOW_RANGES is true)
    if (CONFIG.DEBUG.SHOW_HITBOXES && tower.getComponent('combat')) {
      const combat = tower.getComponent('combat');
      this.ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.arc(x, y, combat.range, 0, Math.PI * 2);
      this.ctx.stroke();
    }

    this.ctx.restore();
  }

  /**
   * Render health bar above entity
   * @param {import('@entities/Entity.js').Entity} entity - Entity
   */
  renderHealthBar(entity) {
    const health = entity.getComponent('health');
    if (!health) {
      return;
    }

    const { x, y } = entity.position;
    const barWidth = CONFIG.UI.HEALTH_BAR_WIDTH;
    const barHeight = CONFIG.UI.HEALTH_BAR_HEIGHT;
    const barY = y + CONFIG.UI.HEALTH_BAR_OFFSET;

    // Background
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(x - barWidth / 2, barY, barWidth, barHeight);

    // Health
    const healthPercent = health.current / health.max;
    const healthColor = healthPercent > 0.5 ? '#4ade80' : healthPercent > 0.25 ? '#fbbf24' : '#ef4444';
    this.ctx.fillStyle = healthColor;
    this.ctx.fillRect(x - barWidth / 2, barY, barWidth * healthPercent, barHeight);
  }

  /**
   * Render HUD (heads-up display)
   * @param {number} budget - Current budget
   * @param {Object} statistics - Game statistics
   */
  renderHUD(budget, statistics) {
    this.ctx.save();

    // Budget display
    this.renderText(`Gold: ${budget}`, 20, 30, '20px sans-serif', '#fbbf24', 'left');

    // Statistics
    this.renderText(`Heroes: ${statistics.heroesSpawned}`, 20, 60, '16px sans-serif', '#fff', 'left');
    this.renderText(`Damage: ${Math.floor(statistics.damageDealt)}`, 20, 85, '16px sans-serif', '#fff', 'left');

    this.ctx.restore();
  }

  /**
   * Render debug information
   * @param {number} fps - Current FPS
   */
  renderDebugInfo(fps) {
    this.ctx.save();
    this.renderText(`FPS: ${fps}`, this.canvas.width - 20, 30, '16px monospace', '#4ade80', 'right');
    this.ctx.restore();
  }

  /**
   * Render text on canvas
   * @param {string} text - Text to render
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {string} font - Font style
   * @param {string} color - Text color
   * @param {string} align - Text alignment
   */
  renderText(text, x, y, font, color, align = 'left') {
    this.ctx.save();
    this.ctx.font = font;
    this.ctx.fillStyle = color;
    this.ctx.textAlign = align;
    this.ctx.textBaseline = 'top';
    this.ctx.fillText(text, x, y);
    this.ctx.restore();
  }

  /**
   * Render spawn point indicator
   * @param {Object} spawnPoint - Spawn point {x, y}
   */
  renderSpawnPoint(spawnPoint) {
    if (!spawnPoint) return;

    const { x, y } = spawnPoint;

    this.ctx.save();

    // Pulsing circle
    const time = Date.now() / 1000;
    const pulse = Math.sin(time * 2) * 0.3 + 0.7;

    this.ctx.strokeStyle = `rgba(74, 222, 128, ${pulse})`;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 30, 0, Math.PI * 2);
    this.ctx.stroke();

    // Inner marker
    this.ctx.fillStyle = 'rgba(74, 222, 128, 0.3)';
    this.ctx.beginPath();
    this.ctx.arc(x, y, 10, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }

  /**
   * Render spawn preview (when unit is selected)
   * @param {Object} mousePos - Mouse position {x, y}
   * @param {string} unitType - Selected unit type
   */
  renderSpawnPreview(mousePos, unitType) {
    if (!mousePos || !unitType) return;

    const { x, y } = mousePos;

    this.ctx.save();

    // Semi-transparent preview
    this.ctx.globalAlpha = 0.5;

    // Draw preview based on unit type
    const heroStyles = {
      knight: { color: '#60a5fa', radius: 18 },
      rogue: { color: '#4ade80', radius: 12 },
      cleric: { color: '#fbbf24', radius: 15 },
    };

    const style = heroStyles[unitType] || { color: '#fff', radius: 15 };

    this.ctx.fillStyle = style.color;
    this.ctx.beginPath();
    this.ctx.arc(x, y, style.radius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(x, y, style.radius, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.restore();
  }

  /**
   * Render visual effects (particles, damage numbers)
   */
  renderEffects() {
    // Render particles
    this.particleSystem.render(this.ctx);

    // Render damage numbers
    for (const damageNumber of this.damageNumbers) {
      damageNumber.render(this.ctx);
    }

    // Render flash effect
    if (this.flashEffect.active && this.flashEffect.opacity > 0) {
      this.ctx.save();
      this.ctx.fillStyle = this.flashEffect.color;
      this.ctx.globalAlpha = this.flashEffect.opacity * 0.3;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.ctx.restore();
    }
  }

  /**
   * Add a damage number effect
   * @param {number} damage - Damage amount
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {boolean} isCritical - Is critical hit
   */
  addDamageNumber(damage, x, y, isCritical = false) {
    this.damageNumbers.push(new DamageNumber(damage, x, y, isCritical));
  }

  /**
   * Trigger screen shake effect
   * @param {number} intensity - Shake intensity (pixels)
   * @param {number} duration - Duration in seconds
   */
  shakeScreen(intensity = 10, duration = 0.3) {
    this.screenShake.active = true;
    this.screenShake.intensity = intensity;
    this.screenShake.duration = duration;
    this.screenShake.elapsed = 0;
  }

  /**
   * Trigger flash effect
   * @param {string} color - Flash color
   * @param {number} duration - Duration in seconds
   */
  flash(color = '#fff', duration = 0.2) {
    this.flashEffect.active = true;
    this.flashEffect.color = color;
    this.flashEffect.duration = duration;
    this.flashEffect.elapsed = 0;
    this.flashEffect.opacity = 1;
  }

  /**
   * Add particle effect at position
   * @param {string} type - Effect type ('hit', 'spawn', 'death')
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {string} color - Effect color
   */
  addParticleEffect(type, x, y, color) {
    switch (type) {
    case 'hit':
      this.particleSystem.hitEffect(x, y, color);
      break;
    case 'spawn':
      this.particleSystem.spawnEffect(x, y, color);
      break;
    case 'death':
      this.particleSystem.deathEffect(x, y, color);
      break;
    default:
      this.particleSystem.burst(x, y, 10, color);
    }
  }

  /**
   * Clear all visual effects
   */
  clearEffects() {
    this.particleSystem.clear();
    this.damageNumbers = [];
    this.screenShake.active = false;
    this.flashEffect.active = false;
  }
}
