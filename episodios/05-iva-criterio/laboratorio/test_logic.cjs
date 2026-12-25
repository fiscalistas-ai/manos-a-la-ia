const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
let checks=0;
function check(condition,msg){assert.ok(condition,msg);checks++}
class E{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attributes={};this.style={};this.hidden=false;this.disabled=false;this.listeners={};this._text='';this.classList={toggle:()=>{},add:()=>{},remove:()=>{}};}
 append(...children){this.children.push(...children)} replaceChildren(...c){this.children=c;this._text=''} set textContent(v){this._text=String(v);this.children=[]} get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent||'').join('')}
 setAttribute(k,v){this.attributes[k]=String(v)} getAttribute(k){return this.attributes[k]}
 addEventListener(k,fn){this.listeners[k]=fn} focus(){} select(){} click(){this.listeners.click?.()}
 querySelectorAll(sel){const hits=[];for(const c of this.children){if(c instanceof E){if(sel===c.tagName||sel==='label'&&c.tagName==='label'||sel==='.choice'&&c.className?.startsWith('choice'))hits.push(c);hits.push(...c.querySelectorAll(sel))}}return hits}
 querySelector(s){return this.querySelectorAll(s)[0]}
}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
const elements=Object.fromEntries(ids.map(id=>[id,new E()]));
const progress=new E();const events=[];
const document={getElementById:id=>elements[id],createElement:tag=>new E(tag),createTextNode:s=>String(s),querySelector:s=>s==='.progress'?progress:null,querySelectorAll:s=>s==='.choice'?elements.question.querySelectorAll('label'):[]};
const win={scrollTo(){},dispatchEvent:e=>events.push(e.detail)};
const ctx=vm.createContext({document,window:win,navigator:{},confirm:()=>true,CustomEvent:class{constructor(type,args){this.type=type;this.detail=args.detail}},console,setTimeout});
vm.runInContext(script,ctx);
const run=s=>vm.runInContext(s,ctx);
const cases=JSON.parse(run('JSON.stringify(CASES)'));
check(cases.length===5,'five cases');check(new Set(cases.map(c=>c.id)).size===5,'unique ids');
for(const c of cases){check(c.options.length===3&&c.feedback.length===3&&c.correct>=0&&c.correct<3,'case shape');check(c.basis&&c.rule&&c.sources.every(s=>s[1].startsWith('https://')),'case sources')}
check(20000*.16===3200,'case 2');check(Math.round((35200-35200/1.16)*100)===485517,'case 2 wrong formula');check(Math.round(46400/1.16*100)===4000000&&Math.round(69600/1.16*100)===6000000,'case 3 bases');check(40000*.16===6400&&60000*.16===9600,'case 3 IVA');check(1600*.9===1440&&1600+1440===3040,'case 4');
for(let n=0;n<243;n++){
 run('start()');let x=n,expected=0;
 check(elements.evaluate.disabled,'disabled initial');
 run('evaluate()');check(run('answers.length')===0,'empty answer blocked');
 for(let i=0;i<5;i++){
  const answer=x%3;x=Math.floor(x/3);
  const choice=elements.question.querySelectorAll('label')[answer];choice.querySelector('input').listeners.change();
  check(!elements.evaluate.disabled,'selection enabled');
  run('evaluate()');check(run('answers.length')===i+1,'first evaluation');
  check(elements.question.querySelectorAll('input').every(e=>e.disabled),'answers locked');
  run('evaluate()');check(run('answers.length')===i+1,'duplicate evaluation blocked');
  check(progress.getAttribute('aria-valuenow')===String(i+1),'progress exact');
  check(elements.feedback.textContent.includes(cases[i].feedback[answer]),'specific feedback');
  expected+=answer===cases[i].correct;
  run('advance()');
 }
 check(run('totalScore()')===expected,'combination '+n);
 check(elements.score.textContent===expected+' / 5','score renders');
 check(!elements.results.hidden&&elements.quiz.hidden,'results screen');
 check(elements.review.children.length===5,'review all');
}
run('start()');check(run('answers.length===0&&current===0&&selected===null&&!locked'),'restart clears');
check(events.some(e=>e.event==='lab_complete'&&e.score===5)&&events.some(e=>e.event==='lab_complete'&&e.score===0),'completion events');
check(!/\b(fetch\s*\(|XMLHttpRequest|sendBeacon\s*\(|localStorage|sessionStorage)/.test(script),'no transport or persistence');
check(!/<script[^>]+src=|<iframe\b|<link[^>]+href=/.test(html),'no external script/embed/css');
check(html.includes('data:image/jpeg;base64,'),'embedded cover');
console.log('PASS: '+checks+' assertions, 243 answer combinations; 0–5 scores, blocking repeat, restart, feedback and progress; no network transport or persistence. DOM simulated, not a visual browser.');
