/**
 * @fileoverview Game over screen component for victory and defeat
 * @module ui/GameOverScreen
 */

/**
 * Game over screen showing results and options
 */
export class GameOverScreen {
  /**
   * @param {HTMLCanvasElement} canvas - Game canvas
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(canvas, ctx, eventBus) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.eventBus = eventBus;

    // State
    this.isVictory = false;
    this.statistics = {
      heroesSpawned: 0,
      heroesDied: 0,
      damageDealt: 0,
      timeElapsed: 0,
      goldSpent: 0,
      goldRemaining: 0,
    };

    // Layout
    this.buttons = [];
    this.calculateLayout();

    // Hover state
    this.hoveredButton = null;
  }

  /**
   * Calculate layout positions
   */
  calculateLayout() {
    const buttonWidth = 150;
    const buttonHeight = 50;
    const buttonSpacing = 20;
    const buttonY = 450;

    // Center buttons horizontally
    const totalWidth = (buttonWidth * 2) + buttonSpacing;
    const startX = (this.canvas.width - totalWidth) / 2;

    this.buttons = [
      {
        id: 'restart',
        text: 'RESTART',
        hotkey: '[R]',
        x: startX,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
      },
      {
        id: 'menu',
        text: 'MENU',
        hotkey: '[ESC]',
        x: startX + buttonWidth + buttonSpacing,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
      },
    ];
  }

  /**
   * Set game over state
   * @param {boolean} isVictory - True if player won
   * @param {Object} statistics - Game statistics
   */
  setGameOver(isVictory, statistics) {
    this.isVictory = isVictory;
    this.statistics = { ...statistics };
  }

  /**
   * Render the game over screen
   */
  render() {
    this.ctx.save();

    // Semi-transparent background overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Main message
    this.renderMainMessage();

    // Statistics panel
    this.renderStatistics();

    // Star rating (future feature placeholder)
    this.renderStarRating();

    // Buttons
    this.renderButtons();

    this.ctx.restore();
  }

  /**
   * Render main victory/defeat message
   */
  renderMainMessage() {
    this.ctx.save();

    const message = this.isVictory ? 'VICTORY!' : 'DEFEAT';
    const color = this.isVictory ? '#4ade80' : '#f87171';

    // Message shadow for emphasis
    this.ctx.font = 'bold 64px sans-serif';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(message, this.canvas.width / 2 + 3, 123);

    // Main message
    this.ctx.fillStyle = color;
    this.ctx.fillText(message, this.canvas.width / 2, 120);

    // Subtitle
    this.ctx.font = '20px sans-serif';
    this.ctx.fillStyle = '#aaa';
    const subtitle = this.isVictory
      ? 'The tower has fallen!'
      : 'The heroes were defeated...';
    this.ctx.fillText(subtitle, this.canvas.width / 2, 170);

    this.ctx.restore();
  }

  /**
   * Render statistics panel
   */
  renderStatistics() {
    this.ctx.save();

    const panelWidth = 400;
    const panelHeight = 180;
    const panelX = (this.canvas.width - panelWidth) / 2;
    const panelY = 220;

    // Panel background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

    // Panel border
    this.ctx.strokeStyle = this.isVictory ? '#4ade80' : '#f87171';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

    // Title
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('STATISTICS', panelX + panelWidth / 2, panelY + 20);

    // Statistics
    const leftColX = panelX + 40;
    const rightColX = panelX + panelWidth / 2 + 40;
    let y = panelY + 50;
    const lineHeight = 30;

    this.ctx.font = '16px sans-serif';
    this.ctx.textAlign = 'left';

    // Left column
    this.renderStatLine(leftColX, y, 'Heroes Spawned:', this.statistics.heroesSpawned);
    y += lineHeight;
    this.renderStatLine(leftColX, y, 'Heroes Died:', this.statistics.heroesDied);
    y += lineHeight;
    this.renderStatLine(leftColX, y, 'Gold Spent:', `${this.statistics.goldSpent}G`);

    // Right column
    y = panelY + 50;
    this.renderStatLine(rightColX, y, 'Damage Dealt:', Math.floor(this.statistics.damageDealt));
    y += lineHeight;
    this.renderStatLine(rightColX, y, 'Time:', `${this.statistics.timeElapsed.toFixed(1)}s`);
    y += lineHeight;
    this.renderStatLine(rightColX, y, 'Gold Left:', `${this.statistics.goldRemaining}G`, this.isVictory ? '#4ade80' : '#666');

    this.ctx.restore();
  }

