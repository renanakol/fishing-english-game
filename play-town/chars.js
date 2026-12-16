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
const SIT_HIP=.34; // seat surface, as a part of the sitting picture's height, from its bottom
let next=0;
function randLook(){const c=LIST[next++%LIST.length];return{k:c[0],o:0}}
function fix(l){return l&&BY[l.k]?l:randLook()}
const name=(l,pose)=>`${l.k}_${pose==='sit'?'si':'st'}${l.o||0}`;
// size in world units of a look in a pose: [w,h]
function size(l,pose){
  l=fix(l);const st=IMG.c[name(l,'stand')],im=IMG.c[name(l,pose)]||st;
  const k=BY[l.k].h/st[1];return[im[0]*k,im[1]*k]}
function charSVG(l,pose='stand'){l=fix(l);return`<img class="art" src="img/c/${name(l,pose)}.webp" alt="" draggable="false">`}
window.CHAR={LIST,BY,randLook,fix,size,charSVG,SIT_HIP,W:16,H:30,HIP:8};
})();
