/**
 * @fileoverview A* pathfinding system for hero navigation
 * @module systems/PathfindingSystem
 */

import { CollisionSystem } from './CollisionSystem.js';

/**
 * Pathfinding system using A* algorithm
 */
export class PathfindingSystem {
  /**
   * @param {number} gridResolution - Grid cell size in pixels (default: 10)
   */
  constructor(gridResolution = 10) {
    this.gridResolution = gridResolution;
    this.pathCache = new Map();
  }

  /**
   * Calculate path from start to goal using A* algorithm
   * @param {Object} start - Start position {x, y}
   * @param {Object} goal - Goal position {x, y}
   * @param {Object[]} obstacles - Array of obstacles (not implemented in MVP)
   * @param {number} mapWidth - Map width
   * @param {number} mapHeight - Map height
   * @returns {Object[]|null} Array of waypoint positions or null if no path
   */
  calculatePath(start, goal, obstacles = [], mapWidth = 800, mapHeight = 600) {
    // For MVP: Simple straight-line path since we have no obstacles
    // This can be enhanced later with full A* implementation

    // Check cache first
    const cacheKey = this.getCacheKey(start, goal);
    if (this.pathCache.has(cacheKey)) {
      return this.pathCache.get(cacheKey);
    }

    // Simple path: just go straight to the goal
    const path = this.createStraightPath(start, goal);

    // Cache the path
    this.pathCache.set(cacheKey, path);

    return path;
  }

  /**
   * Create a straight-line path with waypoints
   * @param {Object} start - Start position {x, y}
   * @param {Object} goal - Goal position {x, y}
   * @returns {Object[]} Array of waypoint positions
   */
  createStraightPath(start, goal) {
    const path = [];
    const distance = CollisionSystem.distance(start, goal);
    const waypointInterval = 50; // Create waypoint every 50 pixels

    if (distance <= waypointInterval) {
      // Short distance, just go directly
      return [{ ...goal }];
    }

    // Create waypoints along the path
    const direction = CollisionSystem.getDirection(start, goal);
    const numWaypoints = Math.ceil(distance / waypointInterval);

    for (let i = 1; i <= numWaypoints; i++) {
      const t = i / numWaypoints;
      path.push({
        x: start.x + (goal.x - start.x) * t,
        y: start.y + (goal.y - start.y) * t,
      });
    }

    return path;
  }

  /**
   * Calculate path using full A* algorithm (for future obstacle support)
   * @param {Object} start - Start position {x, y}
   * @param {Object} goal - Goal position {x, y}
   * @param {Object[]} obstacles - Array of obstacles
   * @param {number} mapWidth - Map width
   * @param {number} mapHeight - Map height
   * @returns {Object[]|null} Array of waypoint positions or null
   */
  calculatePathAStar(start, goal, obstacles, mapWidth, mapHeight) {
    // Convert world coordinates to grid coordinates
    const startNode = this.worldToGrid(start);
    const goalNode = this.worldToGrid(goal);

    // Initialize open and closed sets
    const openSet = [startNode];
    const closedSet = new Set();
    const cameFrom = new Map();

    // Initialize scores
    const gScore = new Map();
    const fScore = new Map();

    const startKey = this.nodeKey(startNode);
    gScore.set(startKey, 0);
    fScore.set(startKey, this.heuristic(startNode, goalNode));

    while (openSet.length > 0) {
      // Get node with lowest fScore
      let current = openSet[0];
      let currentKey = this.nodeKey(current);
      let lowestFScore = fScore.get(currentKey) || Infinity;

      for (let i = 1; i < openSet.length; i++) {
        const nodeKey = this.nodeKey(openSet[i]);
        const score = fScore.get(nodeKey) || Infinity;
        if (score < lowestFScore) {
          current = openSet[i];
          currentKey = nodeKey;
          lowestFScore = score;
        }
      }

      // Check if we reached the goal
      if (current.x === goalNode.x && current.y === goalNode.y) {
        return this.reconstructPath(cameFrom, current);
      }

      // Move current from open to closed
      openSet.splice(openSet.indexOf(current), 1);
      closedSet.add(currentKey);

      // Check neighbors
      const neighbors = this.getNeighbors(current, mapWidth, mapHeight);

      for (const neighbor of neighbors) {
        const neighborKey = this.nodeKey(neighbor);

        if (closedSet.has(neighborKey)) {
          continue;
        }

        // Calculate tentative gScore
        const tentativeGScore = (gScore.get(currentKey) || Infinity) + 1;

        // Add neighbor to open set if not already there
        if (!openSet.some((n) => this.nodeKey(n) === neighborKey)) {
          openSet.push(neighbor);
        } else if (tentativeGScore >= (gScore.get(neighborKey) || Infinity)) {
          continue;
        }

        // This path is the best so far
        cameFrom.set(neighborKey, current);
        gScore.set(neighborKey, tentativeGScore);
        fScore.set(neighborKey, tentativeGScore + this.heuristic(neighbor, goalNode));
      }
    }

    // No path found
    return null;
  }

