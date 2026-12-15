/* Little Town — characters. viewBox -10 -24 80 148; feet at y=124, hips at y=86. */
(function(){
const {sh,R,C,E,P,L}=ART;
const SKIN=['#ffe0c2','#f1c19a','#d9a273','#b07a4f','#8d5a3b','#5c3a24','#b5e48c','#cdb4ff','#9bf6ff','#ffafcc'];
const HAIRC=['#2b1b12','#5c3a24','#a0522d','#e9b44c','#f4f1de','#e63946','#ff70a6','#3a86ff','#8338ec','#06d6a0'];
const CLOTH=['#ff5d8f','#ffd23f','#3a86ff','#06d6a0','#ff8c42','#8338ec','#ffffff','#22223b','#e63946','#a7c957','#4cc9f0','#cdb4ff'];
const OPT={
  eyes:['נקודות','גדולות','ריסים','מחייכות'],
  hs:['קצר','פקעת','ארוך','קוצים','קוקיות','קירח','מתולתל','אפרו','קארה','קוקו'],
  hat:['בלי','כובע מצחייה','כובע צמר','כתר','פפיון','פרח','אוזני ארנב','כובע מסיבה','צילינדר','אוזניות'],
  gl:['בלי','עגולים','שמש','לבבות'],
  top:['חולצה','פסים','קפוצ׳ון','שמלה','סרבל','סוודר','גופייה','ז׳קט'],
  bot:['מכנסיים','קצרים','חצאית'],
  shoe:['סניקרס','מגפיים']
};
const HEADVB='-12 -26 84 86', FULLVB='-10 -24 80 148';
const rnd=a=>a[Math.floor(Math.random()*a.length)], ri=n=>Math.floor(Math.random()*n);
function randLook(){
  const top=ri(8);
  return {skin:rnd(SKIN),eyes:ri(4),hs:ri(10),hc:rnd(HAIRC),hat:Math.random()<.45?1+ri(9):0,hatc:rnd(CLOTH),gl:Math.random()<.2?1+ri(3):0,
    top,tc:rnd(CLOTH),bot:ri(3),bc:rnd(CLOTH),shoe:ri(2),sc:rnd(CLOTH)};
}
const CAP='M8 33Q7 10 30 10Q53 10 52 33Q46 19 30 21Q14 19 8 33Z';
function hairBack(l){const c=l.hc;return({2:R(6,22,48,46,16,c),7:C(30,27,31,c),8:R(6,18,48,34,14,c),9:P('M46 18Q68 22 62 54Q56 42 44 30Z',c)})[l.hs]||''}
function hairFront(l){const c=l.hc;
  switch(l.hs){
    case 0:case 2:return P(CAP,c);
    case 1:return P(CAP,c)+C(30,8,8,c)+R(24,14,12,3,1.5,sh(c,-.2));
    case 3:return P('M8 32L10 13L17 21L22 6L30 18L37 6L42 21L50 13L52 32Q30 17 8 32Z',c);
    case 4:return P(CAP,c)+C(5,32,7.5,c)+C(55,32,7.5,c)+C(10,27,2.4,'#ff5d8f')+C(50,27,2.4,'#ff5d8f');
    case 6:return P(CAP,c)+[[9,28],[12,19],[19,13],[30,10],[41,13],[48,19],[51,28]].map(([x,y])=>C(x,y,6.5,c)).join('');
    case 7:return [[14,20],[22,15],[30,13],[38,15],[46,20]].map(([x,y])=>C(x,y,6,c)).join('');
    case 8:return P('M8 31Q7 10 30 10Q53 10 52 31Q52 23 44 23H16Q8 23 8 31Z',c);
    case 9:return P(CAP,c)+C(49,21,2.8,'#ff5d8f');
  }return''}
function hat(l){const c=l.hatc,d=sh(c,-.2);
  return['',
  P('M8 24Q8 4 30 4Q52 4 52 24Z',c)+P('M44 22Q62 20 67 26H44Z',d)+C(30,4,2,d),
  P('M7 26Q7 -2 30 -2Q53 -2 53 26Z',c)+R(6,20,48,8,4,d)+C(30,-4,5.5,sh(c,.45)),
  P('M11 18V-1L20 8L30 -6L40 8L49 -1V18Z','#ffd23f')+R(11,14,38,5,0,'#f4a259')+C(30,9,2.5,'#e63946')+C(19,12,1.8,'#06d6a0')+C(41,12,1.8,'#3a86ff'),
  P('M44 14L33 5V23ZM44 14L55 5V23Z',c)+C(44,14,3.5,d),
  [0,72,144,216,288].map(a=>C(44+4.6*Math.cos(a*Math.PI/180),13+4.6*Math.sin(a*Math.PI/180),3.6,c)).join('')+C(44,13,2.6,'#ffd23f'),
  E(18,-4,5.5,15,c)+E(42,-4,5.5,15,c)+E(18,-3,2.6,10,'#ffafcc')+E(42,-3,2.6,10,'#ffafcc')+L('M9 22Q30 2 51 22',c,4),
  P('M18 16L30 -22L42 16Z',c)+L('M24 -2L36 -6M21 8L39 3',sh(c,.5),2.4)+C(30,-22,4,'#fff'),
  R(14,-16,32,26,3,c)+R(14,2,32,5,0,'#e63946')+R(5,9,50,5,2.5,c),
  L('M7 34Q7 6 30 6Q53 6 53 34',c,4)+R(1,28,10,15,4,c)+R(49,28,10,15,4,c)][l.hat]||''}
function glasses(l){const k='#2b2d42';
  const heart=(x,y)=>P(`M${x} ${y+5}L${x-6} ${y-1}Q${x-6} ${y-6} ${x-3} ${y-6}Q${x} ${y-6} ${x} ${y-2}Q${x} ${y-6} ${x+3} ${y-6}Q${x+6} ${y-6} ${x+6} ${y-1}Z`,'#ff5d8f');
  return['',C(22,34,6,'#fff',`fill-opacity=".25" stroke="${k}" stroke-width="1.8"`)+C(38,34,6,'#fff',`fill-opacity=".25" stroke="${k}" stroke-width="1.8"`)+L('M28 34H32',k,1.8),
  R(14,29,15,10,4,k)+R(31,29,15,10,4,k)+L('M29 32H31',k,2)+L('M17 31L21 31',' #fff',1.2,'opacity=".5"'),heart(22,35)+heart(38,35)+L('M28 34H32','#ff5d8f',1.6)][l.gl]||''}
function eyes(l,m){const k='#2b2b2b';
  if(m=='sleep')return L('M18 35q4 3 8 0M34 35q4 3 8 0',k,2);
  if(m=='laugh'||l.eyes==3)return L('M18.5 35q3.5-4 7 0M34.5 35q3.5-4 7 0',k,2.2);
  if(l.eyes==1)return C(22,33,4.4,k)+C(38,33,4.4,k)+C(23.6,31.4,1.7,'#fff')+C(39.6,31.4,1.7,'#fff')+C(21,35,.8,'#fff')+C(37,35,.8,'#fff');
  const base=C(22,34,2.9,k)+C(38,34,2.9,k)+C(23,33,.9,'#fff')+C(39,33,.9,'#fff');
  return l.eyes==2?base+L('M18.5 31.5l-2-1.6M20 30.3l-1-2M37 30.3l1-2M39.5 31.5l2-1.6',k,1.2):base}
function mouth(m){
  if(m=='sleep')return E(30,45,2.4,2,'#7a2e2e');
  if(m=='wow')return E(30,45,3,4,'#7a2e2e');
  if(m=='yum')return E(30,45,6,5,'#7a2e2e')+E(30,47.5,3.5,2,'#ff8fab');
  if(m=='laugh')return P('M23 42H37Q37 51 30 51Q23 51 23 42Z','#7a2e2e')+E(30,48.5,3.6,2,'#ff8fab');
  return L('M24 42q6 6 12 0','#7a2e2e',2.4)}
function charSVG(l,pose='stand',m='happy',wave=false,vb=FULLVB){
  const sk=l.skin,tc=l.tc,dress=l.top==3,over=l.top==4,sit=pose=='sit';
  const legC=over?tc:l.bc,long=[2,5,7].includes(l.top),tank=l.top==6;
  let s=hairBack(l);
  // legs
  [19,32].forEach(x=>{
    const pants=!dress&&(over||l.bot==0),shorts=!dress&&!over&&l.bot==1;
    if(sit){
      s+=R(x,90,9,18,3,pants?legC:sk)+R(x-1.5,82,12,12,5,pants||shorts?legC:sk);
      s+=l.shoe==1?R(x-1,100,11,10,3,l.sc)+E(x+4.5,110,7.5,4.5,l.sc):E(x+4.5,110,7.5,4.5,l.sc)+R(x-3,111,15,2.4,1.2,'#fff');
    }else{
      s+=R(x,84,9,33,3,sk);
      if(pants)s+=R(x,84,9,32,3,legC);else if(shorts)s+=R(x-1,84,11,13,3,legC);
      s+=l.shoe==1?R(x-1,104,11,14,3,l.sc)+E(x+4.5,118,7.5,4.5,l.sc):E(x+4.5,118,7.5,4.5,l.sc)+R(x-3,119,15,2.4,1.2,'#fff');
    }});
  // torso
  if(tank)s+=R(14,56,32,16,11,sk);
  s+=over?R(14,56,32,32,11,'#f4f1de'):tank?R(17,60,26,28,9,tc):R(14,56,32,32,11,tc);
  if(l.top==1)s+=[62,70,78].map(y=>R(16,y,28,3.4,1.5,'#fff','opacity=".75"')).join('');
  if(l.top==2)s+=P('M18 58Q30 68 42 58Q38 54 30 54Q22 54 18 58Z',sh(tc,-.2))+R(20,74,20,9,4,sh(tc,-.12))+L('M26 60V67M34 60V67','#fff',1.2);
  if(l.top==5)s+=[[21,64],[34,66],[27,74],[39,78],[20,80]].map(([x,y])=>C(x,y,1.8,sh(tc,.5))).join('');
  if(l.top==7)s+=R(26,57,8,31,1,'#fff')+P('M26 57L22 70L28 66Z',sh(tc,-.2))+P('M34 57L38 70L32 66Z',sh(tc,-.2))+C(30,72,1.2,'#2b2d42')+C(30,79,1.2,'#2b2d42');
  if(over)s+=R(19,66,22,22,3,tc)+L('M21 67L19 57M39 67L41 57',tc,3)+C(22,70,1.4,'#ffd23f')+C(38,70,1.4,'#ffd23f')+R(26,72,8,6,2,sh(tc,-.15));
  if(dress)s+=P(sit?'M15 76H45L51 98Q30 101 9 98Z':'M15 76H45L54 104Q30 108 6 104Z',tc)+R(15,74,30,3,1.5,sh(tc,-.2));
  else if(!over&&l.bot==2)s+=P(sit?'M14 80H46L50 96H10Z':'M14 80H46L51 100H9Z',l.bc);
  else if(!over&&l.bot!=2)s+=R(15,82,30,5,2,legC);
  // arms
  const armC=long?tc:sk,sleeve=!long&&!tank;
  s+=`<g transform="rotate(12 14 62)">${R(10,60,8,24,4,armC)}${sleeve?R(9.5,58,9,10,4,tc):''}</g>`+C(9.5,83,4.5,sk);
  s+=wave?`<g transform="rotate(-150 46 62)">${R(42,60,8,24,4,armC)}${sleeve?R(41.5,58,9,10,4,tc):''}${C(46,85,4.5,sk)}</g>`
         :`<g transform="rotate(-12 46 62)">${R(42,60,8,24,4,armC)}${sleeve?R(41.5,58,9,10,4,tc):''}</g>`+C(50.5,83,4.5,sk);
  // head
  s+=C(8,36,4.5,sk)+C(52,36,4.5,sk)+C(30,34,22,sk)+E(16,41,4,2.6,'#ff8fab','opacity=".55"')+E(44,41,4,2.6,'#ff8fab','opacity=".55"');
  s+=eyes(l,m)+mouth(m)+hairFront(l)+glasses(l)+hat(l);
  return `<svg viewBox="${vb}">${s}</svg>`;
}
window.CHAR={SKIN,HAIRC,CLOTH,OPT,HEADVB,FULLVB,randLook,charSVG,W:16,H:29.6,HIP:7.6};
})();
