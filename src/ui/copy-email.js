import { contact } from '../data/portfolio.js';

function legacyCopy(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'sr-only';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function initCopyEmail() {
  const button = document.querySelector('[data-copy-email]');
  if (!button) return;

  const status = document.querySelector('[data-copy-status]');
  const email = contact.email;

  const announce = (message) => {
    if (status) status.textContent = message;
  };

  button.addEventListener('click', async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        announce('Email address copied to clipboard.');
        return;
      }
      throw new Error('Clipboard API unavailable');
    } catch {
      if (legacyCopy(email)) {
        announce('Email address copied to clipboard.');
      } else {
        announce('Copy failed. Select the email address instead.');
      }
    }
  });
}
