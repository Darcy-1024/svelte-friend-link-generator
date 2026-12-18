export interface FriendLinkInput {
  title: string;
  siteUrl: string;
  imgUrl: string;
  desc: string;
  feed?: string;
  tags?: string | string[];
}

export interface FriendLinkData {
  title: string;
  siteUrl: string;
  imgUrl: string;
  desc: string;
  feed: string;
  tags: string[];
}

export type FriendLinkOutputFormat = 'comment' | 'markdown' | 'yaml' | 'json';
export type FriendLinkFormatter = (
  data: FriendLinkData,
  context: { labels: FriendLinkLabels; format: FriendLinkOutputFormat | 'custom' },
) => string;
export type FriendLinkValidationField = 'title' | 'siteUrl' | 'imgUrl' | 'desc' | 'feed';

export interface FriendLinkValidationResult {
  valid: boolean;
  errors: Partial<Record<FriendLinkValidationField, 'required' | 'invalid-url'>>;
  firstErrorField?: FriendLinkValidationField;
  message: string;
}

export interface FriendLinkLabels {
  generatorTitle: string;
  generatorDesc: string;
  fieldTitle: string;
  fieldTitlePlaceholder: string;
  fieldSiteUrl: string;
  fieldSiteUrlPlaceholder: string;
  fieldImgUrl: string;
  fieldImgUrlPlaceholder: string;
  fieldDesc: string;
  fieldDescPlaceholder: string;
  fieldFeed: string;
  fieldFeedPlaceholder: string;
  fieldFeedHint: string;
  fieldTags: string;
  fieldTagsPlaceholder: string;
  optional: string;
  previewTitle: string;
  previewDefaultTitle: string;
  previewDefaultDesc: string;
  previewAvatarFallback: string;
  previewFeedActive: string;
  outputTitle: string;
  formatTitle: string;
  formatLabels: Record<FriendLinkOutputFormat, string>;
  customFormat: string;
  showMessage: string;
  hideMessage: string;
  copy: string;
  copied: string;
  copying: string;
  copySelectFallback: string;
  clear: string;
  validationRequired: string;
  validationUrl: string;
  commentLabelName: string;
  commentLabelDesc: string;
  commentLabelUrl: string;
  commentLabelAvatar: string;
  commentLabelFeed: string;
  commentLabelTags: string;
  commentSeparator: string;
}

export const DEFAULT_FRIEND_LINK_LABELS: FriendLinkLabels = {
  generatorTitle: 'Friend link application',
  generatorDesc: 'Fill in your site details and copy your application.',
  fieldTitle: 'Site name',
  fieldTitlePlaceholder: 'My blog',
  fieldSiteUrl: 'Site URL',
  fieldSiteUrlPlaceholder: 'https://example.com',
  fieldImgUrl: 'Avatar URL',
  fieldImgUrlPlaceholder: 'https://example.com/avatar.png',
  fieldDesc: 'Description',
  fieldDescPlaceholder: 'A little about your site',
  fieldFeed: 'Feed URL',
  fieldFeedPlaceholder: 'https://example.com/rss.xml',
  fieldFeedHint: 'RSS or Atom feed for your latest posts.',
  fieldTags: 'Tags',
  fieldTagsPlaceholder: 'Blog, Life, Tech',
  optional: 'Optional',
  previewTitle: 'Live preview',
  previewDefaultTitle: 'Your site name',
  previewDefaultDesc: 'Your site description',
  previewAvatarFallback: 'Avatar could not be loaded. Showing a fallback.',
  previewFeedActive: 'Feed URL included in the application.',
  outputTitle: 'Application output',
  formatTitle: 'Output format',
  formatLabels: { comment: 'Comment', markdown: 'Markdown', yaml: 'YAML', json: 'JSON' },
  customFormat: 'Custom',
  showMessage: 'Show output',
  hideMessage: 'Hide output',
  copy: 'Copy',
  copied: 'Copied!',
  copying: 'Copying…',
  copySelectFallback: 'Automatic copy is unavailable. Select and copy the output manually.',
  clear: 'Clear',
  validationRequired: 'Please fill in all required fields.',
  validationUrl: 'Please enter valid HTTP or HTTPS URLs.',
  commentLabelName: 'Name',
  commentLabelDesc: 'Description',
  commentLabelUrl: 'URL',
  commentLabelAvatar: 'Avatar',
  commentLabelFeed: 'Feed',
  commentLabelTags: 'Tags',
  commentSeparator: ': ',
};

