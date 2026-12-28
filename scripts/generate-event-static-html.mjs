// Link-preview crawlers (WhatsApp, Instagram) don't execute JS, so the event
// page needs its own static <head> tags for the flyer to show when shared.
// Same approach as generate-flow-static-html.mjs; runs after `vite build`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const siteOrigin = 'https://cariocacoastalclub.com';

const urlPath = '/reveillon-solteiros';
const url = `${siteOrigin}${urlPath}`;
const image = `${siteOrigin}/reveillon-solteiros.jpg`;
const title = 'Réveillon Encontro de Solteiros · 31 de dezembro · Ipanema';
const description =
  'Encontro de solteiros no Posto 9, Ipanema, dia 31 de dezembro às 8h. R$70 com drink de boas-vindas e cadeira para o dia todo.';

const metaTags = {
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
};

let html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

// Replacements are functions because "R$70" would otherwise be read as a $7 group reference.
function replaceTag(regex, replacement) {
  if (!regex.test(html)) {
    throw new Error(`generate-event-static-html: expected to find ${regex} in dist/index.html`);
  }
  html = html.replace(regex, () => replacement);
}

replaceTag(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
replaceTag(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
for (const [attr, content] of Object.entries(metaTags)) {
  replaceTag(new RegExp(`<meta ${attr}\\s+content="[^"]*" \\/>`), `<meta ${attr} content="${content}" />`);
}

const outDir = path.join(distDir, urlPath.slice(1));
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log(`✅ Generated static SEO HTML for ${urlPath}`);
