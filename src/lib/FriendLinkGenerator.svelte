<script lang="ts">
  import { onDestroy, tick, untrack } from 'svelte';
  import {
    copyTextWithFallback, formatFriendLinkOutput, getAvatarInitial, isValidHttpUrl,
    mergeFriendLinkLabels, normalizeFriendLinkInput, validateFriendLink,
    type FriendLinkData, type FriendLinkFormatter, type FriendLinkGeneratorState,
    type FriendLinkInput, type FriendLinkLabelOverrides, type FriendLinkOutputFormat,
    type FriendLinkValidationField,
  } from './friend-link';

  interface Props {
    value?: Partial<FriendLinkInput>;
    format?: FriendLinkOutputFormat;
    formatter?: FriendLinkFormatter;
    formats?: FriendLinkOutputFormat[];
    allowFormatSwitch?: boolean;
    showPreviewCard?: boolean;
    defaultTagLabel?: string;
    theme?: 'light' | 'dark' | 'auto';
    accentColor?: string;
    labels?: FriendLinkLabelOverrides;
    copyHandler?: (text: string) => Promise<boolean>;
    onstatechange?: (state: FriendLinkGeneratorState) => void;
    oncopy?: (payload: { text: string; format: string; data: FriendLinkData }) => void;
    onclear?: () => void;
  }

  let {
    value = $bindable({}), format = $bindable('comment'), formatter,
    formats = ['comment', 'markdown', 'yaml', 'json'], allowFormatSwitch = true,
    showPreviewCard = true, defaultTagLabel = 'Blog', theme = 'auto',
    accentColor = '#36736c', labels, copyHandler, onstatechange, oncopy, onclear,
  }: Props = $props();

  const id = $props.id();
  let root = $state<HTMLElement>();
  let code = $state<HTMLElement>();
  let failedAvatarUrl = $state('');
  let showOutput = $state(false);
  let showValidation = $state(false);
  let customSelected = $state(true);
  let copied = $state(false);
  let copying = $state(false);
  let copiedKey = $state<string>();
  let fallbackKey = $state<string>();
  let copyTimer: ReturnType<typeof setTimeout> | undefined;
  let requestId = 0;

  const texts = $derived(mergeFriendLinkLabels(labels));
  const data = $derived(normalizeFriendLinkInput(value ?? {}));
  const validation = $derived(validateFriendLink(data, texts));
  const hasAnyInput = $derived(Boolean(data.title || data.siteUrl || data.imgUrl || data.desc
    || data.feed || (Array.isArray(value?.tags) ? data.tags.length : value?.tags?.trim())));
  const activeFormat = $derived(formatter && customSelected
    ? 'custom' : formats.includes(format) ? format : formats[0] ?? format);
  const output = $derived(formatFriendLinkOutput(data, {
    format: activeFormat === 'custom' ? undefined : activeFormat,
    formatter: activeFormat === 'custom' ? formatter : undefined,
    labels: texts, usePlaceholders: true,
  }));
  const outputKey = $derived(JSON.stringify([activeFormat, data, output]));
  const copiedMessage = $derived(validation.valid && copiedKey === outputKey);
  const previewTitle = $derived(data.title || texts.previewDefaultTitle);
  const previewDesc = $derived(data.desc || texts.previewDefaultDesc);
  const validSite = $derived(isValidHttpUrl(data.siteUrl));
  const avatarUrl = $derived(data.imgUrl);
  const validAvatar = $derived(isValidHttpUrl(avatarUrl));
  const avatarFailed = $derived(validAvatar && failedAvatarUrl === data.imgUrl);

  $effect(() => {
    // A fresh URL must be allowed to load, even after an earlier failure.
    avatarUrl;
    failedAvatarUrl = '';
  });

  $effect(() => {
    formatter;
    customSelected = true;
  });

  $effect(() => {
    if (validation.valid) showValidation = false;
  });

  $effect(() => {
    outputKey;
    untrack(() => {
      copiedKey = undefined;
      fallbackKey = undefined;
      copied = false;
      if (copyTimer) clearTimeout(copyTimer);
    });
  });

  $effect(() => {
    const state: FriendLinkGeneratorState = {
      hasAnyInput, formReady: validation.valid, copiedMessage, format: activeFormat,
      data: { ...data, tags: [...data.tags] },
    };
    const element = root;
    const callback = onstatechange;
    untrack(() => {
      callback?.(state);
      element?.dispatchEvent(new CustomEvent('friend-link:state', { bubbles: true, detail: state }));
    });
  });

  onDestroy(() => {
    requestId++;
    if (copyTimer) clearTimeout(copyTimer);
  });

  function setField(field: keyof FriendLinkInput, text: string) {
    value = { ...value, [field]: text };
  }

  function invalid(field: FriendLinkValidationField): boolean {
    return showValidation && Boolean(validation.errors[field]);
  }

  function chooseFormat(next: FriendLinkOutputFormat | 'custom') {
    customSelected = next === 'custom';
    if (next !== 'custom') format = next;
  }

  async function handleCopy() {
    if (copying) return;
    if (!validation.valid) {
      showValidation = true;
      root?.querySelector<HTMLInputElement>('[name="' + validation.firstErrorField + '"]')?.focus();
      return;
    }
    const request = ++requestId;
    const key = outputKey;
    const payload = { text: output, format: activeFormat, data: { ...data, tags: [...data.tags] } };
    copied = false;
    fallbackKey = undefined;
    copiedKey = undefined;
    if (copyTimer) clearTimeout(copyTimer);
    copying = true;
    let ok = false;
    try {
      ok = copyHandler ? await copyHandler(payload.text) : (await copyTextWithFallback(payload.text)).ok;
    } catch {
      // A host copy handler can reject. The output remains available for selection.
    }
    if (request !== requestId) return;
    copying = false;
    if (ok) {
      if (outputKey === key) {
        copiedKey = key;
        copied = true;
        copyTimer = setTimeout(() => { copied = false; }, 2000);
      }
      oncopy?.(payload);
    } else if (outputKey === key) {
      fallbackKey = key;
      showOutput = true;
      await tick();
      if (request !== requestId || outputKey !== key || !code?.isConnected) return;
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }
  }

  function handleClear() {
    requestId++;
    copying = false;
    value = {};
    failedAvatarUrl = '';
    showValidation = false;
    copied = false;
    copiedKey = undefined;
    fallbackKey = undefined;
    if (copyTimer) clearTimeout(copyTimer);
    onclear?.();
  }
</script>

<section class="generator" data-theme={theme} style:--accent={accentColor} bind:this={root} aria-label={texts.generatorTitle}>
  <header>
    <h2>{texts.generatorTitle}</h2>
    <p>{texts.generatorDesc}</p>
  </header>

  {#if showPreviewCard}
    <div class="preview">
      {#snippet cardContent()}
        <div class="avatar">
          {#if validAvatar && !avatarFailed}
            {#key data.imgUrl}
              <img src={data.imgUrl} alt={previewTitle} referrerpolicy="no-referrer"
                onerror={(event) => { if (event.currentTarget.getAttribute('src') === data.imgUrl) failedAvatarUrl = data.imgUrl; }} />
            {/key}
          {:else if getAvatarInitial(data.title)}
            <span>{getAvatarInitial(data.title)}</span>
          {:else}
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
              <circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3.6 9h16.8M3.6 15h16.8" />
            </svg>
          {/if}
        </div>
        <div class="card-content">
          <strong>{previewTitle}</strong>
          <span class="description" title={previewDesc}>{previewDesc}</span>
          <div class="tags">
            {#each data.tags.slice(0, 3) as tag (tag)}
              <span>{tag}</span>
            {:else}
              <span class="default-tag">{defaultTagLabel}</span>
            {/each}
          </div>
        </div>
        {#if validSite}
          <svg class="external" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>
        {/if}
      {/snippet}
      <div class="section-label">{texts.previewTitle}</div>
      {#if validSite}
        <a class="card" href={data.siteUrl} target="_blank" rel="noopener noreferrer">
          {@render cardContent()}
        </a>
      {:else}
        <div class="card">{@render cardContent()}</div>
      {/if}
      {#if avatarFailed}
        <p class="hint warning" role="status">{texts.previewAvatarFallback}</p>
      {:else if data.feed && isValidHttpUrl(data.feed)}
        <p class="hint">{texts.previewFeedActive}</p>
      {/if}
    </div>
  {/if}

  <form novalidate onsubmit={(event) => { event.preventDefault(); void handleCopy(); }}>
    {#snippet field(name: FriendLinkValidationField, label: string, placeholder: string, type = 'text', optional = false)}
      <div class="field">
        <label for={id + '-' + name}>
          {label}
          {#if optional}<span class="optional">{texts.optional}</span>{:else}<span class="required" aria-hidden="true">*</span>{/if}
        </label>
        <input id={id + '-' + name} {name} {type} required={!optional}
          value={value?.[name] ?? ''} {placeholder}
          aria-invalid={invalid(name) ? 'true' : undefined}
          aria-describedby={invalid(name) ? id + '-validation' : name === 'feed' ? id + '-feed-hint' : undefined}
          oninput={(event) => setField(name, event.currentTarget.value)} />
        {#if name === 'feed'}<p class="hint" id={id + '-feed-hint'}>{texts.fieldFeedHint}</p>{/if}
      </div>
    {/snippet}

    <div class="pair">
      {@render field('title', texts.fieldTitle, texts.fieldTitlePlaceholder)}
      <div class="field">
        <label for={id + '-tags'}>{texts.fieldTags}<span class="optional">{texts.optional}</span></label>
        <input id={id + '-tags'} name="tags" type="text" placeholder={texts.fieldTagsPlaceholder}
          value={Array.isArray(value?.tags) ? value.tags.join(', ') : value?.tags ?? ''}
          oninput={(event) => setField('tags', event.currentTarget.value)} />
      </div>
    </div>
    {@render field('siteUrl', texts.fieldSiteUrl, texts.fieldSiteUrlPlaceholder, 'url')}
    {@render field('imgUrl', texts.fieldImgUrl, texts.fieldImgUrlPlaceholder, 'url')}
    {@render field('desc', texts.fieldDesc, texts.fieldDescPlaceholder)}
    {@render field('feed', texts.fieldFeed, texts.fieldFeedPlaceholder, 'url', true)}

    {#if showValidation && !validation.valid}
      <p class="validation" id={id + '-validation'} role="alert">{validation.message}</p>
    {/if}

    <div class="output">
      {#if allowFormatSwitch}
        <div class="section-label" id={id + '-format'}>{texts.formatTitle}</div>
        <div class="formats" role="group" aria-labelledby={id + '-format'}>
          {#each [...new Set(formats)] as item (item)}
            <button type="button" class:active={activeFormat === item} aria-pressed={activeFormat === item}
              onclick={() => chooseFormat(item)}>{texts.formatLabels[item]}</button>
          {/each}
          {#if formatter}
            <button type="button" class:active={activeFormat === 'custom'} aria-pressed={activeFormat === 'custom'}
              onclick={() => chooseFormat('custom')}>{texts.customFormat}</button>
          {/if}
        </div>
      {/if}
      <div class="actions">
        <button type="button" class="toggle" aria-expanded={showOutput} aria-controls={id + '-output'}
          onclick={() => showOutput = !showOutput}>{showOutput ? texts.hideMessage : texts.showMessage}
          <svg aria-hidden="true" class:rotated={showOutput} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m4 6 4 4 4-4"/></svg>
        </button>
        <div class="buttons">
          <button type="button" class="clear" onclick={handleClear} disabled={!hasAnyInput && !showValidation}>{texts.clear}</button>
          <button type="submit" class="copy" disabled={copying}>
            {#if copied && copiedMessage}<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="m4 10 4 4 8-8"/></svg>{/if}
            {copying ? texts.copying : copied && copiedMessage ? texts.copied : texts.copy}
          </button>
        </div>
      </div>
      <div id={id + '-output'} hidden={!showOutput}>
        <pre aria-label={texts.outputTitle}><code bind:this={code}>{output}</code></pre>
      </div>
      {#if fallbackKey === outputKey}<p class="hint warning" role="status">{texts.copySelectFallback}</p>{/if}
      <span class="sr-only" role="status">{copied && copiedMessage ? texts.copied : ''}</span>
    </div>
  </form>
</section>

<style>
  .generator {
    --surface: var(--friend-link-surface, #fff);
    --input: var(--friend-link-input, #f5f7f5);
    --text: var(--friend-link-text, #233330);
    --muted: var(--friend-link-muted, #60716b);
    --border: var(--friend-link-border, #dce4df);
    --danger: var(--friend-link-danger, #b4233c);
    --warning: var(--friend-link-warning, #92601b);
    --brand: var(--friend-link-accent, var(--accent));
    color: var(--text); background: var(--surface); color-scheme: light;
    font-family: inherit; line-height: 1.5; display: grid; gap: 1.25rem; padding: 1.5rem;
    border: 1px solid var(--border); border-radius: 1rem; min-width: 0;
    container-type: inline-size;
  }
  .generator[data-theme="dark"] {
    --surface: var(--friend-link-surface, #202c2b);
    --input: var(--friend-link-input, #172522);
    --text: var(--friend-link-text, #edf3ee);
    --muted: var(--friend-link-muted, #a9bbb3);
    --border: var(--friend-link-border, #43554f);
    --danger: var(--friend-link-danger, #ff9baa);
    --warning: var(--friend-link-warning, #f6c579);
    color-scheme: dark;
  }
  @media (prefers-color-scheme: dark) {
    .generator[data-theme="auto"] {
      --surface: var(--friend-link-surface, #202c2b);
      --input: var(--friend-link-input, #172522);
      --text: var(--friend-link-text, #edf3ee);
      --muted: var(--friend-link-muted, #a9bbb3);
      --border: var(--friend-link-border, #43554f);
      --danger: var(--friend-link-danger, #ff9baa);
      --warning: var(--friend-link-warning, #f6c579);
      color-scheme: dark;
    }
  }
  .generator, .generator :where(*) { box-sizing: border-box; }
  h2 { font-size: 1.25rem; line-height: 1.3; letter-spacing: -.025em; margin: 0 0 .3rem; }
  p { margin: 0; }
  header p { color: var(--muted); font-size: .875rem; }
  .section-label { font-size: .8rem; font-weight: 650; color: var(--muted); margin-bottom: .5rem; }
  .card { display: flex; align-items: center; gap: .85rem; padding: .8rem; border-radius: .75rem;
    border: 1px solid var(--border); color: var(--text); text-decoration: none; background: var(--input); min-width: 0; }
  a.card:hover { border-color: var(--brand); }
  .avatar { display: grid; place-items: center; width: 3.75rem; height: 3.75rem; flex: 0 0 3.75rem;
    border-radius: .7rem; overflow: hidden; background: color-mix(in srgb, var(--brand) 15%, var(--surface));
    color: var(--brand); font-size: 1.5rem; font-weight: 750; }
  .avatar img { width: 100%; height: 100%; object-fit: cover; }
  .avatar svg { width: 1.7rem; height: 1.7rem; }
  .card-content { display: grid; gap: .2rem; flex: 1; min-width: 0; }
  .card-content strong, .description { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .description { color: var(--muted); font-size: .85rem; }
  .tags { display: flex; flex-wrap: wrap; gap: .3rem; margin-top: .1rem; }
  .tags span { color: var(--muted); font-size: .7rem; background: var(--surface); border: 1px solid var(--border);
    padding: .05rem .4rem; border-radius: .3rem; overflow-wrap: anywhere; max-width: 100%; }
  .tags .default-tag { border-style: dashed; }
  .external { flex: 0 0 1rem; width: 1rem; color: var(--muted); align-self: start; }
  .hint { color: var(--muted); font-size: .75rem; margin-top: .3rem; }
  .warning { color: var(--warning); }
  form { display: grid; gap: .85rem; min-width: 0; }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
  .field { display: grid; gap: .3rem; min-width: 0; }
  label { display: flex; align-items: center; gap: .3rem; color: var(--text); font-size: .82rem; font-weight: 600; }
  .required { color: var(--danger); }
  .optional { margin-left: auto; color: var(--muted); font-weight: 400; font-size: .72rem; }
  input { width: 100%; min-width: 0; padding: .65rem .75rem; border: 1px solid var(--border); border-radius: .5rem;
    background: var(--input); color: var(--text); font: inherit; font-size: .875rem; }
  input::placeholder { color: var(--muted); opacity: .8; }
  input[aria-invalid="true"] { border-color: var(--danger); }
  .validation { color: var(--danger); font-size: .82rem; }
  .output { padding-top: 1rem; border-top: 1px solid var(--border); min-width: 0; }
  .formats, .actions, .buttons { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; }
  .actions { justify-content: space-between; margin-top: .85rem; }
  button { font: inherit; font-size: .82rem; font-weight: 600; cursor: pointer; color: var(--text); border: 1px solid var(--border);
    background: var(--surface); border-radius: .5rem; padding: .5rem .8rem; }
  button:hover:not(:disabled) { border-color: var(--brand); }
  button:disabled { cursor: default; opacity: .5; }
  .formats button { border-radius: 2rem; padding: .35rem .8rem; }
  .formats .active { border-color: var(--brand); background: color-mix(in srgb, var(--brand) 13%, var(--surface)); }
  .toggle { display: flex; align-items: center; gap: .3rem; color: var(--muted); padding-left: 0; border-color: transparent; }
  .toggle svg { width: 1rem; height: 1rem; }
  .rotated { transform: rotate(180deg); }
  .copy { display: inline-flex; align-items: center; gap: .3rem; background: var(--brand); color: var(--friend-link-accent-text, white);
    border-color: var(--brand); min-width: 5.25rem; justify-content: center; }
  .copy svg { width: 1rem; height: 1rem; }
  pre { margin: .75rem 0 0; padding: .8rem; background: var(--input); border: 1px solid var(--border);
    border-radius: .5rem; font-size: .78rem; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 20rem; overflow: auto; }
  input:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid var(--brand); outline-offset: 2px; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @container (max-width: 360px) { .pair { grid-template-columns: 1fr; } }
  @media (max-width: 450px) { .generator { padding: 1rem; } }
</style>


