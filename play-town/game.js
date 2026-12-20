/* Little Town — game logic */
(function(){
const {F,CATS,BT,WALLC,FLOORC,WALLP,FLOORP,wallPat,floorPat,emptyLot,sh,R,C,E,P,L}=ART;
const {charSVG,randLook}=CHAR;
/* furniture pictures: match each item's box to its picture, keeping where its seats sit */
const SEATY={sofa:.56,armchair:.56,beanbag:.5,barberChair:.47};
Object.values(F).forEach(d=>{const im=IMG.f[d.id];if(!im)return;delete d.pal;d.d=0;const nh=d.vb[0]*im[1]/im[0],k=nh/d.vb[1];(d.seats||[]).forEach(s=>s.y=SEATY[d.id]&&s.p!=='lie'?SEATY[d.id]*nh:s.y*k);d.vb=[d.vb[0],nh]});
const $=s=>document.querySelector(s);
const st=$('#stage'),view=$('#view'),world=$('#world'),bg=$('#bg'),layer=$('#layer'),tb=$('#tb'),sheet=$('#sheet'),trash=$('#trash'),bagBtn=$('#bagBtn'),chips=$('#chips'),hint=$('#hint');
const uid=()=>Math.random().toString(36).slice(2,9);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const rr=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FOODS=Object.keys(F).filter(k=>F[k].food);

/* ---------------- sound ---------------- */
let ac=null;
function actx(){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac}catch(e){return null}}
function tone(f,d=.12,type='sine',f2=null,vol=.15,delay=0){const a=actx();if(!a)return;try{const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}catch(e){}}
function noise(d=.4,vol=.1,hp=800){const a=actx();if(!a)return;try{const b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp;const g=a.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start()}catch(e){}}
const NOTES=[262,294,330,349,392,440,494,523,587,659];
const SND={
  pick:()=>tone(520,.08,'triangle',780),drop:()=>tone(360,.1,'triangle',220),
  hi:()=>{tone(600,.1,'sine',900);tone(900,.12,'sine',1200,.13,.1)},
  boing:()=>tone(180,.35,'sine',620),pop:()=>tone(900,.1,'sine',1500),click:()=>tone(1500,.03,'square',null,.06),
  chomp:()=>[0,.12,.24].forEach(t=>tone(150,.07,'square',90,.1,t)),
  meow:()=>{tone(700,.12,'sawtooth',1100,.06);tone(1100,.25,'sawtooth',600,.06,.12)},
  bark:()=>{tone(300,.08,'square',200,.1);tone(300,.08,'square',200,.1,.16)},
  sleep:()=>{tone(500,.3,'sine',300,.1);tone(400,.4,'sine',250,.08,.3)},
  trash:()=>tone(300,.25,'sawtooth',80,.08),
  sizzle:()=>noise(.6,.05,3000),water:()=>noise(.7,.06,1200),flush:()=>noise(1.2,.12,250),
  magic:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.15,'triangle',null,.1,i*.08)),
  ding:()=>{tone(1320,.4,'sine',null,.12);tone(1760,.5,'sine',null,.1,.12)},
  note:()=>tone(rnd(NOTES),.6,'triangle',null,.14),
  strum:()=>[0,4,7,12].forEach((n,i)=>tone(196*2**(n/12),.7,'triangle',null,.08,i*.035)),
  drum:()=>{tone(130,.25,'sine',50,.3);noise(.08,.06,2500)},
  vroom:()=>tone(90,.5,'sawtooth',240,.05),bag:()=>tone(700,.12,'sine',380),
  tick:()=>{tone(1800,.03,'square',null,.05);tone(1500,.03,'square',null,.05,.22)},
  build:()=>{tone(200,.15,'square',400,.06);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.18,'triangle',null,.1,.15+i*.07))}
};

/* ---------------- building presets ---------------- */
// rooms: [name,width,wallPattern,wallColor,floorPattern,floorColor]
// objs: [room,id,x,y,color,flip,on]   chars: [room,x,y] or [room,'sit',objIndex,seat]
const BP={
 house:{rooms:[['סלון',120,1,1,0,0],['מטבח',100,5,7,2,5],['חדר שינה',110,2,6,0,2],['אמבטיה',84,5,4,1,3]],
  objs:[[0,'window',70,40,0],[0,'painting',32,30,1],[0,'ceilingLamp',52,17,1,0,1],[0,'bookshelf',97,80,2],[0,'rugRound',34,99.5,5],[0,'floorLamp',7,86,1,0,1],[0,'sofa',32,88,2],[0,'coffeeTable',34,97,0],[0,'tv',72,84,2,0,1],[0,'plantTall',114,94,0],
   [1,'fridge',12,82,6],[1,'counter',32,82,4],[1,'stove',52,82],[1,'sinkCounter',75,82,4],[1,'pot',52,61.6,8],[1,'coffeeMachine',28,65.5,0],[1,'window',52,36,3],[1,'clock',88,22,8],[1,'diningTable',50,97,0],[1,'chair',34,98,1],[1,'chair',66,98,1,1],[1,'apple',46,82],[1,'pizza',56,82],
   [2,'window',82,40,5],[2,'garland',40,12],[2,'poster',10,30,4],[2,'bed',40,92,2],[2,'nightstand',74,88,1],[2,'tableLamp',74,76.3,0,0,1],[2,'wardrobe',97,86,6],[2,'rugRect',44,99.5,0],[2,'teddy',66,99,2],
   [3,'bathtub',24,92,10],[3,'bathMat',24,99.5,3],[3,'toilet',56,88,10],[3,'bathSink',72,90,10],[3,'mirror',72,40,1],[3,'towelRack',46,42,0]],
  chars:[[0,'sit',6,1],[0,56,99],[1,84,99],[2,'sit',26,0]]},
 cafe:{rooms:[['בית הקפה',140,4,3,0,1],['מטבח',90,5,8,2,4]],
  objs:[[0,'menuBoard',26,30],[0,'shopCounter',26,88,3],[0,'register',14,71.5],[0,'cakeStand',30,71.5],[0,'coffeeMachine',40,71.5,1],[0,'window',76,40,3],[0,'window',118,40,3],[0,'cafeTable',80,94,6],[0,'stool',70,97,3],[0,'stool',90,97,3],[0,'cafeTable',118,94,6],[0,'chair',106,97,3],[0,'chair',130,97,3,1],[0,'coffee',80,78.5],[0,'cupcake',118,78.5],[0,'garland',70,12],[0,'ceilingLamp',98,17,1,0,1],[0,'plantTall',54,94,3],
   [1,'fridge',12,84,6],[1,'stove',32,84],[1,'counter',52,84,3],[1,'sinkCounter',75,84,3],[1,'clock',50,22,3],[1,'pot',32,63.6,4]],
  chars:[[0,26,84],[0,'sit',8,0],[0,122,99]]},
 toys:{rooms:[['חנות צעצועים',140,1,6,2,3],['מחסן',80,6,7,0,1]],
  objs:[[0,'displayShelf',18,86,4],[0,'displayShelf',122,86,6],[0,'shopCounter',70,90,5],[0,'register',62,73.4],[0,'poster',46,30,2],[0,'poster',94,30,0],[0,'garland',70,12],[0,'rugRound',70,99.5,1],[0,'teddy',40,97,2],[0,'ball',100,98,8],[0,'blocks',110,99],[0,'robot',32,99,2],[0,'toyCar',88,99,8],[0,'balloon',48,97,0],[0,'balloon',52,95,2],
   [1,'toyChest',20,92,5],[1,'wallShelf',40,40,2],[1,'drum',46,96,8],[1,'guitar',62,94,0],[1,'blocks',30,99]],
  chars:[[0,72,86],[0,104,100]]},
 salon:{rooms:[['מספרה',130,4,0,2,3],['חדר המתנה',80,1,2,0,0]],
  objs:[[0,'mirror',30,46,1],[0,'barberChair',30,94,8],[0,'mirror',72,46,5],[0,'barberChair',72,94,3],[0,'hairDryer',108,92,0],[0,'wallShelf',108,32,2],[0,'plantTall',8,94,4],[0,'poster',52,30,0],[0,'flowerBucket',122,97],
   [1,'sofa',36,92,5],[1,'coffeeTable',38,99,0],[1,'vase',38,89.7,2],[1,'clock',40,24,0],[1,'painting',66,34,1],[1,'plantSmall',70,97,4]],
  chars:[[0,'sit',1,0],[0,52,100],[1,'sit',9,1]]},
 pets:{rooms:[['חנות חיות',130,3,3,0,1],['פינת ליטוף',90,0,4,3,6]],
  objs:[[0,'shopCounter',30,90,3],[0,'register',22,73.4],[0,'fishbowl',40,73.4],[0,'displayShelf',112,86,3],[0,'poster',70,28,3],[0,'petBed',84,98,0],[0,'dog',84,99,0],[0,'cat',60,98,0],[0,'window',90,38,3],
   [1,'rugRound',45,99.5,3],[1,'petBed',26,97,5],[1,'cat',26,96.5,2],[1,'dog',62,97,1],[1,'ball',48,99,1],[1,'plantTall',82,93,0],[1,'window',45,38,3]],
  chars:[[0,30,86],[1,50,100]]},
 icecream:{rooms:[['גלידריה',120,1,0,2,3],['מחסן',80,0,7,0,2]],
  objs:[[0,'iceCase',30,90,0],[0,'shopCounter',74,90,0],[0,'register',74,73.4],[0,'menuBoard',30,32],[0,'cafeTable',102,95,6],[0,'stool',92,97,0],[0,'stool',112,97,0],[0,'icecream',102,79.5],[0,'garland',60,12],[0,'balloon',54,96,1],
   [1,'fridge',16,84,6],[1,'counter',38,84,0],[1,'cake',38,67.5],[1,'clock',60,24,0]],
  chars:[[0,30,85],[0,'sit',5,0]]}
};
function newChar(x,y,look){return{id:uid(),ch:1,look:look||randLook(),x,y,fl:Math.random()<.5,s:Math.random()<.3?.82:1}}
function makeBld(t){
  const p=BP[t],starts=[];let a=0;
  const rooms=p.rooms.map(r=>{starts.push(a);a+=r[1];return{n:r[0],w:r[1],wall:[r[2],r[3]],floor:[r[4],r[5]]}});
  const objs=p.objs.map(([ri,f,x,y,c,fl,on])=>({id:uid(),f,x:starts[ri]+x,y,c:IMG.f[f]?0:c??F[f].d??0,fl:!!fl,s:1,on:on??F[f].on??0}));
  p.chars.forEach(s=>{if(s[1]==='sit'){const c=newChar(0,0);c.sit={f:objs[s[2]].id,i:s[3]};objs.push(c)}else objs.push(newChar(starts[s[0]]+s[1],s[2]))});
  return{t,rooms,objs,cam:0};
}

