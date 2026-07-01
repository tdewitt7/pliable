#!/bin/bash
# One-time setup: deploy pliable to GitHub Pages
# Run from inside your pliable repo folder

set -e

echo "→ Checking gh CLI..."
if ! command -v gh &> /dev/null; then
  echo "GitHub CLI not found. Install with: brew install gh"
  exit 1
fi

echo "→ Checking git repo..."
if [ ! -d .git ]; then
  echo "Not a git repo. Run 'git init' first."
  exit 1
fi

# GitHub Pages serves from the root of gh-pages branch
# Our index is pliable.html — rename to index.html for clean URL
echo "→ Setting up gh-pages branch..."
git checkout --orphan gh-pages 2>/dev/null || git checkout gh-pages

# Copy pliable.html as index.html if not already done
if [ -f pliable.html ] && [ ! -f index.html ]; then
  cp pliable.html index.html
fi

git add index.html README.md 2>/dev/null || true
git commit -m "deploy to GitHub Pages" --allow-empty

echo "→ Pushing gh-pages branch..."
git push origin gh-pages

# Switch back to main
git checkout main 2>/dev/null || git checkout master 2>/dev/null || true

echo "→ Enabling GitHub Pages..."
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
gh api repos/$REPO/pages \
  --method POST \
  --field source='{"branch":"gh-pages","path":"/"}' \
  2>/dev/null || echo "(Pages may already be enabled)"

echo ""
echo "✓ Done. Your app will be live at:"
echo "  https://$(echo $REPO | cut -d'/' -f1).github.io/$(echo $REPO | cut -d'/' -f2)/"
echo ""
echo "Note: GitHub Pages takes 1-2 minutes to go live after first deploy."
