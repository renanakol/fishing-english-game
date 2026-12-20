/* English practice: the Kick group test-prep sheet as questions you can answer in any room */
(function(){
const W=[ // word, hebrew, emoji, room theme
['age','גיל','🎂','home'],['buy','לקנות','🛍️','shop'],['cheese','גבינה','🧀','food'],['children','ילדים','🧒','home'],
['clothes','בגדים','👕','style'],['color','צבע','🎨','style'],['country','ארץ, מדינה','🌍','out'],['different','שונה','🔀','style'],
['everything','הכול','🌈','out'],['family','משפחה','👨‍👩‍👧','home'],['favorite','אהוב, הכי אהוב','⭐','style'],['find out','לגלות','🔍','out'],
['grow','לגדול, לגדל','🌱','out'],['half','חצי','🌗','food'],['hard','קשה','💪','out'],['hungry','רעב','😋','food'],
['market','שוק','🏪','shop'],['meat','בשר','🥩','food'],['money','כסף','💰','shop'],['nuts','אגוזים','🥜','food'],
['own','שלי, משלו (בבעלות)','🔑','shop'],['pick','לבחור, לקטוף','🍎','shop'],['picture','תמונה','🖼️','home'],['piece','חתיכה','🍰','food'],
['place','מקום','📍','out'],['potato','תפוח אדמה','🥔','food'],['problem','בעיה','🧩','out'],['ready','מוכן','✅','food'],
['street','רחוב','🛣️','out'],['watch','לצפות','📺','home'],['wear','ללבוש','👗','style'],['year','שנה','📅','home']];
const BYW={};W.forEach(w=>BYW[w[0]]=w);
const ROOMT={'מטבח':'food','בית הקפה':'food','גלידריה':'food','חדר שינה':'style','מספרה':'style','סלון':'home','חדר המתנה':'home',
  'חנות צעצועים':'shop','חנות חיות':'shop','מחסן':'shop','אמבטיה':'out','פינת ליטוף':'out'};
const TN={food:'אוכל',style:'בגדים וסגנון',home:'בית ומשפחה',shop:'קניות',out:'בחוץ ובעולם'};
// grammar: [sentence with ___, answer, group, hebrew]
const G=[
['I ___ hungry.','am','be','אני רעבה.'],['I ___ twelve years old.','am','be','אני בת שתים עשרה.'],['I ___ ready!','am','be','אני מוכנה!'],
['She ___ ready.','is','be','היא מוכנה.'],['My family ___ big.','is','be','המשפחה שלי גדולה.'],['The cheese ___ in the fridge.','is','be','הגבינה במקרר.'],
['It ___ a hard problem.','is','be','זאת בעיה קשה.'],['My favorite color ___ pink.','is','be','הצבע האהוב עליי הוא ורוד.'],['The market ___ in our street.','is','be','השוק נמצא ברחוב שלנו.'],
['The children ___ in the street.','are','be','הילדים ברחוב.'],['We ___ at the market.','are','be','אנחנו בשוק.'],['You ___ my favorite friend.','are','be','את החברה הכי אהובה שלי.'],
['The nuts ___ on the table.','are','be','האגוזים על השולחן.'],['They ___ from a different country.','are','be','הם מארץ אחרת.'],['The potatoes ___ ready.','are','be','תפוחי האדמה מוכנים.'],
['I ___ a big family.','have','have','יש לי משפחה גדולה.'],['We ___ some money.','have','have','יש לנו קצת כסף.'],['The children ___ new clothes.','have','have','לילדים יש בגדים חדשים.'],
['They ___ a problem.','have','have','יש להם בעיה.'],['You ___ a nice picture.','have','have','יש לך תמונה יפה.'],
['She ___ a new picture.','has','have','יש לה תמונה חדשה.'],['He ___ his own room.','has','have','יש לו חדר משלו.'],['My dog ___ a favorite ball.','has','have','לכלב שלי יש כדור אהוב.'],
['Dana ___ a piece of cheese.','has','have','לדנה יש חתיכת גבינה.'],['The market ___ everything.','has','have','בשוק יש הכול.'],
['I want ___ potato.','a','aan','אני רוצה תפוח אדמה.'],['She has ___ picture of her family.','a','aan','יש לה תמונה של המשפחה שלה.'],['I eat ___ piece of cake.','a','aan','אני אוכלת חתיכת עוגה.'],
['We have ___ problem.','a','aan','יש לנו בעיה.'],['Our town has ___ market.','a','aan','בעיירה שלנו יש שוק.'],
['I want ___ apple.','an','aan','אני רוצה תפוח.'],['He has ___ egg.','an','aan','יש לו ביצה.'],['She eats ___ orange.','an','aan','היא אוכלת תפוז.'],
['I want ___ ice cream.','an','aan','אני רוצה גלידה.'],['This is ___ old street.','an','aan','זה רחוב ישן.'],
['I want ___ cheese.','some','aan','אני רוצה קצת גבינה.'],['We buy ___ nuts.','some','aan','אנחנו קונים כמה אגוזים.'],['She has ___ money.','some','aan','יש לה קצת כסף.'],
['They buy ___ meat.','some','aan','הם קונים קצת בשר.'],['I need ___ new clothes.','some','aan','אני צריכה כמה בגדים חדשים.'],['Can I have ___ water?','some','aan','אפשר לקבל קצת מים?']];
const GC={be:['am','is','are'],have:['have','has'],aan:['a','an','some']};
const GN={be:'am / is / are',have:'have / has',aan:'a / an / some'};
const HINT={am:'עם I תמיד am',is:'עם אחד (he, she, it, או שם של דבר אחד) באה is',are:'עם הרבה, ועם you, we, they באה are',
  have:'עם I, you, we, they ועם הרבה באה have',has:'עם אחד (he, she, it, או שם של דבר אחד) באה has',
  a:'a לפני מילה שמתחילה בעיצור (b, c, d, p...)',an:'an לפני מילה שמתחילה בתנועה (a, e, i, o, u)',some:'some לדברים שלא סופרים (cheese, money, meat) או לרבים (nuts, clothes)'};
// sentences to build (writing)
const SEN=[['I have a big family.','יש לי משפחה גדולה.'],['She is hungry.','היא רעבה.'],['We have some money.','יש לנו קצת כסף.'],
['They are at the market.','הם בשוק.'],['He has an apple.','יש לו תפוח.'],['My favorite color is blue.','הצבע האהוב עליי הוא כחול.'],
['The children are ready.','הילדים מוכנים.'],['I wear my new clothes.','אני לובשת את הבגדים החדשים שלי.'],['I buy some cheese.','אני קונה קצת גבינה.'],
['We watch a movie.','אנחנו צופים בסרט.'],['She has her own room.','יש לה חדר משלה.'],['I am ten years old.','אני בת עשר.'],
['The potato is ready.','תפוח האדמה מוכן.'],['He is from a different country.','הוא מארץ אחרת.'],['I eat half a piece.','אני אוכלת חצי חתיכה.'],
['We grow potatoes.','אנחנו מגדלים תפוחי אדמה.'],['This is a hard problem.','זאת בעיה קשה.'],['They have a picture.','יש להם תמונה.']];
const SENT={'I buy some cheese.':'food','The potato is ready.':'food','I eat half a piece.':'food','She is hungry.':'food',
  'I wear my new clothes.':'style','My favorite color is blue.':'style','I have a big family.':'home','We watch a movie.':'home','I am ten years old.':'home','They have a picture.':'home',
  'We have some money.':'shop','They are at the market.':'shop','She has her own room.':'shop'};
// reading: [title, text, [[question, [choices], answer index]]]
const R=[
['Mia at the Market','Mia is eleven years old. She has a big family: a mom, a dad and two brothers. On Friday, Mia and her mom go to the market. They want to buy some cheese, some meat and a bag of potatoes. Mia is hungry, so her mom buys her a piece of cake. Mia\'s favorite color is green. She picks a green apple, too.',
 [['How old is Mia?',['ten','eleven','twelve'],1],['What do they want to buy?',['cheese, meat and potatoes','clothes and shoes','nuts and money'],0],
  ['Why does Mom buy a piece of cake?',['Because it is Friday.','Because Mia is hungry.','Because Mia is ready.'],1],['What is Mia\'s favorite color?',['red','blue','green'],2],
  ['Mia has two sisters.',['True','False'],1]]],
['Tom\'s Garden','Tom has his own garden behind his house. He grows potatoes and nuts. Every year, the children in his street come to help. It is hard work, but everyone is happy. When the potatoes are ready, they pick them together. Half of the potatoes are for Tom\'s family, and half are for the neighbors.',
 [['What does Tom grow?',['apples and cheese','potatoes and nuts','flowers'],1],['Who comes to help?',['the children in his street','his teacher','nobody'],0],
  ['The work in the garden is easy.',['True','False'],1],['When do they pick the potatoes?',['every day','when they are ready','in the morning'],1],
  ['How many potatoes are for the neighbors?',['all of them','half','none'],1]]],
['Noa\'s New Town','Noa and her family are from a different country. Now they live in our town. Noa has a problem: she has no friends here. Today she wears her new clothes and goes to the park. There she meets Lily. Lily has a camera, and they take a picture together. Then they find out that they are in the same class! In the evening, they watch a movie together.',
 [['Where is Noa\'s family from?',['from our town','from a different country','from the park'],1],['What is Noa\'s problem?',['She has no friends.','She is hungry.','She has no clothes.'],0],
  ['What does Lily have?',['a dog','a camera','a cake'],1],['What do they find out?',['They are sisters.','They are in the same class.','They are ten.'],1],
  ['What do they do in the evening?',['They watch a movie.','They go to the market.','They grow nuts.'],0]]],
['The Ice Cream Shop','There is an ice cream shop in our street. It has twenty different colors of ice cream! My favorite is chocolate. Today my brother and I are at the shop. I have some money, but my brother has no money. That is not a problem. I buy one big ice cream, and we eat half each.',
 [['Where is the ice cream shop?',['in our street','in the market','in another country'],0],['How many colors of ice cream are there?',['two','twelve','twenty'],2],
  ['Who has money?',['the brother','I have money','nobody'],1],['The brother has a lot of money.',['True','False'],1],['What do they do with the ice cream?',['They eat half each.','They give it to Mom.','They buy two.'],0]]]];

const KEY='little-town-eng';let P={k:{},m:{},stars:0};
try{P=Object.assign(P,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}};
const rnd=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const known=w=>P.m[w]!==undefined?P.m[w]:(P.k[w]||0)>=2;
const E=s=>`<span dir="ltr" class="en">${s}</span>`;
let voice=null;
function speak(t){try{const s=speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t.replace('___','blank'));u.lang='en-US';u.rate=.85;
  if(!voice){const v=s.getVoices();voice=v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}if(voice)u.voice=voice;s.speak(u)}catch(e){}}
const spk=t=>`<button class="spk" data-say="${t.replace(/"/g,'&quot;')}" aria-label="להשמיע">🔊</button>`;


// ---------- like the test: typed answers ----------
// open reading questions per story: [question, keyword sets (any set fully present = ok), model answer]
const RO=[
 [['How old is Mia?',[['eleven'],['11']],'Mia is eleven years old.'],['Who is in Mia\'s family?',[['mom','dad','brother']],'Her mom, her dad and two brothers.'],
  ['What does Mia\'s mom buy her?',[['cake']],'She buys her a piece of cake.'],['What does Mia pick?',[['apple']],'She picks a green apple.']],
 [['Where is Tom\'s garden?',[['behind','house']],'It is behind his house.'],['What does Tom grow?',[['potato','nut']],'He grows potatoes and nuts.'],
  ['Is the work in the garden easy?',[['hard'],['is not'],['not easy']],'No, it is hard work.'],['Who is the other half of the potatoes for?',[['neighbo']],'It is for the neighbors.']],
 [['Where is Noa\'s family from?',[['different','country'],['another','country']],'They are from a different country.'],['What is Noa\'s problem?',[['friend']],'She has no friends.'],
  ['What does Noa wear today?',[['clothes']],'She wears her new clothes.'],['What do Noa and Lily find out?',[['same','class']],'They are in the same class.']],
 [['Where is the ice cream shop?',[['street']],'It is in our street.'],['What is the writer\'s favorite ice cream?',[['chocolate']],'It is chocolate.'],
  ['Does the brother have money?',[['no','money'],['does not'],['not have'],['has not']],'No, he has no money.'],['How much ice cream does each child eat?',[['half']],'They eat half each.']]];
const ME=[['How old are you?',/\bi\s*(am|'m)\b/,'I am twelve years old.','I am / I\'m'],['What is your favorite color?',/favou?rite\s+colou?r\s+is|\bis\s+\w+/,'My favorite color is pink.','My favorite color is'],
 ['Do you have a big family?',/\b(yes|no)\b.*\b(have|has|do|don't)\b|\bi\s+have\b/,'Yes, I have a big family.','Yes, I have / No, I don\'t'],
 ['What do you wear today?',/\bi\s+(wear|am wearing)\b/,'I wear jeans and a T-shirt.','I wear'],['What do you buy at the market?',/\bi\s+buy\b|\bwe\s+buy\b/,'I buy some cheese and nuts.','I buy'],
 ['What is your favorite place?',/favou?rite\s+place\s+is|\bis\b/,'My favorite place is the park.','My favorite place is'],
 ['Are you hungry now?',/\b(yes|no)\b.*\b(i\s+am|i'm|am|not)\b|\bi\s*(am|'m)\b/,'Yes, I am hungry.','Yes, I am / No, I am not']];
const EX={age:'My age is twelve.',buy:'I buy some bread.',cheese:'I like cheese.',children:'The children are in the park.',clothes:'She has new clothes.',
 color:'My favorite color is blue.',country:'Israel is a small country.',different:'We are different.',everything:'I love everything here.',family:'I have a big family.',
 favorite:'Pizza is my favorite food.','find out':'I want to find out the answer.',grow:'We grow potatoes.',half:'I eat half an apple.',hard:'The test is hard.',
 hungry:'I am hungry.',market:'We go to the market.',meat:'He eats meat.',money:'I have some money.',nuts:'Squirrels eat nuts.',own:'I have my own room.',
 pick:'I pick a red apple.',picture:'This is a nice picture.',piece:'Can I have a piece of cake?',place:'This is a nice place.',potato:'I want a potato.',
 problem:'There is a problem.',ready:'Dinner is ready.',street:'I live in a quiet street.',watch:'We watch TV.',wear:'I wear a dress.',year:'I am twelve years old this year.'};
const norm=t=>(' '+t.toLowerCase().replace(/[’`]/g,"'").replace(/\bi'm\b/g,'i am').replace(/\bdon't\b/g,'do not').replace(/\bdoesn't\b/g,'does not').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ')+' ');
function mkExam(){const it=[],ri=Math.floor(Math.random()*R.length);
  shuf(RO[ri]).slice(0,3).forEach(q=>it.push({k:'ro',r:ri,q:q[0],kw:q[1],m:q[2]}));
  shuf(G).slice(0,2).forEach(g=>it.push({k:'gf',q:g[0],a:g[1],h:g[3],grp:g[2]}));
  const s=rnd(SEN);it.push({k:'tr',q:s[1],a:s[0]});
  if(Math.random()<.5){const m=rnd(ME);it.push({k:'me',q:m[0],re:m[1],m:m[2],st:m[3]})}else{const w=rnd(W);it.push({k:'ww',w:w[0],he:w[1],m:EX[w[0]]})}
  return{it,i:0,tries:0,done:false,ok:false,score:0,val:'',msg:''}}
function xCheck(x,v){const t=x.it[x.i],n=norm(v),raw=v.trim();if(!raw)return{ok:false,msg:'כותבים תשובה ואז בודקים'};
  if(t.k==='ro'){const ok=t.kw.some(set=>set.every(k=>n.includes(k)));if(!ok)return{ok,msg:'עוד לא. מחפשים את התשובה בסיפור'};
    if(raw.split(/\s+/).length<3)return{ok:true,msg:'נכון! במבחן כדאי לענות במשפט מלא, למשל: '+E(t.m)};return{ok:true,msg:'נכון!'}}
  if(t.k==='gf'){const ok=n.trim()===t.a;return{ok,msg:ok?'נכון!':'רמז: '+HINT[t.a]}}
  if(t.k==='tr'){const ok=n.trim()===norm(t.a).trim();if(ok)return{ok,msg:'נכון!'};
    const want=norm(t.a).trim().split(' '),got=n.trim().split(' ');const miss=want.filter(w=>!got.includes(w));return{ok,msg:miss.length?'חסר משהו... בדקי את המילים':'כל המילים שם, רק הסדר לא נכון'}}
  const cap=/^[A-Z]/.test(raw),dot=/[.!?]$/.test(raw),words=raw.split(/\s+/).length;let tips=[];
  if(t.k==='ww'&&!n.includes(' '+t.w.split(' ')[0]))tips.push('צריך להשתמש במילה '+E(t.w));
  if(t.k==='me'&&!t.re.test(n.trim()))tips.push('אפשר להתחיל כך: '+E(t.st));
  if(words<3)tips.push('משפט צריך לפחות שלוש מילים');if(!cap)tips.push('מתחילים באות גדולה');if(!dot)tips.push('מסיימים בנקודה');
  return tips.length?{ok:false,msg:tips.join(' · ')}:{ok:true,msg:'משפט יפה!'}}
function xBody(){const x=st.x||(st.x=mkExam());
  if(x.i>=x.it.length){const n=x.it.length;return `<div class="ebox"><div class="eq"><div class="ebig">סיימת את המבחן! ⭐ ${x.score}/${n}</div><div class="esub">${x.score===n?'מושלם! את מוכנה למבחן':x.score>=n-2?'יפה מאוד! עוד קצת תרגול ואת שם':'כל הכבוד על ההתאמצות. בואי ננסה עוד מבחן'}</div><div><button class="enext" data-xnew="1">מבחן חדש ›</button></div></div></div>`}
  const t=x.it[x.i];let side='',ask='',big='';
  if(t.k==='ro'){const r=R[t.r];side=`<div class="etext"><h3 dir="ltr">${r[0]} ${spk(r[0]+'. '+r[1])}</h3><p dir="ltr">${r[1].split(/(?<=[.!?])\s+/).map(s=>`<span data-say="${s.replace(/"/g,'&quot;')}">${s}</span>`).join(' ')}</p></div>`;
    ask='הבנת הנקרא: עונים על השאלה באנגלית';big=`${E(t.q)} ${spk(t.q)}`}
  else if(t.k==='gf'){ask='דקדוק: כותבים את המילה החסרה · '+E(GN[t.grp]);big=E(t.q.replace('___','<u>&nbsp;___&nbsp;</u>'))}
  else if(t.k==='tr'){ask='כתיבה: כותבים את המשפט באנגלית';big=t.q}
  else if(t.k==='me'){ask='כתיבה: עונים על השאלה במשפט מלא';big=`${E(t.q)} ${spk(t.q)}`}
  else{ask='כתיבה: כותבים משפט עם המילה';big=`${E(t.w)} ${spk(t.w)} <span class="esub">(${t.he})</span>`}
  const show=x.done&&!x.ok;
  return `<div class="ebox${side?' eread':''}">${side}<div class="eq">
    <div class="eask">שאלה ${x.i+1} מתוך ${x.it.length} · ${ask}</div><div class="ebig">${big}</div>
    <div class="xrow"><input id="xin" dir="ltr" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${t.k==='gf'?'...':'Write here...'}" value="${x.val.replace(/"/g,'&quot;')}" ${x.done?'disabled':''}>
    ${x.done?`<button class="enext" data-xnext="1">הבא ›</button>`:`<button class="enext" data-xcheck="1">בדיקה</button>`}</div>
    ${x.msg?`<div class="${x.ok?'egood':'ehint'}">${x.msg}</div>`:''}
    ${!x.done&&x.tries>=2?`<button class="xshow" data-xshow="1">להראות תשובה</button>`:''}
    ${show||(x.done&&t.m)?`<div class="xmodel">${t.k==='ww'||t.k==='me'?'עוד דוגמה':'תשובה'}: ${E(t.k==='gf'?t.q.replace('___',t.a):t.k==='tr'?t.a:t.m)} ${spk(t.k==='gf'?t.q.replace('___',t.a):t.k==='tr'?t.a:t.m)}</div>`:''}
  </div></div><p class="tip">כמו במבחן: הבנת הנקרא וכתיבת משפטים. כותבים במקלדת ולוחצים "בדיקה"</p>`}
function xClick(D,val){const x=st.x;if(!x)return null;x.val=val??x.val;
  if(D.xnew){st.x=mkExam();return 'redraw'}
  if(D.xnext){x.i++;x.tries=0;x.done=false;x.ok=false;x.val='';x.msg='';if(x.i>=x.it.length)P.stars+=x.score,save();return 'redraw'}
  if(D.xshow){x.done=true;x.ok=false;x.msg='';return 'redraw'}
  if(D.xcheck){const r=xCheck(x,x.val);x.msg=r.msg;if(r.ok){x.done=true;x.ok=true;if(!x.tries)x.score++;const t=x.it[x.i];speak(t.k==='gf'?t.q.replace('___',t.a):x.val);return 'good'}
    if(x.val.trim())x.tries++;return 'bad'}
  return null}

let st={tab:'q',q:null,picked:[],tries:0,done:false,rt:0,rq:0,rtries:0,rdone:false,last:''};
function pickWord(theme){const pool=W.filter(w=>!theme||w[3]===theme),un=pool.filter(w=>!known(w[0]));return rnd(un.length&&Math.random()<.75?un:pool)}
function newQ(theme){
  let t=rnd(['w2h','h2w','gap','gap','spell','order']);if(t===st.last&&Math.random()<.7)t=rnd(['w2h','h2w','gap','spell','order']);st.last=t;
  let q;
  if(t==='w2h'||t==='h2w'){const w=pickWord(Math.random()<.7&&theme),o=shuf(W.filter(x=>x!==w)).slice(0,3),ch=shuf([w,...o]);
    q=t==='w2h'?{t,w:w[0],say:w[0],ask:`מה פירוש המילה?`,big:`${w[2]} ${E(w[0])}`,ch:ch.map(x=>x[1]),ans:w[1]}
      :{t,w:w[0],say:w[0],ask:`איך אומרים באנגלית?`,big:`${w[2]} ${w[1]}`,ch:ch.map(x=>x[0]),ans:w[0],enc:1}}
  else if(t==='gap'){const g=rnd(G);q={t,say:g[0].replace('___',g[1]),ask:`משלימים את המשפט · ${E(GN[g[2]])}`,big:E(g[0].replace('___','<u>&nbsp;___&nbsp;</u>')),sub:g[3],ch:GC[g[2]],ans:g[1],enc:1,hint:HINT[g[1]]}}
  else if(t==='spell'){const w=pickWord(Math.random()<.7&&theme);if(w[0].includes(' '))return newQ(theme);
    q={t,w:w[0],say:w[0],ask:`מסדרים את האותיות`,big:`${w[2]} ${w[1]}`,parts:shuf(w[0].split('')),ans:w[0],join:''}}
  else{const pool=SEN.filter(s=>theme&&SENT[s[0]]===theme),s=rnd(pool.length&&Math.random()<.5?pool:SEN),ws=s[0].replace('.','').split(' ');
    q={t:'order',say:s[0],ask:`כותבים את המשפט באנגלית`,big:s[1],parts:shuf(ws),ans:ws.join(' '),join:' ',dot:1}}
  st.q=q;st.picked=[];st.tries=0;st.done=false;return q}

function head(room){const tabs=[['q','שאלה'],['x','כמו במבחן'],['r','קריאה'],['w','מילים']];
  const n=W.filter(w=>known(w[0])).length;
  return `<b>English ⭐${P.stars}</b><div class="tabs">${tabs.map(([k,v])=>`<button data-et="${k}" class="${st.tab===k?'on':''}">${v}</button>`).join('')}<button class="ecount" data-et="w">✓ ${n}/32</button></div>`}
function body(room){
  const theme=ROOMT[room];
  if(st.tab==='x')return xBody();
  if(st.tab==='w'){return `<div class="ewords">${W.map(w=>`<div class="ew${known(w[0])?' ok':''}"><button class="ewn" data-say="${w[0]}"><i>${w[2]}</i>${E(w[0]==='watch'?'watch (v)':w[0])}<small>${w[1]}</small></button><button class="ewc" data-tick="${w[0]}" aria-label="יודעת">${known(w[0])?'✓':''}</button></div>`).join('')}</div>
    <p class="tip">נוגעים במילה כדי לשמוע אותה · מסמנים ✓ כשיודעים. מילה מסומנת לבד אחרי שתי תשובות נכונות</p>`}
  if(st.tab==='r'){const r=R[st.rt],qq=r[2][st.rq];
    return `<div class="ebox eread"><div class="etext"><div class="rtabs">${R.map((x,i)=>`<button data-rt="${i}" class="${i===st.rt?'on':''}">${i+1}</button>`).join('')}</div><h3 dir="ltr">${r[0]} ${spk(r[0]+'. '+r[1])}</h3><p dir="ltr">${r[1].split(/(?<=[.!?])\s+/).map(s=>`<span data-say="${s.replace(/"/g,'&quot;')}">${s}</span>`).join(' ')}</p></div>
      <div class="eq"><div class="eask">שאלה ${st.rq+1} מתוך ${r[2].length} ${spk(qq[0])}</div><div class="ebig">${E(qq[0])}</div>
      <div class="ech">${qq[1].map((c,i)=>`<button data-ra="${i}" class="${st.rdone&&i===qq[2]?'yes':''}">${E(c)}</button>`).join('')}</div>
      ${st.rdone?`<div class="egood">כל הכבוד! ⭐ <button class="enext" data-rnext="1">${st.rq+1<r[2].length?'לשאלה הבאה ›':'לסיפור הבא ›'}</button></div>`:st.rtries?`<div class="ehint">כמעט! קוראים שוב את הסיפור ומנסים עוד פעם</div>`:''}</div></div>
      <p class="tip">נוגעים במשפט בסיפור כדי לשמוע אותו</p>`}
  const q=st.q||newQ(theme);
  let ans='';
  if(q.parts){ans=`<div class="eline" dir="ltr">${st.picked.map((i,j)=>`<button data-un="${j}">${q.parts[i]}</button>`).join(q.join?'':'')||'<span class="eph">&nbsp;</span>'}${q.dot&&st.done?'.':''}</div>
    <div class="ech eparts" dir="ltr">${q.parts.map((p,i)=>`<button data-pk="${i}" ${st.picked.includes(i)?'disabled':''}>${p}</button>`).join('')}</div>`}
  else ans=`<div class="ech">${q.ch.map(c=>`<button data-ans="${c}" class="${st.done&&c===q.ans?'yes':''}">${q.enc?E(c):c}</button>`).join('')}</div>`;
  return `<div class="ebox"><div class="eq">
    <div class="eask">${q.ask}${theme?` <span class="eroom">${room} · ${TN[theme]}</span>`:''}</div>
    <div class="ebig">${q.big} ${q.t==='w2h'||q.t==='gap'?spk(q.say):''}</div>${q.sub?`<div class="esub">${q.sub}</div>`:''}
    ${ans}
    ${st.done?`<div class="egood">כל הכבוד! ⭐ ${spk(q.say)} <button class="enext" data-next="1">שאלה הבאה ›</button></div>`:st.tries&&q.hint?`<div class="ehint">רמז: ${q.hint}</div>`:st.tries?`<div class="ehint">כמעט! נסי שוב</div>`:''}
  </div></div>`}
// returns 'good' | 'bad' | 'redraw' | null
function click(D,room,val){
  const theme=ROOMT[room];
  if(D.say){speak(D.say);return null}
  if(D.et){st.tab=D.et;return 'redraw'}
  if(st.tab==='x')return xClick(D,val);
  if(D.tick){const w=D.tick;P.m[w]=!known(w);save();return 'redraw'}
  if(D.next){newQ(theme);return 'redraw'}
  if(D.rt){st.rt=+D.rt;st.rq=0;st.rdone=false;st.rtries=0;return 'redraw'}
  if(D.rnext){const r=R[st.rt];st.rq++;if(st.rq>=r[2].length){st.rq=0;st.rt=(st.rt+1)%R.length}st.rdone=false;st.rtries=0;return 'redraw'}
  if(D.ra!==undefined){if(st.rdone)return null;const qq=R[st.rt][2][st.rq];if(+D.ra===qq[2]){st.rdone=true;P.stars++;save();speak(qq[1][qq[2]]);return 'good'}st.rtries++;return 'bad'}
  const q=st.q;if(!q||st.done)return null;
  if(D.ans!==undefined){if(D.ans===q.ans)return win(q);st.tries++;return 'bad'}
  if(D.un!==undefined){st.picked.splice(+D.un,1);return 'redraw'}
  if(D.pk!==undefined){st.picked.push(+D.pk);if(q.t==='spell')speak(q.parts[+D.pk]);
    if(st.picked.length===q.parts.length){const s=st.picked.map(i=>q.parts[i]).join(q.join);if(s===q.ans)return win(q);st.tries++;st.picked=[];return 'bad'}return 'redraw'}
  return null}
function win(q){st.done=true;P.stars++;if(q.w&&!st.tries)P.k[q.w]=(P.k[q.w]||0)+1;save();speak(q.say);return 'good'}
window.ENG={head,body,click,speak,W,get _st(){return st}};
})();
