// Setter data/news.json inn i site/template.html og skriver dist/index.html + dist/news.json.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tpl = await readFile(path.join(root, 'site/template.html'), 'utf8');
const data = await readFile(path.join(root, 'data/news.json'), 'utf8');
const json = JSON.stringify(JSON.parse(data)).replace(/</g, '\\u003c');
await mkdir(path.join(root, 'dist'), { recursive: true });
await writeFile(path.join(root, 'dist/index.html'), tpl.replace('/*__DATA__*/null', json));
await writeFile(path.join(root, 'dist/news.json'), data);
console.log('dist/index.html skrevet');
