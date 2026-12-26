import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const release = process.argv.includes('--release');
const errors = [];
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);

for (const name of ['index.html', '_headers', 'robots.txt', 'sitemap.xml']) {
  if (!existsSync(join('dist', name))) errors.push(`Missing dist/${name}`);
}

const files = existsSync('dist') ? walk('dist') : [];

for (const file of files.filter((f) => f.endsWith('.html'))) {
  const html = read(file).replace(/<!--[\s\S]*?-->/g, '');
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/type=["']application\/ld\+json["']/i.test(attrs)) {
      try { JSON.parse(body); } catch { errors.push(`${file}: invalid JSON-LD`); }
    } else if (!/\ssrc\s*=/i.test(attrs)) {
      errors.push(`${file}: inline script`);
    }
  }
  if (/<style\b/i.test(html)) errors.push(`${file}: <style> element`);
  const tags = html.match(/<[a-z][^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (/\s(style|on[a-z]+)\s*=/i.test(tag)) errors.push(`${file}: inline attribute in ${tag}`);
    if (/javascript:/i.test(tag)) errors.push(`${file}: javascript: URL`);
    const analytics = /^<script\b/i.test(tag) &&
      /\ssrc\s*=\s*["']https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js["']/i.test(tag);
    const external = !analytics && (/\ssrc\s*=\s*["'](https?:)?\/\//i.test(tag) ||
      (/^<link\b/i.test(tag) && /stylesheet|preload/i.test(tag) && /href\s*=\s*["'](https?:)?\/\//i.test(tag)));
    if (external) errors.push(`${file}: external resource ${tag}`);
  }
}

const headers = read('dist/_headers');
for (const name of ['Content-Security-Policy', 'Strict-Transport-Security',
  'X-Content-Type-Options', 'X-Frame-Options', 'Referrer-Policy', 'Permissions-Policy']) {
  if (!headers.includes(`${name}:`)) errors.push(`_headers: missing ${name}`);
}
if (/unsafe-(inline|eval)|wasm-unsafe-eval/.test(headers)) errors.push('_headers: unsafe CSP source');
if (headers.split('\n').some((line) => line.length > 2000)) errors.push('_headers: line over 2000 characters');

if (!/<urlset[\s\S]*<loc>https:\/\/[^<]+<\/loc>/.test(read('dist/sitemap.xml'))) errors.push('sitemap.xml: invalid');
if (!/^Sitemap: https:\/\/\S+/m.test(read('dist/robots.txt'))) errors.push('robots.txt: missing Sitemap line');

if (release) {
  for (const file of files.filter((f) => /\.(html|xml|txt|js)$/.test(f))) {
    if (/PLACEHOLDER|example\.com/.test(read(file))) errors.push(`${file}: placeholder content`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Verification passed');
