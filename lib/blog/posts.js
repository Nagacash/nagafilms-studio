// Server-only: loads blog posts from content/blog/<locale>/<slug>.md
//
// Front matter (all required unless noted):
//   title, description, date (YYYY-MM-DD), locale, slug, cover (path under /public or URL),
//   tags (comma list or [a, b]), translationKey (shared by all translations of one post),
//   coverAlt (optional), updated (optional YYYY-MM-DD)
import fs from 'node:fs';
import path from 'node:path';
import { LOCALES, isLocale } from './config';
import { renderMarkdown } from './markdown';

const ROOT = path.join(process.cwd(), 'content', 'blog');

function parseFrontMatter(src, file) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`Blog post ${file}: missing front matter`);
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    data[kv[1]] = v;
  }
  return { data, body: m[2].trim() };
}

const parseTags = (v = '') =>
  v.replace(/^\[|\]$/g, '').split(',').map((t) => t.trim().replace(/^["']|["']$/g, '')).filter(Boolean);

let cache;
function loadAll() {
  if (cache) return cache;
  const posts = [];
  for (const locale of LOCALES) {
    const dir = path.join(ROOT, locale);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md') && !x.startsWith('.'))) {
      const file = `${locale}/${f}`;
      const { data, body } = parseFrontMatter(fs.readFileSync(path.join(dir, f), 'utf8'), file);
      for (const k of ['title', 'description', 'date', 'locale', 'slug', 'cover', 'translationKey']) {
        if (!data[k]) throw new Error(`Blog post ${file}: missing "${k}"`);
      }
      if (data.locale !== locale || !isLocale(data.locale)) throw new Error(`Blog post ${file}: locale mismatch`);
      if (data.slug !== f.replace(/\.md$/, '')) throw new Error(`Blog post ${file}: slug must equal file name`);
      if (Number.isNaN(Date.parse(data.date))) throw new Error(`Blog post ${file}: bad date`);
      const words = body.split(/\s+/).length;
      posts.push({
        ...data,
        tags: parseTags(data.tags),
        body,
        readingMinutes: Math.max(1, Math.round(words / 200)),
      });
    }
  }
  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  cache = posts;
  return posts;
}

export const getAllPosts = () => loadAll();
export const getPostsByLocale = (locale) => loadAll().filter((p) => p.locale === locale);
export const getPost = (locale, slug) => loadAll().find((p) => p.locale === locale && p.slug === slug) || null;
export const getTranslations = (post) =>
  loadAll().filter((p) => p.translationKey === post.translationKey);
export const renderPostHtml = (post) => renderMarkdown(post.body);
