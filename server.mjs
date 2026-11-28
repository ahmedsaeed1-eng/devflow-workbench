#!/usr/bin/env node
import http from 'node:http';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.dirname(fileURLToPath(import.meta.url));
const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/src/app.mjs', ['src/app.mjs','text/javascript; charset=utf-8']],
  ['/src/core.mjs', ['src/core.mjs','text/javascript; charset=utf-8']],
  ['/src/styles.css', ['src/styles.css','text/css; charset=utf-8']],
  ['/assets/logo.svg', ['assets/logo.svg','image/svg+xml']]
]);
const server = http.createServer(async (req,res) => {
  const url = req.url?.split('?')[0];
  const route = routes.get(url);
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Cache-Control','no-store');
  if (!['GET','HEAD'].includes(req.method)) { res.writeHead(405);res.end();return; }
  if (!route) { res.writeHead(404);res.end('Not found');return; }
  try {
    const data=await fs.readFile(path.join(root,route[0]));
    res.writeHead(200,{'Content-Type':route[1]});
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(500);res.end('Unable to load application.'); }
});
const port=Number(process.env.PORT || 4173);
server.listen(port,'127.0.0.1',()=>console.log('DevFlow Workbench: http://127.0.0.1:'+server.address().port));
