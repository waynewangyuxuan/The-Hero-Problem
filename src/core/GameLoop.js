/**
 * @fileoverview Fixed timestep game loop implementation
 * @module core/GameLoop
 */

import { CONFIG } from '../config.js';

/**
 * Game loop with fixed timestep for consistent physics
 */
export class GameLoop {
  /**
   * @param {Function} updateCallback - Function to call on each update
   * @param {Function} renderCallback - Function to call on each render
   */
  constructor(updateCallback, renderCallback) {
    this.updateCallback = updateCallback;
    this.renderCallback = renderCallback;

    this.isRunning = false;
    this.lastTime = 0;
    this.accumulator = 0;
    this.frameCount = 0;
    this.fps = 0;
    this.fpsUpdateTime = 0;

    // Fixed timestep in seconds
    this.fixedDeltaTime = 1 / CONFIG.GAME_LOOP.TARGET_FPS;

    // Bound animate function for requestAnimationFrame
    this.animate = this.animate.bind(this);
  }

  /**
   * Start the game loop
   */
  start() {
    if (this.isRunning) {
      return;
    }

    this.isRunning = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    requestAnimationFrame(this.animate);
  }

  /**
   * Stop the game loop
   */
  stop() {
    this.isRunning = false;
  }

  /**
   * Main animation loop
   * @param {number} currentTime - Current time from requestAnimationFrame
   */
  animate(currentTime) {
    if (!this.isRunning) {
      return;
    }

    // Calculate delta time in seconds
    const deltaTime = Math.min(
      (currentTime - this.lastTime) / 1000,
      CONFIG.GAME_LOOP.MAX_DELTA_TIME,
    );
    this.lastTime = currentTime;

    // Accumulate time for fixed timestep updates
    this.accumulator += deltaTime;

    // Update with fixed timestep
    while (this.accumulator >= this.fixedDeltaTime) {
      this.updateCallback(this.fixedDeltaTime);
      this.accumulator -= this.fixedDeltaTime;
    }

    // Render with interpolation factor
    const interpolation = this.accumulator / this.fixedDeltaTime;
    this.renderCallback(interpolation);

    // Update FPS counter
    this.updateFPS(currentTime);

    // Continue loop
    requestAnimationFrame(this.animate);
  }

  /**
   * Update FPS counter
   * @param {number} currentTime - Current time
   */
  updateFPS(currentTime) {
    this.frameCount++;

    if (currentTime >= this.fpsUpdateTime + 1000) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsUpdateTime = currentTime;
    }
  }

  /**
   * Get current FPS
   * @returns {number} Current FPS
   */
  getFPS() {
    return this.fps;
  }

  /**
   * Check if game loop is running
   * @returns {boolean} True if running
   */
  isGameRunning() {
    return this.isRunning;
  }
}