  /**
   * Reconstruct path from A* results
   * @param {Map} cameFrom - Map of node to previous node
   * @param {Object} current - Current node
   * @returns {Object[]} Path as array of positions
   */
  reconstructPath(cameFrom, current) {
    const path = [this.gridToWorld(current)];
    let currentKey = this.nodeKey(current);

    while (cameFrom.has(currentKey)) {
      current = cameFrom.get(currentKey);
      currentKey = this.nodeKey(current);
      path.unshift(this.gridToWorld(current));
    }

    return path;
  }

  /**
   * Get neighboring grid cells
   * @param {Object} node - Grid node {x, y}
   * @param {number} mapWidth - Map width
   * @param {number} mapHeight - Map height
   * @returns {Object[]} Array of neighbor nodes
   */
  getNeighbors(node, mapWidth, mapHeight) {
    const neighbors = [];
    const directions = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
      { x: 1, y: 1 },
      { x: -1, y: -1 },
      { x: 1, y: -1 },
      { x: -1, y: 1 },
    ];

    const maxX = Math.floor(mapWidth / this.gridResolution);
    const maxY = Math.floor(mapHeight / this.gridResolution);

    for (const dir of directions) {
      const neighbor = { x: node.x + dir.x, y: node.y + dir.y };

      if (neighbor.x >= 0 && neighbor.x <= maxX && neighbor.y >= 0 && neighbor.y <= maxY) {
        neighbors.push(neighbor);
      }
    }

    return neighbors;
  }

  /**
   * Heuristic function (Euclidean distance)
   * @param {Object} a - First node {x, y}
   * @param {Object} b - Second node {x, y}
   * @returns {number} Heuristic cost
   */
  heuristic(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Convert world coordinates to grid coordinates
   * @param {Object} pos - World position {x, y}
   * @returns {Object} Grid position {x, y}
   */
  worldToGrid(pos) {
    return {
      x: Math.floor(pos.x / this.gridResolution),
      y: Math.floor(pos.y / this.gridResolution),
    };
  }

  /**
   * Convert grid coordinates to world coordinates
   * @param {Object} node - Grid node {x, y}
   * @returns {Object} World position {x, y}
   */
  gridToWorld(node) {
    return {
      x: node.x * this.gridResolution + this.gridResolution / 2,
      y: node.y * this.gridResolution + this.gridResolution / 2,
    };
  }

  /**
   * Create unique key for grid node
   * @param {Object} node - Grid node {x, y}
   * @returns {string} Unique key
   */
  nodeKey(node) {
    return `${node.x},${node.y}`;
  }

  /**
   * Create cache key for path
   * @param {Object} start - Start position {x, y}
   * @param {Object} goal - Goal position {x, y}
   * @returns {string} Cache key
   */
  getCacheKey(start, goal) {
    return `${Math.floor(start.x / 10)},${Math.floor(start.y / 10)}-${Math.floor(goal.x / 10)},${Math.floor(goal.y / 10)}`;
  }

  /**
   * Clear path cache
   */
  clearCache() {
    this.pathCache.clear();
  }

  /**
   * Get cache size
   * @returns {number} Number of cached paths
   */
  getCacheSize() {
    return this.pathCache.size;
  }
}
