import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FRIEND_LINK_LABELS, ZH_CN_FRIEND_LINK_LABELS, copyTextWithFallback,
  formatFriendLinkOutput, getAvatarInitial, isValidHttpUrl, mergeFriendLinkLabels,
  normalizeFriendLinkInput, parseFriendTags, validateFriendLink,
  type FriendLinkInput,
} from './friend-link.ts';

const valid: FriendLinkInput = {
  title: 'Trail notes', siteUrl: 'https://example.com', imgUrl: 'https://example.com/avatar.png',
  desc: 'A travel journal', feed: 'https://example.com/feed.xml', tags: 'Blog, Travel',
};

test('HTTP(S) URL validation trims and accepts both protocols', () => {
  for (const url of [' https://example.com/a ', 'http://localhost:5173', 'https://例子.测试']) {
    assert.equal(isValidHttpUrl(url), true);
  }
});

test('URL validation rejects empty, malformed and other protocols', () => {
  for (const url of ['', '  ', 'example.com', '/relative', 'https://', 'ftp://example.com', 'javascript:alert(1)', 'data:image/svg+xml,test']) {
    assert.equal(isValidHttpUrl(url), false, url);
  }
});

test('tags split three separators, trim and deduplicate in order', () => {
  assert.deepEqual(parseFriendTags(' Blog, 旅行，Blog、技术、、 旅行, '), ['Blog', '旅行', '技术']);
  assert.deepEqual(parseFriendTags(' ,，、 '), []);
});

test('avatar initials preserve Unicode code points and uppercase Latin titles', () => {
  assert.equal(getAvatarInitial(' apple '), 'A');
  assert.equal(getAvatarInitial('😀 smile'), '😀');
  assert.equal(getAvatarInitial(' 中文'), '中');
  assert.equal(getAvatarInitial('  '), '');
});

test('normalize trims every scalar and supplies empty optional values', () => {
  assert.deepEqual(normalizeFriendLinkInput({ title: ' a ', siteUrl: ' https://a.com ', imgUrl: ' https://a.com/a ', desc: ' desc ', feed: ' feed ', tags: ' x, x、y ' }), {
    title: 'a', siteUrl: 'https://a.com', imgUrl: 'https://a.com/a', desc: 'desc', feed: 'feed', tags: ['x', 'y'],
  });
  assert.deepEqual(normalizeFriendLinkInput({}), { title: '', siteUrl: '', imgUrl: '', desc: '', feed: '', tags: [] });
});

test('normalize accepts arrays and does not mutate the input', () => {
  const tags = [' one ', 'two、three', 'one', ''];
  assert.deepEqual(normalizeFriendLinkInput({ tags }).tags, ['one', 'two', 'three']);
  assert.deepEqual(tags, [' one ', 'two、three', 'one', '']);
});

test('validation accepts complete inputs with optional fields omitted', () => {
  assert.deepEqual(validateFriendLink(valid), { valid: true, errors: {}, firstErrorField: undefined, message: '' });
  assert.equal(validateFriendLink({ ...valid, feed: '', tags: undefined }).valid, true);
});

test('validation reports required fields and prioritizes the first missing field', () => {
  const result = validateFriendLink({ title: ' ', siteUrl: 'bad' });
  assert.deepEqual(result.errors, { title: 'required', imgUrl: 'required', desc: 'required', siteUrl: 'invalid-url' });
  assert.equal(result.firstErrorField, 'title');
  assert.equal(result.message, DEFAULT_FRIEND_LINK_LABELS.validationRequired);
});

test('validation reports invalid HTTP(S) fields including optional feed', () => {
  const result = validateFriendLink({ ...valid, siteUrl: 'bad', imgUrl: 'ftp://example.com', feed: 'bad' }, ZH_CN_FRIEND_LINK_LABELS);
  assert.deepEqual(result.errors, { siteUrl: 'invalid-url', imgUrl: 'invalid-url', feed: 'invalid-url' });
  assert.equal(result.firstErrorField, 'siteUrl');
  assert.equal(result.message, ZH_CN_FRIEND_LINK_LABELS.validationUrl);
  assert.equal(validateFriendLink({ ...valid, feed: 'bad' }).firstErrorField, 'feed');
});

test('comment output maintains reference field order and localized labels', () => {
  assert.equal(formatFriendLinkOutput(valid), [
    'Name: Trail notes', 'Description: A travel journal', 'URL: https://example.com',
    'Avatar: https://example.com/avatar.png', 'Feed: https://example.com/feed.xml', 'Tags: Blog, Travel',
  ].join('\n'));
  assert.match(formatFriendLinkOutput(valid, { labels: ZH_CN_FRIEND_LINK_LABELS }), /^名称：Trail notes/);
});

test('comment omits empty optional fields', () => {
  assert.equal(formatFriendLinkOutput({ ...valid, tags: '', feed: ' ' }).split('\n').length, 4);
});

test('markdown renders bold labels and code URLs with escaped text', () => {
  const output = formatFriendLinkOutput({ ...valid, title: 'A *bold* name' }, { format: 'markdown' });
  assert.ok(output.includes('- **Name:** A \\*bold\\* name'));
  assert.ok(output.includes('- **URL:** `https://example.com`'));
  assert.ok(output.includes('- **Feed:** `https://example.com/feed.xml`'));
  assert.ok(output.includes('- **Tags:** Blog, Travel'));
});

