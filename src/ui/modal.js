import { projects } from '../data/projects.js';

const SECTIONS = [
  ['problem', 'Problem'],
  ['approach', 'Approach'],
  ['outcome', 'Outcome'],
];

export function initCaseStudies() {
  const dialog = document.getElementById('case-study-dialog');
  if (!dialog) return;

  const title = dialog.querySelector('#case-study-title');
  const content = dialog.querySelector('[data-dialog-content]');
  const closeButton = dialog.querySelector('[data-dialog-close]');
  const buttons = [...document.querySelectorAll('[data-case-study]')];

  if (typeof dialog.showModal !== 'function') {
    for (const button of buttons) button.hidden = true;
    return;
  }

  let returnFocus = null;

  function buildContent(project) {
    if (!title || !content) return;
    title.textContent = project.title;
    const nodes = [];

    for (const [key, label] of SECTIONS) {
      const text = project.caseStudy && project.caseStudy[key];
      if (!text) continue;
      const section = document.createElement('section');
      const heading = document.createElement('h3');
      heading.className = 'text-sm font-semibold uppercase tracking-[0.12em] text-accent-strong';
      heading.textContent = label;
      const paragraph = document.createElement('p');
      paragraph.className = 'mt-2';
      paragraph.textContent = String(text);
      section.append(heading, paragraph);
      nodes.push(section);
    }

    const media = project.caseStudy && Array.isArray(project.caseStudy.media) ? project.caseStudy.media : [];
    for (const item of media) {
      if (!item || !item.src) continue;
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 1600;
      img.height = 1000;
      img.className = 'w-full rounded-xl border border-line object-cover';
      figure.append(img);
      nodes.push(figure);
    }

    content.replaceChildren(...nodes);
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const project = projects.find((item) => item.slug === button.dataset.caseStudy);
      if (!project || !project.caseStudy) return;
      returnFocus = button;
      buildContent(project);
      document.documentElement.classList.add('modal-open');
      dialog.showModal();
    });
  }

  if (closeButton) {
    closeButton.addEventListener('click', () => dialog.close());
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    if (returnFocus && returnFocus.isConnected && !returnFocus.hidden) {
      returnFocus.focus();
    }
    returnFocus = null;
  });
}
