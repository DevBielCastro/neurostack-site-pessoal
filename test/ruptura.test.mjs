import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {once} from 'node:events';
import {server} from '../start.mjs';

test('Ruptura: navegação e integridade dos dois downloads', async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  try {
    const list = await fetch(origin + '/prototipos/');
    assert.equal(list.status, 200);
    assert.match(await list.text(), /href="\/prototipos\/ruptura\/"/);
    const game = await fetch(origin + '/prototipos/ruptura/');
    const html = await game.text();
    assert.equal(game.status, 200);
    assert.match(html, /Ruptura: Duelo entre mundos/);
    for (const [name, size, type, sha256] of [
      ['Ruptura-Windows-2.0.exe', 35871744, 'application/octet-stream', 'e042e1fbd6715dd7c7aeedb455f55a247c0cddeef9b683a5152bd4722a0983ca'],
      ['Ruptura-Android-2.1.apk', 37783725, 'application/vnd.android.package-archive', '7d85715b39fee4985134b0a0ea9b68a91663644206b7709e349511d62e5acb3d'],
    ]) {
      const route = '/downloads/ruptura/' + name;
      assert.ok(html.includes('href="' + route + '" download'));
      const download = await fetch(origin + route);
      assert.equal(download.status, 200);
      assert.equal(download.headers.get('content-type'), type);
      assert.equal(download.headers.get('content-disposition'), 'attachment; filename=' + name);
      assert.equal(Number(download.headers.get('content-length')), size);
      const blob = Buffer.from(await download.arrayBuffer());
      assert.equal(createHash('sha256').update(blob).digest('hex'), sha256);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});