const path = pathfindingSystem.calculatePath(
  hero.position,
  tower.position,
  level.obstacles
);
hero.setPath(path);
````

## Implementation Notes
- Grid resolution: 10px per cell (trade-off between accuracy and performance)
- Heuristic: Euclidean distance (works well for open maps)
- Performance: ~1ms for typical 800x600 map
- Limitation: Does not support dynamic obstacles (moving units)

## Testing
- Test Cases:
  - Straight line path (no obstacles)
  - Path around single obstacle
  - Path through maze
  - No valid path (should return null)
  - Performance test (1000 path calculations)

## Future Improvements
- Dynamic obstacle avoidance (heroes avoid each other)
- Hierarchical pathfinding for larger maps
- Flow fields for swarm movement

---
**Author**: Game Logic Agent  
**Last Updated**: 2025-11-02
````

---

## 5. Testing Requirements

### Testing Philosophy
- **Test behavior, not implementation**: Tests should verify what code does, not how
- **Test coverage goal**: 80%+ for game logic, 60%+ overall
- **Fast tests**: Unit tests should run in <1 second total
- **Reliable tests**: No flaky tests - if it fails, it's a real issue

### Test Organization
````
tests/
├── unit/                    # Fast, isolated tests
│   ├── systems/
│   │   ├── CombatSystem.test.js
│   │   └── PathfindingSystem.test.js
│   ├── entities/
│   │   └── Hero.test.js
│   └── utils/
│       └── math.test.js
├── integration/             # System interaction tests
│   ├── spawnAndMove.test.js
│   └── combatFlow.test.js
└── e2e/                    # Full user flow tests
    ├── completeLevel.test.js
    └── gameFlow.test.js
````

### Unit Test Standards
````javascript
import { describe, it, expect, beforeEach } from 'vitest';
import { CombatSystem } from '../src/systems/CombatSystem.js';

describe('CombatSystem', () => {
  let combatSystem;
  let mockHero;
  let mockTower;

  beforeEach(() => {
    // Setup runs before each test
    combatSystem = new CombatSystem();
    mockHero = { id: '1', health: 100, damage: 20 };
    mockTower = { id: '2', health: 500, damage: 40 };
  });

  it('should deal damage to target', () => {
    combatSystem.attack(mockHero, mockTower);
    expect(mockTower.health).toBe(480);
  });

  it('should apply armor reduction', () => {
    mockTower.armor = 50; // 50% damage reduction
    combatSystem.attack(mockHero, mockTower);
    expect(mockTower.health).toBe(490); // 20 damage * 0.5 = 10
  });

  it('should not deal negative damage', () => {
    mockHero.damage = -10;
    combatSystem.attack(mockHero, mockTower);
    expect(mockTower.health).toBe(500); // No change
  });
});
````

### Test Coverage Requirements

**Must Test**:
- All public methods in core systems
- Edge cases (zero, negative, max values)
- Error conditions
- State transitions

**Can Skip**:
- Simple getters/setters
- Trivial utility functions
- UI rendering (test logic, not pixels)

### Testing Checklist
- [ ] Unit tests for game logic (>80% coverage)
- [ ] Integration tests for system interactions
- [ ] E2E test for winning a level
- [ ] E2E test for losing a level
- [ ] Performance test (FPS stable at 60)
- [ ] Manual playtest of all levels

---

## 6. Version Control Standards

### Git Workflow

