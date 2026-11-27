import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
const {chromium}=await import(process.env.DEVFLOW_PLAYWRIGHT_MODULE || 'playwright');
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
let browser;
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'devflow-test-'));
try{
 const port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('server startup timed out')),5000);child.stdout.on('data',b=>{const m=String(b).match(/127\.0\.0\.1:(\d+)/);if(m){clearTimeout(timer);resolve(m[1]);}});child.once('error',reject);});
 browser=await chromium.launch({headless:true,...(process.env.DEVFLOW_BROWSER_EXECUTABLE?{executablePath:process.env.DEVFLOW_BROWSER_EXECUTABLE}:{}),...(process.env.DEVFLOW_BROWSER_NO_SANDBOX==='1'?{args:['--no-sandbox','--disable-setuid-sandbox','--disable-dev-shm-usage']}: {})});
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});
 const errors=[];p.on('pageerror',err=>errors.push(err.message));
 await p.goto('http://127.0.0.1:'+port);
 await p.getByRole('button',{name:'New project',exact:true}).last().click();
 await p.getByLabel('Project name').fill('Demo project');await p.getByRole('button',{name:'Create project'}).click();
 assert.equal(await p.locator('#heading').textContent(),'Demo project');
 await p.getByRole('button',{name:'Tasks',exact:true}).click();await p.locator('#taskText').fill('Review accessibility');await p.getByRole('button',{name:'Add task'}).click();
 await p.getByLabel('Task status: Review accessibility').selectOption('done');
 assert.equal(await p.locator('#doneCount').textContent(),'1');
 await p.getByRole('button',{name:'Review',exact:true}).click();await p.locator('#diffText').fill('diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n-old\n+new');await p.getByRole('button',{name:'Save diff'}).click();assert.match(await p.locator('#diffStats').textContent(),/1 changed files · \+1 \/ −1/);
 const draft='@@ -1,2 +1,2 @@\n-old\n+new\n ';await p.locator('#diffText').fill(draft);await p.locator('#noteText').fill('Needs a second review.');await p.getByRole('button',{name:'Add note'}).click();assert.equal(await p.locator('#diffText').inputValue(),draft);await p.getByRole('button',{name:'Save diff'}).click();
 await p.getByRole('button',{name:'Test evidence',exact:true}).click();await p.getByLabel('Outcome').selectOption('pass');await p.locator('#testText').fill('Unit tests: 3 passed');await p.getByRole('button',{name:'Record evidence'}).click();assert.match(await p.locator('#testList').textContent(),/Unit tests: 3 passed/);
 await fs.mkdir(path.join(tmp,'fixture','src'),{recursive:true});await fs.writeFile(path.join(tmp,'fixture','src','app.js'),'console.log("read only");');await fs.writeFile(path.join(tmp,'fixture','.env'),'excluded');
 await p.getByRole('button',{name:'Files',exact:true}).click();
 const picker=p.waitForEvent('filechooser');await p.getByRole('button',{name:'Attach folder'}).click();await (await picker).setFiles(path.join(tmp,'fixture'));await p.getByRole('button',{name:/src\/app\.js/}).waitFor();
 const list=await p.locator('#fileList').textContent();assert(!list.includes('.env'));await p.getByRole('button',{name:/src\/app\.js/}).click();await p.waitForFunction(()=>document.querySelector('#fileContent').textContent.includes('read only'));
 assert.match(await p.locator('#fileNotice').textContent(),/1 files · 1 excluded/);
 const download=p.waitForEvent('download');await p.getByRole('button',{name:/Export review/}).click();const dl=await download;const dest=path.join(tmp,'report.md');await dl.saveAs(dest);const markdown=await fs.readFile(dest,'utf8');assert.match(markdown,/\[x\] Review accessibility/);assert.match(markdown,/Unit tests: 3 passed/);
 await p.reload();assert.equal(await p.locator('#heading').textContent(),'Demo project');assert.equal(await p.locator('#mProgress').textContent(),'100%');
 await p.getByRole('button',{name:'العربية'}).click();assert.equal(await p.locator('html').getAttribute('dir'),'rtl');assert.match(await p.locator('#overview').textContent(),/إنجاز المهام/);
 for(const width of [360,768,1440]) {await p.setViewportSize({width,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));}
 if(process.env.DEVFLOW_SCREENSHOT){await p.setViewportSize({width:1440,height:900});await p.getByRole('button',{name:'English'}).click();await p.getByRole('button',{name:'Overview',exact:true}).click();await p.screenshot({path:process.env.DEVFLOW_SCREENSHOT});}
 assert.deepEqual(errors,[]);console.log('Browser smoke passed: project, tasks, diff, notes, test evidence, folder exclusion/read-only preview, export, persistence, Arabic RTL, responsive layouts.');
} finally {await browser?.close();child.kill();await once(child,'exit');await fs.rm(tmp,{force:true,recursive:true});}
