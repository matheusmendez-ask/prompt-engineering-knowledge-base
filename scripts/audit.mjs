import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const KB_DIR = path.join(ROOT_DIR, 'knowledge_base');
const JSONL_PATH = path.join(ROOT_DIR, 'metadata', 'knowledge_base.jsonl');

function walkMd(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walkMd(full));
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

const mdFiles = walkMd(KB_DIR);
const records = fs.readFileSync(JSONL_PATH, 'utf8').trim().split('\n').map(l => JSON.parse(l));

const issues = { copyPage: 0, opensNewTab: 0, promo: 0, rawHtml: 0, empty: 0 };
for (const r of records) {
  if (r.content.includes('Copy page')) issues.copyPage++;
  if (r.content.includes('opens in a new tab')) issues.opensNewTab++;
  if (r.content.includes('PROMPTING20') && r.route !== '/courses' && r.route !== '/services') issues.promo++;
  if (/<(div|span|table|tr|td|p|h1|h2)\b/i.test(r.content)) issues.rawHtml++;
  if (r.word_count < 10) issues.empty++;
}

const totalWords = records.reduce((acc, r) => acc + r.word_count, 0);
console.log(JSON.stringify({ mdFiles: mdFiles.length, jsonlRecords: records.length, totalWords, issues }, null, 2));

const hasErrors = mdFiles.length !== records.length || Object.values(issues).some(v => v > 0);
process.exit(hasErrors ? 1 : 0);