#### Branch Strategy
````
main                    # Production-ready code
├── develop            # Integration branch (not implemented yet)
└── agent/*            # Agent-specific branches
    ├── agent/architecture
    ├── agent/game-logic
    ├── agent/frontend
    └── agent/devops
````

**For this project**: Agents can commit directly to `main` since we're coordinating through META files. In a real project, use feature branches.

#### Commit Message Format
````
[Agent] Brief description

Optional longer explanation of what changed and why.

Refs: #TODO-item (if applicable)
````

**Examples**:
````
[Architecture] Set up project structure and build configuration

[Game Logic] Implement pathfinding system with A* algorithm

[Frontend] Add health bars to entity rendering

[Content] Define unit stats for knight, rogue, and cleric

[QA] Add unit tests for combat system
````

#### Commit Frequency
- **Commit often**: After completing a logical unit of work
- **Atomic commits**: Each commit should be self-contained
- **Working state**: Code should compile/run after each commit

### File Change Tracking

#### When You Modify Files
Update `PROGRESS.md` with:
````markdown
### 2025-11-02 - [Agent Name] - [What Changed]
**Files Modified**:
- `src/systems/CombatSystem.js` - Implemented armor reduction
- `src/entities/Hero.js` - Added armor property
- `tests/unit/systems/CombatSystem.test.js` - Added armor tests

**Reasoning**: Game design requires armor to reduce incoming damage

**Impact**: Game Logic and Content agents can now use armor stats
````

---

## 7. Code Review Standards

### Self-Review Checklist

Before marking work as complete, check:

#### Functionality
- [ ] Code works as intended
- [ ] Edge cases handled
- [ ] Errors handled gracefully
- [ ] No console errors or warnings

#### Code Quality
- [ ] Follows naming conventions
- [ ] No code duplication (DRY)
- [ ] Functions are small and focused
- [ ] Complex logic is commented
- [ ] No commented-out code
- [ ] No debugging logs left in

#### Documentation
- [ ] Co-located `_META.md` created for complex components
- [ ] Public functions have JSDoc comments
- [ ] `PROGRESS.md` updated
- [ ] `TODO.md` updated
- [ ] `TECHNICAL.md` updated if interfaces changed

#### Testing
- [ ] Unit tests written
- [ ] Tests pass
- [ ] Coverage meets requirements
- [ ] Manual testing completed

#### Integration
- [ ] Interfaces match `TECHNICAL.md` specifications
- [ ] Events emitted/consumed correctly
- [ ] No breaking changes to other agents' work
- [ ] Dependencies available as expected

### Cross-Agent Review

If your work affects another agent:
1. Note the impact in `PROGRESS.md`
2. Verify interface contracts are met
3. Provide usage examples in documentation

---

## 8. Performance Standards

### Target Metrics
- **Frame Rate**: Solid 60 FPS
- **Load Time**: < 3 seconds for game start
- **Bundle Size**: < 2 MB
- **Memory**: < 100 MB during gameplay

### Performance Budget
- **Game Loop**: < 10ms per frame (allows 6ms for rendering)
- **Pathfinding**: < 5ms per path calculation
- **Rendering**: < 6ms per frame
- **Event Processing**: < 1ms per frame

### Optimization Rules
1. **Measure first**: Profile before optimizing
2. **Optimize hotspots**: Focus on code that runs every frame
3. **Cache when possible**: Store expensive calculations
4. **Lazy load**: Load assets on demand when possible

---

## 9. Security Standards

### Input Validation
````javascript
// Always validate user input
function spawnHero(type, position) {
  // Validate type
  const validTypes = ['knight', 'rogue', 'cleric'];
  if (!validTypes.includes(type)) {
    throw new Error(`Invalid hero type: ${type}`);
  }
  
  // Validate position
  if (!position || typeof position.x !== 'number' || typeof position.y !== 'number') {
    throw new Error('Invalid position');
  }
  
  // Implementation
}
````

### Data Sanitization
- Never use `eval()`
- Sanitize data from JSON files
- Validate level data before loading
- Use `textContent` instead of `innerHTML` when possible

### Content Security Policy
````javascript
// DevOps Agent: Configure in HTML
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';">
````

---

## 10. Asset Management

### File Naming
- **Images**: `lowercase-with-dashes.png`
- **Audio**: `lowercase-with-dashes.mp3`
- **Example**: `knight-walk-sprite.png`, `sword-hit.mp3`

### Asset Organization
````
public/assets/
├── images/
│   ├── heroes/
│   ├── towers/
│   ├── effects/
│   └── ui/
├── audio/
│   ├── sfx/
│   └── music/
└── fonts/
````

### Asset Size Limits
- **Images**: < 100 KB each
- **Audio**: < 500 KB each
- **Total Assets**: < 1.5 MB

---

## 11. Accessibility Standards

### Keyboard Controls
- Space: Pause/Resume
- R: Restart level
- ESC: Return to menu
- 1-5: Select unit types (hotkeys)

### Visual Accessibility
- Minimum font size: 14px
- Color contrast ratio: 4.5:1 minimum
- No information conveyed by color alone

### Screen Reader Support (Future)
- ARIA labels for buttons
- Alt text for images
- Semantic HTML

---

## 12. Quality Gates

### Before Committing Code
- [ ] Code compiles/runs without errors
- [ ] Self-review checklist completed
- [ ] Tests written and passing
- [ ] Documentation updated

### Before Marking Task Complete
- [ ] Feature works as designed
- [ ] Integrated with dependent systems
- [ ] `PROGRESS.md` updated with completion
- [ ] Next agent notified if needed

### Before Deployment
- [ ] All tests passing
- [ ] Performance benchmarks met
- [ ] No console errors
- [ ] Playtested successfully
- [ ] Documentation complete

---

## 13. Emergency Procedures

### If You Break the Build
1. Fix immediately (highest priority)
2. If fix takes >30 minutes, revert your commit
3. Document in `PROGRESS.md` what happened and how it was resolved

### If You're Blocked
1. Document blocker in `TODO.md`
2. Note dependencies in `PROGRESS.md`
3. Work on non-blocked tasks
4. Communicate with blocking agent

### If Requirements Are Unclear
1. Check `GAME_DESIGN.md` and `TECHNICAL.md`
2. Make reasonable assumption and document it in `PROGRESS.md`
3. Flag for review: "⚠️ NEEDS REVIEW: [assumption]"

---

## Change Log

**2025-11-02**: Initial regulations document created
- Defined agent coordination protocols
- Established coding standards
- Documented co-located documentation principle
- Set testing requirements
- Defined version control standards

---

**Document Owner**: All Agents (Collective Responsibility)  
**Last Updated**: 2025-11-02  
**Status**: Active - All agents must follow these regulations