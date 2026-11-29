# AI prompt log — Andrea Torres

Raw, automatic log of every prompt sent to Claude Code in this repository
(written by `.claude/hooks/log-prompt.mjs`). Do not edit by hand. Curated entries live in `AI_USAGE.md`.

## 2026-11-29 18:39:32 UTC-04:00 · `develop` · session `51b21a8d`

> /start-task chore ci pipeline

## 2026-11-29 18:39:56 UTC-04:00 · `chore/ci-pipeline` · session `51b21a8d`

> Agrega el CI de este repo, igual al que ya tiene UCAB-hexablock-api en .github/workflows/ci.yml: en cada pull request a develop o main, con Node desde .nvmrc y cache de npm, correr npm ci, npm run lint, npm run format:check, npm run typecheck y npm test. Aquí no hay build: el APK se hace con EAS, así que typecheck cumple esa función. Crea el .nvmrc con 24.20. En scripts/setup-github.sh agrega "ci" a los checks obligatorios, junto a "conventions". Antes de crear el workflow, corre esos comandos localmente para comprobar que pasan; si alguno falla, dime qué falla antes de tocar código de otros. Commits pequeños.

## 2026-11-29 18:51:57 UTC-04:00 · `chore/ci-pipeline` · session `51b21a8d`

> /open-pr
