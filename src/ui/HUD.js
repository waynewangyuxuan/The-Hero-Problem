/**
 * @fileoverview Heads-up display component for gameplay
 * @module ui/HUD
 */

import { HERO_TYPES, CONFIG } from '../config.js';

/**
 * HUD component that displays budget, hero buttons, and statistics
 */
export class HUD {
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
    this.budget = 0;
    this.statistics = {
      heroesSpawned: 0,
      heroesDied: 0,
      damageDealt: 0,
      timeElapsed: 0,
    };
    this.selectedUnit = null;
    this.spawnCooldowns = {
      knight: 0,
      rogue: 0,
      cleric: 0,
    };

    // Unit data (will be loaded from units.json in future)
    this.unitData = {
      knight: {
        name: 'Knight',
        cost: 150,
        icon: 'K',
        color: '#60a5fa', // blue
        description: 'Tank - High HP, Armor',
      },
      rogue: {
        name: 'Rogue',
        cost: 50,
        icon: 'R',
        color: '#4ade80', // green
        description: 'Speedster - Fast, Cheap',
      },
      cleric: {
        name: 'Cleric',
        cost: 200,
        icon: 'C',
        color: '#fbbf24', // yellow
        description: 'Healer - Sustain, Support',
      },
    };

    // Layout
    this.heroButtons = [];
    this.calculateLayout();

