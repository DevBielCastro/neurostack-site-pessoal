import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {server} from '../start.mjs';

test('Maré Brava: notícia, card, página e download', async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  try {
    assert.match(await (await fetch(origin + '/prototipos/')).text(), /href="\/prototipos\/mare-brava\/"/);
    const {news} = await (await fetch(origin + '/catalogo.json')).json();
    assert.equal(news[0].url, '/noticias/mare-brava-porto-caju/');
    assert.equal((await fetch(origin + news[0].url)).status, 200);
    const html = await (await fetch(origin + '/prototipos/mare-brava/')).text();
    const route = '/downloads/mare-brava/Mare-Brava-Windows-0.2.zip';
    assert.ok(html.includes('href="' + route + '" download'));
    const file = await fetch(origin + route);
    assert.equal(file.headers.get('content-type'), 'application/zip');
    assert.equal(file.headers.get('content-disposition'), 'attachment; filename=Mare-Brava-Windows-0.2.zip');
    const blob = Buffer.from(await file.arrayBuffer());
    assert.equal(blob.length, 22644840);
    assert.equal(createHash('sha256').update(blob).digest('hex'), '6e7655f61ae065fb4cb5b223dd2ee565ddb8de37e71b2df9ddf4a80acbb5c715');
    const rules = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;
    assert.ok(rules.some(r => r.source === route));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
