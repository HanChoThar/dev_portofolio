# AGENTS.md

Engineering, security and workflow rules for this repository: a static animation developer portfolio on Cloudflare Pages.

**MUST** and **NEVER** are hard rules. If a task conflicts with one, stop and ask.

## Project overview

A single-page portfolio for an animation developer. It shows animation and 3D skill, leads visitors to the work and makes contact easy.

- **Audience:** recruiters, hiring managers, studios and freelance clients.
- **Sections:** Hero with profile photo, About, Skills, Projects, Contact and Footer.
- **Signature feature:** a floating menu that switches between real-time Three.js effects (Particle Field, Morphing Mesh, Fluid Wave) or pauses them.
- **How it works:** content in `src/data/` is rendered to static HTML at build time; JavaScript adds interaction and 3D on top; Cloudflare Pages serves `dist/`.
- **Priorities, in order:** security, accessibility and readable content, performance, visual effects.
- **Not included:** backend, database, CMS, contact form. Analytics is limited to the Cloudflare Web Analytics beacon (manual snippet in `index.html`).

| Document | Purpose |
|---|---|
| `AGENTS.md` | How to build it |
| `PRD.md` | What to build, with acceptance criteria |
| `PROGRESS.md` | Where the work stands now |

## 1. Before you change anything

1. **Read `PRD.md`** before building or modifying any section, effect or content.
2. **Read `PROGRESS.md`** for current state, code map and past decisions. Then open the files your task touches.
3. `PRD.md` decides *what* to build. This file decides *how*. Security rules here win over visual requirements.
4. Keep changes scoped to the task. Explain any new dependency before adding it.
5. NEVER invent biography, employers, metrics, clients, testimonials or links. Use values marked `PLACEHOLDER`.
6. A task is done only when `npm run check` passes and `PROGRESS.md` is updated.

## 2. Stack

| Concern | Choice |
|---|---|
| Markup | Semantic HTML5 |
| Scripts | Vanilla JS, ES modules. No UI framework |
| Styles | Tailwind CSS, compiled by Vite (`@tailwindcss/vite`) |
| 3D | Three.js |
| Motion | CSS first. GSAP or Lenis only where CSS or native APIs fall short |
| Hosting | Cloudflare Pages, output `dist/`. No backend, database or Functions |

- Use the latest stable releases at setup, commit `package-lock.json`, and pin Node LTS in `.nvmrc`.
- NEVER load scripts, styles or fonts from a CDN. Install through npm and self-host fonts. **One exception:** the Cloudflare Web Analytics beacon (`https://static.cloudflareinsights.com/beacon.min.js`) in `index.html`.

## 3. Structure

```
index.html
vite.config.js
public/
  _headers
  robots.txt          # generated
  sitemap.xml         # generated
  assets/{profile,projects,og,fonts}/
src/
  data/               # site.js, portfolio.js, projects.js
  render/             # build-time HTML templates
  effects/            # manager.js, particles.js, morph.js, wave.js
  ui/                 # menu, filters, modal, copy-email
  styles/main.css
  main.js
scripts/              # generate-seo.mjs, verify.mjs
AGENTS.md  PRD.md  PROGRESS.md
```

## 4. Content architecture

- All copy, projects and links MUST live in `src/data/`. All media MUST live in `public/assets/`.
- **Render content to HTML at build time** (Vite `transformIndexHtml`). Text, projects and metadata MUST be readable with JavaScript disabled.
- Escape all data values in templates.
- Replacing placeholders MUST NOT require layout or template edits.
- Layouts MUST tolerate long titles, 1 to 12 projects, and missing optional fields.

## 5. Security

Target: A+ and at least 100/100 on the Mozilla HTTP Observatory, measured on the deployed production URL.

### 5.1 `public/_headers`

Vite copies this file to `dist/_headers`.

```
/*
  Content-Security-Policy: default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; media-src 'self'; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=63072000; includeSubDomains
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin

/_build/*
  Cache-Control: public, max-age=31536000, immutable

/assets/*
  Cache-Control: public, max-age=3600, must-revalidate

/assets/og/*
  ! Cross-Origin-Resource-Policy
```

- `includeSubDomains` forces HTTPS on every subdomain. Confirm with the owner before launch. Do not add `preload` without approval.
- Each line has a 2,000 character limit.

### 5.2 CSP rules

- NEVER add `'unsafe-inline'`, `'unsafe-eval'`, `'wasm-unsafe-eval'`, wildcards or third-party origins.
- **One exception:** Cloudflare Web Analytics origins — `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com` in `connect-src`. Nothing else may be added to the CSP.
- NEVER write `<style>`, `style=""`, `on*=""` handlers, `javascript:` URLs or executable inline `<script>`.
- **One exception:** `<script type="application/ld+json">` is a non-executing data block and is allowed.
- From JS, use `classList`, `element.style.x = …` or `style.setProperty()`. NEVER use `setAttribute('style', …)` or inject markup containing styles. Libraries may set styles through these DOM properties at runtime.
- NEVER use `eval`, `new Function` or string arguments to timers.
- Draco, KTX2 and Meshopt decoders need WebAssembly and are not permitted. GLB files with embedded textures may need `blob:` in `connect-src`; ask first.

