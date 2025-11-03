/**
 * @fileoverview Pause menu overlay component
 * @module ui/PauseMenu
 */

/**
 * Pause menu overlay with resume and quit options
 */
export class PauseMenu {
  /**
   * @param {HTMLCanvasElement} canvas - Game canvas
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(canvas, ctx, eventBus) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.eventBus = eventBus;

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
    const buttonWidth = 180;
    const buttonHeight = 50;
    const buttonSpacing = 15;
    const startY = 280;

    // Center buttons
    const centerX = this.canvas.width / 2;

    this.buttons = [
      {
        id: 'resume',
        text: 'RESUME',
        hotkey: '[SPACE]',
        x: centerX - buttonWidth / 2,
        y: startY,
        width: buttonWidth,
        height: buttonHeight,
      },
      {
        id: 'restart',
        text: 'RESTART LEVEL',
        hotkey: '[R]',
        x: centerX - buttonWidth / 2,
        y: startY + buttonHeight + buttonSpacing,
        width: buttonWidth,
        height: buttonHeight,
      },
      {
        id: 'menu',
        text: 'QUIT TO MENU',
        hotkey: '[ESC]',
        x: centerX - buttonWidth / 2,
        y: startY + (buttonHeight + buttonSpacing) * 2,
        width: buttonWidth,
        height: buttonHeight,
      },
    ];
  }

  /**
   * Render the pause menu
   */
  render() {
    this.ctx.save();

    // Semi-transparent background overlay
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Pause title
    this.renderTitle();

    // Buttons
    this.renderButtons();

    this.ctx.restore();
  }

  /**
   * Render pause title
   */
  renderTitle() {
    this.ctx.save();

    // Title shadow
    this.ctx.font = 'bold 56px sans-serif';
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('PAUSED', this.canvas.width / 2 + 2, 182);

    // Title
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText('PAUSED', this.canvas.width / 2, 180);

    this.ctx.restore();
  }

  /**
   * Render buttons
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
    let bgColor;
    if (button.id === 'resume') {
      bgColor = isHovered ? '#4ade80' : '#3abb6e';
    } else if (button.id === 'restart') {
      bgColor = isHovered ? '#fbbf24' : '#f59e0b';
    } else {
      bgColor = isHovered ? '#f87171' : '#ef4444';
    }

    this.ctx.fillStyle = bgColor;
    this.ctx.fillRect(button.x, button.y, button.width, button.height);

    // Button border
    this.ctx.strokeStyle = isHovered ? '#fff' : '#ddd';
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
        if (button.id === 'resume') {
          this.eventBus.emit('ui.pauseToggled');
        } else if (button.id === 'restart') {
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
