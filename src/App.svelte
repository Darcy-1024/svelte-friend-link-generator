<script lang="ts">
  import { tick } from 'svelte';
  import {
    FriendLinkGenerator, DEFAULT_FRIEND_LINK_LABELS, ZH_CN_FRIEND_LINK_LABELS,
    normalizeFriendLinkInput, type FriendLinkInput, type FriendLinkOutputFormat,
    type FriendLinkGeneratorState, type FriendLinkFormatter,
  } from './lib';

  let dark = $state(false);
  let chinese = $state(false);
  let accentColor = $state('#36736c');
  let theme = $state<'light' | 'dark' | 'auto'>('light');
  let format = $state<FriendLinkOutputFormat>('comment');
  let custom = $state(false);
  let value = $state<Partial<FriendLinkInput>>({});
  let componentState = $state<FriendLinkGeneratorState>({
    hasAnyInput: false, formReady: false, copiedMessage: false,
    format: 'comment', data: normalizeFriendLinkInput({}),
  });
  let lastCopiedFormat = $state('—');
  const labels = $derived(chinese ? ZH_CN_FRIEND_LINK_LABELS : DEFAULT_FRIEND_LINK_LABELS);
  const formats: FriendLinkOutputFormat[] = ['comment', 'markdown', 'yaml', 'json'];

  const sampleAvatar = new URL('sample-avatar.svg', document.baseURI).href;
  const brokenAvatar = new URL('index.html', document.baseURI).href;

  function fillExample(broken = false) {
    value = {
      title: chinese ? '山间笔记' : 'Notes from the trail',
      siteUrl: 'https://example.com',
      imgUrl: broken ? brokenAvatar : sampleAvatar,
      desc: chinese ? '记录旅途、生活与日常发现。' : 'A small journal of trails, travels, and everyday discoveries.',
      feed: 'https://example.com/rss.xml',
      tags: chinese ? '博客，旅行，摄影' : 'Blog, Travel, Photography',
    };
  }

  function reset() {
    value = {};
    lastCopiedFormat = '—';
  }

  function escapeHtml(text: string): string {
    return text.replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[char]!);
  }

  const htmlFormatter: FriendLinkFormatter = (data, { labels }) => {
    const entries = [
      [labels.commentLabelName, data.title], [labels.commentLabelUrl, data.siteUrl],
      [labels.commentLabelAvatar, data.imgUrl], [labels.commentLabelDesc, data.desc],
      ...(data.feed ? [[labels.commentLabelFeed, data.feed]] : []),
      ...(data.tags.length ? [[labels.commentLabelTags, data.tags.join(', ')]] : []),
    ];
    return ['<table>', ...entries.map(([label, text]) =>
      '  <tr><th>' + escapeHtml(label) + '</th><td>' + escapeHtml(text) + '</td></tr>'), '</table>'].join('\n');
  };

  async function selectFormat(next: string) {
    if (next === 'custom') {
      if (custom && componentState.format !== 'custom') {
        custom = false;
        await tick();
      }
      custom = true;
    } else {
      custom = false;
      format = next as FriendLinkOutputFormat;
    }
  }

  function toggleDark() {
    dark = !dark;
    theme = dark ? 'dark' : 'light';
  }

  $effect(() => {
    document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  });
</script>