/* ---------------- state ---------------- */
const KEY='little-town-v3';
function newCity(){const s={v:'city',cur:null,cam:0,build:false,lots:['house','cafe',null,'toys',null,'icecream',null,null],blds:{},bag:[]};s.lots.forEach((t,i)=>{if(t)s.blds[i]=makeBld(t)});return s}
let S=null;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.lots))S=newCity();
if(S.v==='bld'&&!S.blds[S.cur])S.v='city';
S.build=false;
// characters from before the dolls become dolls
if(!S.dolls){const toDoll=o=>{if(o&&o.ch&&!CHAR.isDoll(o.look))o.look=CHAR.randLook()};Object.values(S.blds||{}).forEach(b=>b&&b.objs.forEach(toDoll));(S.bag||[]).forEach(toDoll);S.dolls=1}
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S,(k,v)=>k==='mood'||k==='wave'?undefined:v))}catch(e){}},250)}
const B=()=>S.blds[S.cur];
let sel=null,U=1,VW=100,tempChars=Array.from({length:10},()=>({k:'doll',d:DOLL.random()})),sheetSt=null,newLot=-1;

/* ---------------- geometry ---------------- */
const LOTW=74,cityW=()=>32+S.lots.length*LOTW,lotX=i=>16+i*LOTW;
const worldW=()=>S.v==='city'?cityW():B().rooms.reduce((a,r)=>a+r.w,0);
const roomStarts=b=>{let a=0;return b.rooms.map(r=>{const s=a;a+=r.w;return s})};
const find=id=>B()&&B().objs.find(o=>o.id===id);
function poseOf(o){if(!o.sit)return'stand';const f=find(o.sit.f),d=f&&F[f.f],s=d&&d.seats&&d.seats[o.sit.i];return !s?'stand':s.p==='lie'?'sleep':'sit'}
/* beds: where the pillow is (head goes there) and from where the blanket starts (it is drawn again over the sleeper) */
const BEDS={bed:{hx:.2,hy:.34,cx:.3,ex:.4,sy:1.3,by:.826},kidsBed:{hx:.19,hy:.35,cx:.31,ex:.37,sy:1.2,by:.829}};
function sleepSize(o){const f=find(o.sit.f),[w,h]=CHAR.size(o.look,'sleep'),k=Math.min(o.s*G,ow(f)*.8/w);return[w*k,h*k]}
const G=1.22,GW=1.1; // how big things are next to the room: floor things and people, wall things
const ow=o=>o.ch?(poseOf(o)==='sleep'?sleepSize(o)[0]:CHAR.size(o.look,poseOf(o))[0]*o.s*G):F[o.f].w*o.s*(F[o.f].L===1?GW:G);
const oh=o=>o.ch?(poseOf(o)==='sleep'?sleepSize(o)[1]:CHAR.size(o.look,poseOf(o))[1]*o.s*G):ow(o)*F[o.f].vb[1]/F[o.f].vb[0];
function seatPoint(f,i){const d=F[f.f],w=ow(f),h=oh(f),s=d.seats[i];return{x:f.x+(s.x/d.vb[0]-.5)*w*(f.fl?-1:1),y:f.y-(d.vb[1]-s.y)/d.vb[1]*h,p:s.p||'sit'}}
function zOf(o){if(o.ch&&o.sit){const p=pos(o);if(p.z)return p.z}if(!o.ch&&F[o.f].L===0)return 1;if(!o.ch&&F[o.f].L===1)return 2;let z=10+Math.round(o.y*10);
  if(!o.ch){const h=oh(o);B().objs.forEach(f=>{if(f===o||f.ch||F[f.f].L!==2)return;const fh=oh(f),fz=10+Math.round(f.y*10);
    if(fz>=z&&h<fh*.7&&o.y<f.y-1&&o.y>f.y-fh&&Math.abs(o.x-f.x)<ow(f)/2)z=Math.max(z,fz+1)})}
  return z}
function pos(o){
  if(o.ch&&o.sit){const f=find(o.sit.f),d=f&&F[f.f];
    if(d&&d.seats&&d.seats[o.sit.i]){const sp=seatPoint(f,o.sit.i),z=zOf(f)+1;
      if(sp.p==='lie'){const b=BEDS[f.f]||{hx:.2,hy:.35},hd=CHAR.head(CHAR.fix(o.look))||[.11,.5],[cw,chh]=sleepSize(o),m=f.fl?-1:1,bw=ow(f),bh=oh(f);
        const hx=f.x+(b.hx-.5)*bw*m,hy=f.y-bh+b.hy*bh,x=hx+(.5-hd[0])*cw*m,xe=f.x+((b.ex||.37)-.5)*bw*m,u=(xe-(x-cw/2))/cw;return{x,y:hy+(1-hd[1])*chh,lie:1,dir:m,z,cut:m>0?u:1-u}}
      return {x:sp.x,y:sp.y+CHAR.size(o.look,'sit')[1]*CHAR.sitHip(o.look)*o.s*G,z}}
    o.sit=null}
  return{x:o.x,y:o.y}}
