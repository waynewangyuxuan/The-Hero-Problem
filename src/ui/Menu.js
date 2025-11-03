/**
 * @fileoverview Main menu screen component
 * @module ui/Menu
 */

/**
 * Main menu screen with level selection and start button
 */
export class Menu {
  /**
   * @param {HTMLCanvasElement} canvas - Game canvas
   * @param {CanvasRenderingContext2D} ctx - Canvas context
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(canvas, ctx, eventBus) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.eventBus = eventBus;

    // Available levels (will be loaded from levels.json in future)
    this.levels = [
      { id: 1, name: 'The Awakening', unlocked: true },
      { id: 2, name: 'Strength in Numbers', unlocked: true },
      { id: 3, name: 'Sustain the Push', unlocked: true },
    ];

    // State
    this.selectedLevel = 1;
    this.hoveredLevel = null;
    this.hoveredButton = null;

    // Layout
    this.levelButtons = [];
    this.startButton = null;
    this.calculateLayout();
  }

  /**
   * Calculate layout positions for menu elements
   */
  calculateLayout() {
    const levelButtonWidth = 200;
    const levelButtonHeight = 60;
    const levelButtonSpacing = 15;
    const startY = 280;

    // Center level buttons
    const startX = (this.canvas.width - levelButtonWidth) / 2;

    // Create level button hitboxes
    this.levelButtons = this.levels.map((level, index) => ({
      id: level.id,
      name: level.name,
      unlocked: level.unlocked,
      x: startX,
      y: startY + (levelButtonHeight + levelButtonSpacing) * index,
      width: levelButtonWidth,
      height: levelButtonHeight,
    }));

    // Start button
    const startButtonY = startY + (levelButtonHeight + levelButtonSpacing) * this.levels.length + 20;
    this.startButton = {
      x: (this.canvas.width - 150) / 2,
      y: startButtonY,
      width: 150,
      height: 50,
    };
  }

  /**
   * Render the menu
   */
  render() {
    this.ctx.save();

    // Background gradient
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    gradient.addColorStop(0, '#1a1a2e');
    gradient.addColorStop(1, '#0f0f1e');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Title
    this.renderTitle();

    // Level selection
    this.renderLevelButtons();

    // Start button
    this.renderStartButton();

    // Instructions
    this.renderInstructions();

    this.ctx.restore();
  }

  /**
   * Render game title
   */
  renderTitle() {
    this.ctx.save();

    // Main title
    this.ctx.font = 'bold 48px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText('Hero Rush', this.canvas.width / 2, 80);

    // Subtitle
    this.ctx.font = 'italic 24px sans-serif';
    this.ctx.fillStyle = '#aaa';
    this.ctx.fillText('Tower\'s Last Stand', this.canvas.width / 2, 140);

    // Tagline
    this.ctx.font = '16px sans-serif';
    this.ctx.fillStyle = '#666';
    this.ctx.fillText('You control the heroes. Overwhelm the defenses.', this.canvas.width / 2, 180);

    this.ctx.restore();
  }

  /**
   * Render level selection buttons
   */
  renderLevelButtons() {
    this.ctx.save();

    // Section title
    this.ctx.font = 'bold 18px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';
    this.ctx.fillText('Select Level', this.canvas.width / 2, 240);

    // Level buttons
    for (const button of this.levelButtons) {
      this.renderLevelButton(button);
    }

    this.ctx.restore();
  }

