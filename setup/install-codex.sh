#!/bin/bash
# Installe pour Codex (et tout agent compatible "Agent Skills") les règles et skills ajoutés à Claude.
# Usage : bash install-codex.sh   (Mac/Linux, ou WSL sur Windows ; nécessite git, Node.js 22+ et uv/pip)
A="-g -a codex -y --copy"
add() { npx -y skills add "$@" $A || echo "ÉCHEC : $1"; }

# 1. Règles de Karpathy -> instructions globales de Codex (AGENTS.md)
mkdir -p ~/.codex
grep -q "Think Before Coding" ~/.codex/AGENTS.md 2>/dev/null || \
  curl -fsSL https://raw.githubusercontent.com/forrestchang/andrej-karpathy-skills/main/CLAUDE.md >> ~/.codex/AGENTS.md

# 2. Skills (copiés dans ~/.agents/skills)
add https://github.com/anthropics/skills -s frontend-design -s web-artifacts-builder -s webapp-testing -s canvas-design
add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill -s '*'
add https://github.com/coreyhaines31/marketingskills -s '*'
add https://github.com/charlie947/social-media-skills -s voice-builder -s hook-generator
add https://github.com/CloudAI-X/threejs-skills -s '*'
add https://github.com/greensock/gsap-skills -s '*'
add https://github.com/zanwei/design-dna -s '*'
add https://github.com/lottiefiles/motion-design-skill -s '*'
add https://github.com/AThevon/genjutsu -s '*'
add https://github.com/latent-spaces/brag -s '*'
# OneWave et Skill Distill : copiés directement (leur en-tête bloque l'installeur npx)
T=$(mktemp -d); mkdir -p ~/.agents/skills
(git clone -q --depth 1 https://github.com/OneWave-AI/claude-skills "$T/o" && \
  for d in "$T"/o/*/; do [ -f "$d/SKILL.md" ] && cp -r "$d" ~/.agents/skills/; done) || echo "ÉCHEC : OneWave"
(git clone -q --depth 1 https://github.com/sybil-solutions/skill-distill "$T/s" && \
  cp -r "$T"/s/skills/skill-distill ~/.agents/skills/) || echo "ÉCHEC : skill-distill"
(git clone -q --depth 1 https://github.com/cloudflare/security-audit-skill "$T/c" && \
  rm -rf ~/.agents/skills/security-audit && cp -rL "$T"/c/skills/security-audit ~/.agents/skills/) || echo "ÉCHEC : security-audit"
rm -rf "$T"

# 3. Outils
command -v uv >/dev/null || pip install -q uv
uv tool install -q specify-cli --from git+https://github.com/github/spec-kit.git || echo "ÉCHEC : spec-kit"
npm install -g -s hyperframes || echo "ÉCHEC : hyperframes (pour /brag)"
codex mcp add playwright -- npx -y @playwright/mcp@latest || echo "ÉCHEC : Playwright MCP"
command -v ffmpeg >/dev/null || echo "À FAIRE : installer FFmpeg (Mac : brew install ffmpeg) pour /brag"

echo "Terminé. Skills installés :"; ls ~/.agents/skills | wc -l