function cam(){return S.v==='city'?S.cam:B().cam}
function clampCam(v){const W=worldW();return W<=VW?(W-VW)/2:clamp(v,0,W-VW)}
function setCam(v){v=clampCam(v);if(S.v==='city')S.cam=v;else B().cam=v;world.style.transform=`translate3d(${-v*U}px,0,0)`;posTB();updChips()}
function resize(){U=st.clientHeight/100;VW=st.clientWidth/U;st.style.setProperty('--u',U+'px');setCam(cam())}

/* ---------------- drawing ---------------- */
const pal=d=>d.pal||null;
function fsrc(d,c,v){const n=d.pal?d.pal.length:1,k=(((c??0)%n)+n)%n;return k&&v!=='_bare'?{src:`img/f/${d.id}${v||''}_v.webp`,n,k}:{src:`img/f/${d.id}${v||''}.webp`,n:1,k:0}}
function furnSVG(d,c,on,v){const p=pal(d);
  if(IMG.f[d.id]){const r=fsrc(d,c,v);return r.n>1?`<span class="vs"><img class="art" src="${r.src}" style="width:${r.n*100}%;margin-left:-${r.k*100}%" alt="" draggable="false"></span>`:`<img class="art" src="${r.src}" alt="" draggable="false">`}
  return`<svg viewBox="0 0 ${d.vb[0]} ${d.vb[1]}">${d.svg(p?p[(c??d.d??0)%p.length]:null,on||0)}</svg>`}
function obHTML(o){
  const p=pos(o),w=ow(o),tf=[];
  if(p.lie?p.dir<0:o.fl)tf.push('scaleX(-1)');
  const svg=o.ch?charSVG(o.look,poseOf(o)):furnSVG(F[o.f],o.c,o.on,BEDS[o.f]&&bareBed(o)?'_bare':'');
  return`<div class="ob${o.ch?' ch':''}${o.id===sel?' sel':''}${p.lie?' zz':''}" data-id="${o.id}" data-on="${o.on||0}" style="left:calc(${p.x}*var(--u));top:calc(${p.y}*var(--u));width:calc(${w}*var(--u));z-index:${o.id===sel?5000:zOf(o)}"><div class="bub"></div><div class="an"${p.lie&&p.cut<1&&tucked(o)?` style="${cutMask(p)}"`:''}><div class="tf" style="transform:${tf.join(' ')}">${svg}</div></div></div>`}
function cutMask(p){const g=`linear-gradient(to ${p.dir>0?'right':'left'},#000 ${((p.cut-.04)*100).toFixed(1)}%,transparent ${((p.cut+.02)*100).toFixed(1)}%)`;return`-webkit-mask-image:${g};mask-image:${g}`}
function roomsSVG(b){
  const W=worldW();let defs='',s='',x=0;
  b.rooms.forEach((r,i)=>{const wc=WALLC[r.wall[1]],fc=FLOORC[r.floor[1]];
    defs+=wallPat(r.wall[0],wc,'w'+i)+floorPat(r.floor[0],fc,'f'+i);
    s+=R(x,0,r.w,70,0,`url(#w${i})`);
    if(r.wall[0]===4){s+=R(x,44,r.w,26,0,sh(wc,-.12))+R(x,42.6,r.w,2,0,'#fff','opacity=".85"');for(let k=4;k+14<r.w;k+=20)s+=R(x+k,48,14,17,2,'none',`stroke="${sh(wc,-.25)}" stroke-width=".7"`)}
    s+=R(x,0,r.w,2.2,0,'#fff','opacity=".8"')+R(x,70,r.w,30,0,`url(#f${i})`)+R(x,70,r.w,2,0,'#000','opacity=".1"')+R(x,67.4,r.w,2.8,0,'#fff');
    x+=r.w});
  roomStarts(b).slice(1).forEach(x=>{s+=R(x-2,0,4,70,0,'#fff')+R(x-1.2,2,2.4,66,0,'#ebe4d6')+R(x-2,70,4,1.2,0,'#000','opacity=".08"')});
  s+=R(0,0,1.6,100,0,'#3d405b')+R(W-1.6,0,1.6,100,0,'#3d405b');
  return`<svg viewBox="0 0 ${W} 100" preserveAspectRatio="none"><defs>${defs}</defs>${s}</svg>`}
function citySVG(){
  const W=cityW(),I=IMG.city;let s='';
  const pic=(n,x,y,w,ex='')=>{const h=w*I[n][1]/I[n][0];return`<image href="img/city/${n}.webp" x="${x}" y="${y-h}" width="${w}" height="${h}" ${ex}/>`};
  // painted town backdrop, mirrored every other tile so the seams match
  const BW=86*I.sky[0]/I.sky[1];s+=R(0,0,W,100,0,'#bfe3f7');
  for(let i=0,x=0;x<W;i++,x+=BW)s+=`<image href="img/city/sky.webp" x="${i%2?-x-BW:x}" y="0" width="${BW+.5}" height="86" preserveAspectRatio="none"${i%2?' transform="scale(-1 1)"':''}/>`;
  s+=R(0,79,W,10,0,'#efe6d8');for(let x=0;x<W;x+=6)s+=R(x,79,.25,10,0,'#ddd2c0');
  s+=R(0,88.4,W,1.6,0,'#c9bba5')+R(0,90,W,10,0,'#4a4e69');for(let x=2;x<W;x+=10)s+=R(x,94.6,5,.8,.4,'#fff','opacity=".8"');
  // street trees and lamps between lots
  for(let i=0;i<=S.lots.length;i++){const x=lotX(i)-1;s+=i%2?pic('lamp',x-4,83,8):pic('tree',x-11,83.5,22)}
  S.lots.forEach((t,i)=>{const x=lotX(i);
    s+=`<g data-lot="${i}" class="lot${i===newLot?' new':''}"><rect x="${x+2}" y="8" width="${LOTW-4}" height="76" fill="transparent"/>`+
      (t?pic(t,x+6,83.5,62):pic('emptyLot',x+4,84.5,66)+C(x+37,52,7,'#fff','opacity=".92"')+R(x+36,47.5,2,9,1,'#ff5d8f')+R(x+32.5,51,9,2,1,'#ff5d8f'))+
      `${S.build&&t?R(x+5,8,LOTW-10,74,4,'none','stroke="#ffd23f" stroke-width=".9" stroke-dasharray="3 2"'):''}</g>`});
  // traffic
  const lane=(n,y,w,dur,rev,beg=0)=>`<g><g${rev?` transform="scale(-1 1)"`:''}>${pic(n,rev?-w:0,y,w)}</g><animateTransform attributeName="transform" type="translate" from="${rev?W+45:-45} 0" to="${rev?-45:W+45} 0" dur="${dur}s" repeatCount="indefinite" begin="${-beg}s"/></g>`;
  s+=lane('car',95.5,23,W/9)+lane('bus',95.5,40,W/6,0,W/12)+lane('icetruck',99.8,27,W/7,1)+lane('taxi',99.8,23,W/8,1);
  return`<svg viewBox="0 0 ${W} 100" preserveAspectRatio="none">${s}</svg>`}