export const ZH_CN_FRIEND_LINK_LABELS: FriendLinkLabels = {
  generatorTitle: '友链申请',
  generatorDesc: '填写站点信息，预览并复制友链申请。',
  fieldTitle: '站点名称',
  fieldTitlePlaceholder: '我的博客',
  fieldSiteUrl: '站点链接',
  fieldSiteUrlPlaceholder: 'https://example.com',
  fieldImgUrl: '头像链接',
  fieldImgUrlPlaceholder: 'https://example.com/avatar.png',
  fieldDesc: '站点简介',
  fieldDescPlaceholder: '简单介绍一下你的站点',
  fieldFeed: '订阅链接',
  fieldFeedPlaceholder: 'https://example.com/rss.xml',
  fieldFeedHint: '用于订阅最新文章的 RSS 或 Atom 链接。',
  fieldTags: '标签',
  fieldTagsPlaceholder: '博客，生活，技术',
  optional: '选填',
  previewTitle: '实时预览',
  previewDefaultTitle: '你的站点名称',
  previewDefaultDesc: '你的站点简介',
  previewAvatarFallback: '头像加载失败，已显示备用头像。',
  previewFeedActive: '申请信息已包含订阅链接。',
  outputTitle: '申请内容',
  formatTitle: '输出格式',
  formatLabels: { comment: '留言', markdown: 'Markdown', yaml: 'YAML', json: 'JSON' },
  customFormat: '自定义',
  showMessage: '展开内容',
  hideMessage: '收起内容',
  copy: '复制',
  copied: '已复制！',
  copying: '复制中…',
  copySelectFallback: '无法自动复制，请手动选择并复制内容。',
  clear: '清空',
  validationRequired: '请填写所有必填项。',
  validationUrl: '请输入有效的 HTTP 或 HTTPS 链接。',
  commentLabelName: '名称',
  commentLabelDesc: '简介',
  commentLabelUrl: '链接',
  commentLabelAvatar: '头像',
  commentLabelFeed: '订阅',
  commentLabelTags: '标签',
  commentSeparator: '：',
};

export type FriendLinkLabelOverrides = Omit<Partial<FriendLinkLabels>, 'formatLabels'> & {
  formatLabels?: Partial<FriendLinkLabels['formatLabels']>;
};

export function mergeFriendLinkLabels(overrides?: FriendLinkLabelOverrides): FriendLinkLabels {
  return {
    ...DEFAULT_FRIEND_LINK_LABELS,
    ...overrides,
    formatLabels: { ...DEFAULT_FRIEND_LINK_LABELS.formatLabels, ...overrides?.formatLabels },
  };
}

export interface FriendLinkGeneratorState {
  hasAnyInput: boolean;
  formReady: boolean;
  copiedMessage: boolean;
  format: string;
  data: FriendLinkData;
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function parseFriendTags(raw: string): string[] {
  return [...new Set(raw.split(/[,，、]/).map(tag => tag.trim()).filter(Boolean))];
}

export function normalizeFriendLinkInput(input: Partial<FriendLinkInput>): FriendLinkData {
  return {
    title: input.title?.trim() ?? '',
    siteUrl: input.siteUrl?.trim() ?? '',
    imgUrl: input.imgUrl?.trim() ?? '',
    desc: input.desc?.trim() ?? '',
    feed: input.feed?.trim() ?? '',
    tags: Array.isArray(input.tags)
      ? [...new Set(input.tags.flatMap(parseFriendTags))]
      : parseFriendTags(input.tags ?? ''),
  };
}

export function getAvatarInitial(title: string): string {
  return Array.from(title.trim())[0]?.toUpperCase() ?? '';
}

export function validateFriendLink(
  input: Partial<FriendLinkInput>,
  labels?: FriendLinkLabelOverrides,
): FriendLinkValidationResult {
  const data = normalizeFriendLinkInput(input);
  const texts = mergeFriendLinkLabels(labels);
  const errors: FriendLinkValidationResult['errors'] = {};
  const requiredFields = ['title', 'siteUrl', 'imgUrl', 'desc'] as const;
  const urlFields = ['siteUrl', 'imgUrl', 'feed'] as const;
  for (const field of requiredFields) {
    if (!data[field]) errors[field] = 'required';
  }
  for (const field of urlFields) {
    if (data[field] && !isValidHttpUrl(data[field])) errors[field] = 'invalid-url';
  }
  const firstErrorField = requiredFields.find(field => errors[field] === 'required')
    ?? urlFields.find(field => errors[field] === 'invalid-url');
  return {
    valid: firstErrorField === undefined,
    errors,
    firstErrorField,
    message: firstErrorField
      ? errors[firstErrorField] === 'required' ? texts.validationRequired : texts.validationUrl
      : '',
  };
}

export interface FriendLinkFormatOptions {
  format?: FriendLinkOutputFormat;
  formatter?: FriendLinkFormatter;
  labels?: FriendLinkLabelOverrides;
  usePlaceholders?: boolean;
}

function markdownText(text: string): string {
  return text.replace(/[\\`*_{}\[\]<>#!|~]/g, '\\$&').replace(/\r?\n/g, ' ');
}

function markdownCode(text: string): string {
  if (!text) return '';
  const flattened = text.replace(/\r?\n/g, ' ');
  const longest = Math.max(0, ...(flattened.match(/`+/g) ?? []).map(run => run.length));
  const fence = '`'.repeat(longest + 1);
  return longest ? fence + ' ' + flattened + ' ' + fence : fence + flattened + fence;
}

