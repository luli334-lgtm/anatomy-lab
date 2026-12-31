/* מצב ניהול (#admin). hidden.js היא רשימת הפריטים המוסתרים מכל הגולשים. שינוי כאן הוא מקומי עד שמפרסמים את hidden.js ב-GitHub, ולכן אין באתר סיסמה.
   מזהה פריט = סוג:תחנה:גיבוב של הטקסט. עריכת הטקסט של פריט מוסתר תחזיר אותו לאתר. */
window.ED=(()=>{
const K='anat-admin',REPO='https://github.com/luli334-lgtm/anatomy-lab',PUB=window.HIDDEN||{},TP=window.TOPICS,EX=window.EXAM,T=s=>window.T(s);
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)},key=(k,t,s)=>`${k}:${t}:${hash(s)}`;
let A={on:0,add:{},rem:{}};try{A=Object.assign(A,JSON.parse(localStorage.getItem(K)||'{}'))}catch{}
for(const i in A.add)if(PUB[i])delete A.add[i];for(const i in A.rem)if(!PUB[i])delete A.rem[i];
const keep=()=>{try{localStorage.setItem(K,JSON.stringify(A))}catch{}};keep();
const cur=()=>{const o={...PUB,...A.add};for(const i in A.rem)delete o[i];return o},n=()=>Object.keys(A.add).length+Object.keys(A.rem).length;
const toggle=(id,l)=>{if(cur()[id]){A.add[id]?delete A.add[id]:A.rem[id]=1}else A.rem[id]?delete A.rem[id]:A.add[id]=l;keep()};
const KIND={s:'הסבר קצר',u:'סעיף שלם',b:'שורה בסעיף',p:'תמונה מסומנת',m:'הדמיה',h:'זיהוי על תמונה',n:'טריק לזיכרון',r:'מלכודת',g:'משחק',q:'שאלה',x:'שאלה ממבחן 2025'};
/* אינדקס מקורי נשמר על הפריט כדי שהתקדמות ומזהי שאלות לא יזוזו כשפריט מוסתר */
TP.forEach(t=>{t.q.forEach((q,i)=>q._i=i);t.games.forEach((g,i)=>g._i=i)});EX.forEach((x,i)=>x._i=i);
if(!A.on){const ok=(k,t,s)=>!PUB[key(k,t,s)];TP.forEach(t=>{const i=t.id;
 t.story=t.story.filter(x=>ok('s',i,x[0]));t.mn=t.mn.filter(x=>ok('n',i,x[0]));t.traps=t.traps.filter(x=>ok('r',i,x[0]));t.sims=t.sims.filter(x=>ok('m',i,x));t.hunts=t.hunts.filter(x=>ok('h',i,x.img));t.games=t.games.filter(x=>ok('g',i,x.t));t.q.forEach(q=>q._h=!ok('q',i,q[0]));
 t.full=t.full.filter(x=>ok('u',i,x[0])).map(x=>[x[0],x[1],x[2].filter(b=>ok('b',i,x[0]+b)),x[3]&&ok('p',i,x[3])?x[3]:undefined]).filter(x=>x[2].length||x[3])});EX.forEach(x=>x._h=!ok('x',x.t,x.q))}
/* כפתור ליד פריט. inside: בתוך הפריט, אחרת לפניו (לפריטים שמציירים את עצמם מחדש) */
const plain=s=>s.replace(/\*\*/g,'');
function tag(el,k,t,s,l,inside){if(!el)return;const id=key(k,t,s),b=document.createElement('button'),w=document.createElement('div');w.className='edb';b.type='button';w.append(b);l=plain(l).slice(0,90);
 const d=()=>{const h=!!cur()[id];const o={p:'התמונה שמתחת',h:'התמונה שמתחת',m:'ההדמיה שמתחת',g:'המשחק שמתחת',u:'כל הסעיף'}[k];b.textContent=(h?'להחזיר ':'למחוק ')+(o?'את '+o:h?'לאתר':'מהאתר');b.setAttribute('aria-label',`${b.textContent}: ${KIND[k]}, ${l}`);el.classList.toggle('edx',h);w.classList.toggle('on',h);bar()};
 b.onclick=e=>{e.preventDefault();e.stopPropagation();toggle(id,l);d()};inside?el.append(w):el.before(w);d()}
const all=(q,r)=>[...r.querySelectorAll(q)];
function guide(r){if(!A.on)return;all('.gd>li',r).forEach(li=>{const c=li.querySelector('input'),t=TP.find(t=>t.id===c.dataset.t),x=t.full[c.dataset.i];tag(li,'u',t.id,x[0],x[0],1);all('.gb>ul>li',li).forEach((e,i)=>tag(e,'b',t.id,x[0]+x[2][i],x[2][i],1))})}
const plate=(el,t,x)=>{if(A.on)tag(el,'p',t.id,x[3],t.pl[x[3]].cap)};
const mn=(r,t)=>{if(A.on)all('.mn>article',r).forEach((e,i)=>tag(e,'n',t.id,t.mn[i][0],t.mn[i][0],1))};
const qlist=(r,l,k)=>{r.innerHTML=`<ol class="edq">${l.map(q=>`<li><p>${T(q.q)}</p><p class="tip">${T(q.a)}</p></li>`).join('')}</ol>`;all('.edq>li',r).forEach((e,i)=>tag(e,k,l[i].t,l[i].q,l[i].q,1))};
function station(r,t){if(!A.on)return;guide(r);mn(r,t);const I=t.id;all('.story>div',r).forEach((e,i)=>tag(e,'s',I,t.story[i][0],t.story[i][0],1));all('.traps>li',r).forEach((e,i)=>tag(e,'r',I,t.traps[i][0],t.traps[i][0],1));
 all('.sim',r).forEach(e=>tag(e,'m',I,e.dataset.s,'הדמיה: '+(e.querySelector('h3')?.textContent||e.dataset.s)));all('[data-h]',r).forEach(e=>tag(e,'h',I,t.hunts[e.dataset.h].img,t.hunts[e.dataset.h].cap));all('[data-g]',r).forEach(e=>tag(e,'g',I,t.games[e.dataset.g].t,t.games[e.dataset.g].t));
 qlist(r.querySelector('.qzb'),t.q.map(q=>({t:I,q:q[0],a:q[1].split('|')[0]})),'q')}