function render(){
  const city=S.v==='city';
  document.body.dataset.v=S.v;
  world.style.width=`calc(${worldW()}*var(--u))`;
  bg.innerHTML=city?citySVG():roomsSVG(B());
  renderLayer();
  $('#title').textContent=city?'העיר שלי':BT[B().t].n;
  $('#bBuild').classList.toggle('on',!!S.build);
  $('#bagN').textContent=S.bag.length||'';
  renderChips();setCam(cam());
}
function renderLayer(){layer.innerHTML=S.v==='city'?'':B().objs.map(obHTML).join('');syncCovers();posTB()}
const elOf=id=>layer.querySelector(`[data-id="${id}"]`);
function refresh(o){const el=elOf(o.id);if(!el)return null;const t=document.createElement('div');t.innerHTML=obHTML(o);const n=t.firstElementChild;el.replaceWith(n);syncCovers();return n}
/* a sleeper lies under the blanket: draw the blanket part of the bed again, over them */
const sleeperOn=f=>B().objs.some(c=>c.ch&&c.sit&&c.sit.f===f.id&&poseOf(c)==='sleep');
const tucked=c=>{if(!(c.ch&&c.sit&&poseOf(c)==='sleep'))return false;const f=find(c.sit.f);return!!(f&&BEDS[f.f]&&!f.nb)};
const bareBed=f=>f.nb||B().objs.some(c=>tucked(c)&&c.sit.f===f.id);
function coverHTML(c){const f=find(c.sit.f),d=F[f.f],b=BEDS[f.f]||{},im=furnSVG(d,f.c,f.on,BEDS[f.f]?'_blanket':'');
  return`<div class="ob cover" data-cover="${c.id}" style="left:calc(${f.x}*var(--u));top:calc(${f.y}*var(--u));width:calc(${ow(f)}*var(--u));z-index:${zOf(c)+1}"><div class="an"><div class="tf" style="transform-origin:50% ${(b.by||.83)*100}%;transform:${f.fl?'scaleX(-1) ':''}scaleY(${b.sy||1})">${im}</div></div></div>`}
function syncCovers(){layer.querySelectorAll('.cover').forEach(e=>e.remove());if(S.v==='city')return;
  B().objs.forEach(f=>{if(f.ch||!BEDS[f.f])return;const tf=elOf(f.id)?.querySelector('.tf');if(!tf)return;const h=furnSVG(F[f.f],f.c,f.on,bareBed(f)?'_bare':'');if(tf.dataset.h!==h){tf.innerHTML=h;tf.dataset.h=h}});B().objs.forEach(c=>{if(tucked(c))layer.insertAdjacentHTML('beforeend',coverHTML(c))})}
function anim(o,c){const el=elOf(o.id);if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),900)}
function say(o,t,ms=1500){const el=elOf(o.id);if(!el)return;const b=el.querySelector('.bub');b.dir='auto';b.textContent=t;b.classList.add('show');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('show'),ms)}
const timers={};
function later(o,ms,fn){clearTimeout(timers[o.id]);timers[o.id]=setTimeout(fn,ms)}

/* ---------------- room chips ---------------- */
function renderChips(){if(S.v==='city'){chips.innerHTML='';return}chips.innerHTML=B().rooms.map((r,i)=>`<button data-room="${i}">${r.n}</button>`).join('');updChips()}
function curRoom(){if(S.v==='city')return-1;const c=cam()+VW/2,st=roomStarts(B());let k=0;st.forEach((s,i)=>{if(c>=s)k=i});return k}
function updChips(){const k=curRoom();chips.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===k))}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.room,s=roomStarts(B())[i];glideTo(s+B().rooms[i].w/2-VW/2);SND.click()});

