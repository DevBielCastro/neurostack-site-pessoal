import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {once} from 'node:events';
import {server} from '../start.mjs';

test('Asfalto Procurado: página, download e versão no navegador', async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  try {
    assert.match(await (await fetch(origin + '/prototipos/')).text(), /href="\/prototipos\/asfalto-procurado\/"/);
    const html = await (await fetch(origin + '/prototipos/asfalto-procurado/')).text();
    assert.match(html, /passou por atualizações/);
    const route = '/downloads/asfalto-procurado/Asfalto-Procurado-Windows-0.2.exe';
    assert.ok(html.includes('href="' + route + '" download'));
    const file = await fetch(origin + route);
    assert.equal(file.headers.get('content-disposition'), 'attachment; filename=Asfalto-Procurado-Windows-0.2.exe');
    const blob = Buffer.from(await file.arrayBuffer());
    assert.equal(blob.length, 20788736);
    assert.equal(createHash('sha256').update(blob).digest('hex'), '0499e5dbe4c0a0a32c1a7666dad17e02f455e19da217df00d04ca52b590acfc0');
    const base = '/prototipos/asfalto-procurado/jogar/';
    const play = await fetch(origin + base);
    assert.equal(play.status, 200);
    assert.match(play.headers.get('content-security-policy'), /script-src 'self' https:\/\/cdnjs\.cloudflare\.com;/);
    assert.doesNotMatch(await play.text(), /<script>/);
    for (const asset of ['jogo.js', 'erros.js', 'hd/kaiser.amdl', 'hd/stallion.amdl', 'hd/kaiser_base.jpg', 'tex/asphalt_02_diff.jpg'])
      assert.equal((await fetch(origin + base + asset, {method: 'HEAD'})).status, 200, asset);
    assert.doesNotMatch((await fetch(origin + '/')).headers.get('content-security-policy'), /cdnjs/);
    const rules = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers;
    const policy = rules.find(r => r.source.startsWith('/prototipos/asfalto-procurado/jogar/')).headers.find(x => x.key === 'Content-Security-Policy').value;
    assert.equal(policy, play.headers.get('content-security-policy'));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
