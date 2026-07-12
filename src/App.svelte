<script>
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  // Straight quotes plus curly/smart quote variants (written as escapes to avoid encoding issues)
  const QUOTE_CHARS = '\u0022\u0027\u201C\u201D\u2018\u2019'

  function stripQuotes(str) {
    const pattern = new RegExp(`^[${QUOTE_CHARS}]+|[${QUOTE_CHARS}]+$`, 'g')
    return String(str ?? '').trim().replace(pattern, '')
  }

  const SITES = [
    {
      id: 'crc',
      label: 'CRC',
      fields: ['title', 'quote', 'name', 'product'],
      sample: `Great Product
"The service was excellent, with fast delivery and great communication throughout the purchase process. Highly recommend both the product and the company to anyone looking for a reliable setup. Looking forward to many years of use from this."
Jane Smith
Product Name and Model

Fantastic Experience
"Was a pleasure to deal with your company. Service was excellent, dealing with experienced people, and after-order communication was first class. Thank you."
John Doe
Another Product Model`,
      placeholder: `Great Product
"The service was excellent..."
Jane Smith
Product Name and Model`,
      toSnippet(t) {
        return `<div class="testimonial_inner">
    <h2>${escapeHtml(t.title)}</h2>
    <p><span>"${escapeHtml(t.quote)}"</span></p>
    <h3>${escapeHtml(t.name)}</h3>
    <span class="testi_product">${escapeHtml(t.product)}</span>
</div>`
      },
    },
    {
      id: 'myg',
      label: 'MYG',
      fields: ['quote', 'name'],
      sample: `"Finally put power to the product and had it running for 4 days. This far exceeded my expectations. The team was courteous and very helpful, the product arrived a few days after ordering, and they price matched without me requesting - can't speak highly enough of their service."
Jane Doe, Anytown, State`,
      placeholder: `"Quote text goes here..."
Name, Suburb, State`,
      toSnippet(t) {
        return `<div class="testimonial_text">
    <div>
        <h2>${escapeHtml(t.name)}</h2>
        <p><span>${escapeHtml(t.quote)}</span></p>
    </div>
</div>`
      },
    },
  ]

  let activeSiteId = SITES[0].id
  let rawInputs = Object.fromEntries(SITES.map((s) => [s.id, '']))

  $: site = SITES.find((s) => s.id === activeSiteId)
  $: rawInput = rawInputs[activeSiteId]

  function parseTestimonials(text, fields) {
    const normalized = text.replace(/\r\n/g, '\n').trim()
    if (!normalized) return []

    return normalized
      .split(/\n\s*\n+/)
      .map((block) => block.split('\n').map((l) => l.trim()).filter(Boolean))
      .filter((lines) => lines.length > 0)
      .map((lines) => {
        const entry = {}
        fields.forEach((field, i) => {
          entry[field] = (lines[i] || '').trim()
        })
        if ('quote' in entry) entry.quote = stripQuotes(entry.quote)
        return entry
      })
  }

  $: testimonials = parseTestimonials(rawInput, site.fields)
  $: snippets = testimonials.map((t) => site.toSnippet(t))
  $: combinedSnippets = snippets.join('\n\n')

  let copyError = ''
  let copiedAll = false
  let copiedIndex = -1

  function fallbackCopy(text) {
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.focus()
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    if (!ok) throw new Error('execCommand copy failed')
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text)
    } catch (e) {
      fallbackCopy(text)
    }
  }

  async function copyAll() {
    try {
      await copyText(combinedSnippets)
      copyError = ''
      copiedAll = true
      setTimeout(() => (copiedAll = false), 1500)
    } catch (e) {
      copyError = 'Copy failed - please select and copy manually.'
    }
  }

  async function copyOne(i) {
    try {
      await copyText(snippets[i])
      copyError = ''
      copiedIndex = i
      setTimeout(() => {
        if (copiedIndex === i) copiedIndex = -1
      }, 1500)
    } catch (e) {
      copyError = 'Copy failed - please select and copy manually.'
    }
  }

  function selectSite(id) {
    activeSiteId = id
    copyError = ''
  }

  function loadSample() {
    rawInputs[activeSiteId] = site.sample
  }

  function clearAll() {
    rawInputs[activeSiteId] = ''
  }
</script>