function yamlScalar(text: string): string {
  // JSON double-quoted strings are valid YAML scalars. Escape the extra
  // YAML line breaks and controls as well to preserve the original value.
  return JSON.stringify(text).replace(/[\u007f-\u009f\u2028\u2029]/g,
    char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}

export function formatFriendLinkOutput(
  input: Partial<FriendLinkInput> | FriendLinkData,
  options: FriendLinkFormatOptions = {},
): string {
  const labels = mergeFriendLinkLabels(options.labels);
  const data = normalizeFriendLinkInput(input);
  if (options.usePlaceholders) {
    data.title ||= labels.previewDefaultTitle;
    data.desc ||= labels.previewDefaultDesc;
    data.siteUrl ||= labels.fieldSiteUrlPlaceholder;
    data.imgUrl ||= labels.fieldImgUrlPlaceholder;
  }
  if (options.formatter) return options.formatter(data, { labels, format: 'custom' });

  const fields = [
    [labels.commentLabelName, data.title],
    [labels.commentLabelDesc, data.desc],
    [labels.commentLabelUrl, data.siteUrl],
    [labels.commentLabelAvatar, data.imgUrl],
  ];
  if (data.feed) fields.push([labels.commentLabelFeed, data.feed]);
  if (data.tags.length) fields.push([labels.commentLabelTags, data.tags.join(', ')]);

  switch (options.format ?? 'comment') {
    case 'markdown':
      return fields.map(([label, value], index) =>
        '- **' + markdownText(label) + ':** ' +
        (index === 2 || index === 3 || (index === 4 && data.feed)
          ? markdownCode(value) : markdownText(value))).join('\n');
    case 'yaml':
      return [
        '- name: ' + yamlScalar(data.title),
        '  url: ' + yamlScalar(data.siteUrl),
        '  avatar: ' + yamlScalar(data.imgUrl),
        '  description: ' + yamlScalar(data.desc),
        ...(data.feed ? ['  feed: ' + yamlScalar(data.feed)] : []),
        ...(data.tags.length ? ['  tags: [' + data.tags.map(yamlScalar).join(', ') + ']'] : []),
      ].join('\n');
    case 'json':
      return JSON.stringify({
        name: data.title, url: data.siteUrl, avatar: data.imgUrl, description: data.desc,
        ...(data.feed ? { feed: data.feed } : {}),
        ...(data.tags.length ? { tags: data.tags } : {}),
      }, null, 2);
    default:
      return fields.map(([label, value]) => label + labels.commentSeparator + value).join('\n');
  }
}

export interface CopyTextOptions {
  clipboard?: Pick<Clipboard, 'writeText'> | null;
  document?: Document | null;
}

export interface CopyTextResult {
  ok: boolean;
  method: 'clipboard' | 'execCommand' | 'none';
}

export async function copyTextWithFallback(text: string, options: CopyTextOptions = {}): Promise<CopyTextResult> {
  try {
    const clipboard = options.clipboard === undefined ? globalThis.navigator?.clipboard : options.clipboard;
    if (clipboard?.writeText) {
      await clipboard.writeText(text);
      return { ok: true, method: 'clipboard' };
    }
  } catch {
    // Clipboard access can be denied by the browser.
  }

  let textarea: HTMLTextAreaElement | undefined;
  try {
    const doc = options.document === undefined ? globalThis.document : options.document;
    if (!doc?.body || typeof doc.execCommand !== 'function') return { ok: false, method: 'none' };
    textarea = doc.createElement('textarea');
    textarea.value = text;
    textarea.readOnly = true;
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.opacity = '0';
    doc.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    if (doc.execCommand('copy')) return { ok: true, method: 'execCommand' };
  } catch {
    // Legacy copying may also be unavailable.
  } finally {
    try {
      textarea?.remove();
    } catch {
      // Cleanup of an unavailable document must not reject the copy attempt.
    }
  }
  return { ok: false, method: 'none' };
}

