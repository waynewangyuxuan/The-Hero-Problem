# Game Design Document
**Hero Rush: Tower's Last Stand**

---

## Core Concept

### High-Level Pitch
You are the villain. The heroes are coming. But this time, YOU control the heroes.

In this reverse tower defense game, players strategically spawn and deploy heroes to overwhelm defensive towers. Success requires understanding unit strengths, managing limited budgets, and finding the right composition to break through increasingly complex defenses.

### Core Gameplay Loop
1. **Observe** - Study the tower layout and defenses
2. **Plan** - Choose which hero types to deploy
3. **Deploy** - Spend budget to spawn heroes
4. **Watch** - Heroes automatically path toward towers
5. **Adapt** - React to how the wave is performing
6. **Victory/Defeat** - Did you destroy the tower or run out of resources?

---

## Game Objectives

### Win Condition
Reduce the tower's HP to zero by sending heroes that reach and attack it.

### Loss Conditions
- Budget depleted AND all heroes eliminated
- (Optional) Time limit exceeded

### Player Goals
- Complete all levels
- Find optimal unit compositions
- Achieve 3-star ratings (stretch goal: budget efficiency, time, no deaths)

---

## Core Mechanics

### Budget System
- Each level grants a starting budget (e.g., 1000 gold)
- Heroes cost gold to spawn
- Budget does NOT regenerate during a level
- Managing budget is the primary strategic challenge
- Leftover budget = higher score/rating

### Wave System
**Single-Wave Per Level** (simplified version):
- Player deploys all units from a starting budget
- Can spawn units continuously until budget depleted
- All units spawn at the same spawn point

**Multi-Wave Per Level** (advanced version - future):
- Multiple waves with budget refreshed between waves
- Must survive all waves to win
- Can save budget between waves for bigger pushes

### Hero Spawning
- Click hero portrait to select type
- Click spawn point to deploy
- Hero immediately enters the battlefield
- Cooldown per hero type (prevent spam)

### Pathfinding
- Heroes automatically path toward the nearest tower
- Use simple A* or straight-line movement
- Heroes navigate around obstacles
- Multiple heroes can occupy same path

### Combat System
**Hero vs Tower**:
- Heroes deal damage when in melee range
- Towers deal damage at range
- Damage is dealt per second or per attack cycle
- Health bars visible for both units and towers

**Special Interactions**:
- Healers heal nearby heroes
- Tanks draw tower aggro
- Speedsters can dodge some attacks (optional)

---

## Unit Design

### Hero Types

#### 1. **Knight (Tank)**
- **Role**: Absorb damage, frontline
- **Stats**:
  - HP: 500
  - Speed: 50 (slow)
  - Damage: 20
  - Cost: 150 gold
  - Range: Melee
- **Special**: High armor (reduces incoming damage by 30%)
- **Use Case**: Lead the charge, protect squishier units

#### 2. **Rogue (Speedster)**
- **Role**: Fast damage dealer, overwhelm with numbers
- **Stats**:
  - HP: 100
  - Speed: 150 (fast)
  - Damage: 15
  - Cost: 50 gold
  - Range: Melee
- **Special**: 20% dodge chance
- **Use Case**: Cheap, fast, swarm tactics

#### 3. **Cleric (Healer)**
- **Role**: Support, sustain
- **Stats**:
  - HP: 200
  - Speed: 80 (medium)
  - Damage: 5
  - Cost: 200 gold
  - Range: Melee
  - Heal Rate: 50 HP/second to nearby allies (radius: 100px)
- **Special**: Heals heroes within range
- **Use Case**: Keep tanks alive, enable sustained pushes

#### 4. **Archer (Ranged DPS)** [Optional - Phase 2]
- **Role**: Ranged damage, safe damage dealing
- **Stats**:
  - HP: 150
  - Speed: 100 (medium)
  - Damage: 30
  - Cost: 120 gold
  - Range: 200px
- **Special**: Attacks from range
- **Use Case**: Deal damage while staying safe behind tanks

#### 5. **Berserker (Glass Cannon)** [Optional - Phase 2]
- **Role**: High risk, high reward
- **Stats**:
  - HP: 80
  - Speed: 120 (fast)
  - Damage: 60
  - Cost: 100 gold
  - Range: Melee
