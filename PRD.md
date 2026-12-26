# PRD.md: Animation Developer Portfolio

Engineering rules are in `AGENTS.md`.

## 1. Goal

A fast, static, single-page portfolio that shows animation and 3D skill and leads visitors to the work and to contact.

**Audience:** recruiters, hiring managers, studios and freelance clients.

**Success:** a visitor understands who you are within 5 seconds, reaches a project in one click, and can contact you without a form.

**Out of scope:** backend, database, CMS, contact form, authentication, blog, multiple languages. Analytics is limited to the Cloudflare Web Analytics beacon in `index.html`.

**Page order:** Header, Hero, About, Skills, Projects, Contact, Footer. The header links to each section and there is a "Skip to content" link.

## 2. Effect menu (floating, global)

| ID | Label | Behaviour |
|---|---|---|
| `particles` | Particle Field | Drifting points that react gently to the pointer (default) |
| `morph` | Morphing Mesh | Noise-displaced geometry that changes shape over time |
| `wave` | Fluid Wave | Shader surface with pointer or touch ripples (not a full fluid simulation) |
| none | Pause | Freezes the current frame |

The canvas is a backdrop behind the Hero.

**Acceptance criteria**

- [ ] A floating button opens the menu without covering content or CTAs, including safe areas on phones.
- [ ] The active effect is shown visually and to screen readers.
- [ ] Fully usable by keyboard and touch; Escape closes and returns focus. Targets are at least 44 px.
- [ ] Pause and play is available at all times.
- [ ] Switching disposes the previous scene completely.
- [ ] Effect and pause choice persist between visits.
- [ ] With reduced motion, the page starts still and the visitor can opt in.
- [ ] Without WebGL, the menu is hidden and a static backdrop shows.
- [ ] Text over every effect meets WCAG AA contrast.
- [ ] Pointer effects never block page scrolling.

## 3. Hero

**Slots:** name, role title, headline (the `<h1>`), value proposition (up to 160 characters), "View Projects" CTA, "Contact" CTA, profile photo.

- [ ] Profile photo at `public/assets/profile/avatar.webp`, 4:5, with `width`, `height` and `alt`, loaded eagerly.
- [ ] Headline and CTAs are visible on a 360 × 740 screen without waiting for 3D.
- [ ] Desktop uses two columns; mobile stacks text and photo.
- [ ] No entrance animation delays the headline.

## 4. About

**Slots:** bio (80 to 150 words), animation philosophy (1 or 2 sentences), 3 highlights or metrics, optional photo `about.webp`.

- [ ] Layout stays balanced without the secondary photo.
- [ ] Metrics are real values from data. Any count-up is skipped under reduced motion.

## 5. Skills

**Groups:** 3D & WebGL; Animation & Motion; Frontend & Styling; Tooling & Performance.

- [ ] Each group renders from data as a heading and a list.
- [ ] Hover micro-interactions have a focus or touch equivalent where they reveal anything.
- [ ] No percentage skill bars.

## 6. Projects

- [ ] Responsive grid: 1, 2 and 3 columns.
- [ ] Tag filters are buttons with `aria-pressed`, include "All", and announce the result count.
- [ ] All projects are in the HTML; filtering only hides cards.
- [ ] Thumbnails are lazy-loaded with fixed dimensions.
- [ ] Missing `liveUrl`, `repoUrl` or `caseStudy` hides that control. No dead links.
- [ ] The optional case study opens in a native `<dialog>` with focus returned on close.
- [ ] External links use `rel="noopener noreferrer"`.

### Project schema (`src/data/projects.js`)

| Field | Type | Required | Notes |
|---|---|---|---|
| `title` | string | yes | |
| `slug` | string | yes | Unique, kebab-case |
| `summary` | string | yes | Up to 140 characters |
| `role` | string | yes | |
| `year` | number | yes | |
| `tags` | string[] | yes | 1 to 5 |
| `thumbnail` | string | yes | `/assets/projects/<slug>.webp` |
| `thumbnailAlt` | string | yes | |
| `liveUrl` | string | no | `https` URL |
| `repoUrl` | string | no | `https` URL |
| `caseStudy` | object | no | `{ problem, approach, outcome, media?: [{ src, alt }] }` |

```js
export const projects = [
  {
    title: 'PLACEHOLDER Project One',
    slug: 'project-one',
    summary: 'PLACEHOLDER one-line description.',
    role: 'PLACEHOLDER Role',
    year: 2026,
    tags: ['Three.js', 'GLSL'],
    thumbnail: '/assets/projects/project-one.webp',
    thumbnailAlt: 'PLACEHOLDER description of the thumbnail',
    liveUrl: '',
    repoUrl: '',
    caseStudy: null,
  },
];
```

Start with 3 placeholder projects.

## 7. Contact and footer

- [ ] Visible email address with a `mailto:` link.
- [ ] "Copy email" button wired from an external module, with success announced through `aria-live`.
- [ ] If copying fails, the address can still be selected and the link still works.
- [ ] GitHub and LinkedIn links; other socials optional. Empty ones are hidden.
- [ ] Footer has name, year and back-to-top.

## 8. Other content files

```js
// src/data/site.js
export const site = {
  url: 'https://example.com',            // no trailing slash
  title: 'PLACEHOLDER Name | Animation Developer',
  description: 'PLACEHOLDER up to 155 characters.',
  locale: 'en',
  ogImage: '/assets/og/og-image.jpg',
};
```

```js
// src/data/portfolio.js
export const profile = {
  name: 'PLACEHOLDER Name',
  role: 'PLACEHOLDER Role',
  headline: 'PLACEHOLDER Headline',
  valueProp: 'PLACEHOLDER value proposition.',
  avatar: { src: '/assets/profile/avatar.webp', alt: 'PLACEHOLDER portrait description' },
};
export const about = { bio: 'PLACEHOLDER', philosophy: 'PLACEHOLDER', highlights: [], photo: null };
// highlights: [{ value: '', label: '' }]
export const skills = [{ group: '3D & WebGL', items: ['PLACEHOLDER'] }];
export const contact = { email: 'PLACEHOLDER@example.com', socials: [] };
// socials: [{ label: '', url: '' }]
```

## 9. Release criteria

- [ ] All boxes above are ticked.
- [ ] `npm run check:release` passes.
- [ ] Budgets and manual checks in `AGENTS.md` pass.

## 10. Content handoff checklist

| Done | What you provide | Where | Format |
|---|---|---|---|
| [ ] | Profile photo | `public/assets/profile/avatar.webp` | 800 × 1000, under 150 KB |
| [ ] | Second photo (optional) | `public/assets/profile/about.webp` | 1200 × 800, under 200 KB |
| [ ] | Project thumbnails | `public/assets/projects/<slug>.webp` | 1600 × 1000, under 200 KB |
| [ ] | Social share image | `public/assets/og/og-image.jpg` | 1200 × 630, under 300 KB |
| [ ] | Favicon | `public/favicon.svg` | Square SVG |
| [ ] | Name, role, headline, bio, philosophy, highlights, skills | `src/data/portfolio.js` | Text |
| [ ] | Project entries | `src/data/projects.js` | Schema in section 6 |
| [ ] | Email and social URLs | `src/data/portfolio.js` | Public address, `https` links |
| [ ] | Domain, page title, description | `src/data/site.js` | `https://yourdomain.com` |

Strip location metadata (EXIF) from photos before committing them.