/* 冒險小鎮：多人版主程式 */
(()=>{
const {art,bowl,bowlUrl,icon,DEFS,town,esc,animalSvg,ANIMALS,foodSrc}=window.Art;
const foodPic=(f,cls='')=>foodSrc(f)?`<img class="${cls}" src="${foodSrc(f)}" alt="${esc(f)}">`:`<svg class="fd" viewBox="36 76 48 48" aria-hidden="true">${bowl(f)}</svg>`;
/* 選朋友：立體蛋糕轉盤，左右滑換角色 */
const CAKE=`<svg class="cake" viewBox="0 0 320 120" aria-hidden="true"><ellipse cx="160" cy="104" rx="150" ry="14" fill="#e9dccb"/><path d="M128 70h64l10 34h-84z" fill="#f4ece0" stroke="#4a3b35" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="160" cy="104" rx="52" ry="9" fill="#fffaf2" stroke="#4a3b35" stroke-width="2.5"/><path d="M14 40v22c0 16 65 28 146 28s146-12 146-28V40" fill="#f7b7c6" stroke="#4a3b35" stroke-width="2.8"/><path d="M14 44c10 10 18 4 26 12s16-2 26 8 20-4 30 6 20-4 30 6 22-6 32 4 22-8 32 2 20-6 30-4 18-10 26-4 18-12 26-6 14-8 20-6" fill="none" stroke="#fffaf2" stroke-width="7" stroke-linecap="round"/><ellipse cx="160" cy="40" rx="146" ry="30" fill="#fff3dc" stroke="#4a3b35" stroke-width="2.8"/><g stroke-linecap="round" stroke-width="3">${[[70,36,'#f2b632'],[110,24,'#7fc6c2'],[200,26,'#f08ca0'],[245,38,'#9ec97a'],[150,52,'#f08ca0'],[95,50,'#7fc6c2'],[220,52,'#f2b632'],[180,20,'#9ec97a']].map(([x,y,c])=>`<path d="M${x} ${y}l6 2" stroke="${c}"/>`).join('')}</g></svg>`;
function heroPick(el,sel){
  const keys=Object.keys(ANIMALS),n=keys.length;let cur=Math.max(0,keys.indexOf(sel)),ang=cur,anim=0;
  el.classList.add('spin');
  el.innerHTML=`<div class="stage" tabindex="0" aria-label="左右滑或用方向鍵換角色">${CAKE}${keys.map((k,i)=>`<div class="sp" data-i="${i}">${animalSvg(k)}</div>`).join('')}</div>
    <div class="spinbar"><button type="button" class="sl" aria-label="上一個">◀</button><b class="spname" aria-live="polite"></b><button type="button" class="sr" aria-label="下一個">▶</button></div>
    <div hidden>${keys.map((k,i)=>`<input type="radio" name="${el.id}" value="${k}" ${i===cur?'checked':''}>`).join('')}</div>`;
  const stage=el.querySelector('.stage'),items=[...el.querySelectorAll('.sp')],name=el.querySelector('.spname'),radios=[...el.querySelectorAll('input')];
  const wrap=d=>((d%n)+n+n/2)%n-n/2;
  const layout=()=>{const R=stage.clientWidth*.41;items.forEach((it,i)=>{const d=wrap(i-ang),th=d*2*Math.PI/n,z=Math.cos(th),s=.48+.52*(z+1)/2;
    it.style.transform=`translate(-50%,0) translate(${(Math.sin(th)*R).toFixed(1)}px,${(-(1-z)*15).toFixed(1)}px) scale(${s.toFixed(3)})`;it.style.zIndex=Math.round(z*100)+100;it.style.opacity=(.4+.6*(z+1)/2).toFixed(2);it.classList.toggle('front',Math.abs(d)<.5)})};
  const commit=()=>{cur=((Math.round(ang)%n)+n)%n;name.textContent=ANIMALS[keys[cur]].name;if(!radios[cur].checked){radios[cur].checked=true;radios[cur].dispatchEvent(new Event('change',{bubbles:true}))}};
  const tween=to=>{cancelAnimationFrame(anim);const from=ang,t0=performance.now(),D=calm?1:420;const step=now=>{const q=Math.min(1,(now-t0)/D),e=1-(1-q)**3;ang=from+(to-from)*e;layout();if(q<1)anim=requestAnimationFrame(step);else{ang=to;layout();commit()}};anim=requestAnimationFrame(step)};
  el.querySelector('.sl').onclick=()=>tween(Math.round(ang)-1);el.querySelector('.sr').onclick=()=>tween(Math.round(ang)+1);
  let sx=null,sa=0,moved=false;
  stage.addEventListener('pointerdown',e=>{sx=e.clientX;sa=ang;moved=false;cancelAnimationFrame(anim)});
  addEventListener('pointermove',e=>{if(sx==null)return;const dx=e.clientX-sx;if(Math.abs(dx)>5)moved=true;if(moved){ang=sa-dx/(stage.clientWidth*.3);layout()}});
  addEventListener('pointerup',()=>{if(sx==null)return;sx=null;if(moved)tween(Math.round(ang))});
  items.forEach(it=>it.addEventListener('click',()=>{if(moved)return;tween(Math.round(ang)+wrap(+it.dataset.i-Math.round(ang)))}));
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();tween(Math.round(ang)-1)}if(e.key==='ArrowRight'){e.preventDefault();tween(Math.round(ang)+1)}});
  new ResizeObserver(layout).observe(stage);name.textContent=ANIMALS[keys[cur]].name;layout();
}
const heroOf=el=>(el.querySelector('input:checked')||{}).value||'rabbit';
const cfg=window.TRIP_CONFIG||{};
const $=s=>document.querySelector(s);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPOTS={museum:'博物館',park:'公園',beach:'海邊',zoo:'動物園',fun:'遊樂園',oldstreet:'老街',mall:'商場',art:'美術館',farm:'農場'};
const EATS={breakfast:'早餐店',food:'餐廳',snack:'小吃店',cafe:'咖啡店',night:'夜市'};
const STAYS={house:'民宿',hotel:'飯店',camp:'露營',rv:'露營車'};
const NAMES={...SPOTS,...EATS,...STAYS,shop:'市場',library:'圖書館'};
const isStay=it=>it.kind==='spot'&&!!STAYS[it.type];
/* 第 2 天起：從前一天最後住的地方出發 */
const stayOf=d=>{const L=I.filter(i=>i.day===d&&isStay(i)).sort((a,b)=>a.sort-b.sort);return L[L.length-1]};
const startPlace=d=>{const s=d>1&&stayOf(d-1);return s?{auto:true,place:s.name}:{auto:false,place:(T.starts[d]||{}).place||''}};
const FOODS=['飯','麵','粥','水餃','麵包','漢堡'];
const WHO=['爸爸','媽媽','阿公','阿嬤','外公','外婆','哥哥','姊姊'];
const WEEK='日一二三四五六';
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'x'+Date.now().toString(36)+Math.random().toString(36).slice(2);
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ================= 資料：Supabase（正式）或本機（試玩） ================= */
function supa(){
  const sb=supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey);let uid=null;const urls={};
  const ok=r=>{if(r.error)throw r.error;return r.data};
  return{
    demo:false,
    async init(){let s=(await sb.auth.getSession()).data.session;if(!s){s=ok(await sb.auth.signInAnonymously()).session}uid=s.user.id},
    uid:()=>uid,
    async create(name,days,start,me){return ok(await sb.rpc('create_trip',{p_name:name,p_days:days,p_start:start||null,p_me:me}))},
    async join(code,me){return ok(await sb.rpc('join_trip',{p_code:code,p_me:me}))},
    async load(id){const [t,m,i,p]=await Promise.all([sb.from('trips').select('*').eq('id',id).maybeSingle(),sb.from('members').select('*').eq('trip_id',id),sb.from('items').select('*').eq('trip_id',id),sb.from('photos').select('*').eq('trip_id',id).order('created_at')]);
      if(!ok(t))throw new Error('NOT_MEMBER');return{trip:t.data,members:ok(m),items:ok(i),photos:ok(p)}},
    async updTrip(id,patch){ok(await sb.from('trips').update(patch).eq('id',id))},
    async setMe(id,name){ok(await sb.rpc('join_trip',{p_code:(await sb.from('trips').select('code').eq('id',id).single()).data.code,p_me:name}))},
    async addItem(row){return ok(await sb.from('items').insert(row).select().single())},
    async updItem(id,patch){ok(await sb.from('items').update({...patch,updated_at:new Date().toISOString()}).eq('id',id))},
    async delItem(id,ps){if(ps.length)await sb.storage.from('photos').remove(ps.map(p=>p.path));ok(await sb.from('items').delete().eq('id',id))},
    async addPhoto(tripId,itemId,blob,by){const path=`${tripId}/${itemId}/${uuid()}.jpg`;ok(await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'}));
      const r=await sb.from('photos').insert({trip_id:tripId,item_id:itemId,path,by_name:by}).select().single();if(r.error){await sb.storage.from('photos').remove([path]);throw r.error}return r.data},
    async updPhoto(id,patch){ok(await sb.from('photos').update(patch).eq('id',id))},
    async delPhoto(p){ok(await sb.from('photos').delete().eq('id',p.id));await sb.storage.from('photos').remove([p.path])},
    async urls(ps){const need=ps.map(p=>p.path).filter(x=>!urls[x]);for(let i=0;i<need.length;i+=100){const r=await sb.storage.from('photos').createSignedUrls(need.slice(i,i+100),60*60*24*7);(r.data||[]).forEach(d=>{if(d.signedUrl)urls[d.path]=d.signedUrl})}return urls},
    keep(path,url){urls[path]=url},
    sub(id,cb){const ch=sb.channel('trip-'+id);['items','photos','members'].forEach(t=>ch.on('postgres_changes',{event:'*',schema:'public',table:t,filter:'trip_id=eq.'+id},cb));ch.on('postgres_changes',{event:'*',schema:'public',table:'trips',filter:'id=eq.'+id},cb);ch.subscribe();return()=>sb.removeChannel(ch)},
    async leave(id){ok(await sb.from('members').delete().eq('trip_id',id).eq('user_id',uid))},
    async delTrip(id,ps){const paths=ps.map(p=>p.path);for(let i=0;i<paths.length;i+=100)await sb.storage.from('photos').remove(paths.slice(i,i+100));ok(await sb.from('trips').delete().eq('id',id))}
  };
}
/* 試玩：資料只在這支手機 */
function local(){
  const K='tt.demo';let D=store.get(K,{trips:[],members:[],items:[],photos:[]});let uid=store.get('tt.demo.uid',null);if(!uid){uid=uuid();store.set('tt.demo.uid',uid)}
  const pics={};const save=()=>store.set(K,D);
  const db=new Promise(res=>{try{const r=indexedDB.open('tripTownDemo',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});
  const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<6;i++)c+=a[Math.floor(Math.random()*a.length)];return c};
  return{
    demo:true,async init(){},uid:()=>uid,
    async create(name,days,start,me){const t={id:uuid(),code:code(),name,days,edit_mode:'all',hero:'rabbit',start_date:start||null,tasks:['坐在位子上一起吃','自己拿湯匙吃','嘗一口新的食物'],starts:{},locked:false,owner:uid};D.trips.push(t);D.members.push({trip_id:t.id,user_id:uid,name:me});save();return t},
    async join(c,me){const t=D.trips.find(x=>x.code===c.trim().toUpperCase());if(!t)throw new Error('NO_TRIP');const m=D.members.find(x=>x.trip_id===t.id&&x.user_id===uid);if(t.locked&&!m)throw new Error('LOCKED');if(m)m.name=me;else D.members.push({trip_id:t.id,user_id:uid,name:me});save();return t},
    async load(id){const t=D.trips.find(x=>x.id===id);if(!t||!D.members.some(m=>m.trip_id===id&&m.user_id===uid))throw new Error('NOT_MEMBER');
      return JSON.parse(JSON.stringify({trip:t,members:D.members.filter(x=>x.trip_id===id),items:D.items.filter(x=>x.trip_id===id),photos:D.photos.filter(x=>x.trip_id===id)}))},
    async updTrip(id,p){Object.assign(D.trips.find(x=>x.id===id),p);save()},
    async setMe(id,name){const m=D.members.find(x=>x.trip_id===id&&x.user_id===uid);if(m)m.name=name;save()},
    async addItem(row){const r={id:uuid(),time:'',dur:'',food:'',tasks:[],done:false,...row};D.items.push(r);save();return r},
    async updItem(id,p){Object.assign(D.items.find(x=>x.id===id)||{},p);save()},
    async delItem(id){D.items=D.items.filter(x=>x.id!==id);D.photos=D.photos.filter(x=>x.item_id!==id);save()},
    async addPhoto(tripId,itemId,blob,by){const p={id:uuid(),trip_id:tripId,item_id:itemId,path:uuid(),by_name:by,caption:'',user_id:uid,created_at:new Date().toISOString()};
      const d=await db;if(d)d.transaction('p','readwrite').objectStore('p').put(blob,p.path);D.photos.push(p);save();return p},
    async updPhoto(id,p){Object.assign(D.photos.find(x=>x.id===id)||{},p);save()},
    async delPhoto(p){D.photos=D.photos.filter(x=>x.id!==p.id);save();const d=await db;if(d)d.transaction('p','readwrite').objectStore('p').delete(p.path)},
    async urls(ps){const d=await db;await Promise.all(ps.filter(p=>!pics[p.path]).map(p=>new Promise(res=>{if(!d)return res();const q=d.transaction('p').objectStore('p').get(p.path);q.onsuccess=()=>{if(q.result)pics[p.path]=URL.createObjectURL(q.result);res()};q.onerror=res})));return pics},
    keep(path,url){pics[path]=url},
    sub(){return()=>{}},
    async leave(id){D.members=D.members.filter(x=>!(x.trip_id===id&&x.user_id===uid));save()},
    async delTrip(id){D.trips=D.trips.filter(x=>x.id!==id);D.items=D.items.filter(x=>x.trip_id!==id);D.photos=D.photos.filter(x=>x.trip_id!==id);D.members=D.members.filter(x=>x.trip_id!==id);save()}
  };
}
const API=cfg.supabaseUrl&&cfg.supabaseKey&&window.supabase?supa():local();

/* ================= 狀態 ================= */
let T=null,I=[],P=[],M=[],URLS={},unsub=null,busy=false,pending=false;
const mine=()=>store.get('tt.mine',[]);
const remember=(t,me)=>{const L=mine().filter(x=>x.id!==t.id);L.unshift({id:t.id,code:t.code,name:t.name,note:t.invite_note||'',me});store.set('tt.mine',L.slice(0,20))};
const forget=id=>store.set('tt.mine',mine().filter(x=>x.id!==id));
const myName=()=>M.find(m=>m.user_id===API.uid())?.name||(mine().find(x=>x.id===T?.id)||{}).me||'我';
const isOwner=()=>T&&T.owner===API.uid();
const byDay=d=>I.filter(i=>i.day===d).sort((a,b)=>a.sort-b.sort);
const photosOf=it=>P.filter(p=>p.item_id===it.id);
const isLit=it=>it.kind==='spot'?photosOf(it).length>0:!!it.done;
const dateOf=d=>{if(!T.start_date)return '';const [y,m,dd]=T.start_date.split('-').map(Number);const x=new Date(y,m-1,dd+d-1);return `${x.getMonth()+1}/${x.getDate()}（${WEEK[x.getDay()]}）`};
const hm=v=>{const n=String(v).replace(/\D/g,'');if(!n)return '';let h,m;if(n.length<=2){h=+n;m=0}else{h=+n.slice(0,-2);m=+n.slice(-2)}return String(Math.min(23,h)).padStart(2,'0')+':'+String(Math.min(59,m)).padStart(2,'0')};
const errText=e=>{const m=String(e?.message||e);if(/NO_TRIP/.test(m))return '找不到這個邀請碼，再確認一次？';if(/LOCKED/.test(m))return '這趟旅行已經鎖住了，請主揪先打開。';if(/anonymous/i.test(m))return '還沒開啟「匿名登入」，請照上架步驟到 Supabase 打開。';if(/Failed to fetch|NetworkError|network/i.test(m))return '網路好像斷了，等一下再試。';return '出了點問題：'+m.slice(0,80)};

