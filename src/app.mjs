import {STORAGE_KEY,LIMITS,TASK_STATES,makeId,newProject,readState,indexFiles,summarizeDiff,markdown,progress,cleanText,cleanDiff} from './core.mjs';
const en={
local:'Local only',export:'Export review',projects:'PROJECTS',newProject:'New project',import:'Import folder',workspace:'WORKSPACE',overview:'Overview',files:'Files',tasks:'Tasks',review:'Review',tests:'Test evidence',privacy:'Your work stays in this browser.',noexec:'No account. No executing code.',welcomeTag:"YOUR IDE'S QUIET COMPANION",welcome:'Bring clarity to your next release.',welcomesub:'Organize your development projects, read code, capture review notes and test results — all from one local workspace.',demo:'Try sample workspace',feature1:'Read-only files',feature1sub:'Preview source without changing it.',feature2:'Track progress',feature2sub:'Keep tasks in a clear, actionable list.',feature3:'Release review',feature3sub:'Record decisions and test evidence.',workspaceLower:'Workspace',activeProject:'ACTIVE PROJECT',deleteProject:'Remove project',taskProgress:'Task completion',openTasks:'Open tasks',tasksRemaining:'Still in progress or planned',filesInView:'Imported files',sessionOnly:'Current browser session',testRecords:'Test records',manualEvidence:'Manually recorded evidence',nextTasks:'Next tasks',viewAll:'View all ↗',releaseReview:'Review snapshot',openReview:'Open review ↗',fileBrowser:'File browser',fileHint:'Read-only, explicitly selected files. Sensitive file names and common generated folders are excluded.',attachFolder:'Attach folder',filterFiles:'Filter files',search:'Search path…',filePreview:'File preview',readonly:'READ ONLY',taskBoard:'Task board',taskHint:'Plan, prioritize and move your work forward.',newTask:'New task',taskPlaceholder:'What needs to be done?',addTask:'Add task',todo:'To do',doing:'In progress',done:'Done',reviewTitle:'Review changes',reviewHint:'Paste a unified diff from your project. DevFlow never executes or applies it.',importDiff:'Import diff',manual:'MANUAL',diffLabel:'Unified diff',diffPlaceholder:'Paste git diff output here…',saveDiff:'Save diff',clear:'Clear',notes:'Review notes',noteLabel:'Review note',notePlaceholder:'Capture a decision, issue, or follow-up…',addNote:'Add note',testTitle:'Test evidence',testHint:'Keep a record of tests you ran yourself. Outcomes are user-reported, not verified automatically.',outcome:'Outcome',pass:'Passed',fail:'Failed',unknown:'Not verified',output:'Test summary or output',testPlaceholder:'Paste test result or summary…',addTest:'Record evidence',projectName:'Project name',cancel:'Cancel',create:'Create project',removeTitle:'Remove this workspace?',removeHint:'Saved tasks, notes, diff and tests will be removed locally. Source files are not affected.',removeConfirm:'Remove workspace',none:'No items yet.',noFiles:'No folder attached. Select a folder to browse it for this session only.',noPreview:'Select a supported text file to preview it.',unsupported:'This file is not supported for text preview or exceeds 256 KiB.',readError:'The selected file could not be read.',binary:'The selected file appears to contain binary data.',noResults:'No matching files.',remove:'Remove',moveTask:'Task status',fileCount:'files',skipCount:'excluded',created:'Created',saved:'Changes saved locally.',saveError:'Browser storage is unavailable or full. Export your work before leaving.',removed:'Workspace removed.',exported:'Review report exported.',maxProjects:'Maximum project limit reached.',maxItems:'Maximum item limit reached.',diffFiles:'changed files',diffAdded:'added',diffRemoved:'removed',reviewNotes:'review notes',testEvidence:'test records',taskStatus:'Task status',fileSummary:'Session files are not persisted.',sampleProject:'Sample · Dashboard release',sampleTask1:'Check responsive layouts',sampleTask2:'Review keyboard navigation',sampleTask3:'Update release notes',sampleNote:'Review keyboard navigation before the next release.',sampleTest:'Example only: manually run your own tests before recording a result.',sample:'Sample workspace created.',attached:'Folder attached.',preview:'Preview',noProjects:'Create a workspace to get started.'
};
const ar={
local:'محلي فقط',export:'تصدير المراجعة',projects:'المشاريع',newProject:'مشروع جديد',import:'استيراد مجلد',workspace:'مساحة العمل',overview:'نظرة عامة',files:'الملفات',tasks:'المهام',review:'المراجعة',tests:'نتائج الاختبار',privacy:'عملك يبقى داخل هذا المتصفح.',noexec:'بلا حساب، ولا تنفيذ للكود.',welcomeTag:'رفيقك الهادئ أثناء التطوير',welcome:'رتّب عملك قبل إصدارك القادم.',welcomesub:'نظّم مشاريعك البرمجية واستعرض ملفاتها وسجّل ملاحظاتك ونتائج اختباراتك، كل ذلك في مساحة عمل محلية واحدة.',demo:'جرّب مساحة عمل نموذجية',feature1:'ملفات للقراءة فقط',feature1sub:'استعرض المصدر دون تعديله.',feature2:'تابع التقدم',feature2sub:'رتّب مهامك في قائمة واضحة.',feature3:'مراجعة الإصدار',feature3sub:'سجّل القرارات وأدلة الاختبارات.',workspaceLower:'مساحة العمل',activeProject:'المشروع النشط',deleteProject:'إزالة المشروع',taskProgress:'إنجاز المهام',openTasks:'المهام المفتوحة',tasksRemaining:'قيد العمل أو مخطط لها',filesInView:'الملفات المستوردة',sessionOnly:'جلسة المتصفح الحالية',testRecords:'سجلات الاختبار',manualEvidence:'أدلة مسجلة يدوياً',nextTasks:'المهام القادمة',viewAll:'عرض الكل ↗',releaseReview:'ملخص المراجعة',openReview:'فتح المراجعة ↗',fileBrowser:'مستعرض الملفات',fileHint:'ملفات اختيرت صراحة للقراءة فقط. تُستبعد أسماء الملفات الحساسة والمجلدات المولّدة الشائعة.',attachFolder:'إرفاق مجلد',filterFiles:'تصفية الملفات',search:'ابحث في المسارات…',filePreview:'معاينة الملف',readonly:'قراءة فقط',taskBoard:'لوحة المهام',taskHint:'خطّط لمهامك وحدد أولوياتها وتابع تقدمها.',newTask:'مهمة جديدة',taskPlaceholder:'ما المطلوب إنجازه؟',addTask:'إضافة مهمة',todo:'للعمل',doing:'قيد التنفيذ',done:'مكتمل',reviewTitle:'مراجعة التغييرات',reviewHint:'ألصق نتائج مقارنة Git. البرنامج لا يطبقها ولا ينفذها.',importDiff:'استيراد مقارنة',manual:'يدوي',diffLabel:'المقارنة الموحدة',diffPlaceholder:'ألصق مخرجات git diff هنا…',saveDiff:'حفظ المقارنة',clear:'مسح',notes:'ملاحظات المراجعة',noteLabel:'ملاحظة مراجعة',notePlaceholder:'سجّل قراراً أو مشكلة أو متابعة…',addNote:'إضافة ملاحظة',testTitle:'أدلة الاختبارات',testHint:'سجّل الاختبارات التي نفذتها بنفسك؛ النتائج من إدخالك وليست تحققاً تلقائياً.',outcome:'النتيجة',pass:'ناجح',fail:'فشل',unknown:'غير متحقق',output:'ملخص الاختبار أو مخرجاته',testPlaceholder:'ألصق نتيجة الاختبار أو ملخصه…',addTest:'تسجيل دليل',projectName:'اسم المشروع',cancel:'إلغاء',create:'إنشاء مشروع',removeTitle:'إزالة مساحة العمل؟',removeHint:'ستُحذف محلياً المهام والملاحظات والمقارنات والاختبارات المحفوظة. ملفات المصدر لا تتأثر.',removeConfirm:'إزالة مساحة العمل',none:'لا عناصر بعد.',noFiles:'لا يوجد مجلد مرفق. اختر مجلداً لاستعراضه خلال هذه الجلسة فقط.',noPreview:'اختر ملفاً نصياً مدعوماً لمعاينته.',unsupported:'هذا الملف غير مدعوم للمعاينة النصية أو يتجاوز 256 كيلوبايت.',readError:'تعذر قراءة الملف المختار.',binary:'يبدو أن الملف المختار يتضمن بيانات ثنائية.',noResults:'لا توجد ملفات مطابقة.',remove:'إزالة',moveTask:'حالة المهمة',fileCount:'ملفات',skipCount:'مستبعدة',created:'الإنشاء',saved:'تم الحفظ محلياً.',saveError:'مساحة تخزين المتصفح غير متاحة أو ممتلئة. صدّر عملك قبل المغادرة.',removed:'تمت إزالة مساحة العمل.',exported:'تم تصدير تقرير المراجعة.',maxProjects:'بلغت الحد الأقصى للمشاريع.',maxItems:'بلغت الحد الأقصى للعناصر.',diffFiles:'ملفات تغيرت',diffAdded:'إضافة',diffRemoved:'حذف',reviewNotes:'ملاحظات',testEvidence:'سجلات اختبار',taskStatus:'حالة المهمة',fileSummary:'ملفات الجلسة لا تُحفظ.',sampleProject:'نموذج · إصدار لوحة تحكم',sampleTask1:'فحص توافق الشاشات',sampleTask2:'مراجعة التنقل بلوحة المفاتيح',sampleTask3:'تحديث ملاحظات الإصدار',sampleNote:'راجع التنقل بلوحة المفاتيح قبل الإصدار القادم.',sampleTest:'مثال توضيحي فقط: نفّذ اختباراتك بنفسك ثم سجّل النتيجة.',sample:'أُنشئت مساحة العمل النموذجية.',attached:'تم إرفاق المجلد.',preview:'معاينة',noProjects:'أنشئ مساحة عمل للبدء.'
};
const $=id=>document.getElementById(id);
let state;
try{state=readState(localStorage.getItem(STORAGE_KEY));}catch{state=readState(null);}
let page='overview', attachMode=false, currentEntry=null, currentToken=0;
const sessionFiles=new Map();
const diffDrafts=new Map();
const t=k=>(state.locale==='ar'?ar:en)[k]||en[k]||k;
const active=()=>state.projects.find(p=>p.id===state.activeId)||null;
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function hint(text){return element('p','muted',text);}
let timer;
function showStatus(message){$('status').textContent=message;$('status').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('status').hidden=true,4000);}
function save(message){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));if(message)showStatus(message);}catch{showStatus(t('saveError'));}}
function refreshLocale(){
  document.documentElement.lang=state.locale;document.documentElement.dir=state.locale==='ar'?'rtl':'ltr';
  $('locale').textContent=state.locale==='ar'?'English':'العربية';
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-label]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.label)));
  document.querySelectorAll('[data-placeholder]').forEach(e=>e.placeholder=t(e.dataset.placeholder));
}
function formatDate(value){const date=new Date(value);return isNaN(date)?'':new Intl.DateTimeFormat(state.locale==='ar'?'ar-IQ':'en',{dateStyle:'medium'}).format(date);}
function rows(holder,items,create){holder.replaceChildren(...(items.length?items.map(create):[hint(t('none'))]));}
function badge(label,kind){return element('span','tag '+kind,label);}
function go(which){page=which;currentToken++;currentEntry=null;render();}
function setProject(id){state.activeId=id;currentEntry=null;currentToken++;page='overview';save();render();}
function render(){
  refreshLocale();
  const p=active();
  $('projects').replaceChildren(...state.projects.map(proj=>{
    const b=element('button','project-item'+(proj.id===state.activeId?' active':''));b.type='button';b.title=proj.name;
    b.setAttribute('aria-pressed',String(proj.id===state.activeId));b.append(element('span','folder-icon','▱'),element('span','project-name',proj.name));b.onclick=()=>setProject(proj.id);return b;
  }));
  $('empty').hidden=Boolean(p);$('projectView').hidden=!p;$('export').disabled=!p;
  document.querySelectorAll('#nav button').forEach(b=>{b.disabled=!p;b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  if(!p)return;
  $('heading').textContent=p.name;$('crumb').textContent=p.name;$('subtitle').textContent=t('created')+' · '+formatDate(p.createdAt);
  document.querySelectorAll('.page').forEach(e=>e.hidden=e.id!==page);
  if(page==='overview')renderOverview(p);else if(page==='files')renderFiles(p);else if(page==='tasks')renderTasks(p);else if(page==='review')renderReview(p);else renderTests(p);
}
function renderOverview(p){
  const pr=progress(p);$('mProgress').textContent=pr.percent+'%';$('bar').style.width=pr.percent+'%';$('mOpen').textContent=pr.total-pr.done;$('mFiles').textContent=sessionFiles.get(p.id)?.files.length||0;$('mTests').textContent=p.tests.length;
  rows($('nextTasks'),p.tasks.filter(x=>x.state!=='done').slice(0,4),item=>{let row=element('div','list-row');row.append(element('span','',item.text),badge(t(item.state),item.state));return row;});
  const d=summarizeDiff(p.diff);$('reviewSnapshot').replaceChildren(...[[t('diffFiles'),d.files],[t('reviewNotes'),p.notes.length],[t('testEvidence'),p.tests.length]].map(([label,value])=>{const row=element('div','list-row');row.append(element('span','muted',label),element('strong','',String(value)));return row;}));
}
function chooseFolder(mode){attachMode=mode;$('folder').click();}
$('folder').addEventListener('change',()=>{
  const list=[...$('folder').files];$('folder').value='';if(!list.length)return;
  const set=indexFiles(list);let p=active();
  if(!attachMode||!p){if(state.projects.length>=LIMITS.projects){showStatus(t('maxProjects'));return;}p=newProject(set.name);state.projects.push(p);}
  sessionFiles.set(p.id,set);state.activeId=p.id;page='files';currentToken++;currentEntry=null;$('search').value='';save(t('attached'));render();
});
function formatSize(bytes){return bytes<1024?bytes+' B':Math.round(bytes/1024)+' KiB';}
function renderFiles(p){
  const s=sessionFiles.get(p.id);$('fileNotice').textContent=s?s.files.length+' '+t('fileCount')+' · '+s.skipped+' '+t('skipCount')+' · '+t('fileSummary'):t('noFiles');
  if(!currentEntry){$('fileTitle').textContent=t('filePreview');$('fileContent').textContent=t('noPreview');}
  renderFileList();
}
function renderFileList(){
  const s=sessionFiles.get(active()?.id);const query=$('search').value.trim().toLowerCase();
  const found=(s?.files||[]).filter(f=>f.path.toLowerCase().includes(query));
  $('fileList').replaceChildren(...(found.length?found.map(f=>{
    const b=element('button','file-entry'+(currentEntry===f?' selected':''));b.type='button';b.title=f.path;
    b.setAttribute('aria-pressed',String(currentEntry===f));b.append(element('span','',f.path),element('small','',formatSize(f.size)));b.onclick=()=>preview(f);return b;
  }):[hint(t('noResults'))]));
}
async function preview(entry){
  currentEntry=entry;const token=++currentToken;renderFileList();$('fileTitle').textContent=entry.path;
  if(!entry.preview){$('fileContent').textContent=t('unsupported');return;}
  $('fileContent').textContent='…';
  try{const content=await entry.file.text();if(token!==currentToken)return;$('fileContent').textContent=content.includes('\u0000')?t('binary'):content;}catch{if(token===currentToken)$('fileContent').textContent=t('readError');}
}
function renderTasks(p){
 for(const status of TASK_STATES){
  const tasks=p.tasks.filter(x=>x.state===status);$(status+'Count').textContent=tasks.length;
  rows($(status+'List'),tasks,item=>{const c=element('article','task-card');c.append(element('p','',item.text));const f=element('div','task-footer');const sel=element('select');sel.setAttribute('aria-label',t('moveTask')+': '+item.text);for(const st of TASK_STATES){const o=element('option','',t(st));o.value=st;o.selected=item.state===st;sel.append(o);}sel.onchange=()=>{item.state=sel.value;save(t('saved'));render();};const remove=element('button','tiny',t('remove'));remove.type='button';remove.setAttribute('aria-label',t('remove')+': '+item.text);remove.onclick=()=>{p.tasks=p.tasks.filter(x=>x.id!==item.id);save(t('saved'));render();};f.append(sel,remove);c.append(f);return c;});
 }
}
function renderReview(p){
 $('diffText').value=diffDrafts.get(p.id)??p.diff;$('diffStats').textContent=diffStatText($('diffText').value);renderRecords(p.notes,$('noteList'),p,'notes');
}
function diffStatText(v){const d=summarizeDiff(v);return d.files+' '+t('diffFiles')+' · +'+d.added+' / −'+d.removed;}
function renderTests(p){renderRecords(p.tests,$('testList'),p,'tests');}
function renderRecords(items,target,p,kind){
 rows(target,[...items].reverse(),item=>{const r=element('article','record'),body=element('div');body.append(element('small','',formatDate(item.createdAt)));if(kind==='tests')body.append(badge(t(item.outcome),item.outcome));body.append(element('p','',item.text));const b=element('button','tiny',t('remove'));b.type='button';b.onclick=()=>{p[kind]=p[kind].filter(x=>x.id!==item.id);save(t('saved'));render();};r.append(body,b);return r;});
}
function addItem(kind,value,extra={}){
 const p=active();if(!p)return false;const text=cleanText(value);if(!text)return false;if(p[kind].length>=LIMITS.items){showStatus(t('maxItems'));return false;}
 p[kind].push({id:makeId(),text,createdAt:new Date().toISOString(),...extra});save(t('saved'));render();return true;
}
function create(name){if(state.projects.length>=LIMITS.projects){showStatus(t('maxProjects'));return null;}if(!cleanText(name))return null;const p=newProject(name);state.projects.push(p);setProject(p.id);return p;}
function openProjectDialog(){$('projectName').value='';$('projectDialog').showModal();$('projectName').focus();}
$('newProject').onclick=openProjectDialog;$('emptyNew').onclick=openProjectDialog;$('cancelProject').onclick=()=>$('projectDialog').close();
$('projectForm').onsubmit=e=>{e.preventDefault();if(create($('projectName').value))$('projectDialog').close();};
$('deleteProject').onclick=()=>$('removeDialog').showModal();$('cancelRemove').onclick=()=>$('removeDialog').close();
$('removeForm').onsubmit=e=>{e.preventDefault();const p=active();if(!p)return;state.projects=state.projects.filter(x=>x.id!==p.id);sessionFiles.delete(p.id);diffDrafts.delete(p.id);state.activeId=state.projects[0]?.id||null;currentEntry=null;currentToken++;page='overview';$('removeDialog').close();save(t('removed'));render();};
$('import').onclick=()=>chooseFolder(false);$('emptyImport').onclick=()=>chooseFolder(false);$('attachFolder').onclick=()=>chooseFolder(true);
$('search').oninput=renderFileList;
$('locale').onclick=()=>{state.locale=state.locale==='en'?'ar':'en';save();render();};
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('taskForm').onsubmit=e=>{e.preventDefault();if(addItem('tasks',$('taskText').value,{state:'todo'}))$('taskText').value='';};
$('diffText').oninput=e=>{const p=active();if(p)diffDrafts.set(p.id,cleanDiff(e.target.value));$('diffStats').textContent=diffStatText(e.target.value);};
$('diffForm').onsubmit=e=>{e.preventDefault();const p=active();if(!p)return;p.diff=cleanDiff($('diffText').value);diffDrafts.delete(p.id);save(t('saved'));render();};
$('clearDiff').onclick=()=>{const p=active();if(!p)return;p.diff='';diffDrafts.delete(p.id);save(t('saved'));render();};
$('noteForm').onsubmit=e=>{e.preventDefault();if(addItem('notes',$('noteText').value))$('noteText').value='';};
$('testForm').onsubmit=e=>{e.preventDefault();if(addItem('tests',$('testText').value,{outcome:$('testOutcome').value})){$('testText').value='';$('testOutcome').value='unknown';}};
$('export').onclick=()=>{const p=active();if(!p)return;const blob=new Blob([markdown(p)],{type:'text/markdown;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='devflow-review.md';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);showStatus(t('exported'));};
$('demo').onclick=()=>{const p=create(t('sampleProject'));if(!p)return;for(const [label,st] of [['sampleTask1','done'],['sampleTask2','doing'],['sampleTask3','todo']])p.tasks.push({id:makeId(),text:t(label),state:st,createdAt:new Date().toISOString()});p.notes.push({id:makeId(),text:t('sampleNote'),createdAt:new Date().toISOString()});p.tests.push({id:makeId(),text:t('sampleTest'),outcome:'unknown',createdAt:new Date().toISOString()});save(t('sample'));render();};
render();
