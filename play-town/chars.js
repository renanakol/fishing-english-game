/* Little Town — characters drawn as pictures.
   Each character has 3 outfits, in a standing (st) and a sitting (si) picture: img/c/<key>_st<n>.webp, img/c/<key>_si<n>.webp.
   A look is {k:key, o:outfit}. All pictures of one character share one scale, so the standing picture sets it. */
(function(){
const LIST=[
  ['maya','מאיה',30,['שמלת פרחים','פיג׳מה','שמלת נסיכה']],
  ['noam','נועם',30,['קפוצ׳ון','פיג׳מה','גיבור על']],
  ['lily','לילי',30,['קרדיגן','פיג׳מה','אסטרונאוטית']],
  ['ben','בן',30,['סוודר פסים','פיג׳מת דינוזאורים','שף']],
  ['zoe','זואי',32,['סטייל רחוב','פיג׳מה','ג׳קט כסף']],
  ['kai','קאי',31,['ג׳קט קולג׳','פיג׳מה','פיראט']],
  ['tali','טלי',22,['סרבל','ארנבון','חיפושית']],
  ['savta','סבתא',40,['קרדיגן','חלוק','שמלה חגיגית']],
  ['ima','אמא',42,['סוודר','פיג׳מה','רופאה']],
  ['aba','אבא',44,['חולצה משובצת','פיג׳מה','כבאי']]
];
const BY={};LIST.forEach(([k,n,h,o])=>BY[k]={k,n,h,o});
const SIT_HIP=.34;
// sleeping pictures (<key>_zz): lying in profile, head on the left; where the head's middle is, as parts of the picture
const HEAD={"maya": [0.12, 0.512], "noam": [0.113, 0.484], "lily": [0.117, 0.589], "ben": [0.115, 0.502], "zoe": [0.107, 0.511], "kai": [0.118, 0.507], "tali": [0.125, 0.536], "savta": [0.117, 0.364], "ima": [0.106, 0.494], "aba": [0.104, 0.37]}; // seat surface, as a part of the sitting picture's height, from its bottom
let next=0;
function randLook(){const c=LIST[next++%LIST.length];return{k:c[0],o:0}}
function fix(l){return l&&BY[l.k]?l:randLook()}
const name=(l,pose)=>pose==='sleep'?`${l.k}_zz`:`${l.k}_${pose==='sit'?'si':'st'}${l.o||0}`;
// size in world units of a look in a pose: [w,h]
function size(l,pose){
  l=fix(l);const st=IMG.c[name(l,'stand')],im=IMG.c[name(l,pose)]||st;
  if(pose==='sleep'){const L=BY[l.k].h*.95;return[L,L*im[1]/im[0]]}
  const k=BY[l.k].h/st[1];return[im[0]*k,im[1]*k]}
function charSVG(l,pose='stand'){l=fix(l);return`<img class="art" src="img/c/${name(l,pose)}.webp" alt="" draggable="false">`}
window.CHAR={LIST,BY,HEAD,randLook,fix,size,charSVG,SIT_HIP,W:16,H:30,HIP:8};
})();
