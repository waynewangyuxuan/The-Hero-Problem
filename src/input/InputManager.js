/**
 * @fileoverview Input manager for handling user input
 * @module input/InputManager
 */

/**
 * Manages mouse, keyboard, and touch input
 */
export class InputManager {
  /**
   * @param {HTMLCanvasElement} canvas - Game canvas
   * @param {import('@core/EventBus.js').EventBus} eventBus - Event bus
   */
  constructor(canvas, eventBus) {
    this.canvas = canvas;
    this.eventBus = eventBus;

    // Mouse/touch state
    this.mouseX = 0;
    this.mouseY = 0;
    this.isMouseDown = false;

    // Keyboard state
    this.keys = new Map();

    // Bind event handlers
    this.handleMouseMove = this.handleMouseMove.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleMouseUp = this.handleMouseUp.bind(this);
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);

    this.setupListeners();
  }

  /**
   * Setup event listeners
   */
  setupListeners() {
    // Mouse events
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('mouseup', this.handleMouseUp);

    // Keyboard events
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    // Touch events (for mobile support)
    this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
    this.canvas.addEventListener('touchmove', this.handleTouchMove.bind(this));
    this.canvas.addEventListener('touchend', this.handleTouchEnd.bind(this));
  }

  /**
   * Handle mouse move
   * @param {MouseEvent} event - Mouse event
   */
  handleMouseMove(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = event.clientX - rect.left;
    this.mouseY = event.clientY - rect.top;

    // Emit mousemove event for UI components
    this.eventBus.emit('input.mousemove', { x: this.mouseX, y: this.mouseY });
  }

  /**
   * Handle mouse down
   * @param {MouseEvent} event - Mouse event
   */
  handleMouseDown(event) {
    event.preventDefault();
    this.isMouseDown = true;

    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.eventBus.emit('input.click', { x, y, button: event.button });
  }

  /**
   * Handle mouse up
   * @param {MouseEvent} event - Mouse event
   */
  handleMouseUp(event) {
    event.preventDefault();
    this.isMouseDown = false;
  }

  /**
   * Handle key down
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyDown(event) {
    if (this.keys.get(event.code)) {
      return; // Already pressed
    }

    this.keys.set(event.code, true);
    this.eventBus.emit('input.keydown', { code: event.code, key: event.key });

    // Handle specific game keys
    switch (event.code) {
    case 'Space':
      event.preventDefault();
      this.eventBus.emit('ui.pauseToggled');
      break;
    case 'KeyR':
      this.eventBus.emit('game.restart');
      break;
    case 'Escape':
      this.eventBus.emit('ui.pauseToggled');
      break;
    default:
      break;
    }
  }

  /**
   * Handle key up
   * @param {KeyboardEvent} event - Keyboard event
   */
  handleKeyUp(event) {
    this.keys.set(event.code, false);
    this.eventBus.emit('input.keyup', { code: event.code, key: event.key });
  }

  /**
   * Handle touch start
   * @param {TouchEvent} event - Touch event
   */
  handleTouchStart(event) {
    event.preventDefault();
    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    this.mouseX = x;
    this.mouseY = y;
    this.isMouseDown = true;

    this.eventBus.emit('input.click', { x, y, button: 0 });
  }

  /**
   * Handle touch move
   * @param {TouchEvent} event - Touch event
   */
  handleTouchMove(event) {
    event.preventDefault();
    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    this.mouseX = touch.clientX - rect.left;
    this.mouseY = touch.clientY - rect.top;

    // Emit mousemove event for UI components
    this.eventBus.emit('input.mousemove', { x: this.mouseX, y: this.mouseY });
  }

  /**
   * Handle touch end
   * @param {TouchEvent} event - Touch event
   */
  handleTouchEnd(event) {
    event.preventDefault();
    this.isMouseDown = false;
  }

  /**
   * Check if a key is currently pressed
   * @param {string} code - Key code
   * @returns {boolean} True if pressed
   */
  isKeyPressed(code) {
    return this.keys.get(code) || false;
  }

  /**
   * Get current mouse position
   * @returns {{x: number, y: number}} Mouse position
   */
  getMousePosition() {
    return { x: this.mouseX, y: this.mouseY };
  }

  /**
   * Cleanup event listeners
   */
  destroy() {
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    this.canvas.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }
}
