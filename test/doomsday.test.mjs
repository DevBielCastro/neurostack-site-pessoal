import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {server} from '../start.mjs';

const video = 'https://youtu.be/fULW9705Zcs';
const release = 'data-release="2026-12-28T18:00:00-03:00"';

test('Doomsday: notícia em destaque, card, página, vídeo e download', async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  const page = async route => {
    const res = await fetch(origin + route);
    assert.equal(res.status, 200, route);
    return res.text();
  };
  try {
    assert.match(await page('/prototipos/'), /href="\/prototipos\/doomsday\/"/);
    const {news} = JSON.parse(await page('/catalogo.json'));
    assert.equal(news[0].url, '/noticias/doomsday-ultimo-reino/');
    assert.equal(news.length, 4);
    // O vídeo só pode ser oferecido com a trava de horário da estreia.
    for (const route of ['/', news[0].url, '/prototipos/doomsday/']) {
      const html = await page(route);
      const links = html.match(/<a [^>]*>/g).filter(tag => tag.includes(' href="' + video + '"'));
      assert.ok(links.length > 0, route);
      for (const tag of links) assert.ok(tag.includes(release) && tag.includes('data-before-href='), route);
    }
    const html = await page('/prototipos/doomsday/');
    assert.match(html, /não oficial/);
    assert.match(await page(news[0].url), /não oficial/);
    const route = '/downloads/doomsday/Doomsday-Windows-1.0.zip';
    assert.ok(html.includes('href="' + route + '" download'));
    const file = await fetch(origin + route);
    assert.equal(file.headers.get('content-type'), 'application/zip');
    assert.equal(file.headers.get('content-disposition'), 'attachment; filename=Doomsday-Windows-1.0.zip');
    const blob = Buffer.from(await file.arrayBuffer());
    assert.equal(blob.length, 89143766);
    assert.equal(createHash('sha256').update(blob).digest('hex'), '4cf883c999dba3f5b5a4bab6f01c008548949c57904cfcb234151acc22461f3a');
    const rules = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;
    assert.ok(rules.some(r => r.source === route));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
