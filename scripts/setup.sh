#!/bin/bash
# scripts/setup.sh — One-command dev environment setup
# Usage: bash scripts/setup.sh

set -e  # Exit on error
echo "🌀 Setting up vibe coding project..."

# Check Node version
REQUIRED_NODE="20"
CURRENT_NODE=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$CURRENT_NODE" -lt "$REQUIRED_NODE" ]; then
  echo "❌ Node.js $REQUIRED_NODE+ required. Current: $CURRENT_NODE"
  echo "   Install via: https://nodejs.org or https://nvm.sh"
  exit 1
fi

echo "✅ Node.js $(node -v)"

# Install dependencies
echo "📦 Installing npm dependencies..."
npm ci

# Setup environment
if [ ! -f .env.local ]; then
  echo "🔧 Creating .env.local from .env.example..."
  cp .env.example .env.local
  echo "   ⚠️  Fill in the values in .env.local before running the app"
else
  echo "✅ .env.local already exists"
fi

# Check design tokens and the files generated from them
echo "🎨 Checking design tokens..."
npm run --silent tokens:check && echo "✅ Design tokens valid" || echo "⚠️  Token issues (non-blocking): see above"

# Run type check
echo "📐 Running type check..."
npm run typecheck && echo "✅ TypeScript OK" || echo "⚠️  Type errors found — fix before developing"

# Done
echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Fill in .env.local with your secrets"
echo "  2. Start dev server: npm run dev"
echo "  3. Open: http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  npm run dev          → Start development server"
echo "  npm run test         → Run unit tests"
echo "  npm run lint         → Check for linting issues"
echo "  npm run check-all    → Format + Lint + Types + Tests"
echo ""
echo "AI tools:"
echo "  CLAUDE.md           → Project memory for Claude Code"
echo "  .cursor/rules/      → Cursor IDE rules"
echo "  docs/vibe-coding-guide.md → Start here for vibe coding"
