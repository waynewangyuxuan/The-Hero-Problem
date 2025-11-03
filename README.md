# Hero Rush: Tower's Last Stand

[![CI/CD Pipeline](https://github.com/username/The-Hero-Problem/workflows/CI%2FCD%20Pipeline/badge.svg)](https://github.com/username/The-Hero-Problem/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A reverse tower defense game where you control the heroes attacking the towers. Built with vanilla JavaScript and Canvas 2D for performance and simplicity.

**Live Demo**: [Coming Soon]

## Quick Start

### Prerequisites
- Node.js 18+ or 20+
- npm 9+ or higher
- Modern browser with Canvas 2D support

### Installation

```bash
# Clone repository
git clone https://github.com/username/The-Hero-Problem.git
cd The-Hero-Problem

# Install dependencies
npm install

# Start development server
npm run dev
# Visit http://localhost:3000

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development Commands

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run test             # Run tests
npm run test:watch       # Run tests in watch mode
npm run test:ui          # Run tests with UI
npm run test:coverage    # Run tests with coverage

# Code Quality
npm run lint             # Lint code
npm run lint:fix         # Lint and auto-fix issues
npm run format           # Format code with Prettier
npm run format:check     # Check formatting

# Building
npm run build            # Build for production
npm run preview          # Preview production build
npm run clean            # Clean build cache
npm run clean:all        # Clean everything

# Validation
npm run check            # Run lint + format + tests
npm run validate         # Full validation + build

# Deployment
npm run deploy:preview     # Deploy preview to Vercel
npm run deploy:production  # Deploy to Vercel production
```

## Project Structure

```
src/
├── core/           # Core game engine (Game, GameLoop, EventBus, etc.)
├── entities/       # Game entities (Hero, Tower, Projectile)
├── components/     # ECS components (Health, Movement, Combat)
├── systems/        # Game systems (MovementSystem, CombatSystem, etc.)
├── rendering/      # Rendering layer (Renderer, layers, effects)
├── ui/             # UI components (HUD, menus)
├── input/          # Input handling (InputManager)
├── data/           # Game data (units.json, towers.json, levels.json)
├── utils/          # Utility functions (math, pathfinding, etc.)
├── audio/          # Audio system (future)
└── config.js       # Game configuration constants
```

## Tech Stack

- **Language**: JavaScript (ES6+) with JSDoc annotations
- **Rendering**: Vanilla Canvas 2D API
- **Build Tool**: Vite
- **Testing**: Vitest
- **Code Quality**: ESLint + Prettier

## Documentation

- `/META/AGENTS.md` - Agent roles and responsibilities
- `/META/GAME_DESIGN.md` - Game mechanics and content design
- `/META/TECHNICAL.md` - Technical architecture and decisions
- `/META/REGULATION.md` - Development standards and conventions
- `/META/PROGRESS.md` - Development progress log
- `/META/TOOD.md` - Task tracker

## Development Workflow

1. Check `/META/AGENTS.md` for your role
2. Read `/META/GAME_DESIGN.md` and `/META/TECHNICAL.md`
3. Check `/META/TOOD.md` for assigned tasks
4. Update `/META/PROGRESS.md` as you work
5. Follow conventions in `/META/REGULATION.md`

## Architecture Highlights

- **Event-Driven**: Systems communicate via EventBus
- **Entity Component System**: Flexible entity composition
- **Fixed Timestep**: Consistent 60 FPS game loop
- **Separation of Concerns**: Clear boundaries between logic, rendering, and input
- **Data-Driven**: Game content defined in JSON files

## Browser Support

- Modern browsers with Canvas 2D support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Targets

- 60 FPS with 100+ entities
- < 3 second load time
- < 2 MB bundle size
- 80%+ test coverage for game logic

## CI/CD Pipeline

### Automated Workflow

The project uses GitHub Actions for continuous integration and deployment:

- **On Pull Request**:
  - Code quality checks (ESLint + Prettier)
  - Unit tests with coverage
  - Production build
  - Bundle size validation
  - Deploy preview to Vercel

- **On Push to Main**:
  - Full quality gates
  - Automated production deployment to Vercel

**Pipeline Time**: ~5 minutes

### Quality Gates

All PRs must pass:
- ESLint (no errors)
- Prettier formatting
- All tests passing
- Successful production build
- Bundle size < 2 MB

## Deployment

### Quick Deploy

```bash
# Deploy to Vercel
npm run deploy:production
```

### Platform Support

- **Vercel** (Recommended): Configured with `vercel.json`
- **Netlify**: Ready with configuration template
- **GitHub Pages**: Workflow available in DEPLOYMENT.md

### Documentation

See [DEPLOYMENT.md](./DEPLOYMENT.md) for:
- Step-by-step deployment guides
- Platform-specific configurations
- Environment variable setup
- Rollback procedures
- Troubleshooting

## Environment Variables

Create `.env.local` for local development:

```bash
# Copy template
cp .env.example .env.local

# Edit with your values
VITE_ENV=development
```

All environment variables must be prefixed with `VITE_` to be exposed to the client.

See `.env.example` for all available variables.

## Build Optimization

The production build includes:
- **Minification**: Terser with console.log removal
- **Code Splitting**: Separate chunks for core, entities, rendering
- **Tree Shaking**: Remove unused code
- **Asset Optimization**: Hashed filenames for caching
- **Source Maps**: For production debugging
- **Performance Budgets**: 500 KB chunk size warnings

## License

MIT

## Contributors

Built with multi-agent coordination:
- Architecture Agent
- Game Logic Agent
- Frontend Agent
- Content & Polish Agent
- QA Agent
- DevOps Agent

## Support

- **Documentation**: Check `/META/` directory
- **Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Issues**: [GitHub Issues](https://github.com/username/The-Hero-Problem/issues)
- **Discussions**: [GitHub Discussions](https://github.com/username/The-Hero-Problem/discussions)