### 5.3 Vite settings

```js
build: {
  assetsDir: '_build',      // hashed output, kept apart from public/assets
  assetsInlineLimit: 0,     // no data: URI inlining
}
```

The Vite dev server injects inline styles, so do not judge CSP there. Test the built site with `npm run preview:cf`.

### 5.4 Cloudflare dashboard

Keep these **off**, because they rewrite pages or inject scripts that the CSP blocks:

- Rocket Loader
- Email Address Obfuscation (it also rewrites `mailto:` links)
- Automatic Web Analytics injection (the manual snippet in `index.html` is used instead, to avoid double counting)
- Zaraz
- Bot features that use JavaScript Detections

Enable **Always Use HTTPS** on the custom domain.

## 6. SEO

- Use `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`.
- Exactly one `<h1>`. `<h2>` for sections, `<h3>` for items. No skipped levels.
- Meaningful images need descriptive `alt`. Decorative images use `alt=""`. The canvas uses `aria-hidden="true"`.
- `<head>` MUST contain: charset, viewport, `<title>`, meta description, canonical, `og:title`, `og:description`, `og:image`, `og:url`, `og:type`, `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`, and JSON-LD with `Person` and `WebSite`.
- Canonical, OG and sitemap URLs are absolute and come from `src/data/site.js`.
- `scripts/generate-seo.mjs` writes `public/sitemap.xml` and `public/robots.txt` before every build. Do not edit them by hand.

## 7. Three.js and animation

### Lifecycle

- One `WebGLRenderer` and one canvas, owned by `effects/manager.js`.
- Each effect exports `create(ctx)` returning `{ update(delta), resize(width, height), dispose() }`.
- On switch: stop the loop, call `dispose()`, then create the next effect.
- `dispose()` MUST release geometries, materials, textures, render targets, composer passes, event listeners (use `AbortController`), observers, timers and GSAP tweens.
- Removing a mesh from the scene does not free its GPU memory.
- Call `renderer.dispose()` only when tearing down the whole canvas.
- Rapid switching MUST never leave two loops running. Discard stale dynamic imports.

### Performance

- Lazy-load Three.js and each effect with `import()` after the content has rendered.
- Cap pixel ratio at 2, or 1.5 on small or low-power devices. Lower particle counts there too.
- Pause when the tab is hidden or the canvas is off screen.
- Avoid allocating objects inside the frame loop.
- Resize with `ResizeObserver`; update camera, renderer and render targets.
- Handle `webglcontextlost` and `webglcontextrestored`.
- If WebGL fails, show the static CSS backdrop. Content stays fully usable.

### Motion accessibility

- With `prefers-reduced-motion: reduce`, do not start continuous animation, smooth scrolling or scroll-driven reveals. Show a still frame or static backdrop.
- React to changes in the preference while the page is open.
- A visitor's explicit choice in the menu overrides the system default and is saved in `localStorage` (wrapped in `try/catch`).

### Budgets (production, mid-range phone)

- Initial JS, excluding lazy 3D chunks: 70 KB gzipped or less.
- LCP under 2.5 s, CLS under 0.1, INP under 200 ms.
- Lighthouse: Performance 90+, Accessibility, Best Practices and SEO 95+.

## 8. Commands

`package.json` MUST define:

```json
{
  "scripts": {
    "dev": "vite",
    "seo": "node scripts/generate-seo.mjs",
    "build": "npm run seo && vite build",
    "verify": "node scripts/verify.mjs",
    "check": "npm run build && npm run verify",
    "check:release": "npm run build && node scripts/verify.mjs --release",
    "preview:cf": "npm run build && wrangler pages dev dist"
  }
}
```

Install `wrangler` as a dev dependency.

```sh
npm ci
npm run check            # during development
npm run preview:cf       # test with Cloudflare headers
curl -I http://localhost:8788/
npm run check:release    # before production; rejects placeholders
```

Cloudflare Pages build settings: command `npm run check`, output directory `dist`. Switch to `npm run check:release` at launch.

## 9. `scripts/verify.mjs`

Create this file as written. Do not weaken a check to make a build pass.

```js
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
```

## 10. Manual checks before release

- Switch effects 20 times; `renderer.info.memory` returns to a stable baseline.
- Keyboard-only pass, reduced-motion pass, JavaScript-disabled pass.
- Test at 360, 768 and 1440 px widths.
- No CSP violations in the console under `preview:cf`.
- Run the Observatory and Lighthouse against the production URL.
- Confirm placeholder images have been replaced (the script cannot tell).

## 11. Progress log (`PROGRESS.md`)

- Update it in the same task (and commit) as any change to code, logic, configuration, dependencies or content structure.
- **Rewrite** "Current state", "Code map" and "Logic notes" so they match the code. **Add** a new entry to "Change log".
- Explain behaviour and reasons in a few lines. Do not paste code blocks or diffs.
- Record failed approaches that the next agent might retry, and anything left unfinished or untested.
- NEVER record a check as passed unless you ran it. NEVER record secrets or personal data.
- If the log disagrees with the code, the code is the truth: fix the log.
- When the change log exceeds 30 entries, move the oldest to `docs/progress-archive.md`.