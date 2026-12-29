/**
 * Turns spreadsheets of group intros into a Supabase import plus a personal link per person.
 * Only include people who agreed to be listed.
 *
 *   npx tsx scripts/import-community-intros.ts --out DIR [--photos DIR] intros.csv [more.csv]
 *
 * Writes to --out (keep it OUT of git: this repository is public):
 *   seed.sql       run in the Supabase SQL Editor. Safe to run again.
 *   links.csv      a message with a personal link for each person, to finish or remove their profile
 *   photos/        only with --photos: upload its `community` folder to the R2 bucket root first
 *
 * Columns: Name, Age, Relationship status, Instagram, Languages, Area, About,
 * Check before publishing, Photo files.
 *
 * Unclear details are left blank rather than guessed. Orientation, gender and who someone wants to
 * meet are never imported: people choose those themselves, through their link, to join Dating.
 */
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import {
  MAX_AGE,
  MAX_FUN_FACT,
  MAX_NAME,
  MIN_AGE,
  NEIGHBORHOODS,
  normalizeInstagram,
} from '../src/data/communityOptions';

const SITE = 'https://cariocacoastalclub.com';
const LANGUAGES = { portuguese: 'pt', english: 'en', spanish: 'es', french: 'fr', italian: 'it', german: 'de', turkish: 'tr' };
// Rio places outside the site's neighborhood list; these people are shown as living in Rio.
const RIO_AREAS =
  /^(carioca|rio|rio de janeiro|lives in rj|west zone, (rj|near recreio)|taquara|vila militar|vila da penha|penha|coelho neto|jacarepaguá|realengo|campo grande, rio)$/i;
const NOT_LIVING = /visiting|arrives|from \d|\bnye\b|new year|first time/i;
// Sensitive, or only relevant to Dating.
const PRIVATE_NOTES = /sexual|\bgay\b|lesbian|\bqueer\b|rainbow|interested in|girlfriend|boyfriend|maybe more|intense|dating/i;
const HOLD = /review before listing/i;

type Row = Record<string, string>;

const parseCsv = (text: string): Row[] => {
  const rows: string[][] = [[]];
  let cell = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n') + '\n';
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[i + 1] === '"') cell += source[++i];
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',' || char === '\n') {
      rows[rows.length - 1].push(cell.trim());
      cell = '';
      if (char === '\n') rows.push([]);
    } else cell += char;
  }
  const [header, ...body] = rows;
  return body.filter((r) => r[0]).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])));
};

const relationship = (value: string) => {
  if (/in a relationship/i.test(value)) return 'relationship';
  if (/^open relationship$/i.test(value)) return 'open';
  if (/^single/i.test(value) && !/inferred/i.test(value)) return 'single';
  return 'private';
};

const languages = (value: string) =>
  value
    .toLowerCase()
    .split(',')
    .filter((part) => !/wants|studying|learning/.test(part))
    .flatMap((part) => Object.entries(LANGUAGES).filter(([name]) => part.includes(name)).map(([, code]) => code))
    .filter((code, i, all) => all.indexOf(code) === i);

const toPerson = (row: Row) => {
  const age = /^\d+$/.test(row.Age) ? Number(row.Age) : null;
  const area = row.Area ?? '';
  const place = NEIGHBORHOODS.find((n) => area === n.name || area.startsWith(`${n.name} from`) || area.endsWith(`; ${n.name} for NYE`) || area.includes(`; ${n.name} from`));
  const about = (row.About ?? '')
    .split(/;\s*|\.\s+/)
    .filter((note) => note && !PRIVATE_NOTES.test(note))
    .join('; ')
    .replace(/^./u, (first) => first.toUpperCase())
    .slice(0, MAX_FUN_FACT);
  return {
    name: row.Name.replace(/\s*\(.*?\)/g, '').trim().slice(0, MAX_NAME),
    age,
    relationshipStatus: relationship(row['Relationship status'] ?? ''),
    instagram: normalizeInstagram(row.Instagram ?? ''),
    languages: languages(row.Languages ?? ''),
    neighborhood: place?.id ?? null,
    livesInRio: !NOT_LIVING.test(area) && (RIO_AREAS.test(area) || !!place),
    funFact: about || null,
  };
};

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const sql = (value: string | number | null) =>
  value === null ? 'NULL' : typeof value === 'number' ? String(value) : `'${value.replace(/'/g, "''")}'`;
const csv = (cells: string[]) => cells.map((c) => `"${c.replace(/"/g, '""')}"`).join(',');

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { out: { type: 'string' }, photos: { type: 'string' } },
});
if (!values.out || !positionals.length) {
  throw new Error('Usage: npx tsx scripts/import-community-intros.ts --out DIR [--photos DIR] intros.csv');
}
const out = values.out;
mkdirSync(out, { recursive: true });

const savePhoto = async (files: string) => {
  const file = files.split(';').map((f) => f.trim()).find((f) => /\.(jpe?g|png|webp)$/i.test(f));
  if (!values.photos || !file) return null;
  const source = join(values.photos, basename(file));
  if (!existsSync(source)) return null;
  const { default: sharp } = await import('sharp');
  const key = `community/${randomUUID()}.jpg`;
  mkdirSync(join(out, 'photos', 'community'), { recursive: true });
  // Re-encoding drops metadata such as the GPS location.
  await sharp(source).rotate().resize(1080, 1080, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(join(out, 'photos', key));
  return key;
};

const statements: string[] = [];
const links = [csv(['Name', 'Instagram', 'Message to send', 'Status', 'Note'])];
const seen = new Set<string>();
const count = { approved: 0, pending: 0, skipped: 0, photos: 0 };

for (const row of positionals.flatMap((file) => parseCsv(readFileSync(file, 'utf8')))) {
  const person = toPerson(row);
  const note = row['Check before publishing'] ?? '';
  const problem = !person.name
    ? 'No name'
    : person.age !== null && (person.age < MIN_AGE || person.age > MAX_AGE)
      ? 'Age not allowed'
      : person.instagram && seen.has(person.instagram)
        ? 'Same Instagram as someone above'
        : '';
  if (problem) {
    count.skipped++;
    links.push(csv([row.Name, row.Instagram, '', 'Not added', problem]));
    continue;
  }
  if (person.instagram) seen.add(person.instagram);

  const status = HOLD.test(note) ? 'pending' : 'approved';
  count[status]++;
  const key = sha256(`${row.Name.toLowerCase()}|${row.Age}`);
  const handleKey = person.instagram && sha256(`@${person.instagram}`);
  const token = randomBytes(32).toString('hex');
  const photoKey = await savePhoto(row['Photo files'] ?? '');
  if (photoKey) count.photos++;

  const known = [key, handleKey].filter((k) => k !== null).map(sql).join(', ');
  const languageList = person.languages.map(sql).join(', ');
  statements.push(`-- ${person.name.replace(/\s+/g, ' ')}
INSERT INTO community_members (import_key, status, name, age, relationship_status, sexual_orientation,
  languages, fun_fact, instagram, rio_status, neighborhood, photo_key, token_hash)
SELECT ${sql(key)}, '${status}', ${sql(person.name)}, ${sql(person.age)}, '${person.relationshipStatus}', 'private',
  ARRAY[${languageList}]::text[], ${sql(person.funFact)}, ${sql(person.instagram)}, ${person.livesInRio ? "'lives'" : 'NULL'},
  ${sql(person.neighborhood)}, ${sql(photoKey)}, '${sha256(token)}'
WHERE NOT EXISTS (SELECT 1 FROM community_imports WHERE key IN (${known}))
  AND NOT EXISTS (SELECT 1 FROM community_members WHERE instagram = ${sql(person.instagram)});
INSERT INTO community_imports (key) SELECT unnest(ARRAY[${known}]) ON CONFLICT DO NOTHING;${
    photoKey ? `\nUPDATE community_members SET photo_key = ${sql(photoKey)} WHERE import_key = ${sql(key)} AND photo_key IS NULL;` : ''
  }`);

  const prefill = {
    key: token,
    name: person.name,
    age: person.age ?? undefined,
    relationshipStatus: person.relationshipStatus === 'private' ? undefined : person.relationshipStatus,
    instagram: person.instagram ?? undefined,
    neighborhood: person.neighborhood ?? undefined,
    funFact: person.funFact ?? undefined,
    languages: person.languages.length ? person.languages : undefined,
  };
  const link = `${SITE}/community/join#i=${Buffer.from(JSON.stringify(prefill)).toString('base64url')}`;
  const message = `Oi, ${person.name}! Seu perfil está na página da comunidade do Carioca Coastal Club. Este link é só seu: use para completar o perfil, colocar uma foto e, se quiser, entrar na paquera. Para sair, abra o link, vá em Membros e toque em "Apagar minha apresentação". ${link}`;
  const missing = row.Instagram && !person.instagram ? `Instagram unclear: ${row.Instagram}` : '';
  links.push(csv([row.Name, row.Instagram, message, status === 'approved' ? 'Listed' : 'Waiting for your review', [missing, note].filter(Boolean).join('; ')]));
}

writeFileSync(
  join(out, 'seed.sql'),
  `-- Private: contains personal details. Never commit this file.\nBEGIN;\n${statements.join('\n\n')}\nCOMMIT;\n
SELECT status, count(*) AS imported_people FROM community_members WHERE import_key IS NOT NULL GROUP BY status;\n`
);
writeFileSync(join(out, 'links.csv'), `\uFEFF${links.join('\n')}\n`);
console.log(count);
