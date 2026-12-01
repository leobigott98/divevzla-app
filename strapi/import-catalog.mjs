import { readFile } from 'node:fs/promises';

const base = process.env.STRAPI_URL;
const token = process.env.STRAPI_IMPORT_TOKEN;
if (!base || !token) throw new Error('Configura STRAPI_URL y STRAPI_IMPORT_TOKEN.');
const { destinations, sites } = JSON.parse(await readFile(new URL('../src/data/diving-catalog.json', import.meta.url), 'utf8'));
const providers = JSON.parse(await readFile(new URL('../src/data/dive-directory.json', import.meta.url), 'utf8'));

async function request(collection, { query, data } = {}) {
  const url = new URL(`/api/${collection}`, base);
  if (query) url.search = new URLSearchParams(query).toString();
  const response = await fetch(url, {
    method: data ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify({ data }) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`${collection}: HTTP ${response.status} ${await response.text()}`);
  return (await response.json()).data;
}

async function importEntry(collection, entry) {
  const existing = await request(collection, {
    query: { status: 'draft', 'filters[slug][$eq]': entry.slug },
  });
  if (existing.length) return existing[0].documentId;
  const saved = await request(collection, { query: { status: 'draft' }, data: entry });
  return saved.documentId;
}

const destinationIds = new Map();
for (const destination of destinations) {
  destinationIds.set(destination.slug, await importEntry('dive-destinations', destination));
}
for (const { destination, ...site } of sites) {
  await importEntry('dive-sites', { ...site, destination: { connect: [destinationIds.get(destination)] } });
}
for (const provider of providers) {
  await importEntry('dive-providers', provider);
}
console.log(`Importación completa: ${destinations.length} destinos, ${sites.length} sitios y ${providers.length} aliados disponibles para revisión.`);