/* ---------------- camera motion ---------------- */
let raf=0;
function stopGlide(){cancelAnimationFrame(raf)}
function glide(v){stopGlide();const step=()=>{v*=.93;if(Math.abs(v)<.02)return;const before=cam();setCam(before-v);if(cam()===before)return;raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function glideTo(t){stopGlide();t=clampCam(t);const a=cam(),t0=performance.now();const step=n=>{const k=Math.min(1,(n-t0)/450),e=1-(1-k)**3;setCam(a+(t-a)*e);if(k<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}

/* ---------------- toolbar ---------------- */
const IC={
  flip:'<svg viewBox="0 0 24 24"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
  big:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  small:'<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  del:'<svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/></svg>',
  dress:'<svg viewBox="0 0 24 24"><path d="M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3q-4 3-8 0Z"/></svg>'
};
function showTB(){
  const o=sel&&find(sel);if(!o||S.v==='city'){tb.hidden=true;return}
  const d=!o.ch&&F[o.f],p=d&&pal(d);
  const btn=[o.ch?['dress',IC.dress+'<span>בגדים</span>']:null,p?['color',`<i style="background:${p[(o.c??d.d??0)%p.length]}"></i>`]:null,['flip',IC.flip],['big',IC.big],['small',IC.small],['del',IC.del]].filter(Boolean);
  tb.innerHTML=btn.map(([a,h])=>`<button data-a="${a}" class="${a==='dress'?'wide':''}" aria-label="${a}">${h}</button>`).join('');
  tb.hidden=false;posTB();
}
function posTB(){
  if(tb.hidden)return;const o=sel&&find(sel);if(!o){tb.hidden=true;return}
  const p=pos(o),h=p.lie?14:oh(o);tb.style.visibility=(p.x-cam()<-4||p.x-cam()>VW+4)?'hidden':'visible';let x=(p.x-cam())*U,y=(p.y-h)*U-10;const below=y<70;
  if(below)y=p.y*U+10;
  const w=tb.offsetWidth||200;x=clamp(x,w/2+6,st.clientWidth-w/2-6);
  tb.style.left=x+'px';tb.style.top=y+'px';tb.classList.toggle('below',below);
}
tb.addEventListener('click',e=>{
  const b=e.target.closest('button');const o=sel&&find(sel);if(!b||!o)return;const a=b.dataset.a,d=!o.ch&&F[o.f];
  if(a==='color'){const p=pal(d);o.c=((o.c??d.d??0)+1)%p.length;SND.pop()}
  if(a==='flip'){o.fl=!o.fl;SND.click()}
  if(a==='big'){o.s=Math.min(1.7,+(o.s+.15).toFixed(2));SND.pop()}
  if(a==='small'){o.s=Math.max(.45,+(o.s-.15).toFixed(2));SND.pop()}
  if(a==='del'){removeObj(o);SND.trash();renderLayer();save();return}
  if(a==='dress'){openSheet('ward');return}
  renderLayer();showTB();anim(o,'sq');save();
});

/* ---------------- objects ---------------- */
function removeObj(o){
  const b=B();b.objs.filter(c=>c.ch&&c.sit&&c.sit.f===o.id).forEach(c=>{const p=pos(c);c.x=p.x;c.y=clamp(o.y+2,6,100);c.sit=null});
  b.objs=b.objs.filter(x=>x!==o);if(sel===o.id){sel=null;tb.hidden=true}
}
function addObj(o,popIt){B().objs.push(o);layer.insertAdjacentHTML('beforeend',obHTML(o));if(popIt)anim(o,'pop');return o}
const mkF=(f,x,y)=>({id:uid(),f,x,y,c:F[f].d??0,fl:false,s:1,on:F[f].on??0});
function spawnFood(f,x,y){const o=addObj(mkF(f,clamp(x,2,worldW()-2),y),false);anim(o,'fall');save();return o}
const PHR=['היי!','שלום!','מה קורה?','בוא נשחק!','לה לה לה','חחח','וואו!','אני רעב','איזה כיף','יש לי רעיון!'];
function tapChar(o){
  const p=pos(o);
  if(p.lie){o.x=p.x;o.y=clamp(p.y+14,6,100);o.sit=null;sel=o.id;renderLayer();showTB();anim(o,'hop');say(o,'בוקר טוב!');SND.hi();save();return}
  sel=o.id;o.wave=Math.random()<.5;o.mood=rnd(['happy','wow','laugh']);renderLayer();showTB();anim(o,'hop');say(o,rnd(PHR));SND.hi();
  later(o,1400,()=>{o.mood=null;o.wave=false;refresh(o)});
  if(sheetSt&&sheetSt.mode==='ward')renderSheet();
}
function act(o){
  const d=F[o.f],a=d.act||'';
  if(!a){anim(o,'wig');SND.click();return}
  if(['lamp','open','stove','water','bath','spin'].includes(a)){o.on=o.on?0:1;refresh(o);anim(o,'sq');({lamp:SND.click,open:SND.pop,stove:SND.sizzle,water:SND.water,bath:SND.water,spin:SND.water})[a]()}
  else if(a==='tv'){o.on=((o.on||0)+1)%5;refresh(o);SND.click()}
  else if(a==='fridge'){o.on=1;refresh(o);SND.pop();setTimeout(()=>{spawnFood(rnd(FOODS),o.x+(o.fl?-1:1)*rr(6,12)*o.s,Math.min(100,o.y+3));SND.drop()},300);later(o,1300,()=>{o.on=0;refresh(o)})}
  else if(a==='steam'){o.on=1;refresh(o);SND.sizzle();later(o,1700,()=>{o.on=0;refresh(o)})}
  else if(a==='piano'){SND.note();setTimeout(SND.note,180);say(o,'♪ ♫',900)}
  else if(a==='flush'){SND.flush();anim(o,'wig')}
  else if(a==='tick'){SND.tick();anim(o,'wig')}
  else if(a.startsWith('spawn:')){spawnFood(a.slice(6),o.x+(o.fl?-1:1)*(ow(o)/2+3),Math.min(100,o.y+2));SND.pop();anim(o,'sq')}
  else if(a.startsWith('pet:')){say(o,a.slice(4));anim(o,'sq');(o.f==='cat'?SND.meow:o.f==='dog'?SND.bark:SND.pop)()}
  else if(a==='bounce'){o.x=clamp(o.x+rr(-12,12),2,worldW()-2);refresh(o);anim(o,'hop');SND.boing()}
  else if(a==='drive'){o.x=clamp(o.x+(o.fl?-1:1)*16,2,worldW()-2);const el=refresh(o);if(el)el.classList.add('slide');SND.vroom()}
  else if(a==='ding'){SND.ding();say(o,'קנינו!')}
  else if(a==='strum'){SND.strum();say(o,'♪',800)}
  else if(a==='drum'){SND.drum();anim(o,'sq')}
  save();
}
function tapObj(o){if(o.ch)return tapChar(o);
  sel=o.id;act(o);renderLayer();showTB()}
function headOf(c){const p=pos(c);return{x:p.x,y:p.y-oh(c)*.62}}
function findSeat(o){
  const hip={x:o.x,y:o.y-oh(o)*.45};let best=null,bd=1e9;
  B().objs.forEach(f=>{if(f.ch||!F[f.f].seats)return;F[f.f].seats.forEach((s,i)=>{
    if(B().objs.some(c=>c!==o&&c.ch&&c.sit&&c.sit.f===f.id&&c.sit.i===i))return;
    const sp=seatPoint(f,i);let d;
    if(sp.p==='lie'){const w=ow(f),h=oh(f);d=Math.abs(hip.x-f.x)<w/2&&hip.y>f.y-h-6&&hip.y<f.y+4?Math.abs(hip.x-f.x)*.5:1e9}
    else d=Math.hypot(hip.x-sp.x,hip.y-sp.y);
    if(d<(sp.p==='lie'?99:9*Math.max(1,f.s))&&d<bd){bd=d;best={f:f.id,i,p:sp.p}}})});
  return best}
function eat(c){c.mood='yum';refresh(c);anim(c,'sq');say(c,rnd(['יאמי!','טעים!','מממ...','עוד!']));SND.chomp();later(c,1400,()=>{c.mood=null;refresh(c)})}

/* ---------------- pointer ---------------- */
let PT=null;
const hit=(el,x,y)=>{if(!el||el.hidden||!el.offsetParent)return false;const r=el.getBoundingClientRect();return x>=r.left-6&&x<=r.right+6&&y>=r.top-6&&y<=r.bottom+6};
/* pictures have see-through parts: a touch there goes to whatever is under it */
const AM={};
function alphaAt(img,x,y){const s=img.currentSrc||img.src;let m=AM[s];
  if(!m){m=AM[s]={ok:false};if(img.complete&&img.naturalWidth){try{const W=Math.min(96,img.naturalWidth),H=Math.max(1,Math.round(W*img.naturalHeight/img.naturalWidth)),cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(img,0,0,W,H);m.d=g.getImageData(0,0,W,H).data;m.W=W;m.H=H;m.ok=true}catch(e){}}}
  if(!m.ok)return 255;const r=img.getBoundingClientRect();
  // undo rotation (lying) by mapping through the element's transform is costly; use the box for rotated pictures
  let u=(x-r.left)/r.width;const v=(y-r.top)/r.height;if(img.closest('.tf')&&/scaleX\(-1\)/.test(img.closest('.tf').style.transform))u=1-u;
  if(u<0||u>1||v<0||v>1)return 0;
  const px=Math.min(m.W-1,u*m.W|0),py=Math.min(m.H-1,v*m.H|0);return m.d[(py*m.W+px)*4+3]}
function pickOb(e){
  const off=[];let el=null;
  for(let n=0;n<8;n++){const t=document.elementFromPoint(e.clientX,e.clientY);const o=t&&t.closest&&t.closest('.ob');if(!o)break;
    if(t.classList.contains('art')&&alphaAt(t,e.clientX,e.clientY)<40){off.push(t);t.style.pointerEvents='none';continue}
    el=o;break}
  off.forEach(t=>t.style.pointerEvents='');return el}
function wpt(x,y){const r=st.getBoundingClientRect();return{x:cam()+(x-r.left)/U,y:(y-r.top)/U}}
st.addEventListener('pointerdown',e=>{
  if(PT||e.button>0||e.target.closest('.ui'))return;
  const el=pickOb(e);
  if(el&&el.dataset.cover){PT={sx:e.clientX,sy:e.clientY,moved:false,mode:'cover',el,c:find(el.dataset.cover),e};stopGlide();return}
  PT={sx:e.clientX,sy:e.clientY,lx:e.clientX,lt:performance.now(),v:0,moved:false,mode:el?'obj':'pan',el,o:el?find(el.dataset.id):null,target:e.target,e,w0:wpt(e.clientX,e.clientY)};
  stopGlide();
});
sheet.addEventListener('pointerdown',e=>{
  const it=e.target.closest('[data-spawn]');if(!it||PT||e.button>0)return;
  PT={sx:e.clientX,sy:e.clientY,moved:false,mode:'spawn',spec:it.dataset.spawn,e};
});
function startDrag(){
  PT.el.classList.add('drag');PT.el.style.zIndex=9999;document.body.classList.add('dragging');tb.hidden=true;SND.pick();
  const loop=()=>{if(!PT||PT.mode!=='obj')return;const r=st.getBoundingClientRect(),x=PT.e.clientX;let v=0;
    if(x<r.left+60)v=-1;else if(x>r.right-60)v=1;
    if(v){const c=cam();setCam(c+v);if(cam()!==c)moveObj(PT.e)}requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
}
function moveObj(e){
  const o=PT.o,w=wpt(e.clientX,e.clientY);
  o.x=clamp(w.x+PT.dx,1,worldW()-1);o.y=clamp(w.y+PT.dy,4,106);
  PT.el.style.left=`calc(${o.x}*var(--u))`;PT.el.style.top=`calc(${o.y}*var(--u))`;
  if(!o.ch)B().objs.forEach(c=>{if(!(c.ch&&c.sit&&c.sit.f===o.id))return;const p=pos(c),ce=elOf(c.id),cv=layer.querySelector(`[data-cover="${c.id}"]`);
    if(ce){ce.style.left=`calc(${p.x}*var(--u))`;ce.style.top=`calc(${p.y}*var(--u))`;ce.style.zIndex=10000}
    if(cv){cv.style.left=PT.el.style.left;cv.style.top=PT.el.style.top;cv.style.zIndex=10001}});
  if(o.ch&&e.clientX!==undefined){const mv=Math.abs(e.clientX-(PT.wx??e.clientX))+Math.abs(e.clientY-(PT.wy??e.clientY));PT.wx=e.clientX;PT.wy=e.clientY;
    if(mv>1){PT.el.classList.add('walk');clearTimeout(PT.wt);const el=PT.el;PT.wt=setTimeout(()=>el.classList.remove('walk'),180)}}
  trash.classList.toggle('hot',hit(trash,e.clientX,e.clientY));
  bagBtn.classList.toggle('hot',hit(bagBtn,e.clientX,e.clientY));
}
addEventListener('pointermove',e=>{
  if(!PT)return;PT.e=e;
  if(!PT.moved){
    if(Math.hypot(e.clientX-PT.sx,e.clientY-PT.sy)<8)return;
    if(PT.mode==='spawn'){
      if(S.v==='city'){PT=null;return}
      const o=makeSpawn(PT.spec);if(!o){PT=null;return}
      const w=wpt(e.clientX,e.clientY);o.x=w.x;o.y=w.y+oh(o)/2;addObj(o);
      Object.assign(PT,{mode:'obj',o,el:elOf(o.id),dx:0,dy:oh(o)/2});
    }else if(PT.mode==='obj'){
      const o=PT.o;if(!o){PT=null;return}
      if(o.sit){const p=pos(o);o.x=p.x;o.y=p.y;o.sit=null;PT.el=refresh(o)}
      PT.dx=o.x-PT.w0.x;PT.dy=o.y-PT.w0.y;
    }
    PT.moved=true;
    if(PT.mode==='obj')startDrag();
  }
  if(PT.mode==='cover'){const an=PT.c&&elOf(PT.c.id)?.querySelector('.an');if(an){an.style.maskImage=an.style.webkitMaskImage='none'}PT.el.style.transform=`translate(calc(-50% + ${e.clientX-PT.sx}px),calc(-100% + ${e.clientY-PT.sy}px))`;return}
  if(PT.mode==='pan'){const n=performance.now(),d=(e.clientX-PT.lx)/U;setCam(cam()-d);PT.v=d/Math.max(8,n-PT.lt)*16;PT.lx=e.clientX;PT.lt=n}
  else if(PT.mode==='obj')moveObj(e);
});
addEventListener('pointerup',e=>{
  if(!PT)return;const p=PT;PT=null;document.body.classList.remove('dragging');trash.classList.remove('hot');bagBtn.classList.remove('hot');
  if(p.mode==='cover'){const bd=p.c&&find(p.c.sit.f);if(bd){bd.nb=1;const w=wpt(e.clientX,e.clientY),k=bd.f==='kidsBed'?'quilt':'blanket',o=mkF(k,0,0);o.c=bd.c;o.fl=bd.fl;
      if(p.moved){o.x=clamp(w.x,2,worldW()-2);o.y=clamp(w.y+oh(o)/2,80,100)}else{o.x=clamp(bd.x+ow(bd)*(bd.fl?-.62:.62),2,worldW()-2);o.y=clamp(bd.y+2,80,100)}
      renderLayer();addObj(o);anim(o,'fall');SND.pop();save()}return}
  if(!p.moved){if(p.mode==='spawn')tapSpawn(p.spec);else if(p.mode==='obj'&&p.o)tapObj(p.o);else if(p.mode==='pan')tapBg(p.target);return}
  if(p.mode==='pan'){if(performance.now()-p.lt<80)glide(p.v);return}
  if(p.mode==='obj')drop(p.o,p.el,e.clientX,e.clientY);
});
addEventListener('pointercancel',()=>{if(!PT)return;const p=PT;PT=null;document.body.classList.remove('dragging');if(p.mode==='obj'&&p.moved){p.o.y=clamp(p.o.y,6,100);renderLayer();save()}});
st.addEventListener('wheel',e=>{e.preventDefault();stopGlide();setCam(cam()+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/U*.6)},{passive:false});
addEventListener('keydown',e=>{if(e.target.id==='xin'&&e.key==='Enter'){const c=sheet.querySelector('[data-xcheck],[data-xnext]');if(c)c.click();return}if(e.target.closest&&e.target.closest('input'))return;if(e.key==='ArrowLeft')glideTo(cam()-VW*.6);if(e.key==='ArrowRight')glideTo(cam()+VW*.6);if(e.key==='Escape'){closeSheet();sel=null;renderLayer();tb.hidden=true}});

function drop(o,el,x,y){
  if(el)el.classList.remove('drag','walk');
  if(hit(trash,x,y)){removeObj(o);SND.trash();renderLayer();save();return}
  if(hit(bagBtn,x,y)){removeObj(o);o.sit=null;delete o.mood;delete o.wave;S.bag.push(o);SND.bag();$('#bagN').textContent=S.bag.length;anim2(bagBtn);renderLayer();if(sheetSt&&sheetSt.mode==='bag')renderSheet();save();return}
  if(sheetSt&&hit(sheet,x,y)&&sheetSt.mode!=='ward'&&sheetSt.mode!=='eng'){removeObj(o);SND.trash();renderLayer();save();return}
  if(!o.ch&&F[o.f].food){const cy=o.y-oh(o)/2;const c=B().objs.find(c=>c.ch&&!pos(c).lie&&Math.hypot(headOf(c).x-o.x,headOf(c).y-cy)<7*c.s+2);if(c){removeObj(o);renderLayer();eat(c);save();return}}
  if(!o.ch&&F[o.f].bk){const cy=o.y-oh(o)/2,bd=B().objs.find(f=>!f.ch&&BEDS[f.f]&&f.nb&&Math.abs(o.x-f.x)<ow(f)/2&&cy>f.y-oh(f)-3&&cy<f.y+3);
    if(bd){delete bd.nb;removeObj(o);sel=null;renderLayer();SND.pop();save();return}}
  if(o.ch){const s=findSeat(o);if(s){o.sit={f:s.f,i:s.i};delete o.unc;sel=null;renderLayer();if(s.p==='lie'){SND.sleep();say(o,'לילה טוב',1200)}else{SND.pop();anim(o,'sq')}save();return}}
  o.y=clamp(o.y,6,100);sel=o.id;renderLayer();showTB();SND.drop();save();
}
function anim2(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}

/* ---------------- spawning from sheets ---------------- */
function makeSpawn(spec){
  const [k,v]=spec.split(':');
  if(k==='f')return mkF(v,0,0);
  if(k==='c'){const l=JSON.parse(JSON.stringify(tempChars[+v]));if(l.k==='doll'){tempChars[+v]={k:'doll',d:DOLL.random()};setTimeout(()=>sheetSt&&sheetSt.mode==='chars'&&renderSheet(),400)}return newChar(0,0,l)}
  if(k==='b'){const i=S.bag.findIndex(o=>o.id===v);if(i<0)return null;const o=S.bag.splice(i,1)[0];$('#bagN').textContent=S.bag.length||'';setTimeout(()=>sheetSt&&sheetSt.mode==='bag'&&renderSheet(),0);return o}
  return null;
}
function tapSpawn(spec){
  if(S.v==='city')return;
  const o=makeSpawn(spec);if(!o)return;
  o.x=cam()+VW/2+rr(-10,10);
  o.y=o.ch?97:F[o.f].L===1?42:F[o.f].L===0?98:F[o.f].food?88:93;
  addObj(o,true);sel=o.id;renderLayer();showTB();SND.pop();save();
}

/* ---------------- city ---------------- */
function tapBg(t){
  if(S.v==='city'){const g=t.closest&&t.closest('[data-lot]');if(g)lotTap(+g.dataset.lot);return}
  if(sel){sel=null;tb.hidden=true;renderLayer()}
  if(sheetSt&&sheetSt.mode==='ward')closeSheet();
}
function lotTap(i){
  if(S.build||!S.lots[i]){openSheet('build',i);SND.click();return}
  enter(i);
}
let busy=false;
function enter(i){
  if(busy)return;busy=true;
  const r=st.getBoundingClientRect(),x=(lotX(i)+LOTW/2-S.cam)*U;
  view.style.transformOrigin=`${x}px ${r.height*.6}px`;
  st.classList.add('zoomin');SND.pop();closeSheet();
  setTimeout(()=>{S.v='bld';S.cur=i;sel=null;tb.hidden=true;st.classList.remove('zoomin');render();view.style.transformOrigin='50% 60%';st.classList.add('fadein');setTimeout(()=>{st.classList.remove('fadein');busy=false},420);showHint('גוררים את הרקע כדי ללכת בבית · גוררים כל חפץ ודמות');save()},330);
}
function leave(){
  if(busy)return;busy=true;const i=S.cur;sel=null;tb.hidden=true;closeSheet();
  S.v='city';S.cam=lotX(i)+LOTW/2-VW/2;render();
  view.style.transformOrigin='50% 60%';st.classList.add('zoomout');SND.pop();
  setTimeout(()=>{st.classList.remove('zoomout');busy=false},420);save();
}
$('#back').addEventListener('click',leave);
const mapEl=$('#map');let mapBusy=false;
function openMap(){document.body.classList.add('mapon');mapEl.hidden=false;mapEl.classList.remove('out','zoom');closeSheet();tb.hidden=true}
mapEl.addEventListener('click',()=>{if(mapBusy)return;mapBusy=true;SND.pop();mapEl.classList.add('zoom');
  setTimeout(()=>{document.body.classList.remove('mapon');mapEl.classList.add('out');setTimeout(()=>{mapEl.hidden=true;document.body.classList.remove('mapon');mapEl.classList.remove('out','zoom');mapBusy=false},460)},950)});
$('#bMap').addEventListener('click',()=>{SND.click();openMap()});
$('#bBuild').addEventListener('click',()=>{S.build=!S.build;render();SND.click();if(S.build)showHint('מצב בנייה: נוגעים בבניין כדי להחליף או להרוס');else closeSheet()});
let hintT=0;
function showHint(t){hint.textContent=t;hint.classList.add('show');clearTimeout(hintT);hintT=setTimeout(()=>hint.classList.remove('show'),4200)}

/* ---------------- sheets ---------------- */
function cheer(){if(S.v!=='bld')return;const k=curRoom(),st0=roomStarts(B())[k],w=B().rooms[k].w;
  const cs=B().objs.filter(o=>o.ch&&(o.sit?(()=>{const f=find(o.sit.f);return f&&f.x>=st0&&f.x<st0+w})():o.x>=st0&&o.x<st0+w));
  const c=cs.length?cs[Math.floor(Math.random()*cs.length)]:null;if(!c)return;anim(c,'hop');say(c,rnd(['Great!','Good job!','Yes! ⭐','Well done!','Super!']),1800)}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>{const m=b.dataset.open;if(sheetSt&&sheetSt.mode===m)closeSheet();else{openSheet(m);SND.click()}}));
function openSheet(mode,arg){sheetSt={mode,arg,tab:sheetSt&&sheetSt.mode===mode?sheetSt.tab:null};sheet.hidden=false;document.body.classList.add('sheet-open');renderSheet()}
function closeSheet(){sheetSt=null;sheet.hidden=true;document.body.classList.remove('sheet-open');document.querySelectorAll('[data-open]').forEach(b=>b.classList.remove('on'))}
const sw=(k,v,on)=>`<button class="sw${on?' on':''}" style="background:${v}" data-k="${k}" data-v="${v}" aria-label="צבע"></button>`;
function renderSheet(){
  if(!sheetSt)return;const m=sheetSt.mode;let head='',body='';
  document.querySelectorAll('[data-open]').forEach(b=>b.classList.toggle('on',b.dataset.open===m));
  if(m==='furn'){
    const tab=sheetSt.tab||'living';sheetSt.tab=tab;
    head=`<b>רהיטים וחפצים</b><div class="tabs">${CATS.map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}</div>`;
    body=`<div class="grid">${Object.values(F).filter(d=>d.cat===tab).map(d=>`<button class="tile" data-spawn="f:${d.id}">${furnSVG(d,d.d,d.on)}<span>${d.n}</span></button>`).join('')}</div><p class="tip">גוררים למעלה אל החדר, או נוגעים כדי להוסיף</p>`;
  }else if(m==='decor'){
    const k=curRoom(),r=B().rooms[k],wc=WALLC[r.wall[1]],fc=FLOORC[r.floor[1]];
    head=`<b>עיצוב החדר: ${r.n}</b><div class="tabs"><button data-room="-1">‹ הקודם</button><button data-room="1">הבא ›</button></div>`;
    const pv=(fn,p,c,id)=>`<svg viewBox="0 0 24 24"><defs>${fn(p,c,id)}</defs><rect width="24" height="24" fill="url(#${id})"/>${fn===wallPat&&p===4?R(0,13,24,11,0,sh(c,-.12))+R(0,12.4,24,1.2,0,'#fff'):''}</svg>`;
    body=`<div class="rows">
      <div class="row"><span>טפט</span>${WALLP.map((n,i)=>`<button class="pt${r.wall[0]===i?' on':''}" data-wp="${i}" title="${n}">${pv(wallPat,i,wc,'pw'+i)}</button>`).join('')}</div>
      <div class="row"><span>צבע קיר</span>${WALLC.map((c,i)=>`<button class="sw${r.wall[1]===i?' on':''}" style="background:${c}" data-wc="${i}" aria-label="צבע קיר"></button>`).join('')}</div>
      <div class="row"><span>רצפה</span>${FLOORP.map((n,i)=>`<button class="pt${r.floor[0]===i?' on':''}" data-fp="${i}" title="${n}">${pv(floorPat,i,fc,'pf'+i)}</button>`).join('')}</div>
      <div class="row"><span>צבע רצפה</span>${FLOORC.map((c,i)=>`<button class="sw${r.floor[1]===i?' on':''}" style="background:${c}" data-fc="${i}" aria-label="צבע רצפה"></button>`).join('')}</div></div>`;
  }else if(m==='chars'){
    head=`<b>דמויות</b>`;
    body=`<div class="grid">${tempChars.map((l,i)=>`<button class="tile ct" data-spawn="c:${i}">${charSVG(l)}${CHAR.isDoll(l)?'':`<span>${CHAR.BY[l.k].n}</span>`}</button>`).join('')}<button class="tile ct" data-more="1" style="font-size:34px">🎲<span>עוד ילדים</span></button></div><p class="tip">גוררים דמות אל הבית. נוגעים בדמות בבית כדי להחליף לה בגדים</p>`;
  }else if(m==='ward'){
    const c=sel&&find(sel);if(!c||!c.ch){closeSheet();return}
    c.look=CHAR.fix(c.look);const who=CHAR.BY[c.look.k];
    if(CHAR.isDoll(c.look)){const d=c.look.d,t=sheetSt.dtab||'hair',cat=DOLL.CATS.find(x=>x.k===t),col=DOLL.COLS[t];sheetSt.dtab=t;
      head=`<b>מלתחה</b><div class="tabs">${DOLL.CATS.map(x=>`<button data-dtab="${x.k}" class="${x.k===t?'on':''}">${x.n}</button>`).join('')}<button data-dice="1" class="dice">הפתעה!</button></div>`;
      body=`<div class="dwrap"><div class="dprev">${DOLL.html(d,'stand')}</div><div class="dright">`+(col?`<div class="row dcol"><span>${col[1]}</span>${col[2].map(([v,n,bg])=>`<button class="sw${(d[col[0]]||col[2][0][0])===v?' on':''}" style="background:${bg}" data-dk="${col[0]}" data-dv="${v}" aria-label="${n}"></button>`).join('')}</div>`:'')+
        `<div class="grid dgrid">${cat.o.map(o=>{const v=Array.isArray(o)?o[0]:o;return`<button class="tile dt${d[t]===v?' on':''}" data-dk="${t}" data-dv="${v}">${DOLL.thumb(d,t,v)}</button>`}).join('')}</div></div></div>`;
    }else{
    head=`<b>הבגדים של ${who.n}</b><div class="tabs"><button data-dice="1" class="dice">הפתעה!</button></div>`;
    body=`<div class="grid g1">${who.o.map((n,i)=>`<button class="tile ot${(c.look.o||0)===i?' on':''}" data-k="o" data-n="${i}" title="${n}">${charSVG({k:c.look.k,o:i})}<span>${n}</span></button>`).join('')}</div><p class="tip">נוגעים בתלבושת כדי להחליף</p>`;}
  }else if(m==='build'){
    const i=sheetSt.arg,cur=S.lots[i];
    head=`<b>${cur?'להחליף את '+BT[cur].n+'?':'מה נבנה כאן?'}</b><div class="tabs">${cur?'<button data-demolish="1" class="warn">להרוס</button>':''}</div>`;
    body=`<div class="grid g1">${Object.entries(BT).map(([k,b])=>`<button class="tile bt${k===cur?' on':''}" data-build="${k}"><img class="art" src="img/city/${k}.webp" alt="" draggable="false"><span>${b.n}</span></button>`).join('')}</div>${cur?'<p class="tip">בבנייה חדשה כל מה שבתוך הבניין הישן נעלם</p>':''}`;
  }else if(m==='eng'){
    const k=curRoom(),rn=k>=0?B().rooms[k].n:'';head=ENG.head(rn);body=ENG.body(rn);
  }else if(m==='bag'){
    head=`<b>התיק שלי</b>`;
    body=S.bag.length?`<div class="grid">${S.bag.map(o=>`<button class="tile${o.ch?' ct':''}" data-spawn="b:${o.id}">${o.ch?charSVG(o.look):furnSVG(F[o.f],0,o.on)}</button>`).join('')}</div><p class="tip">גוררים מהתיק אל הבניין</p>`
      :`<p class="empty">התיק ריק. גוררים לתוכו דמות או חפץ, יוצאים לעיר ונכנסים לבניין אחר כדי להוציא אותם שם.</p>`;
  }
  sheet.classList.toggle('eng',m==='eng');
  sheet.innerHTML=`<div class="sh-head">${head}<button class="x" data-close="1" aria-label="סגירה"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="sh-body">${body}</div>`;
}
sheet.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.dataset.spawn)return;const D=b.dataset;
  if(D.close){closeSheet();return}
  if(sheetSt.mode==='eng'){const k=curRoom(),rn=k>=0?B().rooms[k].n:'',xi=sheet.querySelector('#xin'),r=ENG.click(D,rn,xi?xi.value:undefined);
    if(r==='good'){SND.hi();cheer()}else if(r==='bad'){SND.boing();if(xi){renderSheet();const n=sheet.querySelector('#xin');if(n){n.focus();n.classList.add('no')}return}b.classList.add('no');setTimeout(renderSheet,650);return}else if(r==='redraw')SND.click();
    if(r){const bb=sheet.querySelector('.sh-body'),sc=bb&&bb.scrollTop;renderSheet();const nb=sheet.querySelector('.sh-body');if(nb&&sc!=null&&D.tick)nb.scrollTop=sc}return}
  if(D.tab){sheetSt.tab=D.tab;renderSheet();SND.click();return}
  if(D.more){tempChars=tempChars.map(()=>({k:'doll',d:DOLL.random()}));renderSheet();SND.magic();return}
  if(sheetSt.mode==='decor'){
    if(D.room){glideTo(roomStarts(B())[clamp(curRoom()+(+D.room),0,B().rooms.length-1)]+B().rooms[clamp(curRoom()+(+D.room),0,B().rooms.length-1)].w/2-VW/2);setTimeout(renderSheet,480);SND.click();return}
    const r=B().rooms[curRoom()];
    if(D.wp)r.wall[0]=+D.wp;if(D.wc)r.wall[1]=+D.wc;if(D.fp)r.floor[0]=+D.fp;if(D.fc)r.floor[1]=+D.fc;
    bg.innerHTML=roomsSVG(B());renderSheet();SND.pop();save();return}
  if(sheetSt.mode==='ward'){
    const c=sel&&find(sel);if(!c)return;
    if(D.dtab){sheetSt.dtab=D.dtab;renderSheet();SND.click();return}
    if(CHAR.isDoll(c.look)){if(D.dice){c.look.d=DOLL.random();SND.magic()}else if(D.dk){DOLL.set(c.look.d,D.dk,D.dv);SND.pop()}else return;
      refresh(c);anim(c,'hop');say(c,rnd(['יפה לי?','וואו!','סטייל!','אני אוהבת את זה','מושלם']));const sc=sheet.querySelector('.sh-body .grid')?.scrollLeft;renderSheet();const g=sheet.querySelector('.sh-body .grid');if(g&&sc!=null)g.scrollLeft=sc;save();return}
    if(D.dice){const n=CHAR.BY[c.look.k].o.length;c.look.o=((c.look.o||0)+1+Math.floor(Math.random()*(n-1)))%n;SND.magic()}else if(D.n!==undefined){c.look[D.k]=+D.n;SND.pop()}else if(D.k){c.look[D.k]=D.v;SND.pop()}
    refresh(c);anim(c,'hop');say(c,rnd(['יפה לי?','וואו!','סטייל!','אני אוהב את זה','מושלם']));renderSheet();save();return}
  if(sheetSt.mode==='build'){
    const i=sheetSt.arg;
    if(D.demolish){S.lots[i]=null;delete S.blds[i];closeSheet();render();SND.trash();save();return}
    if(D.build){if(S.lots[i]===D.build){closeSheet();if(!S.build)enter(i);return}
      S.lots[i]=D.build;S.blds[i]=makeBld(D.build);newLot=i;closeSheet();render();newLot=-1;SND.build();save();
      showHint(`נבנה ${BT[D.build].n}! נוגעים בו כדי להיכנס`);return}
  }
});
$('#reset').addEventListener('click',e=>{const b=e.currentTarget;if(b.dataset.sure){S=newCity();S.build=false;closeSheet();render();SND.build();save();b.dataset.sure='';b.textContent='עיר חדשה';return}b.dataset.sure='1';b.textContent='בטוח? עוד לחיצה';setTimeout(()=>{b.dataset.sure='';b.textContent='עיר חדשה'},3000)});

/* ---------------- start ---------------- */
addEventListener('resize',()=>{resize();posTB()});
render();resize();
showHint(S.v==='city'?'גוררים עם האצבע כדי לטייל בעיר · נוגעים בבניין כדי להיכנס':'גוררים את הרקע כדי ללכת בבית');
})();
