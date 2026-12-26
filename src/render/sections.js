import { profile, about, skills, contact } from '../data/portfolio.js';
import { projects } from '../data/projects.js';
import { esc, isHttpsUrl } from './escape.js';

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong';
const BTN_PRIMARY = `liquid-btn liquid-btn--primary inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold ${FOCUS}`;
const BTN_SECONDARY = `liquid-btn inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-ink ${FOCUS}`;
const BTN_SMALL = `liquid-btn inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-medium text-ink ${FOCUS}`;
const CARD = 'liquid-card rounded-2xl';

function sectionHead(id, eyebrow, title, intro = '') {
  return `
    <div class="max-w-2xl" data-reveal>
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-accent">${esc(eyebrow)}</p>
      <h2 id="${id}-title" class="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">${esc(title)}</h2>
      ${intro ? `<p class="mt-4 text-base leading-relaxed text-muted">${esc(intro)}</p>` : ''}
    </div>
  `;
}

export function renderHeader() {
  const links = [
    ['#about', 'About'],
    ['#skills', 'Skills'],
    ['#projects', 'Projects'],
    ['#contact', 'Contact'],
  ];
  return `
  <div class="scroll-progress" aria-hidden="true"></div>
  <span id="top" aria-hidden="true"></span>
  <a href="#main" class="skip-link">Skip to content</a>
  <header class="sticky top-0 z-40 border-b border-line/70 bg-bg/85 backdrop-blur">
    <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-2 px-5 py-2.5 sm:grid-cols-[auto_1fr_auto] sm:px-8">
      <a href="#hero" class="hidden text-sm font-semibold tracking-tight text-ink sm:inline-flex sm:min-h-11 sm:items-center">${esc(profile.name)}</a>
      <nav aria-label="Primary" class="justify-self-center sm:justify-self-end">
        <ul class="flex items-center gap-0.5 text-sm sm:gap-1">
          ${links
            .map(
              ([href, label]) =>
                `<li><a href="${href}" class="inline-flex min-h-11 items-center rounded-md px-2 text-muted transition-colors hover:text-ink sm:px-2.5 ${FOCUS}">${esc(label)}</a></li>`,
            )
            .join('')}
        </ul>
      </nav>
      <button
        type="button"
        class="theme-toggle justify-self-end"
        data-theme-toggle
        role="switch"
        aria-checked="false"
        hidden
        aria-label="Switch to light theme"
        title="Switch to light theme"
      >
        <span class="theme-toggle__blob" aria-hidden="true">
          <span class="theme-toggle__core">
            <svg class="theme-icon theme-icon-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
            <svg class="theme-icon theme-icon-moon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" focusable="false">
              <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
            </svg>
          </span>
        </span>
      </button>
    </div>
  </header>
  `;
}

export function renderHero() {
  const { name, role, headline, valueProp, avatar } = profile;
  return `
  <section id="hero" class="relative isolate overflow-hidden border-b border-line/60" aria-labelledby="hero-title">
    <div class="hero-backdrop absolute inset-0 -z-10" data-fx-container aria-hidden="true"></div>
    <div class="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pt-10 pb-14 sm:gap-10 sm:px-8 sm:pt-16 sm:pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pt-24 lg:pb-28">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.22em] text-accent-strong">${esc(name)}</p>
        <p class="mt-2 text-base text-muted">${esc(role)}</p>
        <h1 id="hero-title" class="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">${esc(headline)}</h1>
        <p class="mt-5 max-w-xl text-lg leading-relaxed text-muted">${esc(valueProp)}</p>
        <div class="mt-8 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
          <a href="#projects" class="${BTN_PRIMARY} w-full sm:w-auto">View Projects</a>
          <a href="#contact" class="${BTN_SECONDARY} w-full sm:w-auto">Contact</a>
        </div>
      </div>
      <figure class="w-full max-w-[240px] justify-self-center sm:max-w-[320px] lg:max-w-[400px] lg:justify-self-end">
        <img
          src="${esc(avatar.src)}"
          alt="${esc(avatar.alt)}"
          width="${esc(avatar.width || 800)}"
          height="${esc(avatar.height || 1000)}"
          loading="eager"
          fetchpriority="high"
          decoding="async"
          class="hero-avatar aspect-[4/5] w-full rounded-2xl border border-line object-cover"
        />
      </figure>
    </div>
  </section>
  `;
}

