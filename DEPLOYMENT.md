# Deployment Guide
**Hero Rush: Tower's Last Stand**

This guide covers everything you need to deploy Hero Rush to production, from initial setup to monitoring and rollback procedures.

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Platform Setup](#platform-setup)
3. [CI/CD Pipeline](#cicd-pipeline)
4. [Manual Deployment](#manual-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Rollback Procedures](#rollback-procedures)
7. [Monitoring](#monitoring)
8. [Troubleshooting](#troubleshooting)

---

## Quick Start

### Prerequisites
- Node.js 18.x or 20.x
- npm 9.x or higher
- Git repository on GitHub
- Vercel account (free tier works)

### Fastest Deployment (Vercel)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
npm run deploy:production
```

---

## Platform Setup

### Option 1: Vercel (Recommended)

**Why Vercel?**
- Zero-config deployment
- Automatic HTTPS and CDN
- Preview deployments for PRs
- Excellent performance
- Free tier is generous

**Setup Steps:**

1. **Create Vercel Account**
   - Go to https://vercel.com/signup
   - Sign up with GitHub

2. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

3. **Link Project**
   ```bash
   vercel login
   vercel link
   ```
   - Select your GitHub repository
   - Accept defaults for configuration

4. **Configure Secrets (for CI/CD)**
   - Go to https://vercel.com/account/tokens
   - Create new token
   - Add to GitHub Secrets:
     - `VERCEL_TOKEN`: Your Vercel token
     - `VERCEL_ORG_ID`: Found in `.vercel/project.json`
     - `VERCEL_PROJECT_ID`: Found in `.vercel/project.json`

5. **Deploy**
   ```bash
   vercel --prod
   ```

**Vercel Dashboard:**
- View deployments: https://vercel.com/dashboard
- Configure custom domain
- View analytics
- Manage environment variables

---

### Option 2: Netlify

**Setup Steps:**

1. **Create netlify.toml**
   ```toml
   [build]
     command = "npm run build"
     publish = "dist"

   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200

   [build.environment]
     NODE_VERSION = "20"

   [[headers]]
     for = "/*"
     [headers.values]
       X-Frame-Options = "DENY"
       X-XSS-Protection = "1; mode=block"
       X-Content-Type-Options = "nosniff"

   [[headers]]
     for = "/assets/*"
     [headers.values]
       Cache-Control = "public, max-age=31536000, immutable"
   ```

2. **Deploy via CLI**
   ```bash
   npm install -g netlify-cli
   netlify login
   netlify init
   netlify deploy --prod
   ```

3. **Or Deploy via Git**
   - Connect repository at https://app.netlify.com
   - Select repository
   - Build settings auto-detected from netlify.toml

---

### Option 3: GitHub Pages

**Setup Steps:**

1. **Create Deployment Workflow**
   ```yaml
   # .github/workflows/deploy-gh-pages.yml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]

   permissions:
     contents: read
     pages: write
     id-token: write

   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: '20.x'
             cache: 'npm'
         - run: npm ci
         - run: npm run build
         - uses: actions/upload-pages-artifact@v3
           with:
             path: ./dist

     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       steps:
         - uses: actions/deploy-pages@v4
           id: deployment
   ```

2. **Update vite.config.js**
   ```javascript
   export default defineConfig({
     base: '/The-Hero-Problem/', // Replace with your repo name
     // ... rest of config
   });
   ```

3. **Enable GitHub Pages**
   - Go to repository Settings > Pages
   - Source: GitHub Actions
   - Save

4. **Deploy**
   - Push to main branch
   - Site available at: `https://username.github.io/The-Hero-Problem/`

---

## CI/CD Pipeline

### GitHub Actions Workflow

The CI/CD pipeline automatically runs on:
- Push to `main` branch
- Pull requests to `main`
- Manual workflow dispatch

**Pipeline Stages:**

1. **Code Quality** (2 min)
   - ESLint checks
   - Prettier formatting validation

2. **Testing** (2 min)
   - Unit tests with coverage
   - Coverage report upload to Codecov

3. **Build** (2 min)
   - Production build
   - Bundle size check (warns if > 2 MB)
   - Artifact upload

4. **Deploy** (3 min)
   - Production: Auto-deploy on main push
   - Preview: Deploy preview on PR

**Total Pipeline Time: ~5 minutes**

### Status Badges

Add to README.md:
```markdown
[![CI/CD](https://github.com/username/The-Hero-Problem/workflows/CI%2FCD%20Pipeline/badge.svg)](https://github.com/username/The-Hero-Problem/actions)
[![Deploy](https://vercel.com/badge/deployment-status)](https://vercel.com/username/hero-rush)
```

### Workflow Triggers

**Automatic:**
- Push to main → Run full pipeline + deploy production
- Create PR → Run full pipeline + deploy preview

**Manual:**
```bash
# Trigger workflow manually
gh workflow run ci.yml
```

---

## Manual Deployment

### Deploy to Production

```bash
# Full validation before deploy
npm run validate

# Deploy to Vercel production
npm run deploy:production

# Or deploy to Netlify
netlify deploy --prod

# Or build and copy to your server
npm run build
# Upload dist/ folder to your web server
```

### Deploy Preview/Staging

```bash
# Deploy preview to Vercel
npm run deploy:preview

# Or Netlify
netlify deploy
```

### Test Production Build Locally

```bash
# Build production bundle
npm run build

# Preview production build locally
npm run preview
# Visit http://localhost:4173
```

---

## Environment Configuration

### Environment Variables

**Development (.env.local):**
```bash
VITE_ENV=development
VITE_API_URL=http://localhost:3000
VITE_DEBUG_MODE=true
```

**Production (Vercel Dashboard):**
```bash
VITE_ENV=production
VITE_API_URL=https://api.hero-rush.com
VITE_DEBUG_MODE=false
```

### Setting Variables

**Vercel CLI:**
```bash
vercel env add VITE_API_URL production
# Enter value when prompted
```

**Vercel Dashboard:**
1. Go to Project Settings > Environment Variables
2. Add variables for each environment
3. Redeploy to apply

**GitHub Actions:**
1. Repository Settings > Secrets and variables > Actions
2. Add secrets:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`

### Accessing Variables in Code

```javascript
// vite.config.js or any source file
const apiUrl = import.meta.env.VITE_API_URL;
const isDev = import.meta.env.DEV;
const isProd = import.meta.env.PROD;
```

---

## Rollback Procedures

### Vercel Rollback

**Via Dashboard:**
1. Go to https://vercel.com/dashboard
2. Select project
3. Go to Deployments tab
4. Find previous working deployment
5. Click "..." menu → "Promote to Production"

**Via CLI:**
```bash
# List deployments
vercel ls

# Rollback to specific deployment
vercel rollback <deployment-url>
```

### Netlify Rollback

**Via Dashboard:**
1. Go to https://app.netlify.com
2. Select site
3. Deploys tab
4. Find previous deploy
5. Click "Publish deploy"

**Via CLI:**
```bash
netlify deploy --prod --alias=stable
# Then promote the alias
```

### GitHub Pages Rollback

```bash
# Revert the commit
git revert <commit-hash>
git push origin main
# New deployment will be triggered automatically
```

---

## Monitoring

### Performance Monitoring

**Bundle Size Tracking:**
```bash
# Check bundle size
npm run build
# Size reported in console

# Or detailed analysis
npx vite-bundle-visualizer
```

**Lighthouse CI (Optional):**
```bash
npm install -g @lhci/cli
lhci autorun
```

### Error Tracking (Future)

Recommended tools:
- **Sentry**: Real-time error tracking
- **LogRocket**: Session replay
- **Google Analytics**: Usage analytics

### Deployment Notifications

**Slack Integration (Optional):**

Add to `.github/workflows/ci.yml`:
```yaml
- name: Notify Slack
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
  if: always()
```

---

## Troubleshooting

### Build Failures

**Error: "Cannot find module"**
```bash
# Clear cache and reinstall
npm run clean:all
npm install
npm run build
```

**Error: "Out of memory"**
```bash
# Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

**Error: ESLint/Prettier failures**
```bash
# Auto-fix issues
npm run lint:fix
npm run format
npm run build
```

### Deployment Failures

**Vercel: "Missing required secrets"**
- Check GitHub repository secrets
- Verify VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID are set
- Regenerate token if expired

**Vercel: "Build exceeded time limit"**
- Check build logs for hanging processes
- Optimize dependencies
- Consider upgrading Vercel plan

**GitHub Pages: "404 on reload"**
- Ensure SPA routing configured
- Add `404.html` that redirects to `index.html`
- Or use hash routing instead of history mode

### Performance Issues

**Large bundle size:**
```bash
# Analyze bundle
npm run build
npx vite-bundle-visualizer

# Check for large dependencies
npx npm-check -u
```

**Slow build times:**
```bash
# Clear Vite cache
npm run clean
npm run build

# Check for unnecessary dependencies
npm ls --depth=0
```

---

## Production Checklist

Before deploying to production:

- [ ] All tests passing (`npm run test`)
- [ ] Linting passed (`npm run lint`)
- [ ] Formatting correct (`npm run format:check`)
- [ ] Production build successful (`npm run build`)
- [ ] Bundle size < 2 MB
- [ ] Environment variables configured
- [ ] CSP headers configured
- [ ] Error tracking setup (optional)
- [ ] Analytics configured (optional)
- [ ] Custom domain configured (optional)
- [ ] HTTPS enabled
- [ ] Performance tested (Lighthouse)
- [ ] Rollback procedure documented
- [ ] Team notified of deployment

---

## Deployment Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm run test:watch       # Run tests in watch mode

# Validation
npm run lint             # Lint code
npm run format:check     # Check formatting
npm run test             # Run tests
npm run test:coverage    # Run tests with coverage
npm run check            # Run lint + format + tests
npm run validate         # Full validation + build

# Building
npm run build            # Production build
npm run preview          # Preview production build
npm run clean            # Clean build cache
npm run clean:all        # Clean everything

# Deployment
npm run deploy:preview     # Deploy to Vercel preview
npm run deploy:production  # Deploy to Vercel production
vercel                     # Manual Vercel deploy
vercel --prod              # Manual Vercel production deploy
netlify deploy             # Manual Netlify preview
netlify deploy --prod      # Manual Netlify production
```

---

## Support

- **Documentation**: See README.md
- **Issues**: https://github.com/username/The-Hero-Problem/issues
- **Discussions**: https://github.com/username/The-Hero-Problem/discussions

---

**Last Updated**: 2025-11-02
**Maintained by**: hero-rush-devops agent
