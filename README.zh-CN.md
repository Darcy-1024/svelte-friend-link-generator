# svelte-friend-link-generator

[English](./README.md) | 简体中文

[![CI](https://github.com/Darcy-1024/svelte-friend-link-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/svelte-friend-link-generator/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-darcy--1024.github.io-36736c)](https://darcy-1024.github.io/svelte-friend-link-generator/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

一个 Svelte 5 友链申请生成器，支持实时卡片预览、必填项与 HTTP(S) 链接校验、多格式输出（留言、Markdown、YAML、JSON 或自定义格式化器）、中英文本地化标签，以及纯 TypeScript 核心逻辑。

## 在线演示

体验交互式演示：**https://darcy-1024.github.io/svelte-friend-link-generator/**

演示页面（`src/App.svelte`）包含示例预设、深色模式、中英文切换、强调色选择器，以及自定义 HTML 表格格式化器示例。

## 功能特性

- **实时预览卡片** — 随输入即时更新；站点链接为有效 HTTP(S) 地址时可点击跳转；头像加载失败时显示备用内容。
- **表单校验** — 站点名称、站点链接、头像链接与站点简介为必填项；对站点链接、头像链接以及可选的订阅链接进行 HTTP(S) 链接校验。
- **多种输出格式** — 内置留言（Comment）、Markdown、YAML、JSON 格式化器，并支持自定义 `FriendLinkFormatter`。
- **本地化** — 提供英文（`DEFAULT_FRIEND_LINK_LABELS`）与简体中文（`ZH_CN_FRIEND_LINK_LABELS`）标签预设，支持不修改默认值的局部覆盖合并。
- **纯 TypeScript 核心** — 校验、规范化、标签解析、头像首字母、格式化与剪贴板降级逻辑均位于 `src/lib/friend-link.ts`，可脱离组件单独使用。
- **剪贴板降级** — 优先调用 `navigator.clipboard.writeText`，失败后回退到隐藏的只读 `<textarea>` 与 `document.execCommand('copy')`，仍失败时自动选中输出内容供手动复制。
- **主题定制** — 支持 `light`、`dark`、`auto` 主题，`accentColor` 属性以及 CSS 自定义属性。

## 快速开始

**环境要求：** Node.js `^22.12.0 || >=24.0.0`，以及 npm 或 pnpm。

> 说明：`package.json` 中设置了 `"private": true`，本仓库未发布到 npm。仓库在 `src/lib/` 中提供组件与纯 TypeScript 核心，并附带 Vite 演示应用。你可以将 `src/lib/` 复制到自己的 Svelte 5 项目中使用，或直接运行本仓库。

```bash
git clone https://github.com/Darcy-1024/svelte-friend-link-generator.git
cd svelte-friend-link-generator
npm install
npm run dev
```

使用 pnpm：

```bash
pnpm install
pnpm dev
```

### 脚本

| 任务 | npm | pnpm | 命令 |
| --- | --- | --- | --- |
| 启动开发服务器 | `npm run dev` | `pnpm dev` | `vite` |
| 类型检查 | `npm run check` | `pnpm run check` | `svelte-check --tsconfig ./tsconfig.json` |
| 单元测试 | `npm test` | `pnpm test` | `node --test src/lib/*.test.ts` |
| 生产构建 | `npm run build` | `pnpm run build` | `vite build` |
| 预览构建结果 | `npm run preview` | `pnpm preview` | `vite preview` |

### 在你的项目中使用

将 `src/lib/`（`index.ts`、`friend-link.ts` 与 `FriendLinkGenerator.svelte`）复制到你的项目中，并确保已安装 `svelte@^5.20.0`。`src/lib/index.ts` 导出 `FriendLinkGenerator` 组件，并重新导出 `friend-link.ts` 的全部纯 TypeScript API。

## Svelte 5 用法

请根据你实际复制 `src/lib` 的位置调整 `./lib` 导入路径。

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

传入 `labels={ZH_CN_FRIEND_LINK_LABELS}` 可将界面与默认留言输出切换为简体中文。如需自定义输出格式，可传入 `formatter` 属性：

```ts
import type { FriendLinkFormatter } from './lib';

const formatter: FriendLinkFormatter = (data, { labels }) =>
  `${labels.commentLabelName}: ${data.title}\n${labels.commentLabelUrl}: ${data.siteUrl}`;
```

## 组件属性（`FriendLinkGenerator.svelte`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `Partial<FriendLinkInput>` | `{}` | 可绑定的表单值（`bind:value`）。在预览与输出前会对标量字段去首尾空格并规范化标签。 |
| `format` | `FriendLinkOutputFormat` | `'comment'` | 可绑定的内置输出格式。当当前值不在 `formats` 中时回退到 `formats[0]`。 |
| `formatter` | `FriendLinkFormatter` | `undefined` | 自定义格式化器 `(data, { labels, format: 'custom' }) => string`。传入后会显示 **Custom** 选项并默认选中；启用时覆盖内置格式。 |
| `formats` | `FriendLinkOutputFormat[]` | `['comment', 'markdown', 'yaml', 'json']` | 格式切换器提供的内置格式。界面中会忽略重复项。 |
| `allowFormatSwitch` | `boolean` | `true` | 是否显示格式切换按钮组（传入 `formatter` 时包含 **Custom**）。 |
| `showPreviewCard` | `boolean` | `true` | 是否显示实时预览卡片。 |
| `defaultTagLabel` | `string` | `'Blog'` | 未填写标签时在预览卡片中显示的默认标签，不会写入输出内容。 |
| `theme` | `'light' \| 'dark' \| 'auto'` | `'auto'` | 组件主题。`auto` 跟随 `prefers-color-scheme`。 |
| `accentColor` | `string` | `'#36736c'` | 强调色，用于焦点轮廓、激活控件、头像备用背景与复制按钮。 |
| `labels` | `FriendLinkLabelOverrides` | `undefined`（基于 `DEFAULT_FRIEND_LINK_LABELS` 合并） | UI、校验与留言标签的局部覆盖，通过 `mergeFriendLinkLabels` 合并。传入 `ZH_CN_FRIEND_LINK_LABELS` 可使用简体中文。 |
| `copyHandler` | `(text: string) => Promise<boolean>` | `undefined` | 自定义复制实现。成功返回 `true`；返回 `false` 或抛出异常时显示手动复制提示并展开输出区域。 |
| `onstatechange` | `(state: FriendLinkGeneratorState) => void` | `undefined` | 派生组件状态发生变化时触发的回调。 |
| `oncopy` | `(payload: { text: string; format: string; data: FriendLinkData }) => void` | `undefined` | 复制成功后触发的回调。`format` 为当前激活的格式（可能为 `'custom'`）。 |
| `onclear` | `() => void` | `undefined` | 点击 **Clear** 重置表单后触发的回调。 |

### 自定义事件：`friend-link:state`

每当派生状态变化时，组件除了调用 `onstatechange` 回调外，还会在根 `<section>` 元素上派发一个可冒泡的 `friend-link:state` `CustomEvent`。其 `detail` 为 `FriendLinkGeneratorState`：

```ts
interface FriendLinkGeneratorState {
  hasAnyInput: boolean;
  formReady: boolean;
  copiedMessage: boolean;
  format: string;
  data: FriendLinkData;
}
```

- `hasAnyInput` — 用户是否已输入任意内容。
- `formReady` — 表单是否通过校验。
- `copiedMessage` — 当前输出是否刚刚复制成功。
- `format` — 当前激活的格式（`'comment'`、`'markdown'`、`'yaml'`、`'json'` 或 `'custom'`）。
- `data` — 规范化后的 `FriendLinkData`。

可在父元素上监听（自定义事件会冒泡）：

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

### CSS 自定义属性

| 属性 | 说明 |
| --- | --- |
| `--friend-link-surface` | 组件背景色 |
| `--friend-link-input` | 输入框、预览卡片与输出区域背景色 |
| `--friend-link-text` | 主要文字颜色 |
| `--friend-link-muted` | 次要文字颜色 |
| `--friend-link-border` | 边框颜色 |
| `--friend-link-danger` | 校验错误与必填标记颜色 |
| `--friend-link-warning` | 警告提示颜色 |
| `--friend-link-accent` | 设置后覆盖 `accentColor` |
| `--friend-link-accent-text` | 复制按钮文字颜色 |

## 纯 TypeScript API（`src/lib/friend-link.ts`）

所有辅助函数均与框架无关，并由 `src/lib/index.ts` 统一导出。

### 函数

| 函数 | 说明 |
| --- | --- |
| `mergeFriendLinkLabels(overrides?: FriendLinkLabelOverrides): FriendLinkLabels` | 将局部覆盖（包括局部 `formatLabels`）合并到 `DEFAULT_FRIEND_LINK_LABELS` 上，不修改默认值。 |
| `isValidHttpUrl(value: string): boolean` | 去除首尾空格后，仅对绝对的 `http:` 或 `https:` 链接返回 `true`。 |
| `parseFriendTags(raw: string): string[]` | 按逗号、全角逗号与顿号（`,`、`，`、`、`）拆分，去空格、去空项并按出现顺序去重。 |
| `normalizeFriendLinkInput(input: Partial<FriendLinkInput>): FriendLinkData` | 对所有标量字段去首尾空格，将 `tags`（字符串或字符串数组）规范化为去重后的 `string[]`，并为缺失字段补空值；不修改传入对象。 |
| `getAvatarInitial(title: string): string` | 返回去除首尾空格后的标题的首个 Unicode 码点（拉丁字母转为大写），空白时返回 `''`。 |
| `validateFriendLink(input: Partial<FriendLinkInput>, labels?: FriendLinkLabelOverrides): FriendLinkValidationResult` | 校验必填项（`title`、`siteUrl`、`imgUrl`、`desc`）与 HTTP(S) 链接（`siteUrl`、`imgUrl`、可选 `feed`），返回错误映射、`firstErrorField`（必填项优先于非法链接）以及本地化的 `message`。 |
| `formatFriendLinkOutput(input: Partial<FriendLinkInput> \| FriendLinkData, options?: FriendLinkFormatOptions): string` | 将规范化数据格式化为 `comment`（默认）、`markdown`、`yaml` 或 `json`，或交给 `options.formatter` 处理。 |
| `copyTextWithFallback(text: string, options?: CopyTextOptions): Promise<CopyTextResult>` | 先尝试 `clipboard.writeText`，再回退到隐藏只读 textarea 与 `document.execCommand('copy')`。返回 `{ ok, method }`，其中 `method` 为 `'clipboard'`、`'execCommand'` 或 `'none'`。 |

### 预设 / 常量

| 常量 | 说明 |
| --- | --- |
| `DEFAULT_FRIEND_LINK_LABELS` | 默认英文界面、校验、预览、操作与留言格式标签（`commentSeparator: ': '`）。 |
| `ZH_CN_FRIEND_LINK_LABELS` | 所有标签的简体中文翻译（`commentSeparator: '：'`）。 |

### 类型

| 类型 | 结构 |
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

`FriendLinkLabels` 是完整的标签接口，包含：标题（`generatorTitle`、`generatorDesc`）、字段标签/占位符/提示（`fieldTitle`、`fieldTitlePlaceholder`、`fieldSiteUrl`、`fieldSiteUrlPlaceholder`、`fieldImgUrl`、`fieldImgUrlPlaceholder`、`fieldDesc`、`fieldDescPlaceholder`、`fieldFeed`、`fieldFeedPlaceholder`、`fieldFeedHint`、`fieldTags`、`fieldTagsPlaceholder`、`optional`）、预览标签（`previewTitle`、`previewDefaultTitle`、`previewDefaultDesc`、`previewAvatarFallback`、`previewFeedActive`）、输出/操作标签（`outputTitle`、`formatTitle`、`formatLabels`、`customFormat`、`showMessage`、`hideMessage`、`copy`、`copied`、`copying`、`copySelectFallback`、`clear`、`validationRequired`、`validationUrl`），以及留言格式标签（`commentLabelName`、`commentLabelDesc`、`commentLabelUrl`、`commentLabelAvatar`、`commentLabelFeed`、`commentLabelTags`、`commentSeparator`）。

## 输出格式

以以下输入为例：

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

| 格式 | 行为 |
| --- | --- |
| `comment`（默认） | 使用本地化留言标签与 `commentSeparator`，每个字段一行 `label: value`；`Feed` 与 `Tags` 为空时省略。 |
| `markdown` | 带粗体标签的列表；标签与普通文本进行 Markdown 转义；站点链接、头像链接与订阅链接包裹为行内代码；标签作为转义文本输出。 |
| `yaml` | YAML 列表项，包含 `name`、`url`、`avatar`、`description` 键以及可选的 `feed`、`tags`；所有标量均使用 JSON 双引号字符串（并额外转义 YAML Unicode 行/控制分隔符）。 |
| `json` | 两空格缩进的 JSON，包含 `name`、`url`、`avatar`、`description` 键以及可选的 `feed`、`tags`。 |
| 自定义 | 以规范化数据调用 `formatter(data, { labels, format: 'custom' })`；启用时覆盖内置格式。 |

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

**自定义格式化器**

```ts
const html = formatFriendLinkOutput(input, {
  formatter: (data, { labels }) =>
    `<a href="${data.siteUrl}">${labels.commentLabelName}: ${data.title}</a>`,
});
```

`formatFriendLinkOutput` 还接受 `labels`（局部覆盖）、`format` 与 `usePlaceholders`。当 `usePlaceholders: true`（组件输出预览使用此设置）时，空的必填字段会被替换为标签占位符（`previewDefaultTitle`、`previewDefaultDesc`、`fieldSiteUrlPlaceholder`、`fieldImgUrlPlaceholder`）；可选的 `feed` 与 `tags` 为空时仍会省略。

## 测试

`npm test`（或 `pnpm test`）会运行 `node --test src/lib/*.test.ts`，使用 `node:test` 与 `node:assert/strict` 执行 `src/lib/friend-link.test.ts` 中的 **22 个单元测试**。

覆盖范围包括：

- HTTP(S) 链接校验（去空格、两种协议、Unicode 域名；拒绝空值、格式错误、相对链接与非 HTTP(S) 链接）。
- 三种分隔符下的标签解析与去重。
- 支持 Unicode 码点的头像首字母。
- 输入规范化且不修改原始输入。
- 校验规则、错误字段优先级与本地化提示。
- 四种内置输出格式：字段顺序、可选字段省略、Markdown 转义、YAML 引号与行分隔符转义、JSON 结构。
- 自定义格式化器优先级、占位符替换与不修改默认值的标签合并。
- 剪贴板辅助函数：注入的 clipboard、`execCommand` 降级、失败结果、textarea 清理，以及 clipboard/document 不可用的情况。

## 贡献

请查看 [CONTRIBUTING.md](./CONTRIBUTING.md) 了解 **Issue → Branch → PR → CI → Merge** 流程与本地验证命令。版本变更记录见 [CHANGELOG.md](./CHANGELOG.md)。

## 来源与许可

本项目提取自 [`Darcy-1024/dcelysion-blog`](https://github.com/Darcy-1024/dcelysion-blog)（`FriendApplyGenerator.svelte`），基于 [MIT License](./LICENSE) 发布。
