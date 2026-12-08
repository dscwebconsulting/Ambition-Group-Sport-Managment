// Makes the single-page preview build portable: every asset is referenced by relative path.
import { readFile, writeFile, readdir } from 'node:fs/promises';
const D = 'dist-artifact';
const fix = (s) => s.replaceAll('"/_astro/', '"./_astro/').replaceAll("'/_astro/", "'./_astro/").replaceAll('url(/_astro/', 'url(./_astro/').replaceAll('(/_astro/', '(./_astro/');
await writeFile(`${D}/index.html`, fix(await readFile(`${D}/index.html`, 'utf8')));
for (const f of await readdir(`${D}/_astro`)) {
  if (!/\.(js|css)$/.test(f)) continue;
  const p = `${D}/_astro/${f}`, s = await readFile(p, 'utf8');
  await writeFile(p, s.replaceAll('"/_astro/', '"./').replaceAll('url(/_astro/', 'url(./'));
}
console.log('artifact build ready in', D);
// Give the script a plain file name (the generated one contains dots that some hosts reject).
import { rename } from 'node:fs/promises';
const js = (await readdir(`${D}/_astro`)).find((f) => f.endsWith('.js'));
if (js && js !== 'app.js') {
  await rename(`${D}/_astro/${js}`, `${D}/_astro/app.js`);
  await writeFile(`${D}/index.html`, (await readFile(`${D}/index.html`, 'utf8')).replaceAll(js, 'app.js'));
}
// The preview host reserves names starting with "_": move the bundle to ./assets and drop legacy .woff files.
import { rm } from 'node:fs/promises';
await rm(`${D}/assets`, { recursive: true, force: true });
await rename(`${D}/_astro`, `${D}/assets`);
for (const f of await readdir(`${D}/assets`)) if (f.endsWith('.woff')) await rm(`${D}/assets/${f}`);
await writeFile(`${D}/index.html`, (await readFile(`${D}/index.html`, 'utf8')).replaceAll('./_astro/', './assets/'));
