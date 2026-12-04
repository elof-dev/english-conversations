import conversations from '../data/conversations.json';
type Conversation = typeof conversations[number];
type Sentence = Conversation['sentences'][number];
type Progress = { index: number; answers: Record<number,string>; revealed: boolean; draft: string };
type Saved = { last: string | null; progress: Record<string,Progress> };
const KEY = 'english-conversations:v1';
const el = <T extends HTMLElement = HTMLElement>(id:string) => document.getElementById(id) as T;
const home = el('home'), view = el('conversation'), history = el('history'), exercise = el('exercise');
const answer = el<HTMLTextAreaElement>('answer'), corrections = el('corrections');
let saved: Saved = {last:null,progress:{}};
let current: Conversation | undefined;
try { const raw = localStorage.getItem(KEY); if(raw){ const parsed = JSON.parse(raw); if(parsed && typeof parsed.progress === 'object' && parsed.progress) saved = parsed; } } catch { el('storage-warning').hidden=false; }
function save(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{el('storage-warning').hidden=false;}}
function progress(c:Conversation):Progress {
 const p = saved.progress[c.id];
 if(!p || !Number.isInteger(p.index) || p.index<0 || p.index>c.sentences.length || !p.answers || typeof p.draft!=='string') saved.progress[c.id]={index:0,answers:{},revealed:false,draft:''};
 return saved.progress[c.id];
}
function node<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string,cls?:string){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function bubble(s:Sentence){const b=node('div',undefined,'bubble '+(s.speaker==='Emma'?'left':'right'));b.append(node('span',s.speaker,'speaker'),node('p',s.fr));return b;}
function options(s:Sentence){const ol=node('ol',undefined,'options');s.en.forEach(t=>{const li=node('li',t);li.lang='en';ol.append(li);});return ol;}
function past(s:Sentence,i:number,p:Progress){const b=bubble(s);const d=node('details');d.append(node('summary','Voir les traductions'));const user=node('p',p.answers[i] || '—','user-answer');user.lang='en';d.append(node('small','Ta traduction'),user,options(s));b.append(d);return b;}
function showHome(){current=undefined;view.hidden=true;home.hidden=false;const resume=el<HTMLButtonElement>('resume');const last=conversations.find(c=>c.id===saved.last);resume.hidden=!last || progress(last).index>=last.sentences.length; if(last)resume.textContent='Reprendre : '+last.title;document.querySelectorAll<HTMLElement>('[data-status]').forEach(n=>{const c=conversations.find(c=>c.id===n.dataset.status);if(!c)return;const p=progress(c);n.textContent=p.index>=c.sentences.length?'Terminée':p.index>0||p.revealed||p.draft?'En cours · '+p.index+'/'+c.sentences.length:'Non commencée';});window.scrollTo(0,0);}
function open(id:string){const c=conversations.find(c=>c.id===id);if(!c)return;current=c;saved.last=id;progress(c);save();home.hidden=true;view.hidden=false;el('title').textContent=c.title;el('context').textContent=c.context;render();}
function render(){if(!current)return;const p=progress(current);history.replaceChildren(...current.sentences.slice(0,p.index).map((s,i)=>past(s,i,p)));const done=p.index>=current.sentences.length;el('position').textContent=done?'Conversation terminée':`Phrase ${p.index+1} sur ${current.sentences.length}`;exercise.hidden=done;el('finished').hidden=!done;if(done){el('finished').scrollIntoView({block:'end'});return;}const s=current.sentences[p.index];el('prompt').replaceChildren(bubble(s));answer.value=p.revealed?(p.answers[p.index]??''):p.draft;answer.readOnly=p.revealed;el('verify').hidden=p.revealed;corrections.hidden=!p.revealed;el('options').replaceChildren(options(s));exercise.scrollIntoView({block:'end'});}
answer.addEventListener('input',()=>{if(!current)return;const p=progress(current);if(!p.revealed){p.draft=answer.value;save();}});
el('answer-form').addEventListener('submit',e=>{e.preventDefault();if(!current)return;const p=progress(current);if(p.revealed||p.index>=current.sentences.length)return;p.answers[p.index]=answer.value;p.draft=answer.value;p.revealed=true;save();answer.readOnly=true;el('verify').hidden=true;corrections.hidden=false;corrections.scrollIntoView({block:'nearest'});});
el('next').addEventListener('click',()=>{if(!current)return;const p=progress(current);if(!p.revealed||p.index>=current.sentences.length)return;p.index++;p.revealed=false;p.draft='';save();render();});
document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open!)));
el('resume').addEventListener('click',()=>{if(saved.last)open(saved.last);});el('back').addEventListener('click',showHome);el('finish-home').addEventListener('click',showHome);showHome();
