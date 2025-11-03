# Hero Rush: Tower's Last Stand
A reverse tower defense game built with multi-agent coordination.

---

## Quick Start for Agents

### 1. Identify Your Role
Check `META/AGENTS.md` to understand:
- Your responsibilities
- Your deliverables  
- Your dependencies

**Agent Names:**
- `hero-rush-architect` → Architecture Agent
- `frontend-game-agent` → Frontend Agent
- `game-logic-implementer` → Game Logic Agent
- `hero-rush-devops` → DevOps Agent
- `hero-rush-qa` → QA Agent
- `game-content-polisher` → Content & Polish Agent

### 2. Before You Start
Read these files IN ORDER:
1. `META/AGENTS.md` - Your role and responsibilities
2. `META/GAME_DESIGN.md` - What we're building (game mechanics, units, levels)
3. `META/TECHNICAL.md` - How we're building it (architecture, data structures)
4. `META/REGULATION.md` - Development rules and standards
5. `META/TODO.md` - What tasks are assigned to you

### 3. While You Work
**Update these files as you go:**
- `META/PROGRESS.md` - Log what you're doing and decisions you make
- `META/TODO.md` - Check off completed tasks, add new ones
- `META/TECHNICAL.md` - Update if you change interfaces or add systems
- Create `ComponentName_META.md` files for complex components (see REGULATION.md Section 4)

### 4. When You Finish
Update in this order:
1. `META/PROGRESS.md` - Mark completion with date and summary
2. `META/TODO.md` - Check off your tasks
3. `META/TECHNICAL.md` - Document any new interfaces or changes
4. Notify dependent agents in `PROGRESS.md`

---

## Agent Coordination Guide

### hero-rush-architect (Architecture Agent)
**When to use**: Project start, major structural decisions  
**Follow**: `GAME_DESIGN.md`, `TECHNICAL.md`  
**Update**: `TECHNICAL.md`, `PROGRESS.md`, `TODO.md`  
**Deliverables**: Project structure, tech stack, system interfaces

### frontend-game-agent (Frontend Agent)
**When to use**: After Architecture Agent sets up structure  
**Follow**: `TECHNICAL.md` (interfaces), `GAME_DESIGN.md` (UI requirements)  
**Update**: `TECHNICAL.md` (render APIs), `PROGRESS.md`, `TODO.md`  
**Dependencies**: Architecture (structure), Game Logic (state to render)

### game-logic-implementer (Game Logic Agent)
**When to use**: After Architecture Agent, parallel with Frontend  
**Follow**: `TECHNICAL.md` (interfaces), `GAME_DESIGN.md` (mechanics)  
**Update**: `TECHNICAL.md` (game systems), `PROGRESS.md`, `TODO.md`  
**Dependencies**: Architecture (structure), Content (stats and data)

### hero-rush-devops (DevOps Agent)
**When to use**: Early (after Architecture) and end (deployment)  
**Follow**: `TECHNICAL.md` (tech stack), `REGULATION.md` (standards)  
**Update**: `TECHNICAL.md` (build/deploy), `PROGRESS.md`, `TODO.md`  
**Deliverables**: Build tools, CI/CD, deployment

### hero-rush-qa (QA Agent)
**When to use**: After systems are implemented  
**Follow**: `TECHNICAL.md` (what to test), `REGULATION.md` (test standards)  
**Update**: `PROGRESS.md`, `TODO.md`, test documentation  
**Dependencies**: All agents (tests their code)

### game-content-polisher (Content Agent)
**When to use**: After Game Logic implements mechanics  
**Follow**: `GAME_DESIGN.md` (unit/level specs), `TECHNICAL.md` (data formats)  
**Update**: `GAME_DESIGN.md` (balance notes), `PROGRESS.md`, `TODO.md`  
**Deliverables**: `data/units.json`, `data/levels.json`, balance tuning

---

## Critical Rules

1. **Always start by reading your role** in `META/AGENTS.md`
2. **Check dependencies** before starting work
3. **Update PROGRESS.md** frequently (every major decision or completion)
4. **Follow REGULATION.md** for coding standards and co-located documentation
5. **Complex components need `ComponentName_META.md`** in the same directory
6. **Cross-reference META files** - they work together as a system

---

## File Quick Reference

| File | Purpose | Who Updates |
|------|---------|-------------|
| `AGENTS.md` | Agent roles & responsibilities | Read-only |
| `GAME_DESIGN.md` | Game mechanics, units, levels | game-content-polisher |
| `TECHNICAL.md` | Architecture, data structures | hero-rush-architect, game-logic-implementer, frontend-game-agent |
| `REGULATION.md` | Coding standards, processes | Read-only (collective) |
| `PROGRESS.md` | Chronological work log | All agents |
| `TODO.md` | Task tracker | All agents |

---

## Work Sequence
```
1. hero-rush-architect
   └─► Sets up structure, chooses tech stack
   
2. hero-rush-devops
   └─► Configures build tools
   
3. game-logic-implementer + frontend-game-agent (parallel)
   └─► Implement core systems and rendering
   
4. game-content-polisher
   └─► Add unit stats, levels, balance
   
5. hero-rush-qa
   └─► Test everything
   
6. game-content-polisher + hero-rush-devops
   └─► Polish + Deploy
```

---

## Commit Message Format

Use your agent name in commits:
```
[hero-rush-architect] Set up project structure
[game-logic-implementer] Implement pathfinding system
[frontend-game-agent] Add health bars to rendering
[game-content-polisher] Define unit stats
[hero-rush-qa] Add combat system tests
[hero-rush-devops] Configure build pipeline
```

---

## Emergency Contacts

**Blocked?** → Document in `TODO.md`, work on other tasks  
**Breaking change?** → Update `TECHNICAL.md`, notify in `PROGRESS.md`  
**Unclear requirements?** → Check `GAME_DESIGN.md`, document assumptions in `PROGRESS.md`  
**Build broken?** → Fix immediately or revert

---

**Current Project Phase**: Foundation  
**Next Steps**: hero-rush-architect should start by reading META files and making tech stack decisions