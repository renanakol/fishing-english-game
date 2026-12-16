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
BY.doll={k:'doll',n:'בובה',h:29,o:[]}; // dress-up dolls (doll.js), each with its own look in l.d
const SIT_HIP=.34;
// sleeping pictures (<key>_zz): lying in profile, head on the left; where the head's middle is, as parts of the picture
const HEAD={"maya": [0.12, 0.512], "noam": [0.113, 0.484], "lily": [0.117, 0.589], "ben": [0.115, 0.502], "zoe": [0.107, 0.511], "kai": [0.118, 0.507], "tali": [0.125, 0.536], "savta": [0.117, 0.364], "ima": [0.14, 0.45], "aba": [0.135, 0.4]}; // seat surface, as a part of the sitting picture's height, from its bottom
let next=0;
function randLook(){return{k:'doll',d:DOLL.random()}} // every character is a dress-up doll
function fix(l){if(l&&l.k==='doll'){l.d=DOLL.fix(l.d);return l}return l&&BY[l.k]?l:randLook()}
const isDoll=l=>l&&l.k==='doll';
const DOLL_HEAD=[.13,.5],DOLL_HIP=.31;
const name=(l,pose)=>pose==='sleep'?`${l.k}_zz`:`${l.k}_${pose==='sit'?'si':'st'}${l.o||0}`;
// size in world units of a look in a pose: [w,h]
function size(l,pose){
  l=fix(l);
  if(isDoll(l)){const B=DOLL.BOX,k=BY.doll.h/B.stand[3];if(pose==='sleep'){const L=BY.doll.h*.95;return[L,L*B.sleep[3]/B.sleep[2]]}const b=B[pose]||B.stand;return[b[2]*k,b[3]*k]}
  const st=IMG.c[name(l,'stand')],im=IMG.c[name(l,pose)]||st;
  if(pose==='sleep'){const L=BY[l.k].h*.95;return[L,L*im[1]/im[0]]}
  const k=BY[l.k].h/st[1];return[im[0]*k,im[1]*k]}
function charSVG(l,pose='stand'){l=fix(l);if(isDoll(l))return DOLL.html(l.d,pose);return`<img class="art" src="img/c/${name(l,pose)}.webp" alt="" draggable="false">`}
const head=l=>isDoll(l)?(window.DOLLHEAD||DOLL_HEAD):HEAD[l.k];
const sitHip=l=>isDoll(l)?(window.DOLLHIP||DOLL_HIP):SIT_HIP;
window.CHAR={LIST,BY,HEAD,head,sitHip,isDoll,randLook,fix,size,charSVG,SIT_HIP,W:16,H:30,HIP:8};
})();