  /**
   * Render a single level button
   * @param {Object} button - Level button data
   */
  renderLevelButton(button) {
    const isSelected = this.selectedLevel === button.id;
    const isHovered = this.hoveredLevel === button.id;
    const isUnlocked = button.unlocked;

    this.ctx.save();

    // Button background
    if (!isUnlocked) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    } else if (isSelected) {
      this.ctx.fillStyle = 'rgba(74, 222, 128, 0.3)';
    } else if (isHovered) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    } else {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    }
    this.ctx.fillRect(button.x, button.y, button.width, button.height);

    // Button border
    if (isSelected) {
      this.ctx.strokeStyle = '#4ade80';
      this.ctx.lineWidth = 3;
    } else if (isHovered && isUnlocked) {
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 2;
    } else {
      this.ctx.strokeStyle = '#666';
      this.ctx.lineWidth = 1;
    }
    this.ctx.strokeRect(button.x, button.y, button.width, button.height);

    // Level number and name
    this.ctx.font = 'bold 16px sans-serif';
    this.ctx.fillStyle = isUnlocked ? '#fff' : '#666';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(`Level ${button.id}`, button.x + 15, button.y + 20);

    this.ctx.font = '14px sans-serif';
    this.ctx.fillStyle = isUnlocked ? '#aaa' : '#444';
    this.ctx.fillText(button.name, button.x + 15, button.y + 40);

    // Lock icon for locked levels
    if (!isUnlocked) {
      this.ctx.font = 'bold 24px sans-serif';
      this.ctx.fillStyle = '#444';
      this.ctx.textAlign = 'right';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('🔒', button.x + button.width - 15, button.y + button.height / 2);
    }

    this.ctx.restore();
  }

  /**
   * Render start button
   */
  renderStartButton() {
    const button = this.startButton;
    const isHovered = this.hoveredButton === 'start';

    this.ctx.save();

    // Button background
    if (isHovered) {
      this.ctx.fillStyle = '#4ade80';
    } else {
      this.ctx.fillStyle = '#3abb6e';
    }
    this.ctx.fillRect(button.x, button.y, button.width, button.height);

    // Button border
    this.ctx.strokeStyle = '#fff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(button.x, button.y, button.width, button.height);

    // Button text
    this.ctx.font = 'bold 20px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('START', button.x + button.width / 2, button.y + button.height / 2);

    // Hotkey hint
    this.ctx.font = '12px sans-serif';
    this.ctx.fillStyle = '#eee';
    this.ctx.fillText('[SPACE]', button.x + button.width / 2, button.y + button.height + 15);

    this.ctx.restore();
  }

  /**
   * Render instructions
   */
  renderInstructions() {
    this.ctx.save();

    const instructionsY = this.canvas.height - 60;

    this.ctx.font = '14px sans-serif';
    this.ctx.fillStyle = '#888';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'top';

    this.ctx.fillText('Click hero portraits to select, then click spawn point to deploy', this.canvas.width / 2, instructionsY);
    this.ctx.fillText('Space: Pause  |  R: Restart  |  ESC: Menu', this.canvas.width / 2, instructionsY + 20);

    this.ctx.restore();
  }

  /**
   * Handle click events
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   * @returns {boolean} True if click was handled
   */
  handleClick(x, y) {
    // Check level button clicks
    for (const button of this.levelButtons) {
      if (this.isPointInButton(x, y, button) && button.unlocked) {
        this.selectedLevel = button.id;
        return true;
      }
    }

    // Check start button click
    if (this.isPointInButton(x, y, this.startButton)) {
      this.eventBus.emit('menu.startLevel', { levelId: this.selectedLevel });
      return true;
    }

    return false;
  }

  /**
   * Handle mouse move events
   * @param {number} x - Mouse X position
   * @param {number} y - Mouse Y position
   */
  handleMouseMove(x, y) {
    this.hoveredLevel = null;
    this.hoveredButton = null;

    // Check level buttons
    for (const button of this.levelButtons) {
      if (this.isPointInButton(x, y, button) && button.unlocked) {
        this.hoveredLevel = button.id;
        break;
      }
    }

    // Check start button
    if (this.isPointInButton(x, y, this.startButton)) {
      this.hoveredButton = 'start';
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

  /**
   * Get currently selected level
   * @returns {number} Selected level ID
   */
  getSelectedLevel() {
    return this.selectedLevel;
  }
}
