import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
test('local entry point serves assets, disallows other routes and write methods', async()=>{
 const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
 try{
  const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('server startup timed out')),5000);child.stdout.on('data',b=>{const m=String(b).match(/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.once('error',reject);});
  const uri='http://127.0.0.1:'+port;
  const res=await fetch(uri);assert.equal(res.status,200);assert.match(res.headers.get('content-security-policy'),/connect-src 'none'/);assert.match(await res.text(),/DevFlow Workbench/);
  assert.equal((await fetch(uri+'/src/app.mjs')).status,200);
  assert.equal((await fetch(uri+'/assets/logo.svg')).status,200);
  assert.equal((await fetch(uri+'/package.json')).status,404);
  assert.equal((await fetch(uri,{method:'POST'})).status,405);
 } finally{child.kill();await once(child,'exit');}
});
