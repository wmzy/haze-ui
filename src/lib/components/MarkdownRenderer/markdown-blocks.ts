
export const parseStats = { calls: 0, chars: 0 };

export function parseMarkdown(src: string): string {
  parseStats.calls += 1;
  parseStats.chars += src.length;

  let html = escapeHtml(src);

  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_m, lang, code) => {
    return `<pre><code class="lang-${lang}" data-slot="code">${(code as string).trim()}</code></pre>`;
  });

  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  html = html.replace(/^######\s+(.+)$/gm, '<h6 data-slot="heading">$1</h6>');
  html = html.replace(/^#####\s+(.+)$/gm, '<h5 data-slot="heading">$1</h5>');
  html = html.replace(/^####\s+(.+)$/gm, '<h4 data-slot="heading">$1</h4>');
  html = html.replace(/^###\s+(.+)$/gm, '<h3 data-slot="heading">$1</h3>');
  html = html.replace(/^##\s+(.+)$/gm, '<h2 data-slot="heading">$1</h2>');
  html = html.replace(/^#\s+(.+)$/gm, '<h1 data-slot="heading">$1</h1>');

  html = html.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  html = html.replace(/^&gt;\s+(.+)$/gm, '<blockquote>$1</blockquote>');

  html = html.replace(/^[-*]\s+(.+)$/gm, '<li data-slot="item">$1</li>');
  html = html.replace(/((?:<li [^>]*>.*<\/li>\n?)+)/g, '<ul data-slot="list">$1</ul>');

  html = html.replace(/^\d+\.\s+(.+)$/gm, '<oli data-slot="item">$1</oli>');
  html = html.replace(/((?:<oli [^>]*>.*<\/oli>\n?)+)/g, (m) => {
    return '<ol data-slot="list">' + m.replace(/<\/?oli[^>]*>/g, (t) => t.replace('oli', 'li')) + '</ol>';
  });

  html = html.replace(/^---$/gm, '<hr />');

  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text: string, url: string) => {
    const href = sanitizeUrl(url) ?? '#';
    return `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
  });

  html = html.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt: string, url: string) => {
    const src = sanitizeUrl(url);
    return src === null ? alt : `<img alt="${alt}" src="${src}" />`;
  });

  html = html.replace(/^(?!<[a-z])((?!<\/).+)$/gm, (line) => {
    const trimmed = line.trim();
    if (!trimmed) return '';
    return `<p>${trimmed}</p>`;
  });

  html = html.replace(/\n{2,}/g, '\n');

  return html;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeUrl(rawUrl: string): string | null {
  const url = rawUrl.replace(/[\t\r\n]/g, '').trim();
  if (/^(?:https?:|mailto:)/i.test(url)) return url;
  if (url.startsWith('#')) return url;
  if (url.startsWith('//')) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
  return url;
}

const FENCE_RE = /```(\w*)\n([\s\S]*?)```/g;

export function splitBlocks(src: string): string[] {
  const fences = Array.from(src.matchAll(FENCE_RE), (m) => {
    const start = m.index;
    return {
      start,
      codeStart: start + (m[1] ?? '').length + 4,
      end: start + m[0].length,
    };
  });

  const blocks: string[] = [];
  let parity = 0;
  let blockStart = 0;
  let runStart = -1;
  let fenceIdx = 0;
  let i = 0;

  while (i < src.length) {
    const fence = fences[fenceIdx];
    if (fence && fence.start <= i) {
      if (runStart >= 0) {
        if (i - runStart >= 2 && parity % 2 === 0) {
          blocks.push(src.slice(blockStart, runStart));
          blockStart = i;
        }
        runStart = -1;
      }
      for (let j = fence.codeStart; j < fence.end - 3; j++) {
        if (src[j] === '`') parity += 1;
      }
      i = fence.end;
      fenceIdx += 1;
      continue;
    }

    const ch = src[i];
    if (ch === '\n') {
      if (runStart < 0) runStart = i;
    } else {
      if (runStart >= 0 && i - runStart >= 2 && parity % 2 === 0) {
        blocks.push(src.slice(blockStart, runStart));
        blockStart = i;
      }
      runStart = -1;
      if (ch === '`') parity += 1;
    }
    i += 1;
  }

  if (runStart >= 0 && src.length - runStart >= 2 && parity % 2 === 0) {
    blocks.push(src.slice(blockStart, runStart));
    blockStart = src.length;
  }
  return [...blocks, src.slice(blockStart)];
}