- **Special**: Gains attack speed as HP decreases
- **Use Case**: High damage if it survives

### Tower Types

#### 1. **Arrow Tower (Basic)**
- **Role**: Balanced defense
- **Stats**:
  - HP: 2000
  - Damage: 40
  - Fire Rate: 1 attack/second
  - Range: 300px
- **Targeting**: Closest enemy
- **Use Case**: Standard defense, Level 1-3

#### 2. **Cannon Tower (AOE)** [Phase 2]
- **Role**: Area denial
- **Stats**:
  - HP: 2500
  - Damage: 80 (AOE splash)
  - Fire Rate: 0.5 attacks/second (slow)
  - Range: 250px
  - Splash Radius: 80px
- **Targeting**: Groups of enemies
- **Use Case**: Punishes clustering, counters swarms

#### 3. **Frost Tower (Crowd Control)** [Phase 2]
- **Role**: Slow and control
- **Stats**:
  - HP: 1500
  - Damage: 20
  - Fire Rate: 2 attacks/second
  - Range: 350px
  - Slow: 50% movement speed reduction for 2 seconds
- **Targeting**: Fastest enemy
- **Use Case**: Counters speedsters, exposes them to more damage

#### 4. **Sniper Tower (Focus Fire)** [Phase 2]
- **Role**: Single-target elimination
- **Stats**:
  - HP: 1800
  - Damage: 150
  - Fire Rate: 0.33 attacks/second (very slow)
  - Range: 400px
- **Targeting**: Highest HP enemy
- **Use Case**: Eliminates tanks, forces diverse compositions

---

## Level Design

### Level Philosophy
- **Early Levels (1-3)**: Tutorial, teach mechanics one at a time
- **Mid Levels (4-6)**: Introduce strategic depth, multiple tower types
- **Late Levels (7-10)**: Puzzle-like optimization, require specific strategies

### Level Structure Template
```javascript
{
  id: 1,
  name: "First Stand",
  budget: 1000,
  towers: [
    { type: "arrow", position: {x: 400, y: 300}, hp: 2000 }
  ],
  spawnPoint: { x: 50, y: 300 },
  targetPoint: { x: 750, y: 300 },
  obstacles: [],
  par: { gold: 700, time: 60 } // 3-star requirements
}
```

### Specific Level Designs

#### Level 1: "The Awakening"
- **Goal**: Introduce basic mechanics
- **Budget**: 1000 gold
- **Layout**: Single Arrow Tower, straight path
- **Tutorial**: "Click Knight to select. Click spawn point to deploy."
- **Solution**: 4-5 Knights can tank through
- **Learning**: Basic spawning and movement

#### Level 2: "Strength in Numbers"
- **Goal**: Teach unit variety
- **Budget**: 1000 gold
- **Layout**: Single Arrow Tower, straight path
- **Tutorial**: "Try combining different hero types!"
- **Solution**: Knights tank while Rogues swarm
- **Learning**: Unit synergy

#### Level 3: "Sustain the Push"
- **Goal**: Introduce healers
- **Budget**: 1200 gold
- **Layout**: Single Arrow Tower with higher HP (3000)
- **Tutorial**: "Clerics can keep your heroes alive!"
- **Solution**: 2 Knights + 1 Cleric + Rogues
- **Learning**: Sustain and resource efficiency

#### Level 4: "Divide and Conquer"
- **Goal**: Multiple towers
- **Budget**: 1500 gold
- **Layout**: Two Arrow Towers on opposite sides
- **Challenge**: Must split attention or focus one
- **Solution**: Multiple valid strategies
- **Learning**: Strategic decision-making

#### Level 5: "The Gauntlet"
- **Goal**: Long path with sustained damage
- **Budget**: 2000 gold
- **Layout**: Single powerful tower, long winding path
- **Challenge**: Heroes take sustained damage over time
- **Solution**: Heavy healing or overwhelming force
- **Learning**: Resource management over time

#### Level 6-10: [Content Agent to design]
- Introduce obstacles (rocks, walls)
- Multiple paths to choose from
- Tower combinations requiring specific counters
- Puzzle-like layouts with optimal solutions