/* ================= 小工具 ================= */
let toastT;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2800)};
const openPop=id=>$(id).classList.add('on'),closePop=id=>$(id).classList.remove('on');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('.pop').classList.remove('on'));
const pop=(big,txt)=>{$('#mascot2').innerHTML=animalSvg(T&&T.hero||'rabbit');$('#popBig').textContent=big;$('#popT').textContent=txt;openPop('#pop');$('#popOk').focus()};
$('#popOk').onclick=()=>closePop('#pop');
let askFn=null;const ask=(t,fn)=>{$('#askT').textContent=t;askFn=fn;openPop('#ask')};
$('#askNo').onclick=()=>closePop('#ask');$('#askYes').onclick=()=>{closePop('#ask');askFn&&askFn()};
const shrink=(f,max=1280)=>new Promise((res,rej)=>{const u=URL.createObjectURL(f);const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res({blob:b,url:URL.createObjectURL(b)}):rej(),'image/jpeg',.78)};im.onerror=()=>{URL.revokeObjectURL(u);rej()};im.src=u});
const sparkle=(cx,cy)=>{if(calm)return;const cols=['#FBC02C','#FE9A5C','#A1B191','#9cc3d6','#f3a6a0'];for(let i=0;i<16;i++){const e=document.createElement('i');e.className='spk';e.style.left=cx-5+'px';e.style.top=cy-5+'px';e.style.background=cols[i%5];document.body.appendChild(e);
  const a=Math.random()*Math.PI*2,r=40+Math.random()*50;e.animate([{transform:'translate(0,0) scale(.3)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1)`,opacity:0}],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>e.remove()}};

/* ================= 歡迎畫面 ================= */
const daysOpts=(n,sel)=>Array.from({length:n},(_,i)=>`<option value="${i+1}" ${sel===i+1?'selected':''}>${i+1} 天</option>`).join('');
const getJoinWho=()=>$('#jWho').value.trim(),getNewWho=()=>$('#nWho').value.trim();
function showWelcome(prefill){
  if(unsub){unsub();unsub=null}T=null;
  $('#app').hidden=true;$('#welcome').hidden=false;$('#book').hidden=true;$('#homeBtn').hidden=true;
  const demo={days:1,starts:{1:{time:'08:00'}},items:[{id:'h1',kind:'spot',name:'海生館',day:1,type:'museum',lit:true},{id:'h2',kind:'meal',name:'小吃店',day:1,type:'snack',lit:true,food:'麵'}]};
  const hv=town(demo,{minW:420,idp:'h-'});$('#heroSvg').setAttribute('viewBox',`0 0 ${hv.W} ${Art.H}`);$('#heroSvg').innerHTML=hv.svg;
  const L=mine();$('#myTrips').innerHTML=L.length?'<h2 style="font-size:18px;margin:10px 2px 0">我的旅行</h2>'+L.map(t=>`<button class="trip" data-open="${esc(t.id)}"><div><b>${esc(t.name)}</b><span>${t.note?esc(t.note)+'・':''}我是${esc(t.me)}・邀請碼 ${esc(t.code)}</span></div><span>打開 →</span></button>`).join(''):'';
  helloName();
  $('#wtabs [data-w="mine"]').hidden=$('#w-mine').hidden=!mine().length;
  setTimeout(()=>goW(prefill?'join':mine().length?'mine':'new',true),30);
  $('#nDays').innerHTML=daysOpts(14,2);if(!$('#nHero').children.length)heroPick($('#nHero'),'rabbit');
  const hv2=town(demo,{minW:420,idp:'h-',hero:heroOf($('#nHero')),heroX:296});$('#heroSvg').innerHTML=hv2.svg;$('#mascot1').innerHTML=animalSvg(heroOf($('#nHero')));
  const last=store.get('tt.lastMe','');if(last){if(!$('#jWho').value)$('#jWho').value=last;if(!$('#nWho').value)$('#nWho').value=last}
  $('#jPre').hidden=!prefill;if(prefill){$('#jCode').value=prefill;setTimeout(()=>{if(!$('#jWho').value)$('#jWho').focus({preventScroll:true})},400)}
  $('#modeNote').textContent=API.demo?'現在是試玩模式：資料只存在這支手機，邀請碼只能在同一支手機用。上架並接好資料庫之後，全家就能一起用。':'';
}
$('#myTrips').onclick=e=>{const b=e.target.closest('[data-open]');if(b)openTrip(b.dataset.open)};
$('#joinForm').onsubmit=async e=>{e.preventDefault();const c=$('#jCode').value.trim().toUpperCase(),me=getJoinWho();$('#jErr').textContent='';
  if(!me){$('#jErr').textContent='寫一下你是誰，例如：阿公';$('#jWho').focus();return}store.set('tt.lastMe',me);
  const b=e.submitter||$('#joinForm button[type=submit]');b.disabled=true;
  try{const t=await API.join(c,me);remember(t,me);history.replaceState(null,'',location.pathname);await openTrip(t.id)}catch(err){$('#jErr').textContent=errText(err)}finally{b.disabled=false}};
const goW=(k,instant)=>{const p=$('#w-'+k),c=$('#wcar');if(!p)return;c.scrollTo({left:p.offsetLeft-c.offsetLeft,behavior:instant||calm?'auto':'smooth'});markW(k)};
const markW=k=>document.querySelectorAll('#wtabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.w===k));
$('#wtabs').onclick=e=>{const b=e.target.closest('[data-w]');if(b)goW(b.dataset.w)};
$('#wcar').addEventListener('scroll',()=>{const c=$('#wcar'),i=Math.round(c.scrollLeft/c.clientWidth);const ks=['new','join','mine'];markW(ks[Math.min(2,i)])},{passive:true});
const helloName=()=>{const n=$('#nName').value.trim();$('#helloT').textContent=n?`讓我們來一趟${n}！`:'歡迎來到冒險小鎮！'};
$('#nName').addEventListener('input',helloName);
$('#newForm').onsubmit=async e=>{e.preventDefault();const me=getNewWho();$('#nErr').textContent='';if(!me){$('#nErr').textContent='寫一下你是誰，例如：媽媽';$('#nWho').focus();return}store.set('tt.lastMe',me);
  const b=$('#newForm button[type=submit]');b.disabled=true;
  try{const t=await API.create($('#nName').value.trim(),+$('#nDays').value,$('#nStart').value,me);const hk=heroOf($('#nHero'));try{await API.updTrip(t.id,{hero:hk})}catch(e){}remember(t,me);$('#nName').value='';$('#nStart').value='';if(await openTrip(t.id)!==false)openInvite()}catch(err){$('#nErr').textContent=errText(err)}finally{b.disabled=false}};

/* ================= 打開旅行 ================= */
async function openTrip(id){
  try{await reload(id)}catch(e){if(/NOT_MEMBER/.test(String(e.message))){forget(id);toast('你已經不在這趟旅行裡了');showWelcome()}else toast(errText(e));return false}
  store.set('tt.cur',id);$('#welcome').hidden=true;$('#app').hidden=false;$('#homeBtn').hidden=false;tab('trip');window.scrollTo(0,0);
  if(unsub)unsub();let tm;unsub=API.sub(id,()=>{clearTimeout(tm);tm=setTimeout(()=>refresh(),500)});
  renderAll();
}
async function reload(id){const d=await API.load(id||T.id);T=d.trip;M=d.members;I=d.items;P=d.photos;T.tasks=T.tasks||[];T.starts=T.starts||{};T.checklist=Array.isArray(T.checklist)?T.checklist:[];URLS=await API.urls(P);remember(T,myName())}
async function refresh(){if(!T)return;if(busy){pending=true;return}
  try{await reload();setSync(true);renderAll()}catch(e){if(/NOT_MEMBER/.test(String(e.message))){forget(T.id);showWelcome();toast('這趟旅行已經被刪除，或你已退出')}else setSync(false)}}
const setSync=ok=>{$('#sync').textContent=ok?'已同步':'離線中，連上網會再同步'};
addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden&&!API.demo)refresh()},30000);
const run=async(fn)=>{try{await fn();setSync(true)}catch(e){toast(errText(e));refresh()}};

/* ================= 畫面 ================= */
const townData=()=>({days:T.days,starts:Object.fromEntries(Array.from({length:T.days},(_,i)=>[i+1,{...(T.starts[i+1]||{}),place:startPlace(i+1).place}])),items:[...Array(T.days)].flatMap((_,k)=>byDay(k+1)).map(it=>{const ps=photosOf(it);return{...it,lit:isLit(it),cover:ps[0]?URLS[ps[0].path]:''}})});
let heroX=null,lastTown=null;
const heroTarget=()=>{const L=[...Array(T.days)].flatMap((_,k)=>byDay(k+1)).filter(isLit);const last=L[L.length-1];return last&&lastTown.spot[last.id]!=null?lastTown.spot[last.id]:lastTown.start[1]};
const placeHero=x=>{const h=$('#hero');if(h)h.setAttribute('transform',`translate(${x} ${Art.HY})`)};
function drawTown(fade){const box=$('#town'),svg=$('#townSvg');const r=town(townData(),{fade,minW:box.clientWidth||360,hero:T.hero||'rabbit',heroX:busy?heroX:null});lastTown=r;svg.setAttribute('viewBox',`0 0 ${r.W} ${Art.H}`);svg.style.width=r.W+'px';svg.innerHTML=r.svg;
  if(!busy){heroX=heroTarget();placeHero(heroX)}
  if(fade)requestAnimationFrame(()=>requestAnimationFrame(()=>{const g=svg.querySelector(`.bld[data-id="${CSS.escape(fade)}"]`);if(!g)return;g.querySelectorAll('.col').forEach(x=>x.style.opacity=1);g.querySelector('.sk').style.opacity=0}));
  $('#score').innerHTML=`<i></i><span>亮了 ${I.filter(isLit).length} / ${I.length}</span>`}
const mv=it=>`<div class="mv"><button data-up1="${esc(it.id)}" aria-label="往前移">▲</button><button data-dn1="${esc(it.id)}" aria-label="往後移">▼</button></div>`;
const extras=it=>`<div class="tags"><span class="tag">${it.kind==='meal'?'用餐':isStay(it)?'住宿':'景點'}</span>${isLit(it)?'<span class="tag on">已點亮</span>':''}${mapLink(it.name)}</div><input class="note" data-note="${esc(it.id)}" value="${esc(it.note||'')}" maxlength="60" placeholder="補充說明：例如 需提前預約、記得帶換洗衣物" aria-label="${esc(it.name)}的備註">`;
const photoStrip=it=>{const ps=photosOf(it);return ps.length?`<div class="strip">${ps.map(p=>`<button data-view="${esc(p.id)}"><img src="${esc(URLS[p.path]||'')}" alt="${esc(p.by_name)}拍的照片" loading="lazy">${esc(p.by_name)}</button>`).join('')}</div>`:''};
function cardSpot(it){const ps=photosOf(it),c=ps[0];
  return `<div class="head"><div class="thumb">${c&&URLS[c.path]?`<img src="${esc(URLS[c.path])}" alt="">`:icon(it.type,'spot')}</div>
    <div><h3>${esc(it.name)}</h3><div class="meta">${esc(NAMES[it.type]||'景點')}・<b>${esc(it.dur)}</b></div><div class="meta">${ps.length?`${ps.length} 張照片`:isStay(it)?'今晚住這裡，拍一張房間或窗外':'可以讓孩子自己決定拍什麼'}</div></div>${mv(it)}</div>${extras(it)}
    ${ps.length?`<div class="strip">${ps.map(p=>`<button data-view="${esc(p.id)}"><img src="${esc(URLS[p.path]||'')}" alt="${esc(p.by_name)}拍的照片" loading="lazy">${esc(p.by_name)}</button>`).join('')}</div>`:''}
    <div class="acts"><label class="up" data-upl="${esc(it.id)}">${ps.length?'再加一張':'上傳照片'}<input type="file" accept="image/*" multiple data-up="${esc(it.id)}"></label><button class="ghost" data-del="${esc(it.id)}" style="flex:0 0 72px">刪除</button></div>`}
function cardMeal(it){const tk=it.tasks||[];
  return `<div class="head"><div class="thumb">${it.done?foodPic(it.food,'fimg'):icon(it.type,'meal')}</div>
    <div><h3>${esc(it.meal||'')}・${esc(it.name)}</h3><div class="meta">${esc(NAMES[it.type]||'')}・<b>${esc(it.dur)}</b></div></div>${mv(it)}</div>${extras(it)}
    ${photoStrip(it)}<label class="up up2" data-upl="${esc(it.id)}">${photosOf(it).length?'再加一張照片':'放一張這餐的照片'}<input type="file" accept="image/*" multiple data-up="${esc(it.id)}"></label>
    <label class="atel">吃了什麼<input class="ate" data-ate="${esc(it.id)}" value="${esc(it.ate||'')}" maxlength="30" placeholder="例如：牛肉麵、滷肉飯、蛋花湯"></label>
    <p class="feedq">吃飽了，餵${esc((ANIMALS[T.hero]||ANIMALS.rabbit).name)}吃一個：</p>
    <div class="feed" aria-label="餵小夥伴吃什麼">${FOODS.map(f=>`<button aria-pressed="${it.food===f}" data-food="${f}" data-i="${esc(it.id)}"><img src="${foodSrc(f)}" alt="">${f}</button>`).join('')}</div>
    ${T.tasks.map((t,i)=>`<label class="task"><input type="checkbox" data-task="${i}" data-i="${esc(it.id)}" ${tk.includes(i)?'checked':''}>${esc(t)}</label>`).join('')}
    ${it.done&&it.done_by?`<p class="byline">${esc(it.done_by)}幫忙點亮的</p>`:''}
    <div class="acts"><button class="light${it.done?' done':''}" data-light="${esc(it.id)}" ${!it.done&&!tk.length?'disabled':''}>${it.done?'已點亮 ✓':'點亮這一餐'}</button><button class="ghost" data-del="${esc(it.id)}" style="flex:0 0 72px">刪除</button></div>`}
let curDay=1;
const period=t=>{if(!t)return '';const h=+t.slice(0,2);return h<5?'深夜':h<11?'早上':h<14?'中午':h<17?'下午':h<19?'傍晚':'晚上'};
const mapLink=n=>`<a class="maplink" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(n)}" target="_blank" rel="noopener">Google 地圖 ↗</a>`;
const gmDir=(a,b,via=[])=>`https://www.google.com/maps/dir/?api=1${a?`&origin=${encodeURIComponent(a)}`:''}&destination=${encodeURIComponent(b)}${via.length?`&waypoints=${encodeURIComponent(via.join('|'))}`:''}&travelmode=driving`;
const CAR=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2h3v-2M16 16v2h3v-2M5 11h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="13.5" r="1" fill="currentColor"/><circle cx="16" cy="13.5" r="1" fill="currentColor"/></svg>`;
function drawDays(){
  if(curDay>T.days)curDay=T.days;
  $('#dayChips').innerHTML=`<button class="dchip all" data-day="0"><b>總覽</b><span>${T.days} 天</span></button>`+Array.from({length:T.days},(_,i)=>{const d=i+1,st=T.starts[d]||{};return `<button class="dchip" data-day="${d}"><b>第${d}天</b><span>${esc(dateOf(d)||st.title||'')}</span></button>`}).join('');
  let o='';for(let d=1;d<=T.days;d++){const st=T.starts[d]||{},sp=startPlace(d),L=byDay(d);
    const names=L.filter(i=>!isStay(i)||i===L[L.length-1]).map(i=>i.name);
    const allRoute=L.length?gmDir(sp.place,names[names.length-1]||L[L.length-1].name,names.slice(0,-1)):'';
    o+=`<div class="daycard" id="day-${d}"><div class="dayhead"><div class="dtop"><h3>第${d}天<span>｜</span><input data-dtitle="${d}" value="${esc(st.title||'')}" maxlength="16" placeholder="這天的主題" aria-label="第${d}天主題"></h3></div>
      <div class="drow"><p class="ddate">${dateOf(d)}</p><span class="dgo">出發時間 <input class="tm" inputmode="numeric" maxlength="5" placeholder="--:--" value="${esc(st.time||'')}" data-st="${d}" aria-label="第${d}天出發時間"></span></div>
      <input class="dnote" data-dnote="${d}" value="${esc(st.note||'')}" maxlength="40" placeholder="補充說明（例：需提前預約、記得帶換洗衣物）" aria-label="第${d}天補充說明">
      ${allRoute?`<a class="maplink route" href="${allRoute}" target="_blank" rel="noopener">${CAR}這天的整天路線 ↗</a>`:''}</div><div class="line">
    <div class="node start"><div class="when"><span class="per">出發</span></div><span class="dot"></span><div class="card"><b>出發</b>${sp.auto?`<span class="auto">從 ${esc(sp.place)} 出發<small>第 ${d-1} 天住的地方</small></span>`:`<input value="${esc(sp.place)}" data-sp="${d}" placeholder="從哪裡出發" maxlength="14" aria-label="第${d}天從哪裡出發">`}</div></div>`;
    let prev=sp.place;
    L.forEach(it=>{
      o+=`<div class="hop"><span></span><span class="dot2"></span><a class="hoplink" ${prev?`href="${gmDir(prev,it.name)}" target="_blank" rel="noopener"`:`href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(it.name)}" target="_blank" rel="noopener"`}>${CAR}<span>${prev?'看路線':'在地圖上看'}</span></a></div>`;
      o+=`<div class="node ${it.kind}${isLit(it)?' lit':''}" data-card="${esc(it.id)}"><div class="when"><span class="per">${period(it.time)||'時間'}</span><input class="tm" inputmode="numeric" maxlength="5" placeholder="--:--" value="${esc(it.time||'')}" data-time="${esc(it.id)}" aria-label="${esc(it.name)}的時間"></div><span class="dot"></span><div class="card">${it.kind==='meal'?cardMeal(it):cardSpot(it)}</div></div>`;
      prev=it.name});
    if(!L.length&&!canEdit())o+=`<p class="tip" style="margin-left:88px">這天還沒有安排。</p>`;
    o+='</div>';
    if(canEdit())o+=`<button class="addhere" data-addday="${d}"><b>＋</b>景點／用餐／住宿</button>`;
    o+=(d===T.days?`<button class="bookbtn" data-book="1">看回憶書・播放這趟旅程</button>`:'')+'</div>'}
  const keep=document.activeElement&&document.activeElement.closest('#days')?document.activeElement.dataset:null;
  $('#days').innerHTML=o;
  if(keep){const key=['sp','st','time','dtitle','dnote','note','ate'].find(k=>keep[k]);if(key){const el=$(`#days [data-${key}="${CSS.escape(keep[key])}"]`);el&&el.focus()}}
  const fd=$('#fDay');fd.innerHTML=Array.from({length:T.days},(_,i)=>`<option value="${i+1}">第 ${i+1} 天 ${dateOf(i+1)}</option>`).join('');fd.value=String(curDay||1);
  markDayTab();drawAddList();
}
function drawAddList(){const box=$('#addList');if(!box||alDrag)return;const any=I.length;
  $('#aCount').textContent=any?` ${any}`:'';box.innerHTML=any?'<p class="alhint">按住左邊的 ☰ 上下拖曳換順序，也可以拖到別天</p>'+Array.from({length:T.days},(_,i)=>{const d=i+1,L=byDay(d);return `<div class="alday"><b>第${d}天 <small>${dateOf(d)}</small></b><ol data-alday="${d}">${L.map(it=>`<li data-al="${esc(it.id)}"><span class="algrip" aria-label="拖曳換順序">☰</span><span class="altm">${esc(it.time||'--:--')}</span><span class="altag">${it.kind==='meal'?'用餐':isStay(it)?'住宿':'景點'}</span><span class="alnm">${esc(it.name)}</span><button type="button" class="alx" data-aldel="${esc(it.id)}" aria-label="刪除${esc(it.name)}">×</button></li>`).join('')}</ol></div>`}).join(''):'<p class="tip">還沒有加任何一站，往左滑回去新增。</p>';
  $('#addDone').hidden=!any}
/* 已排好的行程：拖曳換順序、叉叉刪除 */
let alDrag=null;
$('#addList').addEventListener('click',e=>{const b=e.target.closest('[data-aldel]');if(b)delItem(findI(b.dataset.aldel))});
$('#addList').addEventListener('pointerdown',e=>{const g=e.target.closest('.algrip');if(!g||!canEdit())return;e.preventDefault();
  const li=g.closest('li');alDrag={li,id:li.dataset.al,y:e.clientY,raf:0};li.classList.add('drag');document.body.classList.add('aldragging');
  try{g.setPointerCapture(e.pointerId)}catch(_){}});
addEventListener('pointermove',e=>{if(!alDrag)return;e.preventDefault();const {li}=alDrag;alDrag.y=e.clientY;
  li.style.pointerEvents='none';const under=document.elementFromPoint(e.clientX,e.clientY);li.style.pointerEvents='';
  const tli=under&&under.closest('#addList li'),tol=under&&(under.closest('#addList ol')||(under.closest('.alday')&&under.closest('.alday').querySelector('ol')));
  if(tli&&tli!==li){const r=tli.getBoundingClientRect();tli.parentNode.insertBefore(li,e.clientY<r.top+r.height/2?tli:tli.nextSibling)}
  else if(tol&&!tli&&li.parentNode!==tol){const kids=[...tol.children],r=tol.getBoundingClientRect();tol.insertBefore(li,e.clientY<r.top+r.height/2?kids[0]||null:null)}
  if(!alDrag.raf){const step=()=>{if(!alDrag){return}const y=alDrag.y,h=innerHeight;const v=y<120?-10:y>h-80?10:0;if(v)scrollBy(0,v);alDrag.raf=requestAnimationFrame(step)};alDrag.raf=requestAnimationFrame(step)}},{passive:false});
const alDrop=()=>{if(!alDrag)return;const {li,raf}=alDrag;cancelAnimationFrame(raf);li.classList.remove('drag');document.body.classList.remove('aldragging');alDrag=null;
  const ch=new Set();
  document.querySelectorAll('#addList ol[data-alday]').forEach(ol=>{const d=+ol.dataset.alday,ids=[...ol.children].map(x=>x.dataset.al),its=ids.map(findI).filter(Boolean);
    const before=byDay(d);const sameSet=before.length===its.length&&before.every(x=>its.includes(x));
    const times=its.map(x=>x.time).filter(Boolean).sort();
    its.forEach((it,k)=>{let c=false;if(it.day!==d){it.day=d;c=true}if(it.sort!==k){it.sort=k;c=true}
      const nt=k<times.length?times[k]:'';if((it.time||'')!==nt){it.time=nt;c=true}if(c)ch.add(it)})});
  if(!ch.size)return;renderAll();
  const mv=$(`#addList [data-al="${CSS.escape(li.dataset.al)}"]`);mv&&mv.classList.add('new');
  run(async()=>{for(const it of ch)await API.updItem(it.id,{day:it.day,sort:it.sort,time:it.time})})};
addEventListener('pointerup',alDrop);addEventListener('pointercancel',alDrop);
/* 日期列：點了跳到那一天，往下滑時自動標示 */
function markDayTab(){const bar=$('#dayChips');if(!bar)return;const top=bar.getBoundingClientRect().bottom+8;let cur=0;
  for(let d=1;d<=T.days;d++){const el=$('#day-'+d);if(el&&el.getBoundingClientRect().top<=top+40)cur=d}
  if($('#p-trip').getBoundingClientRect().top>top)cur=0;
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-6){for(let d=T.days;d>=1;d--){const el=$('#day-'+d);if(el&&el.getBoundingClientRect().top<innerHeight*.7){cur=Math.max(cur,d);break}}}
  bar.querySelectorAll('.dchip').forEach(b=>{const on=+b.dataset.day===cur;b.setAttribute('aria-pressed',on);if(on)b.scrollIntoView({block:'nearest',inline:'nearest'})})}
addEventListener('scroll',()=>{if(T&&page==='main')markDayTab()},{passive:true});
function drawSet(){
  if(document.activeElement!==$('#tripName'))$('#tripName').value=T.name;
  $('#sDays').innerHTML=daysOpts(14,T.days);$('#sStart').value=T.start_date||'';
  $('#members').innerHTML=M.map(m=>`<li>${esc(m.name)}${m.user_id===T.owner?'<em>主揪</em>':''}${m.user_id===API.uid()?'<em>我</em>':''}</li>`).join('');
  if(document.activeElement!==$('#sMe'))$('#sMe').value=myName();
  if(!document.activeElement||!document.activeElement.closest('#tlist'))$('#tlist').innerHTML=T.tasks.map((t,i)=>`<div><input value="${esc(t)}" data-tedit="${i}" maxlength="18" aria-label="小任務 ${i+1}"><button class="ghost" data-tdel="${i}" aria-label="刪除這項">刪</button></div>`).join('');
  $('#ownerBox').hidden=!isOwner();
  $('#sCode').textContent=T.code;if(document.activeElement!==$('#sNote'))$('#sNote').value=T.invite_note||'';$('#sNote').readOnly=!isOwner();$('#sShare').hidden=!navigator.share;
  {const L=mine().filter(t=>t.id!==T.id);$('#otherTrips').innerHTML=L.length?L.map(t=>`<button class="trip" data-open="${esc(t.id)}"><div><b>${esc(t.name)}</b><span>${t.note?esc(t.note)+'・':''}邀請碼 ${esc(t.code)}</span></div><span>打開 →</span></button>`).join(''):'<p class="tip">目前只有這一趟旅行。</p>'}{const m=T.edit_mode||'all';document.querySelectorAll('#sEdit input').forEach(r=>r.checked=r.value===m);$('#sEditTip').textContent=(m==='owner'?'其他家人不能新增、刪除、排順序、改時間；':m==='auto'?(T.start_date?`${T.start_date.slice(5).replace('-','/')} 出發前大家都能一起排，出發當天起只有你能改；`:'還沒填出發日期，所以目前大家都能改；填了日期後，出發當天起只有你能改；'):'大家都能新增和修改行程；')+'上傳照片、寫備註、打吃了什麼、點亮用餐、出發前清單，大家一直都能用。'}$('#sLock').checked=!!T.locked;$('#leave').hidden=isOwner();
}
function drawFood(){}
function foodPage(){const ms=[...Array(T.days)].flatMap((_,k)=>byDay(k+1)).filter(i=>i.kind==='meal');if(!ms.length)return '';const done=ms.filter(m=>m.done);
  const cnt={};ms.forEach(m=>{(m.ate||'').split(/[、,，\s]+/).map(x=>x.trim()).filter(Boolean).forEach(f=>cnt[f]=(cnt[f]||0)+1)});
  const fk=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]);
  return `<article class="page foodp"><h3 class="dt">這趟吃了什麼</h3><p class="sub">好好吃飯完成 ${ms.reduce((s,m)=>s+(m.tasks||[]).filter(i=>T.tasks[i]).length,0)} 個小挑戰</p><div class="box"><h3>吃了什麼</h3><div class="fchips">${fk.length?fk.map(f=>`<span class="fchip">${esc(f)}${cnt[f]>1?`<em>×${cnt[f]}</em>`:''}</span>`).join(''):'<p class="tip">在每一餐打上吃了什麼，就會出現在這裡。</p>'}</div>
    <h3 style="margin-top:14px">去了哪裡吃</h3><ul class="mlist">${ms.map(m=>`<li class="${m.done?'on':''}"><b>第${m.day}天・${esc(m.meal||'')}</b>${esc(m.name)}${m.ate?`<span>${esc(m.ate)}</span>`:''}${m.done&&m.food&&foodSrc(m.food)?`<img class="fed" src="${foodSrc(m.food)}" alt="餵了${esc(m.food)}">`:''}</li>`).join('')}</ul></div></article>`}
