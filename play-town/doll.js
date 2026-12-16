/* Little Town — dress-up dolls as characters.
   A doll look is {k:'doll', d:{skin,hair,hc,eye,brow,bc,nose,mouth,lc,fx,xc,shirt,pants,shoe,top}}.
   It is drawn as stacked picture layers from doll/ (meta in doll/meta.js: name -> [x,y,w,h] on an 832x1248 canvas,
   1530x656 for lying). Standing and sitting share the head; sleeping is a lying picture with its own hair layers. */
(function(){
const P='doll/',M=window.DOLLMETA||{};
const url=f=>(window.DOLLCUTS||{})[f]||(window.DOLLSRC?window.DOLLSRC[f]:P+f); // DOLLSRC: pictures built into one file
const CATS=[
 {k:'skin',n:'צבע עור',o:[['base','#f2bf9c'],['fair','#f6d3c4'],['tan','#d49a6e'],['dark','#7a4a2e']]},
 {k:'hair',n:'תסרוקת',o:['none','hair_long','hair_straight','hair_mermaid','hair_halfup','hair_pony','hair_pig','hair_bun','hair_braids','hair_bob','hair_puffs','hair_afro','hair_curly','hair_boy','hair_spiky']},
 {k:'eye',n:'עיניים',o:['eye_brown','eye_brown_lash','eye_blue','eye_blue_lash','eye_green','eye_green_lash','eye_hazel','eye_hazel_lash','eye_grey','eye_grey_lash','eye_amber','eye_amber_lash','eye_almond','eye_almond_lash','eye_mono','eye_mono_lash','eye_big','eye_big_lash']},
 {k:'brow',n:'גבות',o:['none','brow_soft','brow_thick','brow_straight','brow_thin','brow_bushy','brow_round']},
 {k:'nose',n:'אף',o:['nose_button','nose_round','nose_freckle']},
 {k:'mouth',n:'פה',o:['mouth_soft','mouth_sweet','mouth_full','mouth_pout','mouth_o','mouth_sad']},
 {k:'fx',n:'סומק ונמשים',o:['none','fx_blush','fx_freckles','fx_both']},
 {k:'shirt',n:'חולצות',o:['none','shirt_tee','shirt_stripe','shirt_rainbow','shirt_bolt','shirt_lilac','shirt_sweat','shirt_zip','shirt_flannel']},
 {k:'pants',n:'מכנסיים',o:['none','pants_jeans','pants_leggings','pants_floral','pants_jogger','pants_cargo','pants_shorts','pants_skirt']},
 {k:'shoe',n:'נעליים',o:['none','shoe_white','shoe_pink','shoe_high','shoe_boots','shoe_run','shoe_canvas','shoe_flats','shoe_sandal','shoe_rain','shoe_bunny']},
 {k:'top',n:'תלבושות',o:['none','top_unicorn','top_skater','top_hero','top_princess','top_astro','top_denim','top_soccer','top_winter','top_overalls','top_dress','top_hoodie','top_pjs','top_ballet','top_rain']},
];
const COLS={
 hair:['hc','צבע שיער',[['brown','חום','#6b4226'],['black','שחור','#1d1a1a'],['blonde','בלונדיני','#e2b866'],['ginger','ג׳ינג׳י','#b5512a'],['pink','ורוד','#e8a0b8'],['purple','סגול','#9479c4']]],
 mouth:['lc','צבע שפתיים',[['nat','טבעי','#e7a89a'],['pink','ורוד','#ec6f9a'],['coral','אלמוג','#f2846a'],['berry','פטל','#9e2343']]],
 brow:['bc','צבע גבות',[['brown','חום','#4a3324'],['black','שחור','#1b1716'],['blonde','בלונדיני','#c9a25c'],['ginger','ג׳ינג׳י','#9c4a26']]],
 fx:['xc','צבע נמשים',[['light','ג׳ינג׳י בהיר','#d6804e'],['ginger','ג׳ינג׳י','#c4602e'],['brown','חום','#965c3a'],['dark','חום כהה','#66402a']]]};
const ORDER=['pants','shoe','shirt','top','fx','nose','mouth','eye','brow','hair'];
const CUT=['pants_floral','pants_jeans','pants_jogger','pants_leggings','top_astro','top_ballet','top_hoodie','top_pjs','top_princess','top_rain','top_soccer','top_winter'];
const FOCUS={hair:[176,0,480],eye:[296,170,240],brow:[296,150,240],nose:[336,240,160],mouth:[316,250,200],fx:[286,210,260],top:[166,340,500],shirt:[166,330,500],pants:[196,560,440],shoe:[266,980,300]};
// picture box of each pose on its canvas [x,y,w,h]
const BOX=window.DOLLBOX||{stand:[0,0,832,1248],sit:[0,0,832,1248],sleep:[0,0,1530,656]};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const hidden=(d,k)=>d.top&&d.top!=='none'&&['shirt','pants','shoe'].includes(k);
function full(d,k,v){if(v==='none')return v;
  if(k==='hair')return v+'_'+(d.hc||'brown');
  if(k==='brow'&&d.bc&&d.bc!=='brown')return v+'_'+d.bc;
  if(k==='mouth'){const n=v+'_'+(d.lc||'nat');return M[n]?n:v+'_nat'}
  return v}
const frk=d=>'fx_freckles'+(d.xc&&d.xc!=='light'?'_'+d.xc:'');
const names=(d,k,v)=>k==='fx'?(v==='fx_both'?['fx_blush',frk(d)]:v==='fx_freckles'?[frk(d)]:[v]):[full(d,k,v)];
// each picture holds the 4 skin tones one under another
const SK={base:0,fair:1,tan:2,dark:3};
const SZ={base:[0,0,832,1248],sit_base:[0,0,832,1248],lie_base:[0,0,1530,656]};
function random(){const d={};
  for(const c of CATS){const a=c.o.filter(x=>['hair','top','shirt','pants','shoe'].includes(c.k)?x!=='none':true);const x=rnd(a);d[c.k]=Array.isArray(x)?x[0]:x}
  d.hc=rnd(COLS.hair[2])[0];d.lc=rnd(COLS.mouth[2])[0];d.bc=Math.random()<.7?'brown':rnd(COLS.brow[2])[0];d.xc=rnd(COLS.fx[2])[0];
  if(Math.random()<.75)d.top='none';else{d.shirt='none';d.pants='none'}
  if(d.top==='none'&&d.shirt==='none')d.shirt='shirt_tee';
  return d}
function fix(d){if(!d||typeof d!=='object')return random();if(!d.nose||d.nose==='none')d.nose='nose_button';if(!d.eye)d.eye='eye_brown';if(!d.mouth)d.mouth='mouth_soft';if(!d.skin)d.skin='base';return d}
const pc=(v,t)=>(v/t*100).toFixed(3)+'%';
// a layer: [x,y,w,h] on the canvas, or [x,y,w,h,file,ax] when it sits at ax in a shared picture of [AW] width (AT)
function lay(n,s,box,extra=''){const m=M[n]||SZ[n];if(!m)return'';const[x,y,w,h,f,ax]=m;
  const im=f?`width:${pc(window.DOLLAW[f],w)};left:-${pc(ax,w)};`:'';
  return`<span class="dp" style="left:${pc(x-box[0],box[2])};top:${pc(y-box[1],box[3])};width:${pc(w,box[2])};aspect-ratio:${w}/${h};${extra}"><img src="${url((f||n)+'.webp')}" alt="" draggable="false" style="${im}top:-${(SK[s]||0)*100}%"></span>`}
function maskCSS(urls){if(!urls.length)return'';const m=urls.map(u=>`url(${u})`).join(',');
  return`-webkit-mask-image:${m};mask-image:${m};-webkit-mask-size:100% 100%;mask-size:100% 100%;mask-composite:intersect;-webkit-mask-composite:source-in;`}
// the layers of a doll in a pose, as html (positioned in % of the pose box)
function inner(d,pose){d=fix(d);const s=d.skin;
  if(pose==='sleep'){const b=BOX.sleep;let h=lay('lie_base',s,b);
    if(d.hair&&d.hair!=='none')h+=lay('lie_'+full(d,'hair',d.hair),s,b);return h}
  const sit=pose==='sit',b=sit?BOX.sit:BOX.stand;
  const cuts=[];
  if(!sit)ORDER.forEach(k=>{if(d[k]&&d[k]!=='none'&&!hidden(d,k)&&CUT.includes(d[k]))cuts.push(url('cut_'+d[k]+'.png'))});
  if(d.pants&&d.pants!=='none'&&!hidden(d,'pants'))cuts.push(url((sit?'cut_sit_pantsany':'cut_pantsany')+'.png'));
  let h=lay(sit?'sit_base':'base',s,b,maskCSS(cuts));
  for(const k of ORDER){if(!d[k]||d[k]==='none'||hidden(d,k))continue;
    const clothes=['pants','shoe','shirt','top'].includes(k);
    for(const n of names(d,k,d[k]))h+=lay((sit&&clothes?'sit_':'')+n,s,b)}
  return h}
function html(d,pose='stand'){const b=BOX[pose]||BOX.stand;return`<span class="dl art" style="aspect-ratio:${b[2]}/${b[3]}">${inner(d,pose)}</span>`}
// a close-up of one option, for the wardrobe
function thumb(d,k,v){
  if(k==='skin'){const c=CATS[0].o.find(o=>o[0]===v);return`<span class="dsw" style="background:radial-gradient(circle at 35% 30%,#fff6,transparent 45%),${c[1]}"></span>`}
  if(v==='none')return`<span class="dno">✕</span>`;
  const t=Object.assign({},d,{[k]:v}),box=FOCUS[k],b=[box[0],box[1],box[2],box[2]];let h='';
  if(k!=='top'&&k!=='hair')h+=lay('base',t.skin,b,'opacity:.9;');
  for(const n of names(t,k,v))h+=lay(n,t.skin,b);
  return`<span class="dth">${h}</span>`}
// set one option, keeping outfits and separates apart
function set(d,k,v){d[k]=v;if(k==='top'&&v!=='none'){d.shirt='none';d.pants='none'}if(['shirt','pants','shoe'].includes(k)&&v!=='none')d.top='none';
  if(k==='shirt'||k==='pants'){}}
window.DOLL={CATS,COLS,BOX,ORDER,CUT,FOCUS,SK,random,fix,html,thumb,set,names,lay,maskCSS,hidden};
})();
