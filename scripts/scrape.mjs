import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CACHE_DIR = path.join(ROOT_DIR, '.cache');
const RAW_DIR = path.join(CACHE_DIR, 'raw_html');
const MANIFEST_FILE = path.join(CACHE_DIR, 'fetch_manifest.json');
const KB_DIR = path.join(ROOT_DIR, 'knowledge_base');
const META_DIR = path.join(ROOT_DIR, 'metadata');

const BASE_URL = 'https://www.promptingguide.ai';
const CONCURRENCY = 8;
const USER_AGENT = 'Mozilla/5.0 (compatible; PromptingGuideKBScraper/1.0)';

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
  'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse'
]);

const SKIP_TAGS = new Set(['script', 'style', 'noscript', 'svg', 'button']);

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&apos;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&hellip;/g, '…')
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&rdquo;/g, '”')
    .replace(/&ldquo;/g, '“')
    .replace(/&copy;/g, '©')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function parseAttrs(attrStr) {
  const attrs = {};
  const re = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrStr)) !== null) {
    const key = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[key] = decodeEntities(val);
  }
  return attrs;
}

function parseHTML(html) {
  const root = { type: 'root', tag: 'root', attrs: {}, children: [] };
  const stack = [root];
  const tokenRe = /<!--[\s\S]*?-->|<\/([a-zA-Z][a-zA-Z0-9:-]*)\s*>|<([a-zA-Z][a-zA-Z0-9:-]*)((?:\s+[^>"']*(?:"[^"]*"|'[^']*')?)*)\s*(\/?)>|([^<]+)/g;
  let m;

  while ((m = tokenRe.exec(html)) !== null) {
    const parent = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) {
      continue;
    } else if (m[1]) {
      const closeTag = m[1].toLowerCase();
      for (let i = stack.length - 1; i >= 1; i--) {
        if (stack[i].tag === closeTag) {
          stack.length = i;
          break;
        }
      }
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const attrs = parseAttrs(m[3] || '');
      const selfClosing = Boolean(m[4]) || VOID_TAGS.has(tag);
      const node = { type: 'element', tag, attrs, children: [] };
      parent.children.push(node);
      if (!selfClosing) {
        stack.push(node);
      }
    } else if (m[5]) {
      parent.children.push({ type: 'text', text: decodeEntities(m[5]) });
    }
  }
  return root;
}

function hasClass(node, cls) {
  if (!node?.attrs?.class) return false;
  return node.attrs.class.split(/\s+/).includes(cls);
}

function getText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.text;
  if (SKIP_TAGS.has(node.tag)) return '';
  return (node.children || []).map(getText).join('');
}

function findFirst(node, pred) {
  if (!node) return null;
  if (pred(node)) return node;
  for (const c of node.children || []) {
    const found = findFirst(c, pred);
    if (found) return found;
  }
  return null;
}

function findAll(node, pred, out = []) {
  if (!node) return out;
  if (pred(node)) out.push(node);
  for (const c of node.children || []) {
    findAll(c, pred, out);
  }
  return out;
}

function resolveUrl(href) {
  if (!href) return '';
  if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) {
    return href;
  }
  if (href.startsWith('/')) return BASE_URL + href;
  return href;
}

function isPromoWidget(node) {
  if (node.type !== 'element' || node.tag !== 'div') return false;
  if (findFirst(node, n => n.tag === 'h1' || n.tag === 'h2')) return false;
  const txt = getText(node);
  return txt.includes('PROMPTING20') && txt.length < 1000;
}

function isCopyPageWrapper(node) {
  if (node.type !== 'element' || node.tag !== 'div') return false;
  const btns = findAll(node, n => n.tag === 'button');
  return btns.length === 1 && getText(btns[0]).trim() === 'Copy page' && getText(node).trim() === '';
}

function isPrevNextNav(node) {
  if (node.type !== 'element' || node.tag !== 'div') return false;
  const cls = node.attrs?.class || '';
  return cls.includes('nx-mb-8') && cls.includes('nx-border-t') && cls.includes('nx-pt-8') && cls.includes('print:nx-hidden');
}

function renderCodeBlock(preNode) {
  const codeNode = findFirst(preNode, n => n.tag === 'code') || preNode;
  const lang = (codeNode.attrs?.['data-language'] || '').trim();
  const lines = findAll(codeNode, n => n.tag === 'span' && hasClass(n, 'line'));
  let codeText = lines.length > 0 ? lines.map(l => getText(l)).join('\n') : getText(codeNode);
  codeText = codeText.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '');
  const fence = codeText.includes('```') ? '````' : '```';
  const langTag = lang && lang !== 'text' ? lang : '';
  return `\n\n${fence}${langTag}\n${codeText}\n${fence}\n\n`;
}

function renderTable(tableNode) {
  const rows = findAll(tableNode, n => n.tag === 'tr');
  if (rows.length === 0) return '';
  const matrix = rows
    .map(tr =>
      (tr.children || [])
        .filter(c => c.tag === 'th' || c.tag === 'td')
        .map(cell =>
          renderChildren(cell, { inline: true })
            .replace(/\s*\n\s*/g, ' ')
            .replace(/\|/g, '\\|')
            .trim()
        )
    )
    .filter(r => r.length > 0);

  if (matrix.length === 0) return '';
  const colCount = Math.max(...matrix.map(r => r.length));
  const padRow = r => {
    const copy = r.slice();
    while (copy.length < colCount) copy.push('');
    return '| ' + copy.join(' | ') + ' |';
  };

  const lines = [padRow(matrix[0]), '| ' + Array(colCount).fill('---').join(' | ') + ' |'];
  for (let i = 1; i < matrix.length; i++) lines.push(padRow(matrix[i]));
  return '\n\n' + lines.join('\n') + '\n\n';
}

function renderList(listNode, depth = 0) {
  const ordered = listNode.tag === 'ol';
  const items = (listNode.children || []).filter(c => c.tag === 'li');
  const lines = [];
  items.forEach((li, idx) => {
    const indent = '  '.repeat(depth);
    const bullet = ordered ? `${idx + 1}. ` : '- ';
    const parts = [];
    for (const child of li.children || []) {
      if (child.tag === 'ul' || child.tag === 'ol') {
        const sub = renderList(child, depth + 1).trimEnd();
        if (sub) parts.push('\n' + sub);
      } else {
        parts.push(renderNode(child, { inList: true, depth }));
      }
    }
    const content = parts.join('').replace(/^\n+|\n+$/g, '').replace(/\n{2,}/g, '\n' + indent + '  ');
    if (content) lines.push(`${indent}${bullet}${content}`);
  });
  return (depth === 0 ? '\n\n' : '') + lines.join('\n') + (depth === 0 ? '\n\n' : '');
}

function renderNode(node, ctx = {}) {
  if (!node) return '';
  if (node.type === 'text') {
    return ctx.pre ? node.text : node.text.replace(/[ \t\r\n]+/g, ' ');
  }
  if (node.type !== 'element') return '';

  const tag = node.tag;
  if (SKIP_TAGS.has(tag)) return '';
  if (hasClass(node, 'nx-sr-only')) return '';
  if (hasClass(node, 'nextra-breadcrumb')) return '';
  if (isCopyPageWrapper(node)) return '';
  if (isPrevNextNav(node)) return '';
  if (!ctx.keepPromo && isPromoWidget(node)) return '';

  if (hasClass(node, 'katex-html')) return '';
  if (tag === 'math') {
    const ann = findFirst(node, n => n.tag === 'annotation' && (n.attrs?.encoding || '').includes('tex'));
    if (ann) {
      const tex = getText(ann).trim();
      return tex ? `$${tex}$` : '';
    }
    return getText(node).trim();
  }

  if (tag === 'a' && hasClass(node, 'subheading-anchor')) return '';

  if (hasClass(node, 'nextra-code-block')) {
    const pre = findFirst(node, n => n.tag === 'pre');
    return pre ? renderCodeBlock(pre) : '';
  }
  if (tag === 'pre') return renderCodeBlock(node);

  if (hasClass(node, 'nextra-callout')) {
    const inner = renderChildren(node, ctx).trim();
    if (!inner) return '';
    return `\n\n${inner.split('\n').map(l => (l.trim() ? `> ${l}` : '>')).join('\n')}\n\n`;
  }

  if (hasClass(node, 'nextra-card')) {
    const href = resolveUrl(node.attrs?.href || '');
    const label = getText(node).replace(/\s+/g, ' ').trim();
    if (!label) return '';
    return href ? `\n- [${label}](${href})\n` : `\n- ${label}\n`;
  }

  switch (tag) {
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6': {
      const level = parseInt(tag[1], 10);
      const text = renderChildren(node, { ...ctx, inline: true }).replace(/\s+/g, ' ').trim();
      return text ? `\n\n${'#'.repeat(level)} ${text}\n\n` : '';
    }
    case 'p': {
      const text = renderChildren(node, ctx).trim();
      return text ? (ctx.inline ? text : `\n\n${text}\n\n`) : '';
    }
    case 'br':
      return ctx.inline ? ' ' : '  \n';
    case 'hr':
      return '\n\n---\n\n';
    case 'strong':
    case 'b': {
      const text = renderChildren(node, { ...ctx, inline: true }).trim();
      return text ? `**${text}**` : '';
    }
    case 'em':
    case 'i': {
      const text = renderChildren(node, { ...ctx, inline: true }).trim();
      return text ? `*${text}*` : '';
    }
    case 'del':
    case 's': {
      const text = renderChildren(node, { ...ctx, inline: true }).trim();
      return text ? `~~${text}~~` : '';
    }
    case 'code': {
      const text = getText(node).replace(/\s+/g, ' ').trim();
      if (!text) return '';
      return text.includes('`') ? `\`\` ${text} \`\`` : `\`${text}\``;
    }
    case 'a': {
      const href = resolveUrl(node.attrs?.href || '');
      const text = renderChildren(node, { ...ctx, inline: true }).replace(/\s+/g, ' ').trim();
      if (!text && !href) return '';
      if (!href) return text;
      if (!text) return href;
      return `[${text}](${href})`;
    }
    case 'img': {
      const src = resolveUrl(node.attrs?.src || '');
      const alt = (node.attrs?.alt || '').replace(/[\[\]]/g, '').trim();
      return src ? `![${alt}](${src})` : '';
    }
    case 'iframe': {
      const src = resolveUrl(node.attrs?.src || '');
      const title = (node.attrs?.title || 'Embedded content').trim();
      return src ? `\n\n[${title}](${src})\n\n` : '';
    }
    case 'blockquote': {
      const inner = renderChildren(node, ctx).trim();
      if (!inner) return '';
      return `\n\n${inner.split('\n').map(l => (l.trim() ? `> ${l}` : '>')).join('\n')}\n\n`;
    }
    case 'ul':
    case 'ol':
      return renderList(node, ctx.depth || 0);
    case 'table':
      return renderTable(node);
    default:
      return renderChildren(node, ctx);
  }
}