const SUGGEST=['健保卡、證件','孩子的水壺和餐具','換洗衣物','防曬、防蚊液','常備藥、退燒藥','行動電源、充電線','孩子的安撫小物','濕紙巾、塑膠袋'];
function drawCheck(){const L=T.checklist||[];const n=L.filter(x=>x.done).length;
  $('#ckCount').textContent=L.length?`已完成 ${n} / ${L.length}`:'還沒有清單';
  $('#ckList').innerHTML=L.length?L.map((x,i)=>`<div class="ck${x.done?' done':''}"><label><input type="checkbox" data-ck="${i}" ${x.done?'checked':''}><span>${esc(x.t)}</span></label>${x.by&&x.done?`<em>${esc(x.by)}</em>`:''}<button class="x" data-ckdel="${i}" aria-label="刪除這項">×</button></div>`).join(''):`<button class="ghost wide" id="ckSuggest">一鍵加入常用的出門清單</button>`}
function saveCheck(){drawCheck();run(()=>API.updTrip(T.id,{checklist:T.checklist}))}
$('#ckList').addEventListener('change',e=>{const i=e.target.dataset.ck;if(i===undefined)return;const x=T.checklist[+i];x.done=e.target.checked;x.by=x.done?myName():'';saveCheck()});
$('#ckList').addEventListener('click',e=>{if(e.target.id==='ckSuggest'){T.checklist=SUGGEST.map(t=>({t,done:false}));saveCheck();return}const i=e.target.dataset.ckdel;if(i!==undefined){T.checklist.splice(+i,1);saveCheck()}});
$('#ckForm').onsubmit=e=>{e.preventDefault();const v=$('#ckNew').value.trim();if(!v)return;T.checklist=[...(T.checklist||[]),{t:v,done:false}];$('#ckNew').value='';saveCheck()};
function renderAll(){applyPerm();drawTown();drawDays();drawSet();drawFood();drawCheck()}
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const started=()=>!!T.start_date&&today()>=T.start_date;
const canEdit=()=>{if(!T)return false;if(isOwner())return true;const m=T.edit_mode||'all';return m==='all'||(m==='auto'&&!started())};
let page='main';
function showPage(p){if(p==='plan'&&!canEdit())p='main';page=p;$('#pageMain').hidden=p!=='main';$('#pagePlan').hidden=p!=='plan';$('#secnav').classList.toggle('onplan',p==='plan')}
function applyPerm(){const ok=canEdit();$('#app').classList.toggle('ro',!ok);
  /* 不能改行程的人：清單和吃什麼搬到主頁最下面 */
  const host=ok?$('#pagePlan main'):$('#pageMain main');
  {const el=$('#p-check');if(el.parentNode!==host||host.lastElementChild!==el)host.appendChild(el)}if(!ok&&page==='plan'){showPage('main');toast('主揪把行程設成只有主揪能修改')}}