function renderHighlightValue(value) {
  const raw = String(value ?? '');
  const match = raw.match(/^(\d[\d,]*)(.*)$/);
  if (!match || raw.length > 24) return esc(raw);
  const digits = match[1].replace(/,/g, '');
  return `<span class="tabular-nums" data-count="${esc(digits)}" data-suffix="${esc(match[2])}">${esc(raw)}</span>`;
}

export function renderAbout() {
  const paragraphs = String(about.bio || '')
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  const highlights = Array.isArray(about.highlights) ? about.highlights.filter((h) => h && (h.value || h.label)) : [];
  const photo = about.photo && about.photo.src ? about.photo : null;
  const grid = photo ? 'mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-start' : 'mt-10 max-w-3xl';

  return `
  <section id="about" class="scroll-mt-16 border-b border-line/60" aria-labelledby="about-title">
    <div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      ${sectionHead('about', '01', 'About')}
      <div class="${grid}">
        <div data-reveal>
          <div class="space-y-4 text-base leading-relaxed text-muted">
            ${paragraphs.map((part) => `<p>${esc(part)}</p>`).join('')}
          </div>
          ${about.philosophy ? `<blockquote class="mt-6 border-l-2 border-accent pl-5 text-lg leading-relaxed text-ink">${esc(about.philosophy)}</blockquote>` : ''}
          ${
            highlights.length
              ? `<dl class="mt-10 grid gap-4 sm:grid-cols-3">
                  ${highlights
                    .map(
                      (item) => `
                  <div class="${CARD} p-5">
                    <dt class="text-sm text-muted">${esc(item.label)}</dt>
                    <dd class="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">${renderHighlightValue(item.value)}</dd>
                  </div>`,
                    )
                    .join('')}
                </dl>`
              : ''
          }
        </div>
        ${
          photo
            ? `<figure class="overflow-hidden rounded-2xl border border-line">
                <img src="${esc(photo.src)}" alt="${esc(photo.alt || '')}" width="${esc(photo.width || 1200)}" height="${esc(photo.height || 800)}" loading="lazy" decoding="async" class="aspect-[3/2] w-full object-cover" />
              </figure>`
            : ''
        }
      </div>
    </div>
  </section>
  `;
}

export function renderSkills() {
  const groups = Array.isArray(skills) ? skills : [];
  return `
  <section id="skills" class="scroll-mt-16 border-b border-line/60" aria-labelledby="skills-title">
    <div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      ${sectionHead('skills', '02', 'Skills')}
      <ul class="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        ${groups
          .map(
            (group) => `
        <li data-reveal>
          <article class="${CARD} skill-card h-full p-5">
            <h3 class="text-base font-semibold text-ink">${esc(group.group)}</h3>
            <ul class="mt-4 space-y-2.5">
              ${(group.items || [])
                .map(
                  (item) =>
                    `<li class="flex items-start gap-2.5 text-sm leading-relaxed text-muted"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"></span><span>${esc(item)}</span></li>`,
                )
                .join('')}
            </ul>
          </article>
        </li>`,
          )
          .join('')}
      </ul>
    </div>
  </section>
  `;
}

function actionLinks(project) {
  const items = [];
  if (isHttpsUrl(project.liveUrl)) {
    items.push(
      `<a class="${BTN_SMALL}" href="${esc(project.liveUrl.trim())}" target="_blank" rel="noopener noreferrer">Live site<span class="sr-only"> (opens in new tab)</span></a>`,
    );
  }
  if (isHttpsUrl(project.repoUrl)) {
    items.push(
      `<a class="${BTN_SMALL}" href="${esc(project.repoUrl.trim())}" target="_blank" rel="noopener noreferrer">Source code<span class="sr-only"> (opens in new tab)</span></a>`,
    );
  }
  if (project.caseStudy) {
    items.push(
      `<button type="button" class="${BTN_SMALL}" data-case-study="${esc(project.slug)}">View case study<span class="sr-only"> for ${esc(project.title)}</span></button>`,
    );
  }
  if (!items.length) return '';
  return `<div class="mt-auto flex flex-wrap gap-2.5 pt-5">${items.join('')}</div>`;
}

