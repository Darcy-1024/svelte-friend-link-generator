# Contributing to svelte-friend-link-generator

Thanks for your interest in improving `svelte-friend-link-generator`! This project follows a lightweight **Issue → Branch → PR → CI → Merge** workflow.

## Workflow

1. **Issue** — Open a new issue (or pick an existing one) using the **Task / Enhancement** template so the goal and acceptance criteria are agreed before any code is written.
2. **Branch** — Create a topic branch from `main` using one of these prefixes:
   - `feat/...` — new features or enhancements
   - `fix/...` — bug fixes
   - `docs/...` — documentation and changelog updates
   - `chore/...` — maintenance, tooling, CI, or dependency updates

   ```bash
   git switch -c feat/custom-format-example
   ```
3. **PR** — Write commits using [Conventional Commits](https://www.conventionalcommits.org/) (for example `feat: add custom formatter example` or `docs: clarify YAML escaping`). Open a pull request against `main`, fill in the pull request template, and link the issue with `Closes #<number>`.
4. **CI** — Wait for the GitHub Actions CI workflow (`.github/workflows/ci.yml`) to pass on Node 22. CI runs `npm install`, `npm run check`, `npm test`, and `npm run build`. Fix any failures before requesting review; do not merge with a red CI run.
5. **Merge** — Once CI is green and review is complete, **squash merge** the pull request into `main` and **delete the source branch**.

## Local Verification

**Requirements:** Node.js `^22.12.0 || >=24.0.0` (the GitHub Actions workflows use Node 22). Install dependencies first with `npm install` (or `pnpm install`).

Before opening a pull request, run all three checks locally and make sure they pass:

| Task | npm | pnpm |
| --- | --- | --- |
| Type check | `npm run check` | `pnpm run check` |
| Unit tests | `npm test` | `pnpm test` |
| Production build | `npm run build` | `pnpm run build` |
| Dev server | `npm run dev` | `pnpm dev` |
| Preview build | `npm run preview` | `pnpm preview` |

- `npm run check` runs `svelte-check --tsconfig ./tsconfig.json`.
- `npm test` runs `node --test src/lib/*.test.ts` (22 tests in `src/lib/friend-link.test.ts`).
- `npm run build` runs `vite build`.

## Guidelines

- Keep the documented exports, component props/defaults, and behavior in sync with the source (`src/lib/friend-link.ts`, `src/lib/FriendLinkGenerator.svelte`, `src/lib/index.ts`).
- Add or update tests in `src/lib/friend-link.test.ts` when changing validation, normalization, formatting, labels, or clipboard behavior.
- Update `README.md`, `README.zh-CN.md`, and `CHANGELOG.md` when a change is user-facing.
- Follow the existing Svelte 5 runes style and avoid unrelated refactors.
- Do not commit build output or `node_modules`.
- Be respectful and constructive in issues, reviews, and discussions.

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE).