---

## Progression & Difficulty Curve

### Difficulty Scaling
- **Levels 1-3**: Budget surplus, forgiving
- **Levels 4-6**: Tighter budgets, requires efficiency
- **Levels 7-10**: Puzzle-like, specific solutions

### Difficulty Variables
- Tower HP scaling
- Tower damage scaling
- Number of towers
- Map complexity
- Budget constraints

### Unlock Progression (Optional - Future)
- Level 1-2: Only Knight and Rogue available
- Level 3: Unlock Cleric
- Level 5: Unlock Archer
- Level 7: Unlock Berserker

---

## Balance Philosophy

### Core Principles
1. **No Single Solution**: Multiple compositions should work for each level
2. **Risk vs Reward**: Expensive units should feel powerful, cheap units should feel efficient
3. **Strategic Depth**: Player should make meaningful decisions, not just spam units
4. **Learning Curve**: Each level teaches something new
5. **Replayability**: Encourage trying different strategies

### Unit Balance Guidelines
- **Cost Efficiency**: 10 gold = ~1 HP or ~0.2 DPS
- **Role Identity**: Each unit should have clear strengths and weaknesses
- **Counterplay**: No unit should be universally best
- **Synergy Rewards**: Combining units should feel more effective than spamming one type

### Tower Balance Guidelines
- **Fair but Challenging**: Players should feel towers are beatable but not pushovers
- **Telegraph Threat**: Players should understand why they failed
- **Variety**: Different tower types require different strategies

---

## User Experience Goals

### Emotional Beats
- **Start**: Curiosity ("What happens if I send all knights?")
- **Middle**: Strategy ("I need healers to sustain!")
- **Success**: Satisfaction ("My composition overwhelmed them!")
- **Failure**: Learning ("Ah, I needed more tanks")

### Feel & Juice
- **Spawning Units**: Satisfying click, visual spawn effect
- **Units Moving**: Clear formation, visible determination
- **Combat**: Impactful hits, damage numbers, health bar feedback
- **Victory**: Tower crumbles dramatically, celebration animation
- **Defeat**: Clear feedback on what went wrong

### Player Feedback
- Clear budget display (gold remaining)
- Unit portraits with costs and cooldowns
- Health bars for all units and towers
- Damage numbers floating up on hits
- Victory/defeat screens with stats (units spawned, damage dealt, efficiency)

---

## Future Features (Post-MVP)

### Phase 2 Additions
- [ ] Additional hero types (Archer, Berserker)
- [ ] Additional tower types (Cannon, Frost, Sniper)
- [ ] Obstacles and terrain (walls, choke points)
- [ ] Hero abilities (active skills on cooldown)
- [ ] Tower abilities (special attacks)

### Phase 3 Additions
- [ ] Multi-wave system
- [ ] Hero upgrades mid-game
- [ ] Level editor
- [ ] Challenge modes (speed run, budget challenge)
- [ ] Achievements

### Phase 4 Additions
- [ ] Multiplayer (async turn-based)
- [ ] Leaderboards
- [ ] Daily challenges
- [ ] Custom hero skins

---

## Success Metrics

### MVP Success Criteria
- [ ] 10 playable levels
- [ ] 3 hero types functional
- [ ] 1-2 tower types functional
- [ ] Clear win/loss feedback
- [ ] Fun to replay levels with different strategies

### Player Engagement Goals
- Average session: 10-15 minutes
- Completion rate: >60% of players finish Level 5
- Replay rate: >30% of players replay at least one level

---

## Open Questions for Content Agent

1. Should we have a time limit per level, or pure budget constraint?
2. Should heroes be able to attack other heroes (friendly fire off)?
3. Should there be environmental hazards (lava, spikes)?
4. How should we handle hero death animations (instant disappear vs fade out)?
5. Should budget be shareable across levels or fresh each level?

---

**Document Owner**: Content & Polish Agent  
**Last Updated**: 2025-11-02  
**Status**: Initial Draft - Ready for Implementation

**Changelog**:
- 2025-11-02: Initial document created with core mechanics, units, and level designs