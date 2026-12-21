export const STORAGE_KEY = 'devflow-workbench:1';
export const TASK_STATES = ['todo', 'doing', 'done'];
export const LIMITS = Object.freeze({ projects: 50, files: 2500, textBytes: 262144, text: 100000, items: 300 });
const PRIVATE = /(^|\/)(\.git|node_modules|vendor|dist|build|__pycache__|\.next|\.cache|\.venv)(\/|$)|(^|\/)(\.env(?:\..*)?|.*\.(?:pem|key|p12|pfx|kdbx)|id_[^/]+|credentials(?:\.[^/]+)?|secrets(?:\.[^/]+)?)(\/|$)/i;
const TEXT_EXT = /\.(?:txt|md|markdown|js|jsx|mjs|cjs|ts|tsx|json|html|css|scss|less|py|rs|go|java|kt|swift|c|cc|cpp|h|hpp|cs|rb|php|sh|yaml|yml|toml|xml|sql|ini|cfg|dart|vue|svelte|gitignore)$/i;
export function cleanText(v, n=LIMITS.text) { return typeof v === 'string' ? v.slice(0,n).trim() : ''; }
export function cleanDiff(v) { return typeof v === 'string' ? v.slice(0,LIMITS.text) : ''; }
export function makeId() { return globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2); }
export function newProject(name) { return {id:makeId(), name:cleanText(name,80)||'Untitled project', createdAt:new Date().toISOString(),tasks:[],notes:[],tests:[],diff:''}; }
export function safePath(value) {
  if(typeof value !== 'string' || value.length>1024) return null;
  const p=value.replaceAll('\\','/');
  if(p.startsWith('/') || /^[A-Za-z]:/.test(p) || p.split('/').some(x=>!x||x==='.'||x==='..')||PRIVATE.test(p))return null;
  return p;
}
export function indexFiles(files) {
  const included=[]; let skipped=0; let root='';
  for(const f of files) {
    const raw=f.webkitRelativePath||f.name;
    const full=safePath(raw);
    if(!full){skipped++;continue;}
    const parts=full.split('/');
    if(parts.length>1&&!root)root=parts[0];
    const relative=parts.length>1?parts.slice(1).join('/'):parts[0];
    if(!safePath(relative)||included.length>=LIMITS.files){skipped++;continue;}
    included.push({path:relative,size:Number(f.size)||0,file:f,preview:canPreview(relative,f.size)});
  }
  included.sort((a,b)=>a.path.localeCompare(b.path));
  return {name:root||'Imported project',files:included,skipped};
}
export function canPreview(path,size) {
  return Boolean(safePath(path))&&Number.isFinite(size)&&size>=0&&size<=LIMITS.textBytes&&(TEXT_EXT.test(path)||/(?:^|\/)(?:README|LICENSE|Makefile|Dockerfile|\.gitignore)$/i.test(path));
}
export function summarizeDiff(value) {
  const text=cleanDiff(value);let files=0,added=0,removed=0,hunks=0;
  let oldLeft=0,newLeft=0,gitHeader=false,plainHeader=false;
  for(const line of text.split(/\r?\n/)) {
    if(oldLeft>0||newLeft>0){
      if(line.startsWith('+')&&newLeft>0){added++;newLeft--;continue;}
      if(line.startsWith('-')&&oldLeft>0){removed++;oldLeft--;continue;}
      if(line.startsWith(' ')&&oldLeft>0&&newLeft>0){oldLeft--;newLeft--;continue;}
      if(line.startsWith('\\ No newline at end of file'))continue;
      oldLeft=newLeft=0;
    }
    if(line.startsWith('diff --git ')){files++;gitHeader=true;plainHeader=false;}
    else if(line.startsWith('--- ')){plainHeader=true;}
    else if(line.startsWith('+++ ')&&plainHeader){if(!gitHeader)files++;plainHeader=false;}
    else {
      const match=line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
      if(match){hunks++;oldLeft=Number(match[2]??1);newLeft=Number(match[4]??1);if(!files)files=1;}
    }
  }
  return {files,added,removed,hunks,lines:text?text.split(/\r?\n/).length:0};
}
export function readState(raw) {
  try {
    const v=JSON.parse(raw||'null');
    if(!v || typeof v!=='object'||!Array.isArray(v.projects))throw Error('Invalid');
    const projects=v.projects.slice(0,LIMITS.projects).filter(p=>p&&typeof p.id==='string').map(p=>({
      id:p.id,name:cleanText(p.name,80)||'Untitled project',createdAt:cleanText(p.createdAt,40),
      tasks:normalize(p.tasks,'task'),notes:normalize(p.notes,'note'),tests:normalize(p.tests,'test'),diff:cleanDiff(p.diff)
    }));
    return {locale:v.locale==='ar'?'ar':'en',projects,activeId:projects.some(p=>p.id===v.activeId)?v.activeId:(projects[0]?.id||null)};
  } catch {return {locale:'en',projects:[],activeId:null};}
}
function normalize(items,type){
  if(!Array.isArray(items))return [];
  return items.slice(0,LIMITS.items).filter(i=>i&&typeof i.id==='string').map(i=>{
    const out={id:i.id,text:cleanText(i.text),createdAt:cleanText(i.createdAt,40)};
    return type==='task'?{...out,state:TASK_STATES.includes(i.state)?i.state:'todo'}:type==='test'?{...out,outcome:['pass','fail','unknown'].includes(i.outcome)?i.outcome:'unknown'}:out;
  }).filter(i=>i.text);
}
function inline(v){return v.replace(/\r?\n/g,' ').replace(/[\\`*_\[\]<>]/g,'\\$&');}
function block(v){const runs=(v.match(/`+/g)||[]).map(s=>s.length);const fence='`'.repeat(Math.max(3,...runs.map(n=>n+1)));return fence+'\n'+v+'\n'+fence;}
export function markdown(project){
  const stats=summarizeDiff(project.diff);
  const tasks=progress(project);
  const outcomes={pass:0,fail:0,unknown:0};
  for(const test of project.tests) {
    if(test.outcome==='pass'||test.outcome==='fail') outcomes[test.outcome]++;
    else outcomes.unknown++;
  }
  const summary=[
    '## Review snapshot',
    `- Tasks: ${tasks.done}/${tasks.total} complete; ${tasks.total-tasks.done} open.`,
    project.tests.length
      ? `- Recorded test evidence: ${outcomes.pass} pass, ${outcomes.fail} fail, ${outcomes.unknown} unknown.`
      : '- No test evidence recorded.',
    '- Test evidence is manually recorded; this export does not run tests.'
  ];
  return ['# '+inline(project.name),'',...summary,'','## Tasks',...(project.tasks.length?project.tasks.map(t=>'- ['+(t.state==='done'?'x':' ')+'] '+inline(t.text)+' ('+t.state+')'):['- No tasks recorded.']),'','## Review notes',...(project.notes.length?project.notes.map(n=>block(n.text)):['No review notes recorded.']),'','## Test evidence',...(project.tests.length?project.tests.map(t=>'### '+t.outcome.toUpperCase()+'\n\n'+block(t.text)):['No test evidence recorded.']),'','## Imported diff',project.diff?('Files: '+stats.files+' · Added: '+stats.added+' · Removed: '+stats.removed+'\n\n'+block(project.diff)):'No diff recorded.',''].join('\n');
}
export function progress(project){const total=project?.tasks.length||0;const done=project?.tasks.filter(t=>t.state==='done').length||0;return {total,done,percent:total?Math.round(done*100/total):0};}
