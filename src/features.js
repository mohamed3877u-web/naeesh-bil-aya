/* ===================== مميزات «نعيش بالآية» ===================== */
const IS_NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const PL=(n)=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins[n];
const waURL=t=>'https://wa.me/?text='+encodeURIComponent(t);
async function openLink(url){try{const L=PL('AppLauncher');if(IS_NATIVE&&L){await L.openUrl({url});return}}catch(e){}location.href=url}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-ext]');if(a&&IS_NATIVE){e.preventDefault();openLink(a.href)}});
const ayRef=(s,a)=>`سورة ${Q[s-1].name} · ${ar(a)}`;
const ayBlock=(s,a,fs)=>`<div class="ayah" style="font-size:${fs||22}px;margin:4px 0">${esc(Q[s-1].v[a-1])} <span class="num">﴿${ar(a)}﴾</span></div>`;
const actBtns=(list)=>`<div class="acts">${AYA_AUDIO?`<button class="chip" data-play="${list.map(x=>x.join(':')).join(',')}">▶ اسمع</button>`:''}<button class="chip" data-share="${list[0].join(':')}">🖼 صورة للمشاركة</button></div>`;

/* ---------- 1) اسمع ردّك: تلاوة آية بآية (في تطبيق الأندرويد) ---------- */
const AYA_AUDIO=IS_NATIVE;
const AYREC=[['Alafasy_128kbps','مشاري العفاسي'],['Husary_64kbps','محمود خليل الحصري'],['Minshawy_Murattal_128kbps','محمد صديق المنشاوي'],['Abdul_Basit_Murattal_64kbps','عبد الباسط عبد الصمد'],['Mohammad_al_Tablaway_128kbps','محمد الطبلاوي'],['Saood_ash-Shuraym_128kbps','سعود الشريم'],['Abu_Bakr_Ash-Shaatree_128kbps','أبو بكر الشاطري'],['Hani_Rifai_192kbps','هاني الرفاعي']];
let ayAudio=null,ayQueue=[];
function playAyahs(list){if(!AYA_AUDIO)return;if(!ayAudio){ayAudio=new Audio();ayAudio.onended=()=>nextAy()}ayQueue=list.slice();nextAy()}
function nextAy(){const it=ayQueue.shift();if(!it)return;const rec=store.get('ayrec','Alafasy_128kbps');ayAudio.src=`https://everyayah.com/data/${rec}/${String(it[0]).padStart(3,'0')}${String(it[1]).padStart(3,'0')}.mp3`;ayAudio.play().catch(()=>{})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-play]');if(!b)return;const l=b.dataset.play.split(',').map(x=>x.split(':').map(Number));
  if(ayAudio&&!ayAudio.paused&&b.dataset.on){ayAudio.pause();ayQueue=[];b.textContent='▶ اسمع';delete b.dataset.on;return}
  document.querySelectorAll('[data-play][data-on]').forEach(x=>{x.textContent='▶ اسمع';delete x.dataset.on});b.textContent='⏸ إيقاف';b.dataset.on=1;playAyahs(l)});

/* ---------- 2) صورة آية للمشاركة ---------- */
async function ayahImage(s,a,sub){try{await document.fonts.load('48px "Amiri Quran"')}catch(e){}
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0f1832');g.addColorStop(.55,'#172341');g.addColorStop(.85,'#3a3352');g.addColorStop(1,'#c98c6b');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.7)';[[120,140,3],[300,90,2],[820,120,3],[950,260,2],[200,330,2]].forEach(([px,py,r])=>{x.beginPath();x.arc(px,py,r,0,7);x.fill()});
  x.fillStyle='#f3d9a4';x.beginPath();x.arc(W/2,190,62,0,7);x.fill();x.fillStyle='#152040';x.beginPath();x.arc(W/2+28,176,56,0,7);x.fill();
  const txt=Q[s-1].v[a-1];x.direction='rtl';x.textAlign='center';x.fillStyle='#f6efe2';
  let fs=txt.length>260?40:txt.length>160?48:txt.length>80?58:68,lines;
  const wrap=()=>{x.font=`${fs}px "Amiri Quran", serif`;const w=txt.split(' ');lines=[];let cur='';for(const t of w){const tr=cur?cur+' '+t:t;if(x.measureText(tr).width>W-160&&cur){lines.push(cur);cur=t}else cur=tr}if(cur)lines.push(cur)};
  wrap();while(lines.length*fs*1.9>760&&fs>28){fs-=4;wrap()}
  const lh=fs*1.9,top=330+(800-lines.length*lh)/2+fs;lines.forEach((l,i)=>x.fillText(l,W/2,top+i*lh));
  x.font='600 38px "IBM Plex Sans Arabic", sans-serif';x.fillStyle='#d99a2b';x.fillText(`﴿ ${Q[s-1].name} · ${ar(a)} ﴾`,W/2,1170);
  if(sub){x.font='32px "IBM Plex Sans Arabic", sans-serif';x.fillStyle='#e8dcc6';x.fillText(sub.slice(0,60),W/2,1225)}
  x.font='700 34px "IBM Plex Sans Arabic", sans-serif';x.fillStyle='#fff';x.fillText('نعيش بالآية',W/2,1295);
  return c.toDataURL('image/png')}
