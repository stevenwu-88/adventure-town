/* 冒險小鎮：用小羊提供的插畫（房子線稿＋上色、動物主角） */
(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const K='#4a3b35';
/* 房子圖：a = 高/寬，(px,py) = 照片窗中心（比例）。餐廳、小吃店暫時借用市場的圖 */
const BLD={"breakfast": {"a": 1.07}, "food": {"a": 0.993}, "snack": {"a": 1.028}, "cafe": {"a": 0.951}, "night": {"a": 1.043}, "museum": {"a": 0.951}, "park": {"a": 0.849}, "beach": {"a": 0.661, "s": 1.4}, "zoo": {"a": 1.088}, "fun": {"a": 0.997}, "oldstreet": {"a": 0.895}, "mall": {"a": 0.894}, "art": {"a": 0.864}, "farm": {"a": 0.899}, "house": {"a": 0.835}, "hotel": {"a": 0.851}, "camp": {"a": 0.744}, "rv": {"a": 0.64}};
const IMG={shop:'mall',library:'art'};
const bkey=t=>BLD[t]?t:(IMG[t]||'house');
const bsrc=(t,m)=>`img/b-${bkey(t)}-${m}.webp`;
/* 動物：寬/高 */
const AR={"rabbit": 0.575, "sheep": 1.011, "shiba": 0.975, "dino": 0.9, "bear": 0.911, "cat": 0.896, "giraffe": 0.814, "elephant": 1.104, "lion": 0.989};
const ANIMALS={rabbit:{name:'兔子'},sheep:{name:'綿羊'},shiba:{name:'柴犬'},dino:{name:'小恐龍'},bear:{name:'小熊'},cat:{name:'貓咪'},giraffe:{name:'長頸鹿'},elephant:{name:'大象'},lion:{name:'獅子'}};
const akey=k=>ANIMALS[k]?k:'rabbit';
/* 碗：畫在方窗裡 (36..84, 76..124) */
function bowl(food){
  const S=`stroke="${K}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
  const B=`<path d="M40 104H80A20 17 0 0 1 40 104Z" fill="#3f8fb5" ${S}/><path d="M48 112q3 2 6 0t6 0 6 0" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
  const steam=`<path d="M52 88q-3-4 0-8M60 86q-3-4 0-8M68 88q-3-4 0-8" fill="none" ${S}/>`;
  let o=`<rect x="36" y="76" width="48" height="48" fill="#fff3d6"/>`;
  switch(food){
  case '飯':o+=`<path d="M42 104Q44 86 60 85Q76 86 78 104Z" fill="#fffdf6" ${S}/>`+[[52,94],[60,91],[67,96],[56,99],[64,100]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.5" ry="1" fill="#d8ccb6"/>`).join('')+B;break;
  case '麵':o+=`<path d="M70 78 80 102M75 77 84 99" stroke="#a8744f" stroke-width="2.4" stroke-linecap="round"/><path d="M42 104Q60 92 78 104Z" fill="#f6d27a" ${S}/><path d="M46 101q4-4 8 0t8 0 8 0 8 0M48 97q4-3 8 0t8 0 8 0" fill="none" stroke="#c98d2a" stroke-width="1.2"/>`+B;break;
  case '粥':o+=steam+`<path d="M42 104Q60 98 78 104Z" fill="#fbf3df" ${S}/><circle cx="54" cy="102" r="1.8" fill="#7cc26a"/><circle cx="64" cy="101" r="1.8" fill="#7cc26a"/>`+B;break;
  case '湯':o+=steam+`<path d="M42 104Q60 99 78 104Z" fill="#f2b65a" ${S}/>`+B;break;
  case '麵包':o+=`<ellipse cx="60" cy="112" rx="20" ry="5" fill="#fff" ${S}/><path d="M42 110Q40 92 60 90Q80 92 78 110Z" fill="#dca46a" ${S}/><path d="M52 96l-3 8M60 94v9M68 96l3 8" stroke="${K}" stroke-width="1.4" stroke-linecap="round"/>`;break;
  case '水餃':o+=`<ellipse cx="60" cy="110" rx="21" ry="6" fill="#fff" ${S}/>`+[[49,104],[71,104],[60,96]].map(([x,y])=>`<path d="M${x-9} ${y+3}Q${x} ${y-12} ${x+9} ${y+3}Z" fill="#fbf3e6" ${S}/>`).join('');break;
  default:o+=steam+`<path d="M42 104Q60 98 78 104Z" fill="#f2c98a" ${S}/>`+B;
  }
  return o;
}
const FOODIMG={'飯':'rice','麵':'noodle','粥':'congee','水餃':'dumpling','麵包':'bread','漢堡':'burger'};
const foodSrc=f=>FOODIMG[f]?`img/f-${FOODIMG[f]}.webp`:'';
const bowlUrl0=f=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="36 76 48 48">${bowl(f)}</svg>`);

const icon=t=>`<img class="bimg" src="${bsrc(t,'s')}" alt="" loading="lazy">`;
const animalSvg=k=>`<img class="animal" src="img/a-${akey(k)}.webp" alt="${ANIMALS[akey(k)].name}">`;
const art=()=>'' ;
const winSk=()=>'';

const DEFS=`<defs>
<filter id="pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="1" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2" xChannelSelector="R" yChannelSelector="G"/></filter>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe7f5"/><stop offset=".7" stop-color="#eef6f2"/><stop offset="1" stop-color="#fdf6e8"/></linearGradient>
<radialGradient id="gl"><stop offset="0" stop-color="#fff0b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff0b8" stop-opacity="0"/></radialGradient>
</defs>`;

function decor(W,GY,seed){let s=seed,o='';const rnd=()=>(s=(s*9301+49297)%233280)/233280;const S=`stroke="${K}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
  for(let x=60;x<W;x+=190+rnd()*140){if(rnd()>.5)o+=`<path d="M${x} ${GY-8}v-20" ${S} fill="none"/><ellipse cx="${x}" cy="${GY-40}" rx="13" ry="17" fill="#cfe8bf" ${S}/><path d="M${x} ${GY-26}v-20M${x} ${GY-36}l-5-5M${x} ${GY-32}l5-5" ${S} fill="none"/>`;
    else o+=`<path d="M${x-14} ${GY-10}a8 8 0 0 1 8-10a9 9 0 0 1 16-2a8 8 0 0 1 8 12Z" fill="#d8edc8" ${S}/>`}
  return o}
function flowers(W,y0,y1,n,seed){let s=seed,o='';const rnd=()=>(s=(s*9301+49297)%233280)/233280;const cols=['#f7c3c9','#fff','#fbe39a','#e3d6f2','#cfe8f4'];
  for(let i=0;i<n;i++){const x=rnd()*W,y=y0+rnd()*(y1-y0),r=2.6+rnd()*2,c=cols[Math.floor(rnd()*cols.length)];
    if(rnd()<.4){o+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-3-6M${x.toFixed(1)} ${y.toFixed(1)}v-7M${x.toFixed(1)} ${y.toFixed(1)}l3-6" stroke="#8cc47e" stroke-width="1.5" stroke-linecap="round"/>`;continue}
    for(let p=0;p<5;p++){const a=p*Math.PI*2/5;o+=`<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r).toFixed(1)}" r="${(r*.7).toFixed(1)}" fill="${c}" stroke="${K}" stroke-width=".9"/>`}
    o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r*.45).toFixed(1)}" fill="#f6c34f"/>`}
  return o}

/* 整座小鎮 */
const H=400,BGW=1200,GY=232,HY=276,GAP=164,SIGN=130,STAND=146,BW=134;
const frame=t=>{const b=BLD[bkey(t)],sc=b.s||1,bh=Math.min(150*sc,BW*b.a*sc),bw=bh/b.a,ox=(BW-bw)/2,fs=46;return{bh,bw,ox,fs,cx:BW/2,cy:bh*.5}};
function town(d,{fade=null,minW=360,idp='',hero=null,heroX=null}={}){
  const pos=[],spot={},start={};let x=20;
  for(let k=1;k<=d.days;k++){pos.push({sign:k,x});start[k]=x+100;x+=SIGN;d.items.filter(i=>i.day===k).forEach(it=>{pos.push({it,x});spot[it.id]=x+STAND;x+=GAP})}
  const W=Math.max(minW,x+30),S=`stroke="${K}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
  let o=DEFS;
  /* 底圖：小羊的小鎮道路圖，橫向接起來（單數張左右翻轉，接縫比較自然） */
  for(let i=0,bx=0;bx<W;i++,bx+=BGW)o+=i%2?`<image href="img/bg.webp" x="${-bx-BGW}" y="0" width="${BGW}" height="${H}" transform="scale(-1 1)" preserveAspectRatio="none"/>`:`<image href="img/bg.webp" x="${bx}" y="0" width="${BGW}" height="${H}" preserveAspectRatio="none"/>`;
  pos.forEach(p=>{
    if(p.sign){const k=p.sign,st=(d.starts||{})[k]||{},lab=st.time?esc(st.time)+' 出發':'出發';
      o+=`<g transform="translate(${p.x} ${GY-118})" filter="url(#pen)"><rect x="34" y="20" width="8" height="100" rx="2" fill="#d9b48f" ${S}/><path d="M6 26H66L80 40 66 54H6Z" fill="#f6b39a" ${S}/><rect x="8" y="62" width="64" height="22" rx="5" fill="#fffaf0" ${S}/></g>
      <text x="${p.x+40}" y="${GY-73}" text-anchor="middle" font-size="14" fill="${K}" font-weight="700">第${k}天</text><text x="${p.x+40}" y="${GY-41}" text-anchor="middle" font-size="12" fill="${K}" font-weight="700">${lab}</text>`;return}
    const it=p.it,on=!!it.lit,was=fade===it.id,id=esc(it.id),f=frame(it.type),fx=f.cx-f.fs/2,fy=f.cy-f.fs/2,cid=esc(idp+it.id);
    const inner=it.kind==='meal'?`<g clip-path="url(#cp-${cid})"><g transform="translate(${fx} ${fy}) scale(${f.fs/48}) translate(-36 -76)">${bowl(it.food)}</g></g>`:it.cover?`<image href="${esc(it.cover)}" x="${fx}" y="${fy}" width="${f.fs}" height="${f.fs}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp-${cid})"/>`:'';
    o+=`<g class="bld" tabindex="0" role="button" data-id="${id}" aria-label="${esc(it.name)}${on?'，已點亮':'，還沒點亮'}" transform="translate(${p.x} ${GY-f.bh+4})">
      <rect class="hit" x="-6" y="-6" width="${BW+12}" height="${f.bh+12}" rx="10" fill="transparent"/>
      <g class="col" style="opacity:${on&&!was?1:0}"><ellipse cx="${BW/2}" cy="${f.bh*.55}" rx="${BW*.72}" ry="${f.bh*.72}" fill="url(#gl)" class="glow"/></g>
      <image class="sk" href="${bsrc(it.type,'s')}" x="${f.ox}" width="${f.bw}" height="${f.bh}" style="opacity:${on&&!was?0:1}"/>
      <g class="col" data-b="${id}" style="opacity:${on&&!was?1:0}"><image href="${bsrc(it.type,'c')}" x="${f.ox}" width="${f.bw}" height="${f.bh}"/></g>
      <circle class="win" data-w="${id}" cx="${f.cx}" cy="${f.cy}" r="${f.fs/2}" fill="transparent"/></g>`;
    const raw=(it.time?it.time+' ':'')+it.name,nm=esc(raw.length>9?raw.slice(0,9)+'…':raw),wd=Math.min(132,raw.length*11+24);
    o+=`<g transform="translate(${p.x+BW/2} ${GY+78})"><rect x="${-wd/2}" y="-11" width="${wd}" height="22" rx="11" fill="${on?'#fbe39a':'#fffaf0'}" stroke="${K}" stroke-width="1.6"/><text y="5" text-anchor="middle" font-size="12" fill="${K}" font-weight="700">${nm}</text></g>`});
  if(hero){const k=akey(hero),hh=78,hw=hh*AR[k],hx=heroX??start[1]??60;o+=`<g id="${idp}hero" class="heroG" transform="translate(${hx} ${HY})"><g class="hbody"><image href="img/a-${k}.webp" x="${-hw/2}" y="${-hh}" width="${hw}" height="${hh}"/></g></g>`}
  return {W,svg:o,spot,start};
}
const bowlUrl=f=>foodSrc(f)||bowlUrl0(f);
window.Art={HY,foodSrc,art,bowl,bowlUrl,winSk,icon,DEFS,town,esc,H,GY,ANIMALS,animalSvg,mix};
})();
