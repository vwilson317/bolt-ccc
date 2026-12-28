// Link-preview crawlers (WhatsApp, Instagram) don't execute JS, so the event
// page and the homepage it has taken over need static <head> tags for the
// flyer to show when shared. Must run last: the other generators use
// dist/index.html as their template. Remove once the event is over.
// Same approach as generate-flow-static-html.mjs; runs after `vite build`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const siteOrigin = 'https://cariocacoastalclub.com';

const image = `${siteOrigin}/reveillon-solteiros.jpg`;
const title = 'Réveillon Encontro de Solteiros · 31 de dezembro · Ipanema';
const description =
  'Encontro de solteiros no Posto 9, Ipanema, dia 31 de dezembro às 8h. R$70 antecipado ou R$100 no dia, com drink de boas-vindas e cadeira para o dia todo.';

const metaTags = (url, title, description) => ({
  'name="description"': description,
  'property="og:title"': title,
  'property="og:description"': description,
  'property="og:image"': image,
  'property="og:image:width"': '1080',
  'property="og:image:height"': '1440',
  'property="og:image:alt"': title,
  'property="og:url"': url,
  'property="og:site_name"': 'Carioca Coastal Club',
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

function writeHtml(url, outPath, pageTitle = title, pageDescription = description) {
  let html = replaceTag(baseHtml, /<title>[^<]*<\/title>/, `<title>${pageTitle}</title>`);
  html = replaceTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  for (const [attr, content] of Object.entries(metaTags(url, pageTitle, pageDescription))) {
    html = replaceTag(html, new RegExp(`<meta ${attr}\\s+content="[^"]*" \\/>`), `<meta ${attr} content="${content}" />`);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html);
}

writeHtml(siteOrigin, indexPath);
writeHtml(`${siteOrigin}/reveillon-solteiros`, path.join(distDir, 'reveillon-solteiros', 'index.html'));
writeHtml(
  `${siteOrigin}/faq`,
  path.join(distDir, 'faq', 'index.html'),
  'Perguntas frequentes · Carioca Coastal Club',
  'Tudo sobre o Réveillon Encontro de Solteiros em Ipanema e a comunidade Carioca Coastal Club.'
);
console.log('✅ Generated static SEO HTML for /, /reveillon-solteiros and /faq');
