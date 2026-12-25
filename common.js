const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),E=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const local={get(k){try{return JSON.parse(localStorage.getItem(APP.id+'.1.'+k))}catch{return null}},set(k,v){try{localStorage.setItem(APP.id+'.1.'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem(APP.id+'.1.'+k)}catch{}}}
const codes='zh-CN zh-TW en ja ko es fr de pt ru ar'.split(' '),languages='简体中文 繁體中文 English 日本語 한국어 Español Français Deutsch Português Русский العربية'.split(' ')
let lang=local.get('language')||((/^zh/i.test(navigator.language))?(/tw|hk|hant/i.test(navigator.language)?'zh-TW':'zh-CN'):navigator.language.split('-')[0])
if(!codes.includes(lang))lang='en'
const ix=()=>codes.indexOf(lang),tr=s=>s.split('|')[ix()]||s.split('|')[2],L=k=>tr(TEXT[k])
const $main=$('main')
function shell(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'
 document.title=L('title')+' · '+APP.brand
 $('header').innerHTML=`<div class="word"><span class="insignia">${APP.icon}</span><div><strong>${APP.brand}</strong><small>${L('title')}</small></div></div>
 <nav><button id="stat" title="${L('stats')}"><svg width="17" height="17" viewBox="0 0 18 18" stroke="currentColor" stroke-width="3"><path d="M3 17V9 M9 17V1 M15 17V6"/></svg> <span>${L('stats')}</span></button><select id="lang" aria-label="Language">${codes.map((c,i)=>`<option value="${c}" ${c===lang?'selected':''}>${languages[i]}</option>`).join('')}</select></nav>`
 $('#lang').onchange=e=>{lang=e.target.value;local.set('language',lang);shell();render()}
 $('#stat').onclick=stats
}
const btn=(id,text,cls='')=>`<button id="${id}" class="${cls}">${text}</button>`
function head(){return `<section class="hero"><div><small>${APP.tag}</small><h1>${L('title')}</h1><p>${L('intro')}</p></div></section>`}
function toast(v){const o=$('#toast');o.textContent=v;clearTimeout(toast.timer);toast.timer=setTimeout(()=>o.textContent='',3000)}
function exportFile(name,s,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:type+';charset=utf-8'}));a.download=APP.id+'-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1800)
}
function readStats(){
 let obj=local.get('events')
 if(!obj||Array.isArray(obj)||typeof obj!=='object')return null
 const d=Math.floor(Date.now()/86400000)
 for(let k in obj)if(!/^\d+$/.test(k)||+k<d-29||+k>d||!Array.isArray(obj[k])||obj[k].length!==3||!obj[k].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e7))delete obj[k]
 return obj
}
function count(i=1){
 const a=readStats();if(!a)return
 const row=a[Math.floor(Date.now()/86400000)]??=[0,0,0]
 row[i]++;local.set('events',a)
}
function stats(){
 const d=$('dialog'),a=readStats(),s=Object.values(a||{}).reduce((v,row)=>v.map((n,i)=>n+row[i]),[0,0,0])
 d.innerHTML=`<div class="row"><h2>${L('stats')}</h2>${btn('close','×')}</div><p>${L('privacy')}</p>${a?['opens','uses','exports'].map((k,i)=>`<div class="row"><span>${L(k)}</span><b>${s[i]}</b></div>`).join('')+btn('snapshot',L('export')):''} ${btn('opt',L(a?'off':'on'),'primary')}`
 $('#close').onclick=()=>d.close()
 $('#opt').onclick=()=>{if(a)local.del('events');else if(local.set('events',{}))count(0);else{d.close();toast(L('error'));return}stats()}
 if(a)$('#snapshot').onclick=()=>exportFile('usage.json',JSON.stringify({product:APP.id,version:1,counts:s}),'application/json')
 if(!d.open)d.showModal()
}
function download(name,s,mime){count(2);exportFile(name,s,mime)}
function start(){shell();render();count(0)}
