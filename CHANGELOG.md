# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-18

### Added

- Initial decoupled release extracted from [`Darcy-1024/dcelysion-blog`](https://github.com/Darcy-1024/dcelysion-blog) (`FriendApplyGenerator.svelte`), released under the MIT License.
- `FriendLinkGenerator.svelte`: Svelte 5 friend link application component with live preview card, required-field and HTTP(S) URL validation, avatar fallback, theme and accent color options, format switching, output toggle, copy/clear actions, and a bubbling `friend-link:state` custom event.
- `src/lib/friend-link.ts` pure TypeScript core: normalization, validation, tag parsing, avatar initials, output formatting, label merging, and a clipboard fallback (`clipboard.writeText` → `execCommand('copy')`).
- Built-in Comment, Markdown, YAML, and JSON output formats plus custom formatter support.
- `DEFAULT_FRIEND_LINK_LABELS` (English) and `ZH_CN_FRIEND_LINK_LABELS` (Simplified Chinese) label presets with non-mutating partial override merging via `mergeFriendLinkLabels`.
- Interactive Vite demo with sample presets, dark mode, language switching, accent color picker, and a custom HTML table formatter example.
- 22 unit tests in `src/lib/friend-link.test.ts` using `node:test`.
- GitHub Actions CI workflow (`.github/workflows/ci.yml`) and GitHub Pages deployment workflow (`.github/workflows/pages.yml`).

[Unreleased]: https://github.com/Darcy-1024/svelte-friend-link-generator/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/Darcy-1024/svelte-friend-link-generator/releases/tag/v0.1.0