function renderChildren(node, ctx = {}) {
  return (node.children || []).map(c => renderNode(c, ctx)).join('');
}

function cleanMarkdown(md) {
  return md
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+(!\[)/g, '\n$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function routeToFile(route) {
  return route === '/' ? 'index.html' : route.slice(1).replace(/\//g, '__') + '.html';
}

async function fetchWithRetry(url, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml' }
      });
      clearTimeout(timer);
      const text = await res.text();
      if (res.ok || attempt === retries) {
        return { status: res.status, ok: res.ok, text, finalUrl: res.url };
      }
    } catch (err) {
      clearTimeout(timer);
      if (attempt === retries) return { status: 0, ok: false, text: '', error: err.message };
    }
    await new Promise(r => setTimeout(r, 500 * attempt));
  }
}

async function discoverEnglishRoutes() {
  const home = await fetchWithRetry(BASE_URL);
  if (!home.ok) throw new Error(`Failed to fetch homepage (${home.status})`);
  const buildIdMatch = home.text.match(/"buildId":"([^"]+)"/);
  if (!buildIdMatch) throw new Error('Could not locate Next.js buildId');

  const manifestUrl = `${BASE_URL}/_next/static/${buildIdMatch[1]}/_buildManifest.js`;
  const manifestRes = await fetchWithRetry(manifestUrl);
  if (!manifestRes.ok) throw new Error(`Failed to fetch build manifest (${manifestRes.status})`);

  const pagesMatch = manifestRes.text.match(/sortedPages:\[([^\]]+)\]/);
  if (!pagesMatch) throw new Error('Could not parse sortedPages from build manifest');

  return JSON.parse(`[${pagesMatch[1]}]`)
    .filter(p => p.endsWith('.en'))
    .map(p => p.replace(/\.en$/, ''))
    .map(p => (p === '/index' ? '/' : p));
}