async function shareAyah(s,a,sub){const url=await ayahImage(s,a,sub);
  const FS=PL('Filesystem'),SH=PL('Share');
  if(IS_NATIVE&&FS&&SH){try{const w=await FS.writeFile({path:`ayah-${s}-${a}.png`,data:url.split(',')[1],directory:'CACHE'});await SH.share({title:'آية',text:`${Q[s-1].v[a-1]} [${Q[s-1].name}: ${a}]`,files:[w.uri]});return}catch(e){}}
  let ov=$('#imgov');if(!ov){ov=document.createElement('div');ov.id='imgov';ov.className='ring';ov.style.background='rgba(10,14,28,.92)';document.body.appendChild(ov);ov.addEventListener('click',e=>{if(e.target===ov||e.target.dataset.close!=null)ov.classList.remove('on')})}
  ov.innerHTML=`<img src="${url}" alt="صورة الآية" style="max-width:min(92vw,420px);max-height:70vh;border-radius:14px"><p style="color:#e8dcc6;margin:12px 0">دوس على الصورة مطوّلًا واحفظها، وبعدين نزّلها ستوري.</p><button class="btn" data-close>تمام</button>`;ov.classList.add('on')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-share]');if(!b)return;const[s,a]=b.dataset.share.split(':').map(Number);shareAyah(s,a,b.dataset.sub||'')});

/* ---------- 3) عيش الآية: آية وتحدي كل يوم ---------- */
const dayIdx=d=>Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
const liveFor=d=>LIVE[dayIdx(d)%LIVE.length];
function streak(){const days=new Set(store.get('liveDone',[]));let n=0,d=new Date();if(!days.has(dayKey()))d=new Date(Date.now()-864e5);
  while(days.has(d.toLocaleDateString('en-CA'))){n++;d=new Date(d.getTime()-864e5)}return n}
function drawDaily(){qP.then(()=>{const[s,a,ch]=liveFor(new Date()),done=store.get('liveDone',[]).includes(dayKey()),st=streak();
  $('#dailycard').innerHTML=`<div class="row" style="justify-content:space-between"><b>🌿 عيش الآية النهارده</b><span class="tag">${st?'🔥 '+ar(st)+' يوم ورا بعض':'ابدأ النهارده'}</span></div>
  <div class="ref" style="margin-top:6px">${ayRef(s,a)}</div>${ayBlock(s,a,21)}
  <div class="tafsir" style="color:var(--ink)"><b>تحدي النهارده:</b> ${esc(ch)}</div>
  <div class="row" style="margin-top:10px"><button class="btn${done?' ghost':''}" id="livedone">${done?'عملتها النهارده ✓':'عملتها ✓'}</button></div>${actBtns([[s,a]])}`})}
document.addEventListener('click',e=>{if(e.target.id!=='livedone')return;let d=store.get('liveDone',[]);if(!d.includes(dayKey())){d.push(dayKey());store.set('liveDone',d.slice(-400))}drawDaily()});

/* ---------- 4) يومياتي مع القرآن ---------- */
const MOOD_EMO={'مرتاح':'😌','ممتن':'🤲','متحمس':'💪','قلقان':'😟','زعلان':'😢','متضايق':'😣','تعبان':'😮‍💨','وحيد':'🫥','مذنب':'😔'};
function drawMoods(){$('#moods').innerHTML=Object.keys(MOODS).map(m=>`<button class="chip" data-mood="${m}">${MOOD_EMO[m]} ${m}</button>`).join('');
  const t=(store.get('journal',[])).find(j=>j.d===dayKey());if(t)showMood(t.m,t.s,t.a)}
function showMood(m,s,a){qP.then(()=>{document.querySelectorAll('#moods .chip').forEach(x=>x.classList.toggle('on',x.dataset.mood===m));
  $('#moodres').innerHTML=`<div class="ref" style="margin-top:8px">آيتك النهارده وانت ${m}: ${ayRef(s,a)}</div>${ayBlock(s,a,21)}${actBtns([[s,a]])}`})}
$('#moods').addEventListener('click',e=>{const b=e.target.closest('[data-mood]');if(!b)return;const m=b.dataset.mood,opts=MOODS[m],[s,a]=opts[dayIdx(new Date())%opts.length];
  let j=store.get('journal',[]).filter(x=>x.d!==dayKey());j.push({d:dayKey(),m,s,a});store.set('journal',j.slice(-400));showMood(m,s,a);if(!$('#journal').classList.contains('hidden'))drawJournal()});
