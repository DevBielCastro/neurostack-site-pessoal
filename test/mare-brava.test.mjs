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
    const item = news.find(n => n.url === '/noticias/mare-brava-porto-caju/');
    assert.ok(item);
    assert.equal((await fetch(origin + item.url)).status, 200);
    const html = await (await fetch(origin + '/prototipos/mare-brava/')).text();
    const route = '/downloads/mare-brava/Mare-Brava-Windows-0.2.zip';
    assert.ok(html.includes('href="' + route + '" download'));
    const file = await fetch(origin + route);
    assert.equal(file.headers.get('content-type'), 'application/zip');
    assert.equal(file.headers.get('content-disposition'), 'attachment; filename=Mare-Brava-Windows-0.2.zip');
    const blob = Buffer.from(await file.arrayBuffer());
    assert.equal(blob.length, 22644840);
    assert.equal(createHash('sha256').update(blob).digest('hex'), '6e7655f61ae065fb4cb5b223dd2ee565ddb8de37e71b2df9ddf4a80acbb5c715');
    const apk = '/downloads/mare-brava/Mare-Brava-Android-0.3.apk';
    assert.ok(html.includes('href="' + apk + '" download'));
    const app = await fetch(origin + apk);
    assert.equal(app.headers.get('content-type'), 'application/vnd.android.package-archive');
    assert.equal(app.headers.get('content-disposition'), 'attachment; filename=Mare-Brava-Android-0.3.apk');
    const pack = Buffer.from(await app.arrayBuffer());
    assert.equal(pack.length, 9819668);
    assert.equal(createHash('sha256').update(pack).digest('hex'), 'c4ea9ff52c9f15b4ef27315c00107002f2e14c1149f638784e2dc45f4dbd9cd6');
    const base = '/prototipos/mare-brava/jogar/';
    assert.ok(html.includes('href="' + base + '"'));
    const play = await fetch(origin + base);
    assert.equal(play.status, 200);
    assert.match(play.headers.get('content-security-policy'), /script-src 'self'; style-src 'self' 'unsafe-inline'/);
    assert.doesNotMatch(await play.text(), /<script>/);
    for (const asset of ['jogo.js', 'toque.js', 'dados.js', 'fontes.css'])
      assert.equal((await fetch(origin + base + asset, {method: 'HEAD'})).status, 200, asset);
    const rules = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;
    assert.ok(rules.some(r => r.source === route) && rules.some(r => r.source === apk));
    assert.equal(rules.find(r => r.source === base + '(.*)').headers.find(x => x.key === 'Content-Security-Policy').value, play.headers.get('content-security-policy'));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
