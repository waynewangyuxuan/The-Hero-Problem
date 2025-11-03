/**
 * @fileoverview Main entry point for Hero Rush: Tower's Last Stand
 * Initializes the game and coordinates all systems
 */

import { Game } from '@core/Game.js';
import { CONFIG } from './config.js';

/**
 * Initialize and start the game
 */
async function init() {
  try {
    // Get canvas element
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
      throw new Error('Canvas element not found');
    }

    // Set canvas size
    canvas.width = CONFIG.CANVAS.WIDTH;
    canvas.height = CONFIG.CANVAS.HEIGHT;

    // Hide loading screen
    const loading = document.getElementById('loading');
    if (loading) {
      loading.style.display = 'none';
    }

    // Create and start game
    const game = new Game(canvas);
    await game.initialize();
    game.start();

    // Expose game instance for debugging
    if (CONFIG.DEBUG.ENABLE_CONSOLE_LOGS) {
      window.game = game;
      console.log('Game initialized. Access via window.game');
    }
  } catch (error) {
    console.error('Failed to initialize game:', error);
    showError(error.message);
  }
}

/**
 * Display error message to user
 * @param {string} message - Error message to display
 */
function showError(message) {
  const appElement = document.getElementById('app');
  if (!appElement) {
    return;
  }

  appElement.innerHTML = `
    <div class="error">
      <h2>Failed to Start Game</h2>
      <p>${message}</p>
      <p style="margin-top: 10px; font-size: 0.9rem; color: #999;">
        Please refresh the page or check the console for more details.
      </p>
    </div>
  `;
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