function drawJournal(){qP.then(()=>{const j=store.get('journal',[]).slice().reverse(),mon=dayKey().slice(0,7),cnt={};j.filter(x=>x.d.startsWith(mon)).forEach(x=>cnt[x.m]=(cnt[x.m]||0)+1);
  $('#journal').innerHTML=`<b>📖 يومياتي مع القرآن</b>${j.length?`<p class="note">الشهر ده: ${Object.entries(cnt).map(([m,n])=>`${MOOD_EMO[m]} ${m} ${ar(n)}`).join(' · ')||'—'}</p>`+j.slice(0,60).map(x=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="note">${new Date(x.d).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})} · ${MOOD_EMO[x.m]} ${x.m}</div>${ayBlock(x.s,x.a,19)}<div class="ref">${ayRef(x.s,x.a)}</div></div>`).join(''):'<p class="note">لسه مكتبتش أي يوم. اختار إحساسك النهارده من فوق.</p>'}`})}
$('#journalbtn').addEventListener('click',()=>{const h=$('#journal').classList.toggle('hidden');if(!h)drawJournal()});

/* ---------- 5) أدعية من القرآن حسب الموقف ---------- */
function drawDuas(){qP.then(()=>{const groups=[];DUAS.forEach(([t,s,a,st])=>{if(t)groups.push({t,st,list:[[s,a]]});else groups[groups.length-1].list.push([s,a])});
  $('#duas').innerHTML=groups.map(g=>`<div class="card"><b>${esc(g.t)}</b><div class="ref" style="margin-top:4px">${ayRef(g.list[0][0],g.list[0][1])}${g.list.length>1?'–'+ar(g.list[g.list.length-1][1]):''}</div>${g.list.map(([s,a])=>ayBlock(s,a,21)).join('')}${actBtns(g.list)}${g.st?`<button class="chip" data-story="${g.st}">اقرأ قصة الدعاء ده</button>`:''}</div>`).join('');
  $('#duas').querySelectorAll('[data-story]').forEach(b=>b.onclick=()=>{location.hash='#stories';openStory(b.dataset.story)})})}

/* ---------- 6) ختمة جماعية مع جروب الواتس ---------- */
let gk=store.get('gk',null);
function gkText(kind){const name=gk.name||'ختمتنا';if(kind==='plan')return `📖 ${name}\nتوزيع الأجزاء:\n`+gk.assign.map((m,i)=>`الجزء ${i+1}: ${gk.members[m]}`).join('\n')+'\n\nربنا يتقبّل منا ومنكم 🤍';
  const done=gk.done.filter(Boolean).length,left=gk.assign.map((m,i)=>gk.done[i]?null:`الجزء ${i+1} (${gk.members[m]})`).filter(Boolean);
  return `📖 ${name}\nخلصنا ${done} من 30 جزء ✅\n`+(left.length?`لسه فاضل:\n${left.join('\n')}`:'الحمد لله ختمنا! اللهم تقبّل 🤲')}
function drawGK(){const box=$('#gkhatma');if(!gk){box.innerHTML=`<b>👥 ختمة جماعية مع الجروب</b><p class="note" style="margin:4px 0 8px">اكتب أسماء اللي هيختموا معاك، وكل واحد في سطر، والتطبيق يوزّع عليهم الـ30 جزء وتبعت التوزيعة للجروب.</p>
  <input id="gkname" placeholder="اسم الختمة (مثلًا: ختمة رمضان)" style="width:100%;margin-bottom:8px"><textarea id="gkmem" placeholder="محمد&#10;أحمد&#10;سارة&#10;..." style="min-height:100px"></textarea><button class="btn" id="gkmake" style="margin-top:8px">وزّع الأجزاء</button>`;return}
  const done=gk.done.filter(Boolean).length,pct=Math.round(done/30*100);
  box.innerHTML=`<div class="row" style="justify-content:space-between"><b>👥 ${esc(gk.name||'ختمة جماعية')}</b><span class="note">${ar(done)}/٣٠</span></div><div class="bar"><i style="width:${pct}%"></i></div>
  <div style="max-height:320px;overflow:auto">${gk.assign.map((m,i)=>`<label class="member" style="cursor:pointer"><span>الجزء ${ar(i+1)} · ${esc(gk.members[m])}</span><input type="checkbox" data-gkj="${i}" ${gk.done[i]?'checked':''} style="width:22px;height:22px;min-height:auto"></label>`).join('')}</div>
  <div class="row" style="margin-top:10px"><a class="btn" data-ext href="${waURL(gkText('plan'))}">💬 ابعت التوزيعة</a><a class="btn ghost" data-ext href="${waURL(gkText('status'))}">ابعت اللي خلص</a><button class="chip" id="gkreset">ختمة جديدة</button></div>`}
$('#gkhatma').addEventListener('click',e=>{if(e.target.id==='gkmake'){const mem=$('#gkmem').value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30);if(!mem.length){$('#gkmem').focus();return}
    gk={name:$('#gkname').value.trim(),members:mem,assign:Array.from({length:30},(_,i)=>i%mem.length),done:Array(30).fill(false)};store.set('gk',gk);drawGK()}
  if(e.target.id==='gkreset'){gk=null;store.set('gk',null);drawGK()}});
$('#gkhatma').addEventListener('change',e=>{const i=e.target.dataset.gkj;if(i==null)return;gk.done[+i]=e.target.checked;store.set('gk',gk);drawGK()});

/* ---------- 7) قصص للأطفال ---------- */
/* بيتعامل معاها renderStories و openStory من خلال تصنيف «للأطفال» */

drawDaily();drawMoods();drawDuas();drawGK();
