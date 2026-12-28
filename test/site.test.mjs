import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { server } from '../start.mjs';

test('páginas, recursos, mural e política de exposição pela entrada HTTP',async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'neuro-preview-'));
  process.env.NG_DATA_DIR=dir;
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  t.after(async()=>{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));await rm(dir,{recursive:true,force:true});});
  const base='http://127.0.0.1:'+server.address().port;
  const pages=['/','/sobre/','/noticias/','/noticias/ruptura-estreia/','/noticias/asfalto-procurado-estreia/','/jogos/','/prototipos/','/prototipos/asfalto-procurado/','/prototipos/mare-brava/','/noticias/mare-brava-porto-caju/','/prototipos/doomsday/','/noticias/doomsday-ultimo-reino/','/ideias/','/privacidade/'];
  for(const route of pages){
    const res=await fetch(base+route);
    assert.equal(res.status,200,route);
    assert.match(res.headers.get('content-type'),/text\/html/);
    assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    const html=await res.text();
    assert.match(html,/Neuro Games/);
    assert.doesNotMatch(html,/stackboy|rise of the core|cidade das máquinas/i,route);
    for(const [,asset] of html.matchAll(/(?:src|href)="(\/(?:media\/[^"]+|[^"\/]+\.(?:css|js)))"/g)){
      const response=await fetch(base+asset,{method:'HEAD'});
      assert.equal(response.status,200,asset);
    }
  }
  for(const route of ['/jogos/stackboy/','/media/stackboy.webp','/media/stackboy-conceito.webp','/media/cidade.webp','/media/cidade-mobile.webp','/media/StackBoy-Demo.zip']) assert.equal((await fetch(base+route)).status,404,route);
  const catalog=await (await fetch(base+'/catalogo.json')).json();
  assert.ok(Array.isArray(catalog.builds));
  const ideas=await fetch(base+'/api/ideas');
  assert.deepEqual(await ideas.json(),{ideas:[]});
  assert.equal(ideas.headers.get('cache-control'),'no-store');
  assert.equal((await fetch(base+'/api/admin/ideas')).ok,false);
  assert.equal((await fetch(base+'/%2egit/config')).status,404);
  assert.equal((await fetch(base+'/server/api.mjs')).status,404);
  assert.equal((await fetch(base+'/prototipos',{redirect:'manual'})).headers.get('location'),'/prototipos/');
});