<main>
  <header>
    <h1>Testimonial &rarr; HTML Snippet Generator</h1>
    <p class="subtitle">
      Paste testimonials below, one per block, separated by a blank line. Each block should have
      {site.fields.length} lines, in order: {site.fields.join(', ')}.
    </p>
  </header>

  <div class="tabs" role="tablist">
    {#each SITES as s (s.id)}
      <button
        type="button"
        role="tab"
        aria-selected={s.id === activeSiteId}
        class="tab"
        class:active={s.id === activeSiteId}
        on:click={() => selectSite(s.id)}
      >
        {s.label}
      </button>
    {/each}
  </div>

  <div class="layout">
    <section class="pane">
      <div class="pane-header">
        <h2>Input</h2>
        <div class="actions">
          <button type="button" on:click={loadSample}>Load sample</button>
          <button type="button" on:click={clearAll} disabled={!rawInput}>Clear</button>
        </div>
      </div>
      <textarea
        bind:value={rawInputs[activeSiteId]}
        placeholder={site.placeholder}
        spellcheck="false"
      ></textarea>
    </section>

    <section class="pane">
      <div class="pane-header">
        <h2>Output</h2>
        <div class="actions">
          <span class="count">
            {testimonials.length} snippet{testimonials.length === 1 ? '' : 's'}
          </span>
          <button type="button" on:click={copyAll} disabled={!testimonials.length}>
            {copiedAll ? 'Copied!' : 'Copy all'}
          </button>
        </div>
      </div>

      {#if copyError}
        <p class="copy-error">{copyError}</p>
      {/if}

      <div class="results">
        {#if !testimonials.length}
          <p class="empty">No testimonials parsed yet. Paste some text on the left to begin.</p>
        {/if}

        {#each testimonials as t, i (i)}
          <article class="card">
            <div class="card-header">
              <span class="card-title">{t.title || t.name || `Testimonial ${i + 1}`}</span>
              <button type="button" on:click={() => copyOne(i)}>
                {copiedIndex === i ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <pre><code>{snippets[i]}</code></pre>
            <details>
              <summary>Preview</summary>
              <div class="preview">
                {@html snippets[i]}
              </div>
            </details>
          </article>
        {/each}
      </div>
    </section>
  </div>
</main>

<style>
  :global(html, body) {
    margin: 0;
    padding: 0;
  }

  :global(body) {
    background: #f5f6f8;
    color: #1a1a1a;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial,
      sans-serif;
  }

  @media (prefers-color-scheme: dark) {
    :global(body) {
      background: #16181c;
      color: #e7e9ea;
    }
  }

  main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem 1.5rem 4rem;
  }

  header h1 {
    font-size: 1.6rem;
    margin: 0 0 0.5rem;
  }

  .subtitle {
    color: #666;
    max-width: 70ch;
    line-height: 1.5;
  }

  @media (prefers-color-scheme: dark) {
    .subtitle {
      color: #9aa0a6;
    }
  }

  .tabs {
    display: flex;
    gap: 0.25rem;
    margin-top: 1.25rem;
    border-bottom: 1px solid #ddd;
  }

  @media (prefers-color-scheme: dark) {
    .tabs {
      border-bottom-color: #3a3d42;
    }
  }

  .tab {
    font: inherit;
    font-size: 0.9rem;
    padding: 0.5rem 1rem;
    border: none;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: #666;
    cursor: pointer;
    border-radius: 0;
  }

  @media (prefers-color-scheme: dark) {
    .tab {
      color: #9aa0a6;
    }
  }

  .tab:hover {
    color: #1a1a1a;
  }

  @media (prefers-color-scheme: dark) {
    .tab:hover {
      color: #e7e9ea;
    }
  }

  .tab.active {
    color: #1a1a1a;
    border-bottom-color: #1a1a1a;
    font-weight: 600;
  }

  @media (prefers-color-scheme: dark) {
    .tab.active {
      color: #e7e9ea;
      border-bottom-color: #e7e9ea;
    }
  }

  .layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
    margin-top: 1.5rem;
  }

  @media (max-width: 900px) {
    .layout {
      grid-template-columns: 1fr;
    }
  }

  .pane {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .pane-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.5rem;
    gap: 0.5rem;
  }

  .pane-header h2 {
    font-size: 1rem;
    margin: 0;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .count {
    font-size: 0.85rem;
    color: #666;
  }

  @media (prefers-color-scheme: dark) {
    .count {
      color: #9aa0a6;
    }
  }

  .copy-error {
    color: #c0392b;
    font-size: 0.85rem;
    margin: 0.25rem 0 0.75rem;
  }

  button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.35rem 0.75rem;
    border: 1px solid #ccc;
    border-radius: 6px;
    background: #fff;
    color: inherit;
    cursor: pointer;
  }

  button:hover:not(:disabled) {
    background: #eee;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (prefers-color-scheme: dark) {
    button {
      background: #22252a;
      border-color: #3a3d42;
    }
    button:hover:not(:disabled) {
      background: #2b2f35;
    }
  }

  textarea {
    flex: 1;
    min-height: 480px;
    resize: vertical;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.9rem;
    line-height: 1.5;
    padding: 0.75rem;
    border-radius: 8px;
    border: 1px solid #ccc;
    background: #fff;
    color: inherit;
  }

  @media (prefers-color-scheme: dark) {
    textarea {
      background: #1c1e22;
      border-color: #3a3d42;
    }
  }

  .results {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    overflow-y: auto;
    max-height: 600px;
    padding-right: 0.25rem;
  }

  .empty {
    color: #666;
  }

  .card {
    border: 1px solid #ddd;
    border-radius: 8px;
    background: #fff;
    padding: 0.75rem;
  }

  @media (prefers-color-scheme: dark) {
    .card {
      background: #1c1e22;
      border-color: #3a3d42;
    }
  }

  .card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .card-title {
    font-weight: 600;
    font-size: 0.9rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  pre {
    margin: 0;
    padding: 0.75rem;
    background: #f0f1f3;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 0.8rem;
    line-height: 1.4;
  }

  @media (prefers-color-scheme: dark) {
    pre {
      background: #111214;
    }
  }

  details {
    margin-top: 0.5rem;
  }

  summary {
    cursor: pointer;
    font-size: 0.85rem;
    color: #666;
  }

  @media (prefers-color-scheme: dark) {
    summary {
      color: #9aa0a6;
    }
  }

  .preview {
    margin-top: 0.5rem;
    padding: 0.75rem;
    border: 1px dashed #ccc;
    border-radius: 6px;
  }

  .preview :global(h2) {
    margin: 0 0 0.5rem;
    font-size: 1.1rem;
  }

  .preview :global(h3) {
    margin: 0.5rem 0 0.25rem;
    font-size: 0.95rem;
  }

  .preview :global(.testi_product) {
    font-size: 0.85rem;
    color: #666;
  }
</style>
