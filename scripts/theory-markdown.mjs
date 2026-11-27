import { Marked, marked } from 'marked';

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[ch]);
const alertPattern = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][\t ]*(?:\n|$)/i;

function url(value) {
  const href = value.trim();
  if (/[\u0000-\u0020\u007f]/.test(href)) return null;
  try {
    const parsed = new URL(href, 'https://learnhub.invalid/');
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? href : null;
  } catch { return null; }
}

// Only Markdown-generated elements are emitted. Embedded HTML is shown as text.
export function renderTheory(markdown) {
  const headings = [];
  const used = new Set();
  const tokens = marked.lexer(markdown);
  let firstLevel = 6;
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'heading') firstLevel = Math.min(firstLevel, token.depth);
  });
  const base = new marked.Renderer();
  const compiler = new Marked({ gfm: true });
  compiler.use({ renderer: {
    html({ text }) { return escape(text); },
    heading({ depth, text, tokens }) {
      const label = text.replace(/[`*_]/g, '');
      const stem = label.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'heading';
      const baseId = 'theory-' + stem;
      let id = baseId;
      for (let suffix = 2; used.has(id); suffix++) id = baseId + '-' + suffix;
      used.add(id);
      const tag = 'h' + Math.min(6, 3 + depth - firstLevel);
      headings.push({ id, label, depth });
      return `<${tag} id="${id}">${this.parser.parseInline(tokens)}</${tag}>`;
    },
    code({ lang, text }) {
      const label = lang?.trim().split(/\s+/)[0] || 'text';
      return `<figure class="theory-code"><div class="theory-code__bar"><span>${escape(label)}</span><button type="button" data-copy-theory>Copy</button></div><pre tabindex="0"><code>${escape(text.replace(/\n$/, '') + '\n')}</code></pre></figure>\n`;
    },
    table(token) {
      return '<div class="theory-table" tabindex="0" role="region" aria-label="Scrollable table">' + base.table.call(this, token) + '</div>\n';
    },
    blockquote(token) {
      const match = alertPattern.exec(token.text);
      if (!match) return false;
      const type = match[1].toLowerCase();
      const caption = type[0].toUpperCase() + type.slice(1);
      return `<aside class="theory-alert theory-alert--${type}"><strong><span aria-hidden="true">${type === 'warning' || type === 'caution' ? '⚠' : 'ⓘ'}</span> ${caption}</strong>${this.parser.parse(marked.lexer(token.text.slice(match[0].length)))}</aside>\n`;
    },
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens);
      const safe = url(href);
      if (!safe) return label;
      const external = /^(?:https?:|\/\/)/i.test(safe);
      return `<a href="${escape(safe)}"${title ? ` title="${escape(title)}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
    },
    image({ href, text, title }) {
      const safe = url(href);
      return safe && !safe.startsWith('mailto:') ? `<img src="${escape(safe)}" alt="${escape(text)}"${title ? ` title="${escape(title)}"` : ''} loading="lazy">` : escape(text);
    },
  } });
  return { html: compiler.parse(markdown), headings };
}

export function markdownMetrics(markdown) {
  const counts = { code: 0, tables: 0, alerts: 0, headings: 0, characters: markdown.length };
  marked.walkTokens(marked.lexer(markdown), (token) => {
    if (token.type === 'code') counts.code++;
    if (token.type === 'table') counts.tables++;
    if (token.type === 'heading') counts.headings++;
    if (token.type === 'blockquote' && alertPattern.test(token.text)) counts.alerts++;
  });
  return counts;
}
