# svelte-friend-link-generator

English | [简体中文](./README.zh-CN.md)

[![CI](https://github.com/Darcy-1024/svelte-friend-link-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/svelte-friend-link-generator/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-darcy--1024.github.io-36736c)](https://darcy-1024.github.io/svelte-friend-link-generator/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A Svelte 5 friend link application generator with a live card preview, required-field and HTTP(S) URL validation, multi-format output (Comment, Markdown, YAML, JSON, or a custom formatter), localized labels, and a pure TypeScript core.

## Live Demo

Try the interactive demo: **https://darcy-1024.github.io/svelte-friend-link-generator/**

The demo (`src/App.svelte`) includes sample presets, dark mode, English / Simplified Chinese switching, an accent color picker, and a custom HTML table formatter example.

## Features

- **Live preview card** — reflects the form as you type, links to valid HTTP(S) site URLs, and shows a fallback when the avatar fails to load.
- **Validation** — requires site name, site URL, avatar URL, and description; validates HTTP(S) URLs for site URL, avatar URL, and the optional feed URL.
- **Multiple output formats** — built-in Comment, Markdown, YAML, and JSON formatters, plus support for your own `FriendLinkFormatter`.
- **Localization** — English (`DEFAULT_FRIEND_LINK_LABELS`) and Simplified Chinese (`ZH_CN_FRIEND_LINK_LABELS`) label presets, with non-mutating partial overrides.
- **Pure TypeScript core** — validation, normalization, tag parsing, avatar initials, formatting, and clipboard fallback live in `src/lib/friend-link.ts` and can be used without the component.
- **Clipboard fallback** — tries `navigator.clipboard.writeText`, then falls back to a hidden readonly `<textarea>` with `document.execCommand('copy')`, and finally selects the output for manual copying.
- **Theming** — `light`, `dark`, and `auto` themes, an `accentColor` prop, and CSS custom properties.

## Quick Start

**Requirements:** Node.js `^22.12.0 || >=24.0.0`, plus npm or pnpm.

> Note: `package.json` sets `"private": true`; this repository is not published to npm. It ships the component and pure TypeScript core under `src/lib/` together with a Vite demo app. Copy `src/lib/` into your Svelte 5 project, or run this repository directly.

```bash
git clone https://github.com/Darcy-1024/svelte-friend-link-generator.git
cd svelte-friend-link-generator
npm install
npm run dev
```

With pnpm:

```bash
pnpm install
pnpm dev
```

### Scripts

| Task | npm | pnpm | Command |
| --- | --- | --- | --- |
| Dev server | `npm run dev` | `pnpm dev` | `vite` |
| Type check | `npm run check` | `pnpm run check` | `svelte-check --tsconfig ./tsconfig.json` |
| Unit tests | `npm test` | `pnpm test` | `node --test src/lib/*.test.ts` |
| Production build | `npm run build` | `pnpm run build` | `vite build` |
| Preview build | `npm run preview` | `pnpm preview` | `vite preview` |

### Use in Your Project

Copy `src/lib/` (`index.ts`, `friend-link.ts`, and `FriendLinkGenerator.svelte`) into your project and make sure `svelte@^5.20.0` is installed. `src/lib/index.ts` exports the `FriendLinkGenerator` component and re-exports the entire pure TypeScript API from `friend-link.ts`.

## Svelte 5 Usage

Adjust the `./lib` import path to wherever you copied `src/lib`.

```svelte
<script lang="ts">
  import {
    FriendLinkGenerator,
    normalizeFriendLinkInput,
    type FriendLinkInput,
    type FriendLinkOutputFormat,
    type FriendLinkGeneratorState,
  } from './lib';

  let value = $state<Partial<FriendLinkInput>>({});
  let format = $state<FriendLinkOutputFormat>('markdown');
  let state = $state<FriendLinkGeneratorState>({
    hasAnyInput: false,
    formReady: false,
    copiedMessage: false,
    format: 'comment',
    data: normalizeFriendLinkInput({}),
  });
</script>

<FriendLinkGenerator
  bind:value
  bind:format
  theme="auto"
  accentColor="#36736c"
  onstatechange={(next) => (state = next)}
  oncopy={({ text, format: copiedFormat }) => console.log(copiedFormat, text)}
  onclear={() => console.log('cleared')}
/>

<p>{state.formReady ? 'Ready to copy' : 'Fill in the required fields'}</p>
```

Pass `labels={ZH_CN_FRIEND_LINK_LABELS}` to render the UI and default comment output in Simplified Chinese. To add a custom output format, pass a `formatter` prop:

```ts
import type { FriendLinkFormatter } from './lib';

const formatter: FriendLinkFormatter = (data, { labels }) =>
  `${labels.commentLabelName}: ${data.title}\n${labels.commentLabelUrl}: ${data.siteUrl}`;
```

## Component Props (`FriendLinkGenerator.svelte`)

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `Partial<FriendLinkInput>` | `{}` | Bindable form value (`bind:value`). Scalar fields are trimmed and tags normalized before preview and output. |
| `format` | `FriendLinkOutputFormat` | `'comment'` | Bindable built-in output format. Falls back to `formats[0]` when the current value is not in `formats`. |
| `formatter` | `FriendLinkFormatter` | `undefined` | Custom formatter `(data, { labels, format: 'custom' }) => string`. When provided, a **Custom** option is shown and selected by default; it overrides the built-in format while active. |
| `formats` | `FriendLinkOutputFormat[]` | `['comment', 'markdown', 'yaml', 'json']` | Built-in formats offered by the format switcher. Duplicates are ignored in the UI. |
| `allowFormatSwitch` | `boolean` | `true` | Show the format switcher buttons (including **Custom** when `formatter` is provided). |
| `showPreviewCard` | `boolean` | `true` | Show the live preview card. |
| `defaultTagLabel` | `string` | `'Blog'` | Tag label shown in the preview card when no tags are entered. Not included in the output. |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | Component theme. `auto` follows `prefers-color-scheme`. |
| `accentColor` | `string` | `'#36736c'` | Accent color used for focus rings, active controls, avatar fallback, and the copy button. |
| `labels` | `FriendLinkLabelOverrides` | `undefined` (merged over `DEFAULT_FRIEND_LINK_LABELS`) | Partial UI, validation, and comment label overrides merged via `mergeFriendLinkLabels`. Pass `ZH_CN_FRIEND_LINK_LABELS` for Simplified Chinese. |
| `copyHandler` | `(text: string) => Promise<boolean>` | `undefined` | Custom copy implementation. Return `true` on success; `false` or a rejection shows the manual-copy fallback hint and expands the output. |
| `onstatechange` | `(state: FriendLinkGeneratorState) => void` | `undefined` | Callback fired whenever derived component state changes. |
| `oncopy` | `(payload: { text: string; format: string; data: FriendLinkData }) => void` | `undefined` | Callback fired after a successful copy. `format` is the active format (including `'custom'`). |
| `onclear` | `() => void` | `undefined` | Callback fired after **Clear** resets the form. |

### Custom Event: `friend-link:state`

The component dispatches a bubbling `friend-link:state` `CustomEvent` on its root `<section>` element whenever derived state changes, alongside the `onstatechange` callback. Its `detail` is a `FriendLinkGeneratorState`:

```ts
interface FriendLinkGeneratorState {
  hasAnyInput: boolean;
  formReady: boolean;
  copiedMessage: boolean;
  format: string;
  data: FriendLinkData;
}
```

- `hasAnyInput` — whether the user has entered any value.
- `formReady` — whether the form passes validation.
- `copiedMessage` — whether the current output was just copied successfully.
- `format` — the active format (`'comment'`, `'markdown'`, `'yaml'`, `'json'`, or `'custom'`).
- `data` — normalized `FriendLinkData`.

Listen for it from a parent element (custom events bubble):

```svelte
<script lang="ts">
  import type { FriendLinkGeneratorState } from './lib';

  let wrapper: HTMLDivElement | undefined;

  $effect(() => {
    const handle = (event: Event) =>
      console.log((event as CustomEvent<FriendLinkGeneratorState>).detail);
    wrapper?.addEventListener('friend-link:state', handle);
    return () => wrapper?.removeEventListener('friend-link:state', handle);
  });
</script>

<div bind:this={wrapper}>
  <FriendLinkGenerator />
</div>
```

### CSS Custom Properties

| Property | Description |
| --- | --- |
| `--friend-link-surface` | Component background |
| `--friend-link-input` | Input, preview card, and output background |
| `--friend-link-text` | Primary text color |
| `--friend-link-muted` | Secondary text color |
| `--friend-link-border` | Border color |
| `--friend-link-danger` | Validation and required-field color |
| `--friend-link-warning` | Warning hint color |
| `--friend-link-accent` | Overrides `accentColor` when set |
| `--friend-link-accent-text` | Text color on the copy button |

## Pure TypeScript API (`src/lib/friend-link.ts`)

All helpers are framework-agnostic and exported from `src/lib/index.ts`.

### Functions

| Function | Description |
| --- | --- |
| `mergeFriendLinkLabels(overrides?: FriendLinkLabelOverrides): FriendLinkLabels` | Merges partial overrides (including partial `formatLabels`) over `DEFAULT_FRIEND_LINK_LABELS` without mutating the defaults. |
| `isValidHttpUrl(value: string): boolean` | Trims the input and returns `true` only for absolute `http:` or `https:` URLs. |
| `parseFriendTags(raw: string): string[]` | Splits on commas, full-width commas, and enumeration commas (`,`, `，`, `、`), trims, drops empty entries, and deduplicates in order. |
| `normalizeFriendLinkInput(input: Partial<FriendLinkInput>): FriendLinkData` | Trims every scalar field, normalizes `tags` (string or string array) into a deduplicated `string[]`, and fills missing fields with empty values. Does not mutate its input. |
| `getAvatarInitial(title: string): string` | Returns the first Unicode code point of the trimmed title, uppercased for Latin characters, or `''` when blank. |
| `validateFriendLink(input: Partial<FriendLinkInput>, labels?: FriendLinkLabelOverrides): FriendLinkValidationResult` | Validates required fields (`title`, `siteUrl`, `imgUrl`, `desc`) and HTTP(S) URLs (`siteUrl`, `imgUrl`, optional `feed`). Returns an errors map, the `firstErrorField` (required fields checked before invalid URLs), and a localized `message`. |
| `formatFriendLinkOutput(input: Partial<FriendLinkInput> \| FriendLinkData, options?: FriendLinkFormatOptions): string` | Formats normalized data as `comment` (default), `markdown`, `yaml`, or `json`, or delegates to `options.formatter`. |
| `copyTextWithFallback(text: string, options?: CopyTextOptions): Promise<CopyTextResult>` | Tries `clipboard.writeText`, then a hidden readonly textarea with `document.execCommand('copy')`. Returns `{ ok, method }`, where `method` is `'clipboard'`, `'execCommand'`, or `'none'`. |

### Presets / Constants

| Constant | Description |
| --- | --- |
| `DEFAULT_FRIEND_LINK_LABELS` | Default English UI, validation, preview, action, and comment-format labels (`commentSeparator: ': '`). |
| `ZH_CN_FRIEND_LINK_LABELS` | Simplified Chinese translations of every label (`commentSeparator: '：'`). |

### Types

| Type | Shape |
| --- | --- |
| `FriendLinkInput` | `{ title: string; siteUrl: string; imgUrl: string; desc: string; feed?: string; tags?: string \| string[] }` |
| `FriendLinkData` | `{ title: string; siteUrl: string; imgUrl: string; desc: string; feed: string; tags: string[] }` |
| `FriendLinkOutputFormat` | `'comment' \| 'markdown' \| 'yaml' \| 'json'` |
| `FriendLinkFormatter` | `(data: FriendLinkData, context: { labels: FriendLinkLabels; format: FriendLinkOutputFormat \| 'custom' }) => string` |
| `FriendLinkValidationField` | `'title' \| 'siteUrl' \| 'imgUrl' \| 'desc' \| 'feed'` |
| `FriendLinkValidationResult` | `{ valid: boolean; errors: Partial<Record<FriendLinkValidationField, 'required' \| 'invalid-url'>>; firstErrorField?: FriendLinkValidationField; message: string }` |
| `FriendLinkLabelOverrides` | `Omit<Partial<FriendLinkLabels>, 'formatLabels'> & { formatLabels?: Partial<FriendLinkLabels['formatLabels']> }` |
| `FriendLinkGeneratorState` | `{ hasAnyInput: boolean; formReady: boolean; copiedMessage: boolean; format: string; data: FriendLinkData }` |
| `FriendLinkFormatOptions` | `{ format?: FriendLinkOutputFormat; formatter?: FriendLinkFormatter; labels?: FriendLinkLabelOverrides; usePlaceholders?: boolean }` |
| `CopyTextOptions` | `{ clipboard?: Pick<Clipboard, 'writeText'> \| null; document?: Document \| null }` |
| `CopyTextResult` | `{ ok: boolean; method: 'clipboard' \| 'execCommand' \| 'none' }` |

`FriendLinkLabels` is the complete label interface: `generatorTitle`, `generatorDesc`, field labels/placeholders/hints (`fieldTitle`, `fieldTitlePlaceholder`, `fieldSiteUrl`, `fieldSiteUrlPlaceholder`, `fieldImgUrl`, `fieldImgUrlPlaceholder`, `fieldDesc`, `fieldDescPlaceholder`, `fieldFeed`, `fieldFeedPlaceholder`, `fieldFeedHint`, `fieldTags`, `fieldTagsPlaceholder`, `optional`), preview labels (`previewTitle`, `previewDefaultTitle`, `previewDefaultDesc`, `previewAvatarFallback`, `previewFeedActive`), output/action labels (`outputTitle`, `formatTitle`, `formatLabels`, `customFormat`, `showMessage`, `hideMessage`, `copy`, `copied`, `copying`, `copySelectFallback`, `clear`, `validationRequired`, `validationUrl`), and comment labels (`commentLabelName`, `commentLabelDesc`, `commentLabelUrl`, `commentLabelAvatar`, `commentLabelFeed`, `commentLabelTags`, `commentSeparator`).

## Output Formats

Given this input:

```ts
const input = {
  title: 'Notes from the trail',
  siteUrl: 'https://example.com',
  imgUrl: 'https://example.com/avatar.png',
  desc: 'A small journal of trails.',
  feed: 'https://example.com/rss.xml',
  tags: 'Blog, Travel',
};
```

| Format | Behavior |
| --- | --- |
| `comment` (default) | One `label: value` line per field using the localized comment labels and `commentSeparator`; `Feed` and `Tags` are omitted when empty. |
| `markdown` | Bullet list with bold labels; labels and plain text are Markdown-escaped; site URL, avatar URL, and feed URL are wrapped in inline code; tags render as escaped text. |
| `yaml` | A YAML list item with keys `name`, `url`, `avatar`, `description`, plus optional `feed` and `tags`; every scalar is JSON double-quoted (with YAML Unicode line/control separators escaped). |
| `json` | Pretty-printed JSON (2-space indent) with keys `name`, `url`, `avatar`, `description`, plus optional `feed` and `tags`. |
| Custom | Calls `formatter(data, { labels, format: 'custom' })` with normalized data; overrides the built-in format while active. |

**Comment**

```text
Name: Notes from the trail
Description: A small journal of trails.
URL: https://example.com
Avatar: https://example.com/avatar.png
Feed: https://example.com/rss.xml
Tags: Blog, Travel
```

**Markdown**

```markdown
- **Name:** Notes from the trail
- **Description:** A small journal of trails.
- **URL:** `https://example.com`
- **Avatar:** `https://example.com/avatar.png`
- **Feed:** `https://example.com/rss.xml`
- **Tags:** Blog, Travel
```

**YAML**

```yaml
- name: "Notes from the trail"
  url: "https://example.com"
  avatar: "https://example.com/avatar.png"
  description: "A small journal of trails."
  feed: "https://example.com/rss.xml"
  tags: ["Blog", "Travel"]
```

**JSON**

```json
{
  "name": "Notes from the trail",
  "url": "https://example.com",
  "avatar": "https://example.com/avatar.png",
  "description": "A small journal of trails.",
  "feed": "https://example.com/rss.xml",
  "tags": [
    "Blog",
    "Travel"
  ]
}
```

**Custom formatter**

```ts
const html = formatFriendLinkOutput(input, {
  formatter: (data, { labels }) =>
    `<a href="${data.siteUrl}">${labels.commentLabelName}: ${data.title}</a>`,
});
```

`formatFriendLinkOutput` also accepts `labels` (partial overrides), `format`, and `usePlaceholders`. With `usePlaceholders: true` (used by the component for its output preview), empty required fields are replaced with label placeholders (`previewDefaultTitle`, `previewDefaultDesc`, `fieldSiteUrlPlaceholder`, `fieldImgUrlPlaceholder`); optional `feed` and `tags` are still omitted when empty.

## Tests

`npm test` (or `pnpm test`) runs `node --test src/lib/*.test.ts`, executing **22 unit tests** in `src/lib/friend-link.test.ts` with `node:test` and `node:assert/strict`.

Coverage includes:

- HTTP(S) URL validation (trimming, both protocols, Unicode hostnames; rejection of empty, malformed, relative, and non-HTTP(S) URLs).
- Tag parsing across all three separators and deduplication.
- Unicode-aware avatar initials.
- Input normalization and non-mutation of inputs.
- Validation rules, error field priority, and localized messages.
- All four built-in output formats: field order, optional-field omission, Markdown escaping, YAML quoting and line-separator escaping, and JSON schema.
- Custom formatter precedence, placeholder substitution, and non-mutating label merging.
- Clipboard helper: injected clipboard, `execCommand` fallback, failure reporting, textarea cleanup, and unavailable clipboard/document.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for the **Issue → Branch → PR → CI → Merge** workflow and local verification commands. Release history is documented in [CHANGELOG.md](./CHANGELOG.md).

## Attribution & License

Extracted from [`Darcy-1024/dcelysion-blog`](https://github.com/Darcy-1024/dcelysion-blog) (`FriendApplyGenerator.svelte`) and released under the [MIT License](./LICENSE).
