import test from 'node:test';
import assert from 'node:assert/strict';
import { indexFiles, safePath, canPreview, summarizeDiff, newProject, readState, progress, markdown, LIMITS } from '../src/core.mjs';
test('file indexing excludes generated and sensitive-looking paths without reading files',()=>{
  const files=[{webkitRelativePath:'demo/src/app.js',size:100},{webkitRelativePath:'demo/.env',size:50},{webkitRelativePath:'demo/node_modules/pkg/a.js',size:100},{webkitRelativePath:'demo/assets/photo.jpg',size:20},{webkitRelativePath:'demo/../evil.js',size:50},{webkitRelativePath:'demo/docs/readme.md',size:500000}];
  const r=indexFiles(files);
  assert.equal(r.name,'demo');assert.equal(r.skipped,3);
  assert.deepEqual(r.files.map(x=>[x.path,x.preview]),[['assets/photo.jpg',false],['docs/readme.md',false],['src/app.js',true]]);
  assert.equal(safePath('C:\\private\\foo.txt'),null);
  assert.equal(canPreview('id_ed25519',1),false);
  assert.equal(canPreview('README',50),true);
  assert.equal(canPreview('test.js',LIMITS.textBytes+1),false);
});
test('diff parser ignores headers and counts additions, removals and hunks',()=>{
 const diff='diff --git a/x.txt b/x.txt\n--- a/x.txt\n+++ b/x.txt\n@@ -1,2 +1,2 @@\n-old\n+new\n same\ndiff --git a/y b/y\n--- a/y\n+++ b/y\n@@ -1 +1,2 @@\n x\n+next';
 assert.deepEqual(summarizeDiff(diff),{files:2,added:2,removed:1,hunks:2,lines:13});
 assert.deepEqual(summarizeDiff(''),{files:0,added:0,removed:0,hunks:0,lines:0});
});
test('state normalizes invalid inputs, persists valid items, calculates progress',()=>{
 const p=newProject('  Sample  ');p.tasks=[{id:'1',text:'a',state:'done'},{id:'2',text:'b',state:'bad'}];
 const s=readState(JSON.stringify({locale:'ar',activeId:p.id,projects:[p]}));
 assert.equal(s.locale,'ar');assert.equal(s.projects[0].name,'Sample');assert.equal(s.projects[0].tasks[1].state,'todo');assert.deepEqual(progress(s.projects[0]),{total:2,done:1,percent:50});assert.equal(readState('corrupt').projects.length,0);
});
test('Markdown exports review information and protects code fences',()=>{
 const p=newProject('A [demo]');p.tasks.push({text:'Ship',state:'done'});p.notes.push({text:'A note with ``` in it.'});p.tests.push({text:'actual content',outcome:'fail'});p.diff='@@ -1 +1 @@\n-old\n+new';
 const md=markdown(p);assert.match(md,/Ship \(done\)/);assert.match(md,/####? FAIL|### FAIL/);assert.match(md,/````\nA note/);assert.match(md,/Files: 1/);
});

test('plain multi-file diffs do not count file headers as changes and preserve context whitespace',()=>{
 const diff='--- old/a\n+++ new/a\n@@ -1 +1 @@\n-old\n+new\n--- old/b\n+++ new/b\n@@ -1,2 +1,2 @@\n-x\n+y\n ';
 assert.deepEqual(summarizeDiff(diff),{files:2,added:2,removed:2,hunks:2,lines:11});
 const p=newProject('Diff');p.diff=diff;
 assert.equal(readState(JSON.stringify({projects:[p]})).projects[0].diff,diff);
});

test('Markdown snapshot distinguishes absent, unknown and failed manual evidence',()=>{
 const p=newProject('Release review');
 assert.ok(markdown(p).includes('## Review snapshot\n- Tasks: 0/0 complete; 0 open.\n- No test evidence recorded.'));
 p.tasks=[{text:'Finish documentation',state:'todo'},{text:'Add checks',state:'done'}];
 p.tests=[
  {text:'Server smoke succeeded',outcome:'pass'},
  {text:'Browser smoke unavailable',outcome:'unknown'},
  {text:'Import regression',outcome:'fail'}
 ];
 const exported=markdown(p);
 assert.ok(exported.includes('- Tasks: 1/2 complete; 1 open.'));
 assert.ok(exported.includes('- Recorded test evidence: 1 pass, 1 fail, 1 unknown.'));
 assert.ok(exported.includes('this export does not run tests.'));
 assert.ok(exported.indexOf('## Review snapshot')<exported.indexOf('## Tasks'));
});
