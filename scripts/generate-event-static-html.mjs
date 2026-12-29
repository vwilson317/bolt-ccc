// Link-preview crawlers (WhatsApp, Instagram) don't execute JS, so the event
// page and the homepage it has taken over need static <head> tags for the
// flyer to show when shared. Must run last: the other generators use
// dist/index.html as their template.
// Same approach as generate-flow-static-html.mjs; runs after `vite build`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const siteOrigin = 'https://cariocacoastalclub.com';

const image = `${siteOrigin}/reveillon-share.jpg`;
const title = 'Réveillon de Solteiros em Ipanema, Rio 2026 | Carioca Coastal Club';
const description =
  'Encontro de solteiros no Posto 9, Ipanema, dia 31 de dezembro às 9h. R$70 antecipado ou R$100 no dia, com drink de boas-vindas e cadeira para o dia todo.';

const metaTags = (url, title, description) => ({
  'name="description"': description,
  'property="og:title"': title,
  'property="og:description"': description,
  'property="og:image"': image,
  'property="og:image:width"': '1200',
  'property="og:image:height"': '630',
  'property="og:image:alt"': title,
  'property="og:url"': url,
  'property="og:site_name"': 'Carioca Coastal Club',
  'property="og:locale"': 'pt_BR',
  'name="twitter:title"': title,
  'name="twitter:description"': description,
  'name="twitter:image"': image,
});

const indexPath = path.join(distDir, 'index.html');
const baseHtml = fs.readFileSync(indexPath, 'utf8');

// Replacements are functions because "R$70" would otherwise be read as a $7 group reference.
function replaceTag(html, regex, replacement) {
  if (!regex.test(html)) {
    throw new Error(`generate-event-static-html: expected to find ${regex} in dist/index.html`);
  }
  return html.replace(regex, () => replacement);
}

function writeHtml(url, outPath, pageTitle = title, pageDescription = description, extraHead = '') {
  let html = replaceTag(baseHtml, /<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`);
  html = replaceTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  for (const [attr, content] of Object.entries(metaTags(url, pageTitle, pageDescription))) {
    html = replaceTag(html, new RegExp(`<meta ${attr}\\s+content="[^"]*" \\/>`), `<meta ${attr} content="${content}" />`);
  }
  html = replaceTag(html, /<html lang="[^"]*">/, '<html lang="pt-BR">');
  html = replaceTag(html, /<\/head>/, `${extraHead}</head>`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
}

// Lets Google show the event with its date, place and ticket prices.
const eventData = {
  '@context': 'https://schema.org',
  '@type': 'Event',
  name: 'Réveillon Encontro de Solteiros',
  description,
  image: [image, `${siteOrigin}/reveillon-solteiros.jpg`],
  url: `${siteOrigin}/`,
  startDate: '2026-12-31T09:00:00-03:00',
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  location: {
    '@type': 'Place',
    name: 'Posto 9, Praia de Ipanema',
    address: { '@type': 'PostalAddress', addressLocality: 'Rio de Janeiro', addressRegion: 'RJ', addressCountry: 'BR' },
  },
  organizer: {
    '@type': 'Organization',
    name: 'Carioca Coastal Club',
    url: `${siteOrigin}/`,
    sameAs: ['https://www.instagram.com/cariocacoastalclub/'],
  },
  offers: [
    { name: 'Early bird', price: '70', validFrom: '2026-12-28T00:00:00-03:00', validThrough: '2026-12-30T23:59:59-03:00' },
    { name: '31/12', price: '100', validFrom: '2026-12-31T00:00:00-03:00', validThrough: '2026-12-31T23:59:59-03:00' },
  ].map((offer) => ({
    '@type': 'Offer',
    priceCurrency: 'BRL',
    availability: 'https://schema.org/InStock',
    url: `${siteOrigin}/`,
    ...offer,
  })),
};
const eventScript = `<script type="application/ld+json">${JSON.stringify(eventData)}</script>\n`;

// The event page and the homepage are the same page, so both name the homepage as the original.
// Builds made after the event leave the homepage with its normal tags.
if (Date.now() < new Date('2027-01-01T00:00:00-03:00').getTime()) {
  writeHtml(`${siteOrigin}/`, indexPath, title, description, eventScript);
}
writeHtml(`${siteOrigin}/`, path.join(distDir, 'reveillon-solteiros', 'index.html'), title, description, eventScript);
writeHtml(
  `${siteOrigin}/faq/`,
  path.join(distDir, 'faq', 'index.html'),
  'Perguntas frequentes: Réveillon e comunidade | Carioca Coastal Club',
  'Tudo sobre o Réveillon Encontro de Solteiros em Ipanema e a comunidade Carioca Coastal Club.'
);
writeHtml(
  `${siteOrigin}/community/`,
  path.join(distDir, 'community', 'index.html'),
  'Membros da comunidade | Carioca Coastal Club',
  'Conheça a galera do clube: quem mora no Rio, quem está na cidade e quem está chegando.'
);
// Short-lived raffle page: it has a link preview but stays out of search
writeHtml(
  `${siteOrigin}/ingresso-gratis/`,
  path.join(distDir, 'ingresso-gratis', 'index.html'),
  'Sorteio de ingressos: Réveillon de Solteiros em Ipanema | Carioca Coastal Club',
  'Siga, compartilhe nosso post no story e convide uma pessoa para o grupo para participar do sorteio. Resultado na quarta, 30/12, às 17h55.',
  '<meta name="robots" content="noindex" />\n'
);
console.log('✅ Generated static SEO HTML for /, /reveillon-solteiros, /faq, /community and /ingresso-gratis');