const tab=(t,go)=>{if(!go)return;if(t==='book'){openBook();return}
  if(t==='plan'){showPage('plan');window.scrollTo(0,0);return}
  if(t==='back'){showPage('main');window.scrollTo(0,0);return}
  showPage(['add','set'].includes(t)||(t==='check'&&canEdit())?'plan':'main');
  const el=$('#p-'+t);if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-(t==='town'?60:64),behavior:calm?'auto':'smooth'})};
$('#secnav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t,true)};
const secObs=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){const t=en.target.id.slice(2);document.querySelectorAll('#secnav button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.t===t));const cur=$(`#secnav [data-t="${t}"]`);cur&&cur.scrollIntoView({block:'nearest',inline:'center'})}})},{rootMargin:'-45% 0px -50% 0px'});
['town','trip','add','food','check','set'].forEach(t=>{const el=$('#p-'+t);el&&secObs.observe(el)});
$('#openAdd').onclick=()=>{$('#fDay').value=String(curDay);tab('add',true)};

/* ================= 點亮動畫 ================= */
/* 照片在那一站跳出來，同時房子亮起來 */
async function popPhoto(url,cx,cy,hold=1200,text=''){
  const img=document.createElement('figure');img.className='photopop'+(text?' cap':'');img.innerHTML=`<img src="${esc(url)}" alt="">`+(text?`<figcaption></figcaption>`:'');
  if(text)img.querySelector('figcaption').textContent=text;
  const t=Math.max(70,cy-56);Object.assign(img.style,{left:cx-56+'px',top:t+'px'});document.body.appendChild(img);
  await img.animate([{transform:'translateY(70px) scale(0) rotate(-12deg)',opacity:0},{transform:'translateY(-6px) scale(1.1) rotate(3deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:520,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'forwards'}).finished.catch(()=>{});
  await sleep(hold);
  await img.animate([{transform:'none',opacity:1},{transform:'translateY(70px) scale(.2)',opacity:0}],{duration:420,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
  img.remove();
}
/* 好幾個人的照片同時從房子飛出來 */
async function popMany(list,cx,cy,title,hold=1700){
  const n=list.length,w=n>2?92:112,gap=Math.min(w+12,(innerWidth-24)/n),els=[];
  const lab=document.createElement('div');lab.className='poplabel';lab.textContent=title;document.body.appendChild(lab);
  const top=Math.max(70,cy-w*.75);Object.assign(lab.style,{left:'50%',top:Math.max(8,top-44)+'px'});
  list.forEach((p,i)=>{const f=document.createElement('figure');f.className='photopop'+(p.text?' cap':'');f.style.width=w+12+'px';
    f.innerHTML=`<img src="${esc(p.url)}" alt="" style="width:${w}px;height:${w}px">`+(p.text?'<figcaption></figcaption>':'');if(p.text)f.querySelector('figcaption').textContent=p.text;
    const tx=Math.min(innerWidth-w-18,Math.max(6,innerWidth/2+(i-(n-1)/2)*gap-(w+12)/2));
    Object.assign(f.style,{left:tx+'px',top:top+'px'});document.body.appendChild(f);els.push(f);
    const dx=cx-(tx+(w+12)/2),dy=cy-(top+w/2);
    f.animate([{transform:`translate(${dx}px,${dy}px) scale(0)`,opacity:0},{transform:`translate(0,-8px) scale(1.06) rotate(${(i-(n-1)/2)*3}deg)`,opacity:1,offset:.7},{transform:`rotate(${(i-(n-1)/2)*2}deg)`,opacity:1}],{duration:560,delay:i*90,easing:'cubic-bezier(.3,1.3,.5,1)',fill:'both'})});
  lab.animate([{opacity:0},{opacity:1}],{duration:300,fill:'both'});
  await sleep(560+n*90+hold);
  await Promise.all(els.map((f,i)=>{const r=f.getBoundingClientRect();return f.animate([{opacity:1},{transform:`translate(${cx-(r.left+r.width/2)}px,${cy-(r.top+r.height/2)}px) scale(.15)`,opacity:0}],{duration:420,delay:i*50,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})}));
  els.forEach(f=>f.remove());lab.remove();
}
/* 主角把食物吃掉：出現、咬三口、吃光 */
async function eatAnim(url,heroEl){
  const h=heroEl||$('#hero');if(!h)return;const r=h.getBoundingClientRect();
  const img=document.createElement('img');img.className='foodfly';img.src=url;img.alt='';
  Object.assign(img.style,{left:r.right-22+'px',top:r.top+r.height*.4-44+'px'});document.body.appendChild(img);
  await img.animate([{transform:'translateY(-40px) scale(0)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.3,1.4,.5,1)',fill:'forwards'}).finished.catch(()=>{});
  await sleep(250);
  for(let k=1;k<=3;k++){
    h.classList.remove('chomp');void h.getBoundingClientRect();h.classList.add('chomp');
    const sc=1-k*.3;img.animate([{transform:`scale(${sc+.3})`},{transform:`scale(${sc}) rotate(${k%2?-8:8}deg)`}],{duration:240,fill:'forwards'});
    const fr=img.getBoundingClientRect();crumbs(fr.left+fr.width*.3,fr.top+fr.height*.5);
    await sleep(420)}
  img.remove();h.classList.remove('chomp');
}
const crumbs=(x,y)=>{if(calm)return;for(let i=0;i<5;i++){const e=document.createElement('i');e.className='spk';Object.assign(e.style,{left:x+'px',top:y+'px',width:'6px',height:'6px',background:['#f2c94c','#fff3d6','#e9a25a'][i%3]});document.body.appendChild(e);
  e.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${(Math.random()-.6)*40}px,${20+Math.random()*30}px)`,opacity:0}],{duration:500}).onfinish=()=>e.remove()}};
async function lightUp(id,url,apply,mode='photo'){
  busy=true;const tw=$('#town');
  try{
    window.scrollTo({top:Math.max(0,tw.getBoundingClientRect().top+scrollY-12),behavior:calm?'auto':'smooth'});
    if(heroX!=null)tw.scrollLeft=heroX-tw.clientWidth/2;
    await sleep(calm?0:550);
    if(lastTown.spot[id]!=null)await walkTo(lastTown.spot[id]);
    const b=tw.querySelector(`.bld[data-id="${CSS.escape(id)}"]`);
    if(!b||calm){apply();drawTown();drawDays();return}
    if(mode==='eat')await eatAnim(url);
    const r=b.getBoundingClientRect();
    apply();drawTown(id);sparkle(r.left+r.width/2,r.top+r.height/2);hop();
    if(mode==='photo')await popPhoto(url,r.left+r.width/2,r.top+r.height*.45);else await sleep(1400);
    drawDays();
  }finally{busy=false;if(pending){pending=false;refresh()}}
}

/* 主角走路 */
async function walkTo(x){const h=$('#hero'),tw=$('#town');if(!h||calm||heroX==null){heroX=x;placeHero(x);if(tw)tw.scrollLeft=x-tw.clientWidth/2;return}
  const x0=heroX,dist=Math.abs(x-x0);if(dist<2)return;const dur=Math.min(2800,Math.max(700,dist*5));h.classList.add('walking');h.classList.toggle('left',x<x0);const t0=performance.now();
  await new Promise(res=>{const step=now=>{const k=Math.min(1,(now-t0)/dur),e=k<.15?k*k/.3:k>.85?1-(1-k)*(1-k)/.3:(k-.075)/.85;heroX=x0+(x-x0)*Math.min(1,Math.max(0,e));placeHero(heroX);tw.scrollLeft=heroX-tw.clientWidth/2;if(k<1)requestAnimationFrame(step);else res()};requestAnimationFrame(step)});
  heroX=x;placeHero(x);h.classList.remove('walking','left')}
const hop=()=>{const h=$('#hero');if(!h||calm)return;h.classList.remove('hop');void h.getBoundingClientRect();h.classList.add('hop')};

/* ================= 時間線操作 ================= */
const findI=id=>I.find(x=>x.id===id);
$('#dayChips').onclick=e=>{const b=e.target.closest('[data-day]');if(!b)return;const d=+b.dataset.day;curDay=d||1;const el=d?$('#day-'+d):$('#p-trip');const off=$('#secnav').offsetHeight+$('#dayChips').offsetHeight+8;window.scrollTo({top:el.getBoundingClientRect().top+scrollY-off,behavior:calm?'auto':'smooth'})};
const days=$('#days');
days.addEventListener('change',async e=>{const ds=e.target.dataset;
  if(ds.up){const it=findI(ds.up),files=[...e.target.files];e.target.value='';if(!it||!files.length||busy)return;
    const lab=days.querySelector(`[data-upl="${CSS.escape(it.id)}"]`);lab&&lab.classList.add('busy');lab&&(lab.firstChild.textContent='上傳中…');
    const first=!photosOf(it).length;let got=[];
    try{for(const f of files.slice(0,10)){const s=await shrink(f);const p=await API.addPhoto(T.id,it.id,s.blob,myName());API.keep(p.path,s.url);URLS[p.path]=s.url;got.push({p,url:s.url})}}
    catch(err){toast(errText(err))}
    if(!got.length){drawDays();return}
    if(it.kind==='meal'){got.forEach(g=>P.push(g.p));drawDays();toast(`${got.length} 張照片放進 ${it.name} 了`);return}
    await lightUp(it.id,got[0].url,()=>{got.forEach(g=>P.push(g.p))});
    if(first)pop('完成了！',`${it.name} 住進小鎮了`);else toast(`${got.length} 張照片放進 ${it.name} 了`);return}
  if(ds.task!==undefined){const it=findI(ds.i),i=+ds.task;let tk=it.tasks||[];tk=e.target.checked?[...new Set([...tk,i])]:tk.filter(x=>x!==i);it.tasks=tk;const patch={tasks:tk};if(!tk.length&&it.done){it.done=false;patch.done=false;drawTown()}drawDays();run(()=>API.updItem(it.id,patch));return}
  if((ds.time||ds.st||ds.sp||ds.dtitle||ds.dnote)&&!canEdit()){drawDays();return}
  if(ds.time){const it=findI(ds.time);it.time=e.target.value=hm(e.target.value);drawTown();run(()=>API.updItem(it.id,{time:it.time}));return}
  if(ds.st){const s={...T.starts};s[ds.st]={...(s[ds.st]||{}),time:e.target.value=hm(e.target.value)};T.starts=s;drawTown();run(()=>API.updTrip(T.id,{starts:s}));return}
  if(ds.dtitle||ds.dnote){const d=ds.dtitle||ds.dnote,k=ds.dtitle?'title':'note',s={...T.starts};s[d]={...(s[d]||{}),[k]:e.target.value.trim()};T.starts=s;if(k==='title')run(()=>API.updTrip(T.id,{starts:s}));return}
  if(ds.ate){const it=findI(ds.ate);it.ate=e.target.value.trim();run(()=>API.updItem(it.id,{ate:it.ate}));return}
  if(ds.note){const it=findI(ds.note);it.note=e.target.value.trim();run(()=>API.updItem(it.id,{note:it.note}));return}
  if(ds.sp){const s={...T.starts};s[ds.sp]={...(s[ds.sp]||{}),place:e.target.value.trim()};T.starts=s;run(()=>API.updTrip(T.id,{starts:s}))}});
function delItem(it){if(!it||!canEdit())return;const n=photosOf(it).length;ask(`要把「${it.name}」從小鎮拿掉嗎？${n?`裡面 ${n} 張照片也會一起刪掉，每個人的畫面都會看不到。`:''}`,()=>{const ps=photosOf(it);I=I.filter(x=>x!==it);P=P.filter(p=>p.item_id!==it.id);renderAll();run(()=>API.delItem(it.id,ps))})}
days.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
  if(ds.book){openBook();return}
  if(ds.addday){if(!canEdit())return;curDay=+ds.addday;$('#fDay').value=ds.addday;tab('add',true);return}
  if(ds.view){openViewer(ds.view);return}
  if((ds.del||ds.up1||ds.dn1)&&!canEdit())return;
  if(ds.del){delItem(findI(ds.del));return}
  if(ds.food){const it=findI(ds.i);it.food=it.food===ds.food?'':ds.food;drawDays();if(it.done)drawTown();run(()=>API.updItem(it.id,{food:it.food}));return}
  if(ds.light){const it=findI(ds.light);if(busy)return;
    if(it.done){it.done=false;drawTown();drawDays();run(()=>API.updItem(it.id,{done:false}));return}
    const me=myName();run(()=>API.updItem(it.id,{done:true,done_by:me}));
    if(!it.food){it.food='飯';run(()=>API.updItem(it.id,{food:'飯'}))}
    await lightUp(it.id,bowlUrl(it.food),()=>{it.done=true;it.done_by=me},'eat');pop('完成了！',`${it.meal||''}吃得好棒，${it.name} 亮起來了`);return}
  if(ds.up1||ds.dn1){const it=findI(ds.up1||ds.dn1),up=!!ds.up1,L=byDay(it.day),i=L.indexOf(it);const ch=[];
    if(up&&i>0){const o=L[i-1];[it.sort,o.sort]=[o.sort,it.sort];ch.push(o)}
    else if(!up&&i<L.length-1){const o=L[i+1];[it.sort,o.sort]=[o.sort,it.sort];ch.push(o)}
    else if(up&&it.day>1){const N=byDay(it.day-1);it.day--;it.sort=N.length?N[N.length-1].sort+1:0}
    else if(!up&&it.day<T.days){const N=byDay(it.day+1);it.day++;it.sort=N.length?N[0].sort-1:0}
    else return;
    if(ch.length&&it.sort===ch[0].sort)it.sort+=up?-.5:.5;
    drawTown();drawDays();const f=$(`#days [data-card="${CSS.escape(it.id)}"] [data-${up?'up1':'dn1'}]`);f&&f.focus();
    run(async()=>{await API.updItem(it.id,{sort:it.sort,day:it.day});for(const o of ch)await API.updItem(o.id,{sort:o.sort})})}});
days.addEventListener('focusout',e=>{const d=e.target.dataset;if(d.sp||d.note||d.ate||d.dtitle||d.dnote)e.target.dispatchEvent(new Event('change',{bubbles:true}))});

/* 新增 */
const form=$('#addForm');
const goA=k=>{const p=$('#a-'+k),c=$('#acar');c.scrollTo({left:p.offsetLeft-c.offsetLeft,behavior:calm?'auto':'smooth'});markA(k)};
const markA=k=>document.querySelectorAll('#atabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.a===k));
$('#atabs').onclick=e=>{const b=e.target.closest('[data-a]');if(b)goA(b.dataset.a)};
$('#acar').addEventListener('scroll',()=>{const c=$('#acar');markA(Math.round(c.scrollLeft/c.clientWidth)?'list':'form')},{passive:true});
$('#addDone').onclick=()=>{showPage('main');tab('town',true)};
const typeGrid=k=>{const TT=k==='meal'?EATS:k==='stay'?STAYS:SPOTS;$('#fType').innerHTML=Object.entries(TT).map(([t,v],i)=>`<label><input type="radio" name="ty" value="${t}" ${i?'':'checked'}><img class="bimg" src="img/b-${t}-s.webp" alt="" loading="lazy">${v}</label>`).join('')};
const curKind=()=>form.querySelector('[name=kind]:checked').value;
form.addEventListener('change',e=>{if(e.target.name==='kind'){const k=curKind();form.classList.toggle('ismeal',k==='meal');typeGrid(k);$('#fName').placeholder=k==='meal'?'例如：阿嬤小吃':k==='stay'?'例如：海角民宿':'例如：海生館';$('#fDur').value=k==='meal'?'1 小時':k==='stay'?'過夜':'2 小時';if(k==='stay'&&!$('#fTime').value.trim())$('#fTime').value='16:00'}});
$('#fTime').addEventListener('change',e=>e.target.value=hm(e.target.value));
form.onsubmit=async e=>{e.preventDefault();const k=curKind()==='stay'?'spot':curKind(),ty=form.querySelector('[name=ty]:checked').value;let n=$('#fName').value.trim();
  if(!n){if(k==='meal'||STAYS[ty])n=NAMES[ty];else{$('#fName').focus();return}}
  const d=+$('#fDay').value,t=hm($('#fTime').value),L=byDay(d);
  let idx=t?L.findIndex(x=>x.time&&x.time>t):-1;if(idx<0)idx=L.length;
  const prev=L[idx-1],next=L[idx];const sort=prev&&next?(prev.sort+next.sort)/2:prev?prev.sort+1:next?next.sort-1:0;
  const row={trip_id:T.id,kind:k,name:n,day:d,time:t,dur:$('#fDur').value,type:ty,sort,...(k==='meal'?{meal:$('#fMeal').value}:{})};
  const btn=form.querySelector('[type=submit]');btn.disabled=true;
  try{const r=await API.addItem(row);I.push({tasks:[],food:'',done:false,note:'',...r});curDay=d;$('#fName').value='';drawTown();drawDays();setSync(true);
    toast(`第 ${d} 天加入「${n}」了，可以繼續加下一站`);const li=$(`#addList [data-al="${CSS.escape(r.id)}"]`);if(li)li.classList.add('new');
    if(t){const[hh,mm]=t.split(':').map(Number),dm={'30 分鐘':30,'1 小時':60,'2 小時':120,'3 小時':180,'半天':240}[row.dur];if(dm){const x=hh*60+mm+dm+30;if(x<24*60)$('#fTime').value=String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0')}}}
  catch(err){toast(errText(err))}finally{btn.disabled=false}};

/* 小鎮點房子 → 跳到那張卡 */
const goItem=g=>{showPage('main');const el=$(`#days [data-card="${CSS.escape(g.dataset.id)}"]`);el&&el.scrollIntoView({behavior:calm?'auto':'smooth',block:'center'})};
$('#townSvg').addEventListener('click',e=>{const g=e.target.closest('.bld');if(g)goItem(g)});
$('#townSvg').addEventListener('keydown',e=>{const g=e.target.closest('.bld');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();goItem(g)}});

/* ================= 看照片 ================= */
let vp=null;
function openViewer(id){vp=P.find(p=>p.id===id);if(!vp)return;const it=findI(vp.item_id);const mineP=vp.user_id===API.uid();
  $('#vImg').src=URLS[vp.path]||'';$('#vImg').alt=`${vp.by_name}在${it?.name||''}拍的照片`;$('#vBy').textContent=`${vp.by_name}拍的・${it?.name||''}`;
  $('#vCap').hidden=!mineP;$('#vCap').value=vp.caption||'';$('#vCapText').hidden=mineP||!vp.caption;$('#vCapText').textContent=vp.caption||'';
  $('#vDel').hidden=!(mineP||isOwner());openPop('#viewer')}
const closeViewer=()=>{if(vp&&!$('#vCap').hidden){const c=$('#vCap').value.trim();if(c!==(vp.caption||'')){vp.caption=c;const p=vp;run(()=>API.updPhoto(p.id,{caption:c}))}}closePop('#viewer');vp=null};
$('#vClose').onclick=closeViewer;
$('#vDel').onclick=()=>{const p=vp;closePop('#viewer');vp=null;ask(`刪掉${p.by_name}拍的這張照片嗎？每個人都會看不到。`,()=>{P=P.filter(x=>x.id!==p.id);renderAll();run(()=>API.delPhoto(p))})};

/* ================= 邀請 ================= */
const inviteLink=()=>location.origin+location.pathname+'?c='+T.code;
const inviteText=()=>`一起來冒險小鎮點亮「${T.name}」！\n${inviteLink()}\n邀請碼：${T.code}`;
function openInvite(){$('#invCode').textContent=T.code;$('#invLink').textContent=inviteLink();$('#invShare').hidden=!navigator.share;openPop('#invite')}
$('#btnInvite').onclick=openInvite;
$('#invShare').onclick=async()=>{try{await navigator.share({title:T.name,text:`一起來冒險小鎮點亮「${T.name}」！邀請碼 ${T.code}`,url:inviteLink()})}catch(e){}};
$('#invCopy').onclick=async()=>{try{await navigator.clipboard.writeText(`一起來冒險小鎮點亮「${T.name}」！\n${inviteLink()}\n邀請碼：${T.code}`);toast('連結複製好了，貼到家族群組吧')}catch(e){toast('複製失敗，請長按上面的連結自己複製')}};

/* ================= 設定 ================= */
$('#tripName').addEventListener('change',e=>{const v=e.target.value.trim()||'我們的旅行';T.name=v;remember(T,myName());run(()=>API.updTrip(T.id,{name:v}))});
$('#sDays').onchange=e=>{const n=+e.target.value;const moved=I.filter(i=>i.day>n);if(moved.length)toast(`第 ${n} 天之後的 ${moved.length} 站移到第 ${n} 天`);T.days=n;moved.forEach(i=>{i.day=n});renderAll();run(async()=>{await API.updTrip(T.id,{days:n});for(const i of moved)await API.updItem(i.id,{day:n})})};
$('#sStart').onchange=e=>{T.start_date=e.target.value||null;drawDays();run(()=>API.updTrip(T.id,{start_date:T.start_date}))};
$('#sMe').addEventListener('change',e=>{const v=e.target.value.trim();if(!v)return;const m=M.find(x=>x.user_id===API.uid());if(m)m.name=v;remember(T,v);drawSet();run(()=>API.setMe(T.id,v))});
let taskT;$('#tlist').addEventListener('input',e=>{const i=e.target.dataset.tedit;if(i===undefined)return;T.tasks[+i]=e.target.value;clearTimeout(taskT);taskT=setTimeout(()=>{drawDays();run(()=>API.updTrip(T.id,{tasks:T.tasks}))},600)});
$('#tlist').addEventListener('click',e=>{const i=e.target.dataset.tdel;if(i===undefined||T.tasks.length<=1)return;T.tasks.splice(+i,1);
  const ch=I.filter(x=>x.kind==='meal'&&(x.tasks||[]).some(t=>t>=+i));ch.forEach(m=>{m.tasks=m.tasks.filter(x=>x!==+i).map(x=>x>+i?x-1:x)});
  document.activeElement.blur();renderAll();run(async()=>{await API.updTrip(T.id,{tasks:T.tasks});for(const m of ch)await API.updItem(m.id,{tasks:m.tasks})})});
$('#addTask').onclick=()=>{if(T.tasks.length>=6)return;T.tasks.push('新的小任務');drawSet();drawDays();run(()=>API.updTrip(T.id,{tasks:T.tasks}))};
$('#sEdit').addEventListener('change',e=>{T.edit_mode=e.target.value;drawSet();toast(T.edit_mode==='owner'?'現在只有你能新增和修改行程':T.edit_mode==='auto'?'出發前大家都能改，出發後只有你能改':'現在大家都能新增和修改行程');run(()=>API.updTrip(T.id,{edit_mode:T.edit_mode}))});
$('#sLock').onchange=e=>{T.locked=e.target.checked;toast(T.locked?'鎖住了：新的人不能再用邀請碼加入':'打開了：拿到邀請碼的人可以加入');run(()=>API.updTrip(T.id,{locked:T.locked}))};
$('#delTrip').onclick=()=>ask(`確定要刪除「${T.name}」嗎？所有人的行程和 ${P.length} 張照片都會永久刪除，沒辦法復原。`,()=>{const id=T.id,ps=P;run(async()=>{await API.delTrip(id,ps);forget(id);showWelcome();toast('已刪除')})});
$('#leave').onclick=()=>ask('退出這趟旅行嗎？你上傳的照片會留著。之後要回來，需要再輸入邀請碼。',()=>{const id=T.id;run(async()=>{await API.leave(id);forget(id);showWelcome()})});
$('#otherTrips').onclick=e=>{const b=e.target.closest('[data-open]');if(b){showPage('main');openTrip(b.dataset.open)}};
$('#sNote').onchange=e=>{if(!isOwner())return;const v=e.target.value.trim();T.invite_note=v;remember(T,myName());run(()=>API.updTrip(T.id,{invite_note:v}))};
$('#sCopy').onclick=async()=>{const txt=inviteText();try{await navigator.clipboard.writeText(txt);toast('邀請已複製，貼到 LINE 給家人就好')}catch(e){prompt('複製這段文字',txt)}};
$('#sShare').onclick=()=>{navigator.share({title:T.name,text:`一起來冒險小鎮點亮「${T.name}」！邀請碼 ${T.code}`,url:inviteLink()}).catch(()=>{})};
$('#goHome').onclick=$('#homeBtn').onclick=()=>{store.set('tt.cur',null);showWelcome();window.scrollTo(0,0)};

/* ================= 回憶書 ================= */
function openBook(){
  const lit=I.filter(isLit).length,names=M.map(m=>m.name);
  const range=T.start_date?`${dateOf(1)}${T.days>1?' – '+dateOf(T.days):''}`:`${T.days} 天`;
  const tv=town(townData(),{minW:640,idp:'bk-',hero:T.hero||'rabbit',heroX});
  let o=`<article class="page cover"><p class="sub">我們的旅行回憶</p><h2>${esc(T.name)}</h2><p class="sub">${esc(range)}</p>
    <div class="ctown" id="bookTown"><svg viewBox="0 0 ${tv.W} ${Art.H}" style="width:${Math.round(tv.W*260/Art.H)}px" role="img" aria-label="點亮的小鎮">${tv.svg}</svg></div><button id="replay">▶ 播放旅程</button>
    <p>和 ${names.map(esc).join('、')} 一起</p></article>`;
  for(let d=1;d<=T.days;d++){const st=T.starts[d]||{};const L=byDay(d);
    o+=`<article class="page"><h2>第 ${d} 天</h2><p class="sub">${esc(dateOf(d))}${(()=>{const sp=startPlace(d);return sp.place||st.time?`・${esc(st.time||'')} 從${esc(sp.place||'')}出發`:''})()}</p>`;
    if(!L.length)o+='<p>這天自由活動。</p>';
    L.forEach(it=>{
      if(it.kind==='spot'){const ps=photosOf(it);
        o+=`<div class="ent"><div class="t">${esc(it.time||'')}</div><div><h4>${esc(it.name)}</h4>${ps.length?`<div class="gal">${ps.map((p,k)=>`<figure style="--rot:${[-1.5,1,-.5,1.5][k%4]}deg"><img src="${esc(URLS[p.path]||'')}" alt="${esc(p.by_name)}拍的照片"><figcaption>${p.caption?esc(p.caption):''}<b>${esc(p.by_name)}拍的</b></figcaption></figure>`).join('')}</div>`:'<p>這裡沒有留下照片。</p>'}</div></div>`}
      else{const did=(it.tasks||[]).map(i=>T.tasks[i]).filter(Boolean);
        o+=`<div class="ent"><div class="t">${esc(it.time||'')}</div><div><h4>${esc(it.meal||'')}・${esc(it.name)}</h4>${photosOf(it).length?`<div class="gal">${photosOf(it).map((p,k)=>`<figure style="--rot:${[-1.5,1,-.5,1.5][k%4]}deg"><img src="${esc(URLS[p.path]||'')}" alt="${esc(p.by_name)}拍的照片"><figcaption>${p.caption?esc(p.caption):''}<b>${esc(p.by_name)}拍的</b></figcaption></figure>`).join('')}</div>`:''}<div class="meal-ent">${it.done?foodPic(it.food):''}<div>${it.ate?`<p>吃了${esc(it.ate)}</p>`:''}${it.done&&it.food?`<p>吃飽餵${esc((ANIMALS[T.hero]||ANIMALS.rabbit).name)}吃了${esc(it.food)}</p>`:''}${it.done&&did.length?`<p>做到了：${did.map(esc).join('、')}</p>`:''}</div></div></div></div>`}});
    o+='</article>'}
  o+=foodPage();
  o+=`<article class="page endp"><p>這趟旅程我們一起去了</p><div class="big">${new Set(I.map(i=>i.name)).size} 個地方</div><p>謝謝 ${names.map(esc).join('、')}</p><p class="sub">${esc(T.name)}</p><a class="melink noprint" href="https://shutiao01.vercel.app/?utm_source=adventure_town&utm_medium=app&utm_content=book" target="_blank" rel="noopener">冒險小鎮由小羊製作・認識小羊 ↗</a></article>`;
  $('#bookPages').innerHTML=o;$('#book').hidden=false;$('#book').scrollTop=0;
}
$('#btnBook').onclick=openBook;
/* 回憶書：主角跑過每一站，照片跳出來、房子亮起來 */
let replaying=false;
$('#bookPages').addEventListener('click',e=>{if(e.target.id==='replay')replay()});
async function replay(){
  const box=$('#bookTown');if(!box||replaying)return;replaying=true;$('#replay').disabled=true;
  try{
    const data=townData(),lits=data.items.filter(i=>i.lit);
    const r=town({...data,items:data.items.map(i=>({...i,lit:false}))},{minW:640,idp:'bk-',hero:T.hero||'rabbit',heroX:null});
    const svg=box.querySelector('svg');svg.innerHTML=r.svg;const k=260/Art.H;
    const hero=svg.querySelector('#bk-hero');let hx=r.start[1];
    const place=x=>{hero.setAttribute('transform',`translate(${x} ${Art.HY})`);box.scrollLeft=x*k-box.clientWidth/2};
    place(hx);await sleep(500);
    for(const it of lits){
      const tx=r.spot[it.id];
      if(!calm){hero.classList.add('walking');const x0=hx,dur=Math.min(2200,Math.max(600,Math.abs(tx-x0)*4.5)),t0=performance.now();
        await new Promise(res=>{const step=now=>{const q=Math.min(1,(now-t0)/dur);hx=x0+(tx-x0)*q;place(hx);q<1?requestAnimationFrame(step):res()};requestAnimationFrame(step)});
        hero.classList.remove('walking')}else{hx=tx;place(hx)}
      const g=svg.querySelector(`.bld[data-id="${CSS.escape(it.id)}"]`);if(!g)continue;
      const br=g.getBoundingClientRect(),url=it.kind==='meal'?bowlUrl(it.food):it.cover;
      if(it.kind==='meal'&&!calm)await eatAnim(url,hero);
      g.querySelectorAll('.col').forEach(c=>c.style.opacity=1);g.querySelector('.sk').style.opacity=0;
      sparkle(br.left+br.width/2,br.top+br.height/2);
      const ps=photosOf(it),cx=br.left+br.width/2,cy=br.top+br.height*.45;
      const title=it.kind==='meal'?`${it.meal||''}・${it.name}${it.ate?'　吃了 '+it.ate:''}`:`${it.name}${it.note?'　'+it.note:''}`;
      const list=ps.length?ps.slice(0,6).map(p=>({url:URLS[p.path]||'',text:`${p.by_name}拍的${p.caption?'\n'+p.caption:''}`})):(it.kind==='meal'&&url?[{url,text:''}]:[]);
      if(list.length)await popMany(list,cx,cy,title,list.some(x=>x.text.includes('\n'))?2000:1400);else await sleep(700);
    }
    toast(`這趟旅程我們一起去了 ${new Set(I.map(i=>i.name)).size} 個地方`);
  }finally{replaying=false;const b=$('#replay');if(b)b.disabled=false}
}
$('#bookClose').onclick=()=>{$('#book').hidden=true};
$('#bookPrint').onclick=()=>{toast('在列印畫面選「存成 PDF」，iPhone 可以按分享再存檔');setTimeout(()=>window.print(),300)};

/* ================= 開始 ================= */
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS}</svg>`);
typeGrid('spot');
$('#nHero').addEventListener('change',()=>{const k=heroOf($('#nHero'));$('#mascot1').innerHTML=animalSvg(k);const demo={days:1,starts:{1:{time:'08:00'}},items:[{id:'h1',kind:'spot',name:'海生館',day:1,type:'museum',lit:true},{id:'h2',kind:'meal',name:'小吃店',day:1,type:'snack',lit:true,food:'麵'}]};$('#heroSvg').innerHTML=town(demo,{minW:420,idp:'h-',hero:k,heroX:296}).svg});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(T&&!busy)drawTown()},200)});
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
(async()=>{
  try{await API.init()}catch(e){showWelcome();$('#modeNote').textContent=errText(e);return}
  const code=new URLSearchParams(location.search).get('c');
  const known=code&&mine().find(t=>t.code===code.toUpperCase());
  if(code&&!known){showWelcome(code.toUpperCase());return}
  const cur=known?known.id:store.get('tt.cur',null);
  if(cur&&mine().some(t=>t.id===cur))openTrip(cur);else showWelcome();
})();
})();