async function downloadAllPages() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const routes = await discoverEnglishRoutes();
  console.log(`Discovered ${routes.length} English routes.`);

  const results = new Array(routes.length);
  let nextIdx = 0;
  let completed = 0;

  async function worker() {
    while (nextIdx < routes.length) {
      const idx = nextIdx++;
      const route = routes[idx];
      const url = BASE_URL + route;
      const filename = routeToFile(route);
      const res = await fetchWithRetry(url);
      if (res.ok && res.text) {
        fs.writeFileSync(path.join(RAW_DIR, filename), res.text, 'utf8');
      }
      results[idx] = {
        route,
        url,
        status: res.status,
        ok: res.ok,
        file: filename,
        bytes: res.text ? Buffer.byteLength(res.text, 'utf8') : 0,
        error: res.error || null
      };
      completed++;
      if (completed % 20 === 0 || completed === routes.length) {
        console.log(`Downloaded ${completed}/${routes.length}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(results, null, 2), 'utf8');
  return results;
}

function buildKnowledgeBase() {
  if (!fs.existsSync(MANIFEST_FILE)) {
    throw new Error('Cache manifest not found. Run `npm run scrape` first.');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8')).filter(m => m.ok);
  const parentDirs = new Set();
  for (const m of manifest) {
    const parts = m.route.slice(1).split('/');
    for (let i = 1; i < parts.length; i++) {
      parentDirs.add('/' + parts.slice(0, i).join('/'));
    }
  }

  fs.rmSync(KB_DIR, { recursive: true, force: true });
  fs.mkdirSync(KB_DIR, { recursive: true });
  fs.mkdirSync(META_DIR, { recursive: true });

  const records = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const item of manifest) {
    const html = fs.readFileSync(path.join(RAW_DIR, item.file), 'utf8');
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    if (!mainMatch) throw new Error(`No <main> found in ${item.route}`);

    const mainTree = parseHTML(mainMatch[1]);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    let title = titleMatch ? decodeEntities(titleMatch[1].replace(/<!--[\s\S]*?-->/g, '')).trim() : '';
    title = title.replace(/\s*\|\s*Prompt Engineering Guide\s*$/i, '').trim();
    if (!title) {
      const h1 = findFirst(mainTree, n => n.tag === 'h1');
      title = h1 ? getText(h1).replace(/\s+/g, ' ').trim() : item.route;
    }

    const bcNode = findFirst(mainTree, n => hasClass(n, 'nextra-breadcrumb'));
    const breadcrumbs = bcNode
      ? (bcNode.children || []).filter(c => c.tag === 'div').map(c => getText(c).replace(/\s+/g, ' ').trim()).filter(Boolean)
      : [];

    const section = item.route === '/' ? 'root' : item.route.slice(1).split('/')[0];
    const keepPromo = item.route === '/courses' || item.route === '/services';
    let body = cleanMarkdown(renderChildren(mainTree, { keepPromo }));
    if (!/^#\s+/m.test(body)) body = `# ${title}\n\n${body}`;

    let relMdPath;
    if (item.route === '/') relMdPath = 'knowledge_base/index.md';
    else if (parentDirs.has(item.route)) relMdPath = `knowledge_base${item.route}/index.md`;
    else relMdPath = `knowledge_base${item.route}.md`;

    const fullMdPath = path.join(ROOT_DIR, relMdPath);
    fs.mkdirSync(path.dirname(fullMdPath), { recursive: true });

    const frontmatter = [
      '---',
      `title: ${JSON.stringify(title)}`,
      `url: ${JSON.stringify(item.url)}`,
      `route: ${JSON.stringify(item.route)}`,
      `section: ${JSON.stringify(section)}`,
      `breadcrumbs: ${JSON.stringify(breadcrumbs)}`,
      `scraped_at: ${JSON.stringify(today)}`,
      '---',
      ''
    ].join('\n');

    fs.writeFileSync(fullMdPath, frontmatter + '\n' + body + '\n', 'utf8');

    records.push({
      id: item.route === '/' ? 'index' : item.route.slice(1),
      title,
      url: item.url,
      route: item.route,
      section,
      breadcrumbs,
      file_path: relMdPath,
      word_count: body.split(/\s+/).filter(Boolean).length,
      char_count: body.length,
      content: body
    });
  }

  records.sort((a, b) => (a.route === '/' ? -1 : b.route === '/' ? 1 : a.route.localeCompare(b.route)));
  fs.writeFileSync(path.join(META_DIR, 'knowledge_base.jsonl'), records.map(r => JSON.stringify(r)).join('\n') + '\n', 'utf8');
  fs.writeFileSync(path.join(META_DIR, 'catalog.json'), JSON.stringify(records.map(({ content, ...meta }) => meta), null, 2) + '\n', 'utf8');

  const totalWords = records.reduce((acc, r) => acc + r.word_count, 0);
  console.log(`Built ${records.length} Markdown files (${totalWords.toLocaleString('en-US')} words) + JSONL + catalog.`);
}

async function main() {
  const buildOnly = process.argv.includes('--build-only');
  if (!buildOnly) {
    await downloadAllPages();
  }
  buildKnowledgeBase();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
