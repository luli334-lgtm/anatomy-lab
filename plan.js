/* לוח למידה אישי: מקבל תאריך מבחן, זמן ביום וימים חופשיים, ומחזיר רשימת ימים עם משימות ודקות.
   הדקות הן הערכה לפי כמות התוכן בכל תחנה. אין כאן גישה ל-DOM. */
window.PLANNER=(()=>{
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const par=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=par(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((Date.UTC(...b.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(...a.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);
const TP=()=>window.TOPICS,rnd=n=>Math.max(5,Math.round(n/5)*5);
/* מלא: כל התחנה. מקוצר: הסבר, הדמיה, טריקים ומלכודות, שתי תמונות ושאלות */
const learn=(t,s)=>rnd((s?4:6)+Math.round(t.full.length*(s?1.2:2.2))+t.sims.length*(s?3:5)+3),drill=(t,s)=>rnd(s?Math.min(2,t.hunts.length)*4+7:t.hunts.length*4+t.games.length*3+9);
const mins=(t,s)=>learn(t,s)+drill(t,s);
/* חלוקה רציפה של משקלים ל-k ימים כך שהיום העמוס ביותר יהיה קל ככל האפשר */
function split(w,k){const n=w.length,S=[0];w.forEach((x,i)=>S.push(S[i]+x));const B=Array.from({length:k+1},()=>Array(n+1).fill(1e9)),C=B.map(r=>r.map(()=>0));B[0][0]=0;
 for(let j=1;j<=k;j++)for(let i=j;i<=n;i++)for(let p=j-1;p<i;p++){const v=Math.max(B[j-1][p],S[i]-S[p]);if(v<B[j][i]){B[j][i]=v;C[j][i]=p}}
 const out=[];for(let j=k,i=n;j>0;j--){out.unshift([C[j][i],i]);i=C[j][i]}return out}
const GROUP=[['basics','tissues','muscle'],['bone','joints','spine'],['skull','cavities'],['thorax','heart','blood'],['abdomen','pelvis']];
function finale(D){return D>=10?3:D>=5?2:D>=2?1:0}
const EX25={k:'exam',t:'סימולציה: המבחן של 2025 ומעבר על הטעויות',m:120,h:'exam'},MIX={k:'mix',t:'מבחן מעורבב ומעבר על הטעויות',m:120,h:'exam'},LIGHT=[{k:'miss',t:'הטעויות שלי',m:25,h:'mistakes'},{k:'mn',t:'כל הטריקים לזיכרון',m:20,h:'tricks'},{k:'spr',t:'זיהוי מהיר על תמונות',m:15,h:'sprint'}];
const cp=x=>x.map(o=>({...o}));
/* o: {today, exam, per, off:[0-6], skip:[תחנות שהושלמו]} */
function make(o){const a=build(o,false);return a.over&&!a.short?build(o,true):a}
function build(o,force){const days=[];for(let d=o.today;d<o.exam;d=add(d,1))if(!o.off.includes(par(d).getDay()))days.push(d);
 const D=days.length,fin=finale(D),L=D-fin,left=TP().filter(t=>!(o.skip||[]).includes(t.id));let out=days.map(d=>({d,i:[]}));
 if(!D)return{days:[],short:true,need:0,avg:0,D};
 if(D===1){out[0].i=[{k:'mn',t:'כל הטריקים לזיכרון',m:25,h:'tricks'},{...EX25},...cp(LIGHT).filter(x=>x.k==='miss')];return fit(out,o,true,D)}
 const tot=s=>left.reduce((a,t)=>a+mins(t,s),0),short=force||(tot(false)+Math.max(0,L-1)*15)/L>o.per;
 /* יחידות לימוד: תחנה שלמה, ואם יש זמן מוסיפים חזרות ומפצלים את התחנות הארוכות */
 let U=left.map(t=>[{k:'t',id:t.id,p:'all',m:mins(t,short)}]);
 if(L>U.length){const g=GROUP.map(x=>x.filter(id=>left.some(t=>t.id===id))).filter(x=>x.length>1).slice(0,L-U.length);g.forEach(x=>{const at=U.findIndex(u=>u[0].id===x[x.length-1]);U.splice(at+1,0,[{k:'rev',ids:x,t:'חזרה: '+x.map(id=>TP().find(t=>t.id===id).t).join(', '),m:rnd(x.length*12)}])});
  const big=left.map(t=>t.id).sort((a,b)=>mins(TP().find(t=>t.id===b),short)-mins(TP().find(t=>t.id===a),short));while(U.length<L&&big.length){const id=big.shift(),at=U.findIndex(u=>u[0].k==='t'&&u[0].id===id),t=TP().find(x=>x.id===id);U.splice(at,1,[{k:'t',id,p:'learn',m:learn(t,short)}],[{k:'t',id,p:'drill',m:drill(t,short)}])}
  let e=0;while(U.length<L){const at=Math.round((++e)*(U.length+1)/4)%(U.length+1);U.splice(Math.max(1,at),0,[{k:'miss',t:'הטעויות שלי וזיהוי מהיר',m:25,h:'mistakes'}])}}
 if(U.length){const k=Math.min(L,U.length);split(U.map(u=>u[0].m),k).forEach(([a,b],j)=>{for(let i=a;i<b;i++)out[j].i.push(...U[i])})}
 /* חזרה מרווחת: שאלות על מה שנלמד יומיים קודם */
 for(let j=2;j<L;j++){const ids=out[j-2].i.filter(x=>x.k==='t'&&x.p!=='learn').map(x=>x.id).slice(0,2);if(ids.length&&!out[j].i.some(x=>x.k==='rev'||x.k==='miss'))ids.forEach(id=>out[j].i.push({k:'q',id,m:5}))}
 for(let j=1;j<L;j++)if(!out[j].i.some(x=>x.k==='miss'))out[j].i.push({k:'miss',t:'הטעויות שלי',m:5,h:'mistakes'});
 if(fin===3){out[D-3].i=[{...EX25}];out[D-2].i=[{...MIX}];out[D-1].i=cp(LIGHT)}else if(fin===2){out[D-2].i=[{...EX25}];out[D-1].i=cp(LIGHT)}else out[D-1].i=[{...EX25},{...LIGHT[1]}];
 return fit(out,o,short,D)}
function fit(days,o,short,D){days.forEach(x=>x.m=x.i.reduce((a,b)=>a+b.m,0));const L=D-finale(D),st=days.slice(0,Math.max(1,L)),mx=Math.max(...st.map(x=>x.m));return{days,short,D,max:mx,over:mx>o.per*1.15,total:days.reduce((a,x)=>a+x.m,0)}}
function ics(plan,time,name){const[h,m]=time.split(':').map(Number),z=n=>String(n).padStart(2,'0'),e=s=>s.replace(/[\\;,]/g,x=>'\\'+x),now=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const st=(d,min)=>{const x=par(d);x.setHours(h,m+min);return`${x.getFullYear()}${z(x.getMonth()+1)}${z(x.getDate())}T${z(x.getHours())}${z(x.getMinutes())}00`};
 const fold=l=>{let r='',n=0;for(const c of l){const b=new TextEncoder().encode(c).length;if(n+b>73){r+='\r\n ';n=1}r+=c;n+=b}return r};
 const ev=plan.days.filter(x=>x.i.length).flatMap(x=>['BEGIN:VEVENT',`UID:${x.d}@anatomy-lab`,`DTSTAMP:${now}`,`DTSTART:${st(x.d,0)}`,`DTEND:${st(x.d,x.m)}`,`SUMMARY:${e('אנטומיה: '+name(x.i[0]))}`,`DESCRIPTION:${e(x.i.map(i=>`${name(i)} (${i.m} דק׳)`).join(' · '))}`,'END:VEVENT']);
 return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//anatomy-lab//HE','CALSCALE:GREGORIAN',...ev,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}
return{make,iso,par,add,diff,ics}})();