  /**
   * Render a single statistics line
   * @param {number} x - X position
   * @param {number} y - Y position
   * @param {string} label - Stat label
   * @param {string|number} value - Stat value
   * @param {string} valueColor - Value color (optional)
   */
  renderStatLine(x, y, label, value, valueColor = '#fbbf24') {
    this.ctx.fillStyle = '#aaa';
    this.ctx.fillText(label, x, y);

    this.ctx.fillStyle = valueColor;
    this.ctx.textAlign = 'right';
    this.ctx.fillText(String(value), x + 140, y);
    this.ctx.textAlign = 'left';
  }

  /**
   * Render star rating (placeholder for future)
   */
  renderStarRating() {
    if (!this.isVictory) {
      return;
    }

    this.ctx.save();

    const starY = 415;
    const starSize = 24;
    const starSpacing = 10;

    // Calculate stars (simple efficiency rating for now)
    const efficiency = this.statistics.goldRemaining / (this.statistics.goldSpent + this.statistics.goldRemaining);
    let stars = 1;
    if (efficiency > 0.3) stars = 2;
    if (efficiency > 0.5) stars = 3;

    // Render stars
    this.ctx.font = `${starSize}px sans-serif`;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';

    const totalStarsWidth = (starSize * 3) + (starSpacing * 2);
    let starX = (this.canvas.width - totalStarsWidth) / 2 + starSize / 2;

    for (let i = 0; i < 3; i++) {
      this.ctx.fillStyle = i < stars ? '#fbbf24' : '#444';
      this.ctx.fillText('★', starX, starY);
      starX += starSize + starSpacing;
    }

    this.ctx.restore();
  }

  /**
   * Render action buttons
   */
  renderButtons() {
    for (const button of this.buttons) {
      this.renderButton(button);
    }
  }

  /**
   * Render a single button
   * @param {Object} button - Button data
   */
  renderButton(button) {
    const isHovered = this.hoveredButton === button.id;

    this.ctx.save();

    // Button background
    if (button.id === 'restart') {
      this.ctx.fillStyle = isHovered ? '#4ade80' : '#3abb6e';
    } else {
      this.ctx.fillStyle = isHovered ? '#60a5fa' : '#4a8fd9';
    }
    this.ctx.fillRect(button.x, button.y, button.width, button.height);

    // Button border
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(button.x, button.y, button.width, button.height);

    // Button text
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(button.text, button.x + button.width / 2, button.y + button.height / 2);

    // Hotkey hint
    this.ctx.font = '12px sans-serif';
    this.ctx.fillStyle = '#eee';
    this.ctx.fillText(button.hotkey, button.x + button.width / 2, button.y + button.height + 15);

    this.ctx.restore();
  }

  /**
   * Handle click events
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   * @returns {boolean} True if click was handled
   */
  handleClick(x, y) {
    for (const button of this.buttons) {
      if (this.isPointInButton(x, y, button)) {
        if (button.id === 'restart') {
          this.eventBus.emit('game.restart');
        } else if (button.id === 'menu') {
          this.eventBus.emit('game.returnToMenu');
        }
        return true;
      }
    }

    return false;
  }

  /**
   * Handle mouse move events
   * @param {number} x - Mouse X position
   * @param {number} y - Mouse Y position
   */
  handleMouseMove(x, y) {
    this.hoveredButton = null;

    for (const button of this.buttons) {
      if (this.isPointInButton(x, y, button)) {
        this.hoveredButton = button.id;
        break;
      }
    }
  }

  /**
   * Check if a point is inside a button
   * @param {number} x - Point X
   * @param {number} y - Point Y
   * @param {Object} button - Button to check
   * @returns {boolean} True if point is inside button
   */
  isPointInButton(x, y, button) {
    return (
      x >= button.x &&
      x <= button.x + button.width &&
      y >= button.y &&
      y <= button.y + button.height
    );
  }
}