<div class="page" class:dark style:--accent={accentColor}>
  <header class="top">
    <div class="brand">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#36736c" />
        <g fill="none" stroke="white" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="m17 23 6-6M15 25l-2 2a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 0M25 15l2-2a5 5 0 0 1 7 7l-6 6a5 5 0 0 1-7 0" />
        </g>
      </svg>
      <span>svelte-friend-link-generator</span>
    </div>
    <nav aria-label={chinese ? '演示设置' : 'Demo settings'}>
      <button type="button" aria-pressed={dark} onclick={toggleDark}>
        {#if dark}☀{:else}☾{/if} {dark ? (chinese ? '浅色' : 'Light') : (chinese ? '深色' : 'Dark')}
      </button>
      <button type="button" onclick={() => chinese = !chinese}>{chinese ? 'EN' : '简体中文'}</button>
      <a href="https://github.com/Darcy-1024/svelte-friend-link-generator" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
    </nav>
  </header>

  <main>
    <div class="intro">
      <span class="version">v0.1.0</span>
      <h1>{chinese ? '生成友链申请' : 'Create a friend link'}</h1>
      <p>{chinese ? '填写你的站点信息，实时预览友链卡片，并以所需格式复制申请内容。' : 'Enter your site details, preview the card and copy a ready-to-share application in your preferred format.'}</p>
    </div>

    <div class="workspace">
      <aside class="controls" aria-labelledby="controls-heading">
        <h2 id="controls-heading">{chinese ? '演示设置' : 'Playground controls'}</h2>
        <fieldset>
          <legend>{chinese ? '示例预设' : 'Sample presets'}</legend>
          <div class="presets">
            <button class="primary-preset" type="button" onclick={() => fillExample()}>{chinese ? '填入有效示例' : 'Fill Valid Example'}</button>
            <button type="button" onclick={() => fillExample(true)}>{chinese ? '头像加载失败示例' : 'Broken Avatar Fallback Demo'}</button>
            <button type="button" onclick={reset}>{chinese ? '重置为空白' : 'Reset Blank'}</button>
          </div>
        </fieldset>
        <fieldset>
          <legend>{chinese ? '外观' : 'Appearance'}</legend>
          <div class="color-row">
            <label for="accent">{chinese ? '强调色' : 'Accent color'}</label>
            <div class="color-value"><input id="accent" type="color" bind:value={accentColor} /><span>{accentColor}</span></div>
          </div>
          <label for="theme">{chinese ? '主题模式' : 'Theme mode'}</label>
          <select id="theme" bind:value={theme}>
            <option value="light">{chinese ? '浅色' : 'Light'}</option>
            <option value="dark">{chinese ? '深色' : 'Dark'}</option>
            <option value="auto">{chinese ? '跟随系统' : 'Auto'}</option>
          </select>
        </fieldset>
        <fieldset>
          <legend>{chinese ? '输出' : 'Output'}</legend>
          <label for="format">{labels.formatTitle}</label>
          <select id="format" value={componentState.format}
            onchange={(event) => void selectFormat(event.currentTarget.value)}>
            {#each formats as item}<option value={item}>{labels.formatLabels[item]}</option>{/each}
            <option value="custom">{chinese ? '自定义 HTML 表格' : 'Custom HTML Table'}</option>
          </select>
          <label class="check"><input type="checkbox" bind:checked={custom} /> {chinese ? '启用自定义 HTML 格式' : 'Enable custom HTML formatter'}</label>
        </fieldset>
        <fieldset>
          <legend>{chinese ? '组件状态' : 'Component State'}</legend>
          <dl class="state">
            {#each ['hasAnyInput', 'formReady', 'copiedMessage'] as key}
              <div><dt>{key}</dt><dd class:truthy={componentState[key as 'hasAnyInput' | 'formReady' | 'copiedMessage']}>{String(componentState[key as 'hasAnyInput' | 'formReady' | 'copiedMessage'])}</dd></div>
            {/each}
            <div><dt>lastCopiedFormat</dt><dd>{lastCopiedFormat}</dd></div>
          </dl>
        </fieldset>
      </aside>
      <section class="stage" aria-label={chinese ? '实时组件' : 'Live component'}>
        <FriendLinkGenerator bind:value bind:format {accentColor} {theme} {labels}
          formatter={custom ? htmlFormatter : undefined}
          onstatechange={(next) => componentState = next}
          oncopy={(payload) => lastCopiedFormat = payload.format}
          onclear={() => lastCopiedFormat = '—'} />
      </section>
    </div>
  </main>
</div>

<style>
  :global(*) { box-sizing: border-box; }
  :global(body) { margin: 0; font-family: 'Inter', 'Microsoft YaHei', system-ui, sans-serif; }
  .page { --surface: #fff; --background: #f3f5f2; --text: #1c302f; --muted: #60716e; --border: #dce4df;
    min-height: 100vh; color: var(--text); background: var(--background); }
  .dark { --surface: #202c2b; --background: #121d1c; --text: #edf3ee; --muted: #a9bbb3; --border: #43554f; color-scheme: dark; }
  .top { min-height: 68px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .75rem 5%;
    border-bottom: 1px solid var(--border); background: var(--surface); }
  .brand { display: flex; align-items: center; gap: .65rem; font-size: .95rem; font-weight: 700; letter-spacing: -.03em; overflow-wrap: anywhere; }
  .brand svg { width: 34px; height: 34px; flex: 0 0 34px; }
  nav { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; }
  nav a, nav button { font: inherit; font-size: .82rem; font-weight: 600; color: var(--text); text-decoration: none; }
  main { max-width: 1180px; margin: auto; padding: 2.5rem 1.5rem 3rem; }
  .intro { margin-bottom: 1.8rem; }
  .version { font-size: .75rem; color: var(--muted); font-family: ui-monospace, monospace; }
  h1 { font-size: clamp(1.9rem, 4vw, 3rem); letter-spacing: -.045em; line-height: 1.15; margin: .4rem 0 .65rem; }
  p { color: var(--muted); margin: 0; line-height: 1.6; }
  .workspace { display: grid; grid-template-columns: minmax(250px, .8fr) minmax(0, 1.45fr); gap: 1.5rem; align-items: start; }
  .controls { border: 1px solid var(--border); border-radius: 1rem; background: var(--surface); display: grid; gap: 1.25rem; padding: 1.5rem; }
  .stage { min-width: 0; }
  h2 { margin: 0; font-size: 1.15rem; letter-spacing: -.025em; }
  fieldset { border: 0; border-top: 1px solid var(--border); padding: .8rem 0 0; margin: 0; min-width: 0; display: grid; gap: .65rem; }
  legend { font-weight: 650; font-size: .83rem; color: var(--muted); padding-right: .5rem; }
  button, select { font: inherit; color: var(--text); border: 1px solid var(--border); border-radius: .5rem; padding: .65rem .8rem; background: var(--surface); cursor: pointer; }
  button { font-size: .85rem; font-weight: 600; }
  button:hover, select:hover { border-color: var(--accent); }
  .presets { display: grid; gap: .5rem; }
  .presets button { text-align: left; }
  .primary-preset { background: var(--accent); border-color: var(--accent); color: white; }
  label { font-size: .85rem; font-weight: 600; }
  select { width: 100%; font-size: .85rem; background: var(--background); }
  .color-row, .color-value { display: flex; align-items: center; justify-content: space-between; gap: .65rem; }
  .color-value { font-size: .8rem; color: var(--muted); font-family: ui-monospace, monospace; }
  input[type="color"] { width: 42px; height: 34px; padding: 3px; border: 1px solid var(--border); border-radius: .4rem; background: var(--surface); cursor: pointer; }
  .check { display: flex; align-items: center; gap: .5rem; font-weight: 500; font-size: .8rem; }
  input[type="checkbox"] { width: 1rem; height: 1rem; accent-color: var(--accent); }
  .state { display: grid; margin: 0; gap: .5rem; font-size: .76rem; font-family: ui-monospace, monospace; }
  .state div { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
  dt { color: var(--muted); }
  dd { margin: 0; font-weight: 600; padding: .15rem .4rem; background: var(--background); border-radius: .3rem; }
  .truthy { color: var(--text); background: color-mix(in srgb, var(--accent) 20%, var(--surface)); }
  button:focus-visible, select:focus-visible, input:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  @media (max-width: 760px) { main { padding: 1.8rem 1rem; } .workspace { grid-template-columns: 1fr; } }
  @media (max-width: 500px) { .top { flex-wrap: wrap; padding: .75rem 1rem; } .controls { padding: 1rem; } }
</style>