test('YAML uses list-item keys and quotes special values', () => {
  const output = formatFriendLinkOutput({
    ...valid, title: 'true: #hello', desc: 'say "hi"\nnew\\line', tags: ['no', '[x]', 'a: b'],
  }, { format: 'yaml' });
  assert.equal(output, [
    '- name: "true: #hello"', '  url: "https://example.com"', '  avatar: "https://example.com/avatar.png"',
    '  description: "say \\"hi\\"\\nnew\\\\line"', '  feed: "https://example.com/feed.xml"',
    '  tags: ["no", "[x]", "a: b"]',
  ].join('\n'));
});

test('YAML omits empty optional fields and escapes Unicode line separators', () => {
  const output = formatFriendLinkOutput({ ...valid, desc: 'a\u2028b', feed: '', tags: [] }, { format: 'yaml' });
  assert.ok(output.includes('description: "a\\u2028b"'));
  assert.doesNotMatch(output, /feed:|tags:/);
});

test('JSON pretty prints the application schema with normalized optional values', () => {
  const result = formatFriendLinkOutput(valid, { format: 'json' });
  assert.equal(result, JSON.stringify({
    name: valid.title, url: valid.siteUrl, avatar: valid.imgUrl, description: valid.desc,
    feed: valid.feed, tags: ['Blog', 'Travel'],
  }, null, 2));
  assert.deepEqual(JSON.parse(formatFriendLinkOutput({ ...valid, feed: '', tags: [] }, { format: 'json' })), {
    name: valid.title, url: valid.siteUrl, avatar: valid.imgUrl, description: valid.desc,
  });
});

test('custom formatter overrides the built-in choice and receives normalized data and labels', () => {
  assert.equal(formatFriendLinkOutput({ title: ' hi ' }, {
    format: 'json', labels: { commentLabelName: 'Site' },
    formatter: (data, context) => {
      assert.equal(context.format, 'custom');
      assert.equal(context.labels.commentLabelName, 'Site');
      return data.title;
    },
  }), 'hi');
});

test('placeholders replace empty required fields without adding optional fields', () => {
  const output = formatFriendLinkOutput({}, { usePlaceholders: true });
  assert.equal(output, [
    'Name: Your site name', 'Description: Your site description', 'URL: https://example.com',
    'Avatar: https://example.com/avatar.png',
  ].join('\n'));
  assert.equal(formatFriendLinkOutput({}, { usePlaceholders: false }), 'Name: \nDescription: \nURL: \nAvatar: ');
});

test('labels merge independently without mutating defaults', () => {
  const merged = mergeFriendLinkLabels({ copy: 'Send', formatLabels: { comment: 'Text' } });
  assert.equal(merged.copy, 'Send');
  assert.equal(merged.clear, DEFAULT_FRIEND_LINK_LABELS.clear);
  assert.equal(merged.formatLabels.comment, 'Text');
  assert.equal(merged.formatLabels.markdown, 'Markdown');
  merged.formatLabels.yaml = 'Changed';
  assert.equal(DEFAULT_FRIEND_LINK_LABELS.formatLabels.yaml, 'YAML');
});

test('copy helper prefers injected clipboard', async () => {
  let received = '';
  const result = await copyTextWithFallback('text', { clipboard: { async writeText(text) { received = text; } }, document: null });
  assert.equal(received, 'text');
  assert.deepEqual(result, { ok: true, method: 'clipboard' });
});

function mockDocument(result: boolean, throws = false) {
  let removed = false;
  let appended = false;
  let selected = false;
  const textarea = {
    value: '', readOnly: false, style: {}, select() { selected = true; },
    setSelectionRange(start: number, end: number) { assert.equal(start, 0); assert.equal(end, textarea.value.length); },
    remove() { removed = true; },
  };
  const document = {
    body: { appendChild(element: unknown) { assert.equal(element, textarea); appended = true; } },
    createElement(tag: string) { assert.equal(tag, 'textarea'); return textarea; },
    execCommand(command: string) { assert.equal(command, 'copy'); if (throws) throw Error('denied'); return result; },
  } as unknown as Document;
  return { document, textarea, verify() { assert.ok(removed && appended && selected && textarea.readOnly); } };
}

test('copy helper falls back to a readonly textarea when clipboard rejects', async () => {
  const mock = mockDocument(true);
  const result = await copyTextWithFallback('hello', {
    clipboard: { async writeText() { throw Error('denied'); } }, document: mock.document,
  });
  assert.deepEqual(result, { ok: true, method: 'execCommand' });
  assert.equal(mock.textarea.value, 'hello');
  mock.verify();
});

test('copy helper reports legacy failure and always removes the textarea', async () => {
  for (const throws of [false, true]) {
    const mock = mockDocument(false, throws);
    assert.deepEqual(await copyTextWithFallback('hello', { clipboard: null, document: mock.document }), { ok: false, method: 'none' });
    mock.verify();
  }
});

test('copy helper tolerates unavailable clipboard and document', async () => {
  assert.deepEqual(await copyTextWithFallback('hello', { clipboard: null, document: null }), { ok: false, method: 'none' });
});

