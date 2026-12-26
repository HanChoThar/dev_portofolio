import { site } from '../data/site.js';
import { profile, contact } from '../data/portfolio.js';
import { esc, isHttpsUrl, absoluteUrl } from './escape.js';

export function renderHead() {
  const canonical = `${site.url}/`;
  const ogImage = `${site.url}${absoluteUrl(site.ogImage)}`;
  const avatarUrl = `${site.url}${absoluteUrl(profile.avatar.src)}`;
  const sameAs = (contact.socials || []).map((social) => social.url).filter(isHttpsUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${site.url}/#person`,
        name: profile.name,
        jobTitle: profile.role,
        description: profile.valueProp,
        url: site.url,
        image: avatarUrl,
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${site.url}/#website`,
        name: site.title,
        description: site.description,
        url: site.url,
        inLanguage: site.locale,
        publisher: { '@id': `${site.url}/#person` },
      },
    ],
  };

  const json = JSON.stringify(jsonLd).replace(/</g, '\\u003c');

  return `
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(site.title)}</title>
    <meta name="description" content="${esc(site.description)}" />
    <meta name="theme-color" content="#070a12" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(profile.name)}" />
    <meta property="og:title" content="${esc(site.title)}" />
    <meta property="og:description" content="${esc(site.description)}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${esc(ogImage)}" />
    <meta property="og:image:alt" content="${esc(`${profile.name} portfolio share image`)}" />
    <meta property="og:locale" content="${esc(site.locale)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(site.title)}" />
    <meta name="twitter:description" content="${esc(site.description)}" />
    <meta name="twitter:image" content="${esc(ogImage)}" />
    <meta name="twitter:image:alt" content="${esc(`${profile.name} portfolio share image`)}" />
    <script type="application/ld+json">${json}</script>
  `;
}
