/**
 * @fileoverview Simple particle system for visual effects
 * @module rendering/effects/ParticleSystem
 */

/**
 * Single particle
 */
class Particle {
  /**
   * @param {number} x - Starting X position
   * @param {number} y - Starting Y position
   * @param {number} vx - X velocity
   * @param {number} vy - Y velocity
   * @param {string} color - Particle color
   * @param {number} size - Particle size
   * @param {number} lifetime - How long particle lives (seconds)
   */
  constructor(x, y, vx, vy, color, size, lifetime) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.size = size;
    this.lifetime = lifetime;
    this.age = 0;
  }

  /**
   * Update particle
   * @param {number} deltaTime - Time since last update
   * @returns {boolean} True if still alive
   */
  update(deltaTime) {
    this.age += deltaTime;

    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;

    // Gravity effect
    this.vy += 200 * deltaTime;

    return this.age < this.lifetime;
  }

  /**
   * Render particle
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    const progress = this.age / this.lifetime;
    const opacity = 1 - progress;
    const currentSize = this.size * (1 - progress * 0.5);

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, currentSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Particle system for managing visual effects
 */
export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  /**
   * Create a burst of particles
   * @param {number} x - Center X
   * @param {number} y - Center Y
   * @param {number} count - Number of particles
   * @param {string} color - Particle color
   */
  burst(x, y, count, color = '#fff') {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 50 + Math.random() * 100;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const size = 2 + Math.random() * 3;
      const lifetime = 0.5 + Math.random() * 0.5;

      this.particles.push(new Particle(x, y, vx, vy, color, size, lifetime));
    }
  }

  /**
   * Create hit effect particles
   * @param {number} x - Hit position X
   * @param {number} y - Hit position Y
   * @param {string} color - Effect color
   */
  hitEffect(x, y, color = '#ff0') {
    this.burst(x, y, 8, color);
  }

  /**
   * Create spawn effect
   * @param {number} x - Spawn position X
   * @param {number} y - Spawn position Y
   * @param {string} color - Effect color
   */
  spawnEffect(x, y, color = '#4ade80') {
    this.burst(x, y, 12, color);
  }

  /**
   * Create death effect
   * @param {number} x - Death position X
   * @param {number} y - Death position Y
   * @param {string} color - Effect color
   */
  deathEffect(x, y, color = '#f87171') {
    this.burst(x, y, 20, color);
  }

  /**
   * Update all particles
   * @param {number} deltaTime - Time since last update
   */
  update(deltaTime) {
    this.particles = this.particles.filter((particle) => particle.update(deltaTime));
  }

  /**
   * Render all particles
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   */
  render(ctx) {
    for (const particle of this.particles) {
      particle.render(ctx);
    }
  }

  /**
   * Clear all particles
   */
  clear() {
    this.particles = [];
  }
}
