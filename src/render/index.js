import { renderHead } from './head.js';
import { renderBody } from './sections.js';

export function renderPage(html) {
  return html
    .replace('<!--app-head-->', renderHead())
    .replace('<!--app-body-->', renderBody());
}
