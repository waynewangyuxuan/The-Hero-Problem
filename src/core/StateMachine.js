/**
 * @fileoverview State machine for game state management
 * @module core/StateMachine
 */

/**
 * Simple state machine for managing game states
 */
export class StateMachine {
  /**
   * @param {string} initialState - Initial state
   */
  constructor(initialState) {
    this.currentState = initialState;
    this.previousState = null;
    this.stateHistory = [initialState];

    /** @type {Map<string, Function>} */
    this.onEnterCallbacks = new Map();

    /** @type {Map<string, Function>} */
    this.onExitCallbacks = new Map();

    /** @type {Map<string, Set<string>>} */
    this.validTransitions = new Map();
  }

  /**
   * Get current state
   * @returns {string} Current state
   */
  getCurrentState() {
    return this.currentState;
  }

  /**
   * Get previous state
   * @returns {string|null} Previous state
   */
  getPreviousState() {
    return this.previousState;
  }

  /**
   * Check if currently in a specific state
   * @param {string} state - State to check
   * @returns {boolean} True if in that state
   */
  isInState(state) {
    return this.currentState === state;
  }

  /**
   * Register a valid state transition
   * @param {string} fromState - Starting state
   * @param {string} toState - Target state
   */
  registerTransition(fromState, toState) {
    if (!this.validTransitions.has(fromState)) {
      this.validTransitions.set(fromState, new Set());
    }
    this.validTransitions.get(fromState).add(toState);
  }

  /**
   * Check if a transition is valid
   * @param {string} fromState - Starting state
   * @param {string} toState - Target state
   * @returns {boolean} True if transition is allowed
   */
  canTransition(fromState, toState) {
    // If no transitions registered, allow all transitions
    if (this.validTransitions.size === 0) {
      return true;
    }

    const allowedTransitions = this.validTransitions.get(fromState);
    return allowedTransitions ? allowedTransitions.has(toState) : false;
  }

  /**
   * Transition to a new state
   * @param {string} newState - State to transition to
   * @returns {boolean} True if transition succeeded
   */
  transitionTo(newState) {
    if (this.currentState === newState) {
      return false;
    }

    if (!this.canTransition(this.currentState, newState)) {
      console.warn(`Invalid transition from ${this.currentState} to ${newState}`);
      return false;
    }

    // Call exit callback for current state
    const exitCallback = this.onExitCallbacks.get(this.currentState);
    if (exitCallback) {
      exitCallback(this.currentState, newState);
    }

    // Update state
    this.previousState = this.currentState;
    this.currentState = newState;
    this.stateHistory.push(newState);

    // Call enter callback for new state
    const enterCallback = this.onEnterCallbacks.get(newState);
    if (enterCallback) {
      enterCallback(newState, this.previousState);
    }

    return true;
  }

  /**
   * Register callback for entering a state
   * @param {string} state - State name
   * @param {Function} callback - Callback function
   */
  onEnter(state, callback) {
    this.onEnterCallbacks.set(state, callback);
  }

  /**
   * Register callback for exiting a state
   * @param {string} state - State name
   * @param {Function} callback - Callback function
   */
  onExit(state, callback) {
    this.onExitCallbacks.set(state, callback);
  }

  /**
   * Get state history
   * @returns {string[]} Array of states in order
   */
  getHistory() {
    return [...this.stateHistory];
  }

  /**
   * Reset state machine to initial state
   * @param {string} initialState - State to reset to
   */
  reset(initialState) {
    this.currentState = initialState;
    this.previousState = null;
    this.stateHistory = [initialState];
  }
}