    // Mouse hover state
    this.hoveredButton = null;
  }

  /**
   * Calculate layout positions for UI elements
   */
  calculateLayout() {
    const buttonWidth = 80;
    const buttonHeight = 100;
    const buttonSpacing = 10;
    const buttonY = 10;

    // Center the hero buttons at top
    const totalButtonsWidth = (buttonWidth * 3) + (buttonSpacing * 2);
    const startX = (this.canvas.width - totalButtonsWidth) / 2;

    // Create button hitboxes
    this.heroButtons = [
      {
        type: HERO_TYPES.KNIGHT,
        x: startX,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
      },
      {
        type: HERO_TYPES.ROGUE,
        x: startX + buttonWidth + buttonSpacing,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
      },
      {
        type: HERO_TYPES.CLERIC,
        x: startX + (buttonWidth + buttonSpacing) * 2,
        y: buttonY,
        width: buttonWidth,
        height: buttonHeight,
      },
    ];
  }

  /**
   * Update HUD state
   * @param {number} budget - Current budget
   * @param {Object} statistics - Game statistics
   * @param {string} selectedUnit - Currently selected unit type
   * @param {Object} spawnCooldowns - Spawn cooldowns for each unit
   * @param {number} deltaTime - Time since last update
   */
  update(budget, statistics, selectedUnit, spawnCooldowns, deltaTime) {
    this.budget = budget;
    this.statistics = statistics;
    this.selectedUnit = selectedUnit;

    // Update cooldowns
    for (const type in this.spawnCooldowns) {
      if (spawnCooldowns[type] > 0) {
        this.spawnCooldowns[type] = spawnCooldowns[type];
      } else {
        this.spawnCooldowns[type] = 0;
      }
    }
  }

  /**
   * Render the HUD
   */
  render() {
    this.renderBudget();
    this.renderHeroButtons();
    this.renderStatistics();
  }

  /**
   * Render budget display
   */
  renderBudget() {
    this.ctx.save();

    // Budget background
    const budgetX = 20;
    const budgetY = 20;
    const budgetWidth = 150;
    const budgetHeight = 50;

    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(budgetX, budgetY, budgetWidth, budgetHeight);

    // Budget border
    this.ctx.strokeStyle = '#fbbf24';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(budgetX, budgetY, budgetWidth, budgetHeight);

    // Budget text
    this.ctx.font = 'bold 24px sans-serif';
    this.ctx.fillStyle = '#fbbf24';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(`${this.budget} G`, budgetX + budgetWidth / 2, budgetY + budgetHeight / 2);

    this.ctx.restore();
  }

  /**
   * Render hero selection buttons
   */
  renderHeroButtons() {
    for (const button of this.heroButtons) {
      this.renderHeroButton(button);
    }
  }

  /**
   * Render a single hero button
   * @param {Object} button - Button data
   */
  renderHeroButton(button) {
    const unitInfo = this.unitData[button.type];
    const isSelected = this.selectedUnit === button.type;
    const isHovered = this.hoveredButton === button.type;
    const isOnCooldown = this.spawnCooldowns[button.type] > 0;
    const canAfford = this.budget >= unitInfo.cost;

    this.ctx.save();

    // Button background
    if (isSelected) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    } else if (isHovered) {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    } else {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    }
    this.ctx.fillRect(button.x, button.y, button.width, button.height);

    // Button border
    if (isSelected) {
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 3;
    } else {
      this.ctx.strokeStyle = unitInfo.color;
      this.ctx.lineWidth = 2;
    }
    this.ctx.strokeRect(button.x, button.y, button.width, button.height);

    // Icon (large letter placeholder for sprite)
    this.ctx.font = 'bold 36px sans-serif';
    this.ctx.fillStyle = canAfford && !isOnCooldown ? unitInfo.color : '#666';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(unitInfo.icon, button.x + button.width / 2, button.y + 30);

    // Unit name
    this.ctx.font = 'bold 12px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.fillText(unitInfo.name, button.x + button.width / 2, button.y + 60);

    // Cost
    this.ctx.font = '10px sans-serif';
    this.ctx.fillStyle = canAfford ? '#fbbf24' : '#f87171';
    this.ctx.fillText(`${unitInfo.cost}G`, button.x + button.width / 2, button.y + 75);

    // Cooldown overlay
    if (isOnCooldown) {
      const cooldownPercent = this.spawnCooldowns[button.type] / CONFIG.SPAWN[`COOLDOWN_${button.type.toUpperCase()}`];
      const overlayHeight = button.height * cooldownPercent;

      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      this.ctx.fillRect(button.x, button.y, button.width, overlayHeight);

      // Cooldown timer text
      this.ctx.font = 'bold 16px sans-serif';
      this.ctx.fillStyle = '#fff';
      this.ctx.fillText(
        this.spawnCooldowns[button.type].toFixed(1),
        button.x + button.width / 2,
        button.y + button.height / 2
      );
    }

    // Hotkey hint
    this.ctx.font = '10px sans-serif';
    this.ctx.fillStyle = '#aaa';
    this.ctx.fillText(
      `[${button.type[0].toUpperCase()}]`,
      button.x + button.width / 2,
      button.y + button.height - 5
    );

    this.ctx.restore();
  }

  /**
   * Render statistics panel
   */
  renderStatistics() {
    this.ctx.save();

    const statsX = this.canvas.width - 160;
    const statsY = 20;
    const lineHeight = 20;

    // Semi-transparent background
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    this.ctx.fillRect(statsX - 10, statsY - 5, 150, 90);

    // Statistics text
    this.ctx.font = '14px sans-serif';
    this.ctx.fillStyle = '#fff';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'top';

    let y = statsY;
    this.ctx.fillText(`Heroes: ${this.statistics.heroesSpawned}`, statsX, y);
    y += lineHeight;
    this.ctx.fillText(`Deaths: ${this.statistics.heroesDied}`, statsX, y);
    y += lineHeight;
    this.ctx.fillText(`Damage: ${Math.floor(this.statistics.damageDealt)}`, statsX, y);
    y += lineHeight;
    this.ctx.fillText(`Time: ${this.statistics.timeElapsed.toFixed(1)}s`, statsX, y);

    this.ctx.restore();
  }

  /**
   * Handle click events
   * @param {number} x - Click X position
   * @param {number} y - Click Y position
   * @returns {boolean} True if click was handled
   */
  handleClick(x, y) {
    // Check hero button clicks
    for (const button of this.heroButtons) {
      if (this.isPointInButton(x, y, button)) {
        const unitInfo = this.unitData[button.type];
        const canAfford = this.budget >= unitInfo.cost;
        const isOnCooldown = this.spawnCooldowns[button.type] > 0;

        if (canAfford && !isOnCooldown) {
          this.eventBus.emit('ui.unitSelected', { unitType: button.type });
          return true;
        }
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

    for (const button of this.heroButtons) {
      if (this.isPointInButton(x, y, button)) {
        this.hoveredButton = button.type;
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

  /**
   * Get tooltip text for hovered element
   * @returns {string|null} Tooltip text or null
   */
  getTooltip() {
    if (this.hoveredButton) {
      const unitInfo = this.unitData[this.hoveredButton];
      return unitInfo.description;
    }
    return null;
  }
}