export function renderProjects() {
  const list = Array.isArray(projects) ? projects : [];
  const tags = [...new Set(list.flatMap((project) => project.tags || []))];
  const total = list.length;

  const cards = list
    .map((project) => {
      const projectTags = project.tags || [];
      return `
      <article
        class="project-card ${CARD} flex flex-col overflow-hidden"
        data-project-card
        data-slug="${esc(project.slug)}"
        data-tags="${esc(JSON.stringify(projectTags))}"
        data-reveal
      >
        <img
          src="${esc(project.thumbnail)}"
          alt="${esc(project.thumbnailAlt || '')}"
          width="1600"
          height="1000"
          loading="lazy"
          decoding="async"
          class="aspect-[16/10] w-full object-cover"
        />
        <div class="flex flex-1 flex-col p-5">
          <div class="flex items-baseline justify-between gap-3">
            <h3 class="text-lg font-semibold tracking-tight text-ink">${esc(project.title)}</h3>
            <p class="shrink-0 text-xs text-muted">${esc(project.year)}</p>
          </div>
          <p class="mt-1 text-sm text-muted">${esc(project.role)}</p>
          <p class="mt-3 text-sm leading-relaxed text-muted">${esc(project.summary)}</p>
          ${
            projectTags.length
              ? `<ul class="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                  ${projectTags.map((tag) => `<li class="liquid-chip">${esc(tag)}</li>`).join('')}
                </ul>`
              : ''
          }
          ${actionLinks(project)}
        </div>
      </article>`;
    })
    .join('');

  return `
  <section id="projects" class="scroll-mt-16 border-b border-line/60" aria-labelledby="projects-title">
    <div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      ${sectionHead('projects', '03', 'Projects')}
      <div class="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter projects by tag" data-project-filters>
          <button type="button" class="liquid-btn filter-btn rounded-full" data-filter="all" aria-pressed="true">All</button>
          ${tags.map((tag) => `<button type="button" class="liquid-btn filter-btn rounded-full" data-filter="${esc(tag)}" aria-pressed="false">${esc(tag)}</button>`).join('')}
        </div>
        <p class="text-sm text-muted" role="status" data-project-count>Showing all ${total} projects</p>
      </div>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" id="projects-grid" data-projects-grid>
        ${cards}
      </div>
    </div>
    <dialog id="case-study-dialog" class="case-dialog" aria-labelledby="case-study-title">
      <div class="p-6 sm:p-8">
        <div class="flex items-start justify-between gap-4">
          <h2 id="case-study-title" class="text-xl font-semibold tracking-tight text-ink sm:text-2xl"></h2>
          <button type="button" class="liquid-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg text-muted hover:text-ink ${FOCUS}" data-dialog-close aria-label="Close case study">&times;</button>
        </div>
        <div class="mt-5 space-y-5 text-sm leading-relaxed text-muted" data-dialog-content></div>
      </div>
    </dialog>
  </section>
  `;
}

export function renderContact() {
  const socials = (contact.socials || []).filter((social) => social && social.label && isHttpsUrl(social.url));
  return `
  <section id="contact" class="scroll-mt-16 border-b border-line/60" aria-labelledby="contact-title">
    <div class="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      ${sectionHead('contact', '04', 'Contact')}
      <div class="mt-8 max-w-2xl" data-reveal>
        <p class="text-base text-muted">Email</p>
        <div class="mt-2 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <a href="mailto:${esc(contact.email)}" class="break-all text-lg font-medium text-accent-strong underline decoration-accent/50 underline-offset-4 transition-colors hover:text-ink sm:text-2xl">${esc(contact.email)}</a>
        </div>
        <div class="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" class="${BTN_SECONDARY}" data-copy-email>Copy email</button>
          <span class="text-sm text-muted" role="status" aria-live="polite" data-copy-status></span>
        </div>
        ${
          socials.length
            ? `<ul class="mt-8 flex flex-wrap gap-3">
                ${socials
                  .map(
                    (social) =>
                      `<li><a href="${esc(social.url.trim())}" target="_blank" rel="noopener noreferrer" class="${BTN_SMALL}">${esc(social.label)}<span class="sr-only"> (opens in new tab)</span></a></li>`,
                  )
                  .join('')}
              </ul>`
            : ''
        }
      </div>
    </div>
  </section>
  `;
}

export function renderFooter() {
  const year = new Date().getFullYear();
  return `
  <footer class="border-t border-line/60">
    <div class="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p>&copy; ${esc(year)} ${esc(profile.name)}</p>
      <a href="#top" class="inline-flex min-h-11 items-center self-start rounded-md text-muted transition-colors hover:text-ink sm:self-auto ${FOCUS}">Back to top</a>
    </div>
  </footer>
  `;
}

export function renderBody() {
  return `
  <div class="scroll-glow" aria-hidden="true"></div>
  <div class="cursor-glow" data-cursor-glow aria-hidden="true"></div>
  ${renderHeader()}
  <main id="main" tabindex="-1">
    ${renderHero()}
    ${renderAbout()}
    ${renderSkills()}
    ${renderProjects()}
    ${renderContact()}
  </main>
  ${renderFooter()}
  `;
}
