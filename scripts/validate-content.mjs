import { readdir, readFile } from 'node:fs/promises';
import { chartSchema, pageSchema, siteSchema } from '../src/data/schema.ts';

const pageFiles = await readdir('src/data/pages');
for (const file of pageFiles.filter((name) => name.endsWith('.json'))) {
  pageSchema.parse(JSON.parse(await readFile(`src/data/pages/${file}`, 'utf8')));
}
siteSchema.parse(JSON.parse(await readFile('src/data/site.json', 'utf8')));
chartSchema.parse(JSON.parse(await readFile('src/data/charts.json', 'utf8')));
console.log(`Validated ${pageFiles.filter((name) => name.endsWith('.json')).length} pages, site metadata, and chart data.`);