const exam=r=>{if(!A.on)return;const d=document.createElement('div');d.innerHTML='<h2 style="margin-top:34px">כל שאלות מבחן 2025</h2><div></div>';r.append(d);qlist(d.lastChild,EX.map(x=>({t:x.t,q:x.q,a:x.o[x.a]})),'x')};
/* פס תחתון ועמוד ניהול */
function bar(){let e=document.getElementById('edbar');if(!A.on){e?.remove();return}if(!e){e=document.createElement('div');e.id='edbar';document.body.append(e);document.body.classList.add('eding')}
 const k=n();e.innerHTML=`<strong>מצב ניהול</strong><span>${k?(k===1?'שינוי אחד שעוד לא פורסם':k+' שינויים שעוד לא פורסמו'):'אין שינויים לפרסום'}</span><a class="btn pri" href="#admin">${k?'לפרסום':'רשימת המחוקים'}</a>`}
const file=()=>`window.HIDDEN=${JSON.stringify(cur(),null,1)};\n`;
function view(app){if(!A.on){app.innerHTML=`<div class="wrap band"><h1>ניהול האתר</h1><p>במצב ניהול מופיע כפתור מחיקה ליד כל הסבר, תמונה, הדמיה, משחק ושאלה.</p><p>המחיקה מתפרסמת לכולם רק אחרי אישור בחשבון ה-GitHub של האתר, ולכן אף אחד אחר לא יכול לשנות אותו.</p><button type="button" class="btn pri">להיכנס למצב ניהול</button></div>`;app.querySelector('.btn').onclick=()=>{A.on=1;keep();location.hash='#home';location.reload()};return}
 const c=cur(),k=n(),ids=Object.keys(c);
 app.innerHTML=`<div class="wrap band"><h1>ניהול האתר</h1>${k?`<div class="qz"><h2>לפרסם ${k===1?'שינוי אחד':k+' שינויים'}</h2><ol class="edst"><li>ללחוץ כאן. הרשימה מועתקת, ועמוד העריכה ב-GitHub נפתח. <div class="row"><button type="button" class="btn pri" id="ec">להעתיק ולפתוח את GitHub</button><span id="em" aria-live="polite"></span></div></li><li>ללחוץ בתוך תיבת הטקסט, לסמן הכול (Cmd+A) ולהדביק (Cmd+V).</li><li>ללחוץ <bdi>Commit changes</bdi>, ושוב <bdi>Commit changes</bdi> בחלון שנפתח.</li></ol><p class="tip">האתר מתעדכן אצל כולם תוך כמה דקות. עד אז השינויים נשארים רשומים כאן, וזה בסדר.</p><details><summary>ההעתקה לא עבדה? להעתיק מכאן</summary><textarea readonly dir="ltr" rows="6"></textarea></details><p style="margin-top:14px"><button type="button" class="btn" id="eu">לבטל את השינויים שלא פורסמו</button></p></div>`:''}
 <h2 style="margin-top:26px">מה מחוק עכשיו</h2>${ids.length?`<ul class="edl">${ids.map(i=>{const[a,t]=i.split(':');return`<li><span><small>${KIND[a]}, ${TP.find(x=>x.id===t)?.t||''}${PUB[i]?'':', עוד לא פורסם'}</small>${T(c[i])}</span><button type="button" class="btn" data-i="${i}">להחזיר</button></li>`}).join('')}</ul>`:'<p>שום דבר. כל התוכן מופיע באתר.</p>'}<p style="margin-top:26px"><button type="button" class="btn" id="ex">לצאת ממצב ניהול</button></p></div>`;
 const $=q=>app.querySelector(q);all('[data-i]',app).forEach(b=>b.onclick=()=>{toggle(b.dataset.i,c[b.dataset.i]);bar();view(app)});$('#ex').onclick=()=>{A.on=0;keep();location.hash='#home';location.reload()};
 if(k){const x=$('textarea');x.value=file();x.onfocus=()=>x.select();$('#eu').onclick=()=>{A.add={};A.rem={};keep();bar();view(app)};$('#ec').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(file())}catch{x.closest('details').open=true;x.select();ok=document.execCommand('copy')}$('#em').textContent=ok?'הועתק.':'ההעתקה נחסמה. אפשר להעתיק מהתיבה למטה.';if(ok)window.open(REPO+'/edit/main/hidden.js','_blank','noopener')}}}
return{on:()=>!!A.on,guide,plate,mn,station,exam,view,bar}})();
