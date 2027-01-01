/* O‘yin holati, rejimlar va boshqaruv. Matnlar o‘zbekcha yoziladi, tarjimasi lang.js da. */
{
const SITE=window.SOQQA_SITE||location.href.split(/[?#]/)[0],BOT=window.SOQQA_BOT||'',API=(window.SOQQA_API||'').replace(/\/+$/,'');
const TW=window.Telegram?.WebApp?.initData?window.Telegram.WebApp:null; /* Telegram ichida ochilgan bo‘lsa */
const $=i=>document.getElementById(i),store={get(k,d){try{return JSON.parse(localStorage.getItem('soqqa.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('soqqa.'+k,JSON.stringify(v))}catch{}}};
/* til: o‘zi tanlagani, bo‘lmasa havoladagi til, bo‘lmasa o‘zbekcha. Botda til tugmasi bosilsa, ?til= bir marta qo‘llanadi */
{const q=/[?&]til=(uz|ru|en)\b/.exec(location.search)?.[1];if(q&&q!==store.get('til','')){store.set('til',q);store.set('lang',q)}}
let L=store.get('lang','')||/(?:^|_)(ru|en)$/.exec(TW?.initDataUnsafe?.start_param||'')?.[1]||'uz';
const t=(k,v)=>{let s=L==='uz'?k:TR[k]?.[L==='ru'?0:1]??k;for(const q in v)s=s.replaceAll('{'+q+'}',v[q]);return s};
/* Mahalla yo‘li: ism, maydon, o‘yin, bot darajasi, yuz [fon, teri, soch, bosh kiyim, kiyim, belgi] */
const STG=[
 ['Jasur','h','d',0,['#ffd12e','#f0bd8e','#2b1a10','','#1fb0aa']],['Madina','h','o',0,['#ff8fb4','#f5cba4','#3a2114','g','#8a4bd1']],['Sardor','h','c',0,['#7fd0ff','#e3a878','#1d120b','k','#e8513a']],['Akmal aka','h','d',1,['#e0a462','#d99a6a','#1d120b','d','#2f5f8a','m']],
 ['Dilnoza','m','d',1,['#b8e986','#f3c79c','#1d120b','g','#ff7a2e']],['Bekzod','m','o',1,['#ffd12e','#e8b184','#4a2c18','','#23415c','z']],['Shahnoza','m','c',1,['#c7b2ff','#f5cba4','#5a321a','g','#1fb0aa']],['Fizika ustozi','m','d',2,['#c9efec','#e3b08a','#7d7d7d','','#5a4a3a','z']],
 ['Otabek','b','d',2,['#ff8a5c','#d99a6a','#1d120b','k','#23a35f']],['Zuhra','b','o',2,['#7fd0ff','#f0bd8e','#1d120b','g','#e6187f']],['Karim sotuvchi','b','c',2,['#b8e986','#cf9063','#2b1a10','d','#f2efe6','m']],['Bozor oqsoqoli','b','d',3,['#e0a462','#d3a17a','#e8e8e8','d','#5b3f8a','m']],
 ['Temur','t','o',3,['#c7b2ff','#e3a878','#1d120b','','#e8513a']],['Nodira','t','c',3,['#ffd12e','#f3c79c','#2b1a10','g','#0f7f86']],['Kaptarboz','t','d',3,['#8f98ab','#d99a6a','#3a2114','k','#f0a500','m']],['Buvijon','t','c',4,['#ff8fb4','#e8bd98','#dddddd','s','#d8432f']]]
 .map(a=>({n:a[0],map:a[1],mode:a[2],l:a[3],f:a[4]}));
const MN={h:'Hovli',m:'Maktab',b:'Bozor',t:'Tom'},GN={d:'Doira',c:'Chuqurcha',o:'Oshiq'};
/* ---------- jonli interfeys: harakatlar soqqadan olingan, dumalaydi va turtilib sakraydi ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const an=(e,k,d=340,o)=>e&&!calm.matches&&e.animate?e.animate(k,{duration:d,easing:'cubic-bezier(.2,1.7,.4,1)',fill:'backwards',...o}):null;
const popIn=(e,d,delay=0,y=0)=>an(e,[{transform:`translateY(${y}px) scale(.6)`,opacity:0},{transform:'none',opacity:1}],d,{delay}),nudge=(e,k=1.05)=>an(e,[{transform:'none'},{transform:`scale(${k})`,offset:.35},{transform:'none'}],320,{easing:'ease-out'});
const hop=e=>an(e,[{transform:'none'},{transform:'translateY(-8px) rotate(-9deg)',offset:.35},{transform:'none',offset:.75},{transform:'translateY(-2px)',offset:.87},{transform:'none'}],420,{easing:'ease-out'}),shake=e=>an(e,[0,-7,6,-4,2,0].map(x=>({transform:`translateX(${x}px)`})),320,{easing:'ease-out'});
/* soqqa dumalaydi: har kadrda qayta chiziladi, shuning uchun yaltirog‘i joyida qoladi */
function roll(c,paint,from,ms,delay=0,stay=false){const id=c._r=(c._r||0)+1,r=(c.clientWidth||40)/2;if(calm.matches){c.style.translate='';paint(0);return}
  const t0=performance.now()+delay,f=()=>{if(c._r!==id)return;const k=Math.min(1,Math.max(0,(performance.now()-t0)/ms)),x=from*(1-k)**3;if(!stay)c.style.translate=x.toFixed(1)+'px 0';paint(x/r);if(k<1)requestAnimationFrame(f);else c.style.translate=''};f()}
/* yutganda soqqalar sochiladi */
function burst(n=18){if(calm.matches)return;const C=[['#ff8a5c','#b3260f'],['#ffe066','#c97a00'],['#8fe388','#1c7a3a'],['#7fd0ff','#1657b8'],['#f49ad2','#a01773'],['#c7b2ff','#5a35b8']],w=$('end').clientWidth;
  for(let i=0;i<n;i++){const e=document.createElement('i'),z=13+Math.random()*15,vx=(Math.random()-.5)*w*1.7,vy=-w*(.7+Math.random()*.75),q=C[i%6];e.className='mb';e.style.cssText=`width:${z}px;height:${z}px;background:radial-gradient(circle at 34% 28%,#fff 0 10%,${q[0]} 34%,${q[1]})`;$('end').append(e);
    const a=e.animate(Array.from({length:14},(_,j)=>{const s=j/13*1.5;return{transform:`translate(${vx*s}px,${vy*s+w*1.15*s*s}px)`}}),{duration:1500,delay:60+Math.random()*120,fill:'backwards'});a.onfinish=()=>e.remove()}}
/* tanlangan soqqa tab bar ustida dumalab, yangi bo‘limga urilib to‘xtaydi */
const BL={x:null,id:0};
function ball(go){const c=$('ball'),e=tabs.find(x=>x.hasAttribute('aria-current'));if(!e||!e.offsetWidth)return;const w=c.clientWidth||24,r=w/2,x1=e.offsetLeft+e.offsetWidth/2-r,x0=go?BL.x??-3*w:x1,id=++BL.id,p=c.getContext('2d'),ms=calm.matches||!go?0:300+Math.min(320,Math.abs(x1-x0)*.9),t0=performance.now();let hit=false;
  const f=()=>{if(id!==BL.id)return;const k=ms?Math.min(1,(performance.now()-t0)/ms):1,x=x1+(x0-x1)*(1-k)**2.4;BL.x=x;c.style.transform=`translateX(${x.toFixed(1)}px)`;p.clearRect(0,0,78,78);marble(p,37,36,33,SK[skin],.3+x/r,.35,0);
    if(ms&&k>.62&&!hit){hit=true;const s=e.querySelector('svg');hop(s.clientWidth?s:e.querySelector('span'));if(BL.on)tick(420);BL.on=true}if(k<1)requestAnimationFrame(f)};f()}
/* bo‘lim ochilganda ichidagilar navbat bilan keladi */
function arrive(v){
  if(v==='bugun'){popIn($('sn'),420);document.querySelectorAll('#days .f').forEach((e,i)=>popIn(e,360,80+i*60,-16));[...$('tasks').children].forEach((e,i)=>{an(e,[{transform:'translateX(28px)',opacity:0},{transform:'none',opacity:1}],340,{delay:i*60,easing:'cubic-bezier(.2,.9,.3,1)'});const b=e.querySelector('i');an(b,[{width:0},{width:b.style.width}],700,{delay:200+i*60,easing:'cubic-bezier(.2,.8,.2,1)'})})}
  if(v==='yol')$('yolg').querySelectorAll('button').forEach((e,i)=>popIn(e,320,(i%4)*45+(i>>2)*25,12));
  if(v==='kolleksiya'){popIn($('bnr'),380,0,14);popIn($('deal'),380,70,14);[...$('sk').children].forEach((e,i)=>i<12&&popIn(e,340,90+i*35,14));$('stat').querySelectorAll('b').forEach((e,i)=>popIn(e,380,260+i*60,10))}}
/* ---------- bo‘limlar (tab bar) ---------- */
const VC={oyin:'#1fb0aa',bugun:'#ffd12e',yol:'#e0a462',kolleksiya:'#0a3a43',qoidalar:'#c9efec'},VW=Object.keys(VC),tabs=[...document.querySelectorAll('nav a')],seen=()=>document.body.dataset.v==='oyin';
function view(v){const ch=document.body.dataset.v!==v;document.body.dataset.v=v;for(const i of VW)$(i).hidden=i!==v;
  const col=VC[v];document.querySelector('meta[name=theme-color]')?.setAttribute('content',col);if(TW)try{if(TW.isVersionAtLeast('6.1')){TW.setHeaderColor(col);TW.setBackgroundColor(col)}if(TW.isVersionAtLeast('7.10'))TW.setBottomBarColor('#07262d')}catch{}
  tabs.forEach(e=>e.hash==='#'+v?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));sheet(false);if(!ch)return;scrollTo(0,0);ball(true);arrive(v);
  if(v==='oyin'){align();size();kick()}if(v==='kolleksiya'){log('shop');$('nk').hidden=true;store.set('dl',day())}
  if(v==='yol'){const e=$('yolg').querySelector('.now');if(e&&e.getBoundingClientRect().bottom>innerHeight-80)e.scrollIntoView({block:'center'})}}
for(const e of[...tabs,document.querySelector('.logo')])e.onclick=q=>{q.preventDefault();sound();if(e.className==='logo')roll($('lg'),logo,-80,900,0,true);view(e.hash.slice(1))};
/* telefonda sozlamalar pastdan chiqadigan varaqda */
function sheet(o){const s=$('set'),was=s.classList.contains('open');if(o===was)return;s.classList.toggle('open',o);$('shade').hidden=!o;s.scrollTop=0;if(o)$('sx').focus({preventScroll:true});else if(s.contains(document.activeElement))$('setb').focus({preventScroll:true})}
$('setb').onclick=()=>{if(inK()){if(Date.now()-K.out<4500){kleave();return fresh()}K.out=Date.now();return toast(t('Guruh o‘yinidan chiqasizmi? Chiqish uchun yana bosing.'))}if(!live())return sheet(true);const n=N;if(Date.now()-n.ask<4500){quit();return fresh()}n.ask=Date.now();toast(t('Chiqsangiz, sizga texnik mag‘lubiyat yoziladi. Chiqish uchun yana bosing.'))};$('sx').onclick=$('shade').onclick=()=>sheet(false);addEventListener('keydown',e=>{if(e.key==='Escape')sheet(false)});
const rt=[...document.querySelectorAll('.rt button')],ra=[...document.querySelectorAll('.rules article')];
const rule=n=>{an(ra[n],[{transform:'translateX(18px)',opacity:.2},{transform:'none',opacity:1}],280,{easing:'cubic-bezier(.2,.9,.3,1)'});rt.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));ra.forEach((x,i)=>x.classList.toggle('on',i===n))};rt.forEach((b,i)=>b.onclick=()=>rule(i));rule(0);
/* ---------- profil ---------- */
const P=Object.assign({wins:store.get('wins',0),plays:0,row:0,best:0,top:0,stars:[],streak:0,long:0,last:0},store.get('p',{}));
const save=()=>{store.set('p',P);cloud()},stars=()=>P.stars.reduce((a,b)=>a+(b||0),0),dayN=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)},day=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
let OWN=new Set(store.get('own',[])); /* sotib olinganlar: ro‘yxat bot xizmatidan keladi, bu yerdagi nusxasi internetsiz payt uchun */
/* ilgari hamma soqqa bepul ochilardi. O‘shanda ochib olganlari odamning o‘zida qoladi (P.old) */
const LEG=['w0','w0','w1','w2','w4','w6','w9','w13','s5','s12','s22','s40','d3','d7'],leg=p=>p.plays?LEG.map((r,i)=>(r[0]==='w'?p.wins:r[0]==='s'?(p.stars||[]).reduce((a,b)=>a+(b||0),0):p.long)>=+r.slice(1)?i:-1).filter(i=>i>=0):[];
if(!P.old){P.old=leg(P);store.set('p',P)}
/* video evaziga bir kunga berilgan narsalar: {id: muddati}. Egalik (has) emas, faqat taqish mumkin */
let RENT=store.get('rent',{});const lent=id=>RENT[id]>Date.now();
const cond=s=>s.w!=null?s.w<=P.wins:s.s!=null?s.s<=stars():s.d<=P.long,open=s=>P.old.includes(SK.indexOf(s))||(s.p?OWN.has(s.p)||lent(s.p):cond(s));
const has=id=>OWN.has(id)||GOODS[id]?.k==='m'&&P.old.includes(SK.indexOf(skOf(id))),mineAll=()=>Object.keys(GOODS).filter(has);
const li=()=>L==='ru'?1:L==='en'?2:0,gn=id=>itemOf(id).n[li()],skn=s=>s.p?gn(s.p):t(s.n);
/* tanlangan ko‘rinish: f maydon, i iz, e effekt. Sinov o‘yinida (G.try) sinalayotgani ustun turadi */
let LOOK=Object.assign({f:'',i:'',e:''},store.get('look',{}));
const tryOf=k=>G?.try&&partsOf(G.try).find(x=>GOODS[x].k===k)||'',lk=k=>tryOf(k)||(has(LOOK[k])||lent(LOOK[k])?LOOK[k]:''),mySk=()=>tryOf('m')?skOf(tryOf('m')):SK[skin];
let known=SK.map(open),skin=store.get('skin',0),mute=store.get('mute',false);const want=skin;if(!SK[skin]||!known[skin])skin=0;
/* Telegram xotirasi: natija telefon almashsa ham qoladi */
let ct=0;const cloudOk=()=>TW&&TW.isVersionAtLeast?.('6.9')&&TW.CloudStorage;
function cloud(){if(!cloudOk())return;clearTimeout(ct);ct=setTimeout(()=>{try{TW.CloudStorage.setItem('p',JSON.stringify({p:P,s:skin,l:LOOK}),()=>{})}catch{}},1200)}
function cloudLoad(){if(!cloudOk())return;try{TW.CloudStorage.getItem('p',(e,v)=>{if(e||!v)return;let d;try{d=JSON.parse(v)}catch{return}if(!d?.p||!(d.p.plays>P.plays))return;for(const k of['wins','plays','row','best','top','streak','long','last'])if(Number.isFinite(d.p[k]))P[k]=d.p[k];if(d.l&&typeof d.l==='object')for(const k of['f','i','e'])if(typeof d.l[k]==='string'&&GOODS[d.l[k]]?.k===k)LOOK[k]=d.l[k];store.set('look',LOOK);P.old=[...new Set([...P.old,...(Array.isArray(d.p.old)?d.p.old.filter(Number.isInteger):leg({...d.p,plays:1}))])];if(Array.isArray(d.p.stars))P.stars=d.p.stars.slice(0,STG.length).map(x=>Math.min(3,Math.max(0,x|0)));store.set('p',P);known=SK.map(open);if(known[d.s])pick(d.s);else shelf();road();stat();todayUI()})}catch{}}
function unlock(){const now=SK.map(open);let nw=-1;now.forEach((o,i)=>{if(o&&!known[i])nw=i});known=now;if(nw>=0){shelf();$('nk').hidden=false}return nw}
/* ---------- kunlik topshiriqlar ---------- */
const TASKS=[['play',3,'{n} ta partiya o‘ynang'],['win',2,'{n} marta yuting'],['day',1,'Bugungi maydonda 5 otish chaqirig‘ini o‘ynang'],
 ['two',2,'Bitta otishda 2 ta uring, {n} marta'],['c3',1,'Chuqurchada +3 ochkolik chuqurchaga tushiring'],['back',1,'Soqqaning pastiga urib, ochko oling'],['curve',1,'Yon zarba bilan ochko oling'],
 ['mapm',1,'Maktabda yuting'],['mapb',1,'Bozorda yuting'],['mapt',1,'Tomda yuting'],['osh',1,'Oshiqda yuting'],['dry',1,'3 ochko farq bilan yuting']];
let TD=store.get('dt',{});
function today(){if(TD.d!==day())TD={d:day(),c:{},ok:false};const q=rng(day()*7),p=(a,n)=>TASKS[a+Math.floor(q()*n)];return[p(0,3),p(3,4),p(7,5)]}
function bump(k,v=1){const T=today();TD.c[k]=(TD.c[k]||0)+v;const j=T.find(x=>x[0]===k);if(j&&TD.c[k]===j[1])toast(t('Topshiriq bajarildi: {x}',{x:t(j[2],{n:j[1]})}));
  if(!TD.ok&&T.every(x=>(TD.c[x[0]]||0)>=x[1])){TD.ok=true;P.streak=P.last===dayN()-1?P.streak+1:1;P.last=dayN();P.long=Math.max(P.long,P.streak);save();const u=unlock();toast(t('Uch topshiriq ham bajarildi. Ketma-ket {n} kun!',{n:P.streak})+(u>=0?' '+t('Yangi soqqa: {x}',{x:skn(SK[u])}):''))}
  store.set("dt",TD);todayUI()}
function todayUI(){const T=today(),lf=T.filter(x=>(TD.c[x[0]]||0)<x[1]).length;if(+$('nb').textContent!==lf)popIn($('nb'),360);$('nb').textContent=lf;$('nb').hidden=!lf;const n=P.last>=dayN()-1?P.streak:0;$('sn').textContent=n;$('sd').textContent=L==='ru'?(n%10===1&&n%100!==11?'день':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'дня':'дней')+' подряд':L==='en'?(n===1?'day':'days')+' in a row':'kun ketma-ket';$('days').innerHTML=Array.from({length:7},(_,i)=>`<i class="${i<(n?((n-1)%7)+1:0)?'f':''}"></i>`).join('');
  $('tasks').replaceChildren(...T.map(x=>{const c=Math.min(x[1],TD.c[x[0]]||0),l=document.createElement('li');l.className=c>=x[1]?'ok':'';l.innerHTML='<span></span><b></b><u><i></i></u>';l.children[0].textContent=t(x[2],{n:x[1]});l.children[1].textContent=c+' / '+x[1];l.querySelector('i').style.width=c/x[1]*100+'%';return l}))}
let tt=0;function toast(s){const e=$('toast');e.textContent=s;e.hidden=false;an(e,[{transform:'translate(-50%,34px) scale(.9)',opacity:0},{transform:'translate(-50%,0)',opacity:1}],380);clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4200)}
/* ---------- holat ---------- */
const cv=$('cv'),cx=cv.getContext('2d');let base=null,scale=1,G=null,Q=[],phase='idle',aim=null,fx=[],last=0,acc=0,raf=0,tok=0,drag=null,N=null,SR=null,LG=null,K=null,inc=false,TT=null,SP={x:0,y:0},LS=[0,0,0,0,0];
const cfg=Object.assign({mode:'d',map:'h',opp:'bot',lvl:0},store.get('cfg',{}),{opp:'bot',seed:0,goal:null});
const TIER=[1,3,4],side=()=>G.opp==='net'&&N?N.side:0,hot2=()=>G.opp==='two'||G.opp==='solo';
/* ismli botlar. Ismi yonida har doim "bot" belgisi turadi (hud, seekUI).
   Bot do‘kondagi pullik narsalar bilan o‘ynaydi: odam ularni o‘yinda ko‘radi. Navbat bilan aylanadi, odamda bori va sotuvdan olingani berilmaydi */
const BN='Jasur Dilnoza Sardor Madina Bekzod Nilufar Otabek Shahzoda Aziz Malika Javohir Sevinch Ulug‘bek Gulnoza Sherzod Zarina Doston Kamola Farrux Nigora Islom Feruza Temur Laylo Bobur Shahnoza Akmal Umida Rustam Durdona Jamshid Mohira Anvar Ziyoda Sanjar Nargiza Oybek Sabina Diyor Iroda Nodir Munisa Shoxrux Lola Husan Hasan Fotima Zuhra Alisher Barno Abbos Dildora Elyor Gavhar Firdavs Hilola Ibrohim Kumush Jahongir Lobar Komil Maftuna Laziz Muxlisa Mirzo Nafisa Murod Oydin Nurbek Ra’no Odil Robiya Parviz Saodat Qobil Sitora Ravshan Tursunoy Sunnat Umriniso To‘lqin Visola Umar Xonzoda Xurshid Yulduz Yusuf Zebo Zafar Zilola Shavkat Asal Bahrom Charos Davron Ezoza G‘ayrat Oysha Ilhom Parizod'.split(' ');
function kit(map,test){const n=store.get('kit',Math.floor(Math.random()*60))+1,L=k=>{const a=Object.keys(GOODS).filter(x=>GOODS[x].k===k&&onSale(x,Date.now())),b=a.filter(x=>!has(x)&&!worn(x));return b.length?b:a},at=(k,i)=>{const l=L(k);return l[i%l.length]||''};store.set('kit',n);
  return{n,m:at('m',n),i:!test&&(n%2===0||n%3===0)?at('i',n>>1):'',e:!test&&n%2?at('e',n>>1):'',f:!test&&map==='h'&&!lk('f')&&P.plays>2&&n%4===0?at('f',n>>2):''}}
const botKit=()=>G.opp==='bot'&&G.kit||null;
let lastBot=-1;const rndBot=()=>{let i;do i=Math.floor(Math.random()*BN.length);while(i===lastBot);return lastBot=i},named=()=>G.opp==='bot'&&G.bn!=null;
const mine=()=>G&&!G.over&&!G.watch&&!Q.length&&(hot2()||G.cur===side()),tier=()=>G.st!=null?STG[G.st].l:G.lv??TIER[cfg.lvl];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),pair=(me,o)=>me?[o,t('Siz')]:[t('Siz'),o];
const inK=()=>!!(K&&G&&G.pt!=null);
const names=()=>G.opp==='two'?G.tn||[t('1-o‘yinchi'),t('2-o‘yinchi')]:G.opp==='bot'?[t('Siz'),G.st!=null?t(STG[G.st].n):named()?BN[G.bn]:t('Bot')]:G.opp==='net'?pair(side(),foe()):[t('5 otish')+' · '+t(MN[G.map]),''];
const skinOf=p=>G.opp==='two'?SK[p?1:skin===1?0:skin]:p===side()?G.watch&&SK[G.ws]||mySk():G.opp==='net'?SK[N?.st?.p[p]?.s]||SK[4]:skOf(botKit()?.m)||SK[skin===4?3:4];
/* otayotgan odamning izi va effekti: do‘stiniki xonadan keladi */
const wear=p=>{if(G.opp==='net'&&p!==side()){const l=(N?.st?.p[p]?.x||'').split('.');return{i:l.find(x=>GOODS[x]?.k==='i')||'',e:l.find(x=>GOODS[x]?.k==='e')||''}}return p===side()&&!G.watch||G.opp==='two'?{i:lk('i'),e:lk('e')}:{i:botKit()?.i||'',e:botKit()?.e||''}};
function say(s){const e=$('msg').firstChild;if(s&&s!==e.textContent)an(e,[{transform:'translateY(-14px) scale(.9)',opacity:0},{transform:'none',opacity:1}],280);e.textContent=s}
/* yutib olingan soqqa maydondan uchib, hisobga tushadi */
let FL=[],lit=-1,rdn=0,TRL=[],trj=0;
function fly(to,i){const s=FL.shift(),r=to.getBoundingClientRect(),f=cv.getBoundingClientRect();if(!r.width||calm.matches)return;const d=document.createElement('i');d.className='fl';to.append(d);const q=d.getBoundingClientRect(),x=s?f.left+Math.min(960,Math.max(40,s[0]))/W*f.width-q.left:0,y=s?f.top+Math.min(1080,Math.max(40,s[1]))/H*f.height-q.top:-24;
  const a=an(d,[{transform:`translate(${x}px,${y}px) scale(2.1)`},{transform:`translate(${x*.35}px,${y*.45-26}px) scale(1.8)`,offset:.55},{transform:'scale(1)'}],s?620:360,{delay:i*110,easing:'cubic-bezier(.45,.05,.4,1)'});if(a)a.onfinish=()=>d.remove();else d.remove()}
/* hisob: ism, shu navbatda qolgan otishlar, yig‘ilgan ochko; o‘rtada davra raqami */
function hud(){$('yard').classList.toggle('party',inK());if(inK())return khud();const nm=names(),solo=G.opp==='solo',c=G.hold?G.hold.cur:G.cur,lf=G.hold?0:G.left,rd=Math.max(0,G.hold?G.hold.tu:G.over?G.tu-1:G.tu)>>1;$('yard').classList.toggle('solo',solo);$('p1').hidden=$('rd').hidden=solo;
  [0,1].forEach(i=>{const e=$('p'+i),b=e.querySelector('b'),n=e.querySelector('.sc'),p=e.querySelector('.pips'),on=!solo&&!G.over&&c===i;b.textContent=nm[i];if(i){$('btg').hidden=G.opp!=='bot';$('btg').textContent=t('bot')}e.classList.toggle('on',on);e.classList.toggle('gone',G.over&&G.gone===i);if(on&&lit!==i){lit=i;nudge(e)}
    const v=solo?t('{a} ochko · {b} otish qoldi',{a:G.sc[0],b:G.left}):String(G.sc[i]);if(n.dataset.v!==v){const up=n.dataset.v&&G.sc[i]>0;n.dataset.v=v;n.firstChild.textContent=v;if(up){if(!solo&&!G.watch)for(let k=0;FL.length&&k<4;k++)fly(n,k);an(n.firstChild,[{transform:'none'},{transform:'scale(1.45)',offset:.4},{transform:'none'}],420,{delay:solo?0:460})}}
    [...p.children].forEach((d,k)=>d.classList.toggle('f',on&&k<lf));p.setAttribute('aria-label',on?t('Qolgan otish: {n}',{n:lf}):'')});
  const x=rd<RULE.rounds?`${rd+1}/${RULE.rounds}`:'+'+(rd+1-RULE.rounds);if($('rd').textContent!==x){$('rd').textContent=x;if(rdn!==rd)an($('rd'),[{transform:'rotate(-200deg) scale(.4)'},{transform:'none'}],520);rdn=rd}$('rd').setAttribute('aria-label',rd<RULE.rounds?t('{n}-davra',{n:rd+1}):t('Qo‘shimcha davra'));
  chip();const on=phase==='aim';$('ctl').classList.toggle('off',!on);$('posw').classList.toggle('off',!(on&&G.onLine));if(on&&G.onLine)$('pos').value=G.at}
/* pastki qator: do‘st bilan o‘yin holati va o‘yin turi */
const live=()=>!!(N&&N.gid&&G&&G.opp==='net'&&!G.over);
function chip(){if(inK())return kchip();const l=live(),w=N&&!N.gid&&!N.end&&$('fr').hidden,x=l?t('{x} bilan',{x:foe()}):w?t('Do‘st kutilmoqda…'):t('Do‘st bilan');if($('frt').textContent!==x)$('frt').textContent=x;$('frb').className=l?'live':w?'wait':'';$('sett').textContent=l?t('Chiqish'):t(GN[G&&(G.st!=null||G.on)?G.mode:cfg.mode]);$('onb').hidden=l;$('setb').classList.toggle('out',l);$('ctl').classList.toggle('easy',P.plays<2)}
let born=0;
function start(g,q=[]){if(N&&N.gid&&g.opp!=='net')quit();if(K&&g.pt==null)kleave();if(LG&&LG.g!==g)unlinger();if(g.opp==='bot'&&g.st==null&&g.bn==null)g.bn=rndBot();if(g.opp==='bot')g.kit??=kit(g.st==null?g.map:'',!!g.try);tok++;born=performance.now();FL=[];lit=-1;['p0','p1'].forEach(i=>$(i).querySelector('.sc').dataset.v='');G=g;Q=q;aim=drag=inc=null;fx=[];phase='idle';$('end').hidden=true;base=null;spin(0,0);turn('')}
const rnd6=()=>1+Math.floor(Math.random()*899999);
function fresh(){
  const o=cfg.opp;
  if(P.plays===2&&!store.get('dial',0)){store.set('dial',1);toast(t('Yangi imkon: zarba nuqtasi. Soqqani burib otib ko‘ring.'))}
  if(o==='yol')return stage(nextStage());
  if(o==='tour'){idle(t('Ismlarni yozib, turnirni boshlang'));return}
  const g=newGame(cfg.mode,o==='solo'?'solo':o,o==='solo'?cfg.seed||day():rnd6(),0,cfg.map);start(g);soloText()}
function idle(s){start(newGame(cfg.mode,'two',day(),0,cfg.map));tok++;phase='idle';hud();say(s)}
function soloText(){$('solot').textContent=cfg.goal!=null?t('{x} shu maydonda {n} ochko olgan. 5 otishda undan o‘ting.',{x:cfg.who?cap(cfg.who):t('Do‘stingiz'),n:cfg.goal}):cfg.seed?t('Tasodifiy maydon. 5 otishda iloji boricha ko‘p ochko oling.'):t('Bugungi maydon hamma uchun bir xil. O‘ynang, keyin do‘stingizga havola yuboring.')}
/* navbat boshida: davra raqami va kim otishi */
function lead(){if(G.pt!=null&&G.left===K?.st?.shots)return t('{n}-davra',{n:G.pt+1})+' · '+t(MN[G.map])+'. '+t('{n} ta otish',{n:G.left});if(G.opp==='solo'||G.left<RULE.shots||G.fill||G.over)return'';const me=!hot2()&&!G.watch&&G.cur===side(),x=names()[G.cur],r=G.tu>>1;
  if(G.tu&1)return me?t('Endi navbat sizda: 3 ta otish'):t('Endi {x} otadi',{x});
  if(r>=RULE.rounds)return t('Hisob teng! Yana bir davra.');
  return t('{n}-davra',{n:r+1})+': '+(me?t('siz boshlaysiz'):t('{x} boshlaydi',{x}))}
/* birinchi marta o‘ynayotganga: nima qilish va qanday qilish */
const how=()=>(G.mode==='c'?t('Boshqa soqqani urib, chuqurchaga tushiring.'):G.mode==='o'?t('Oshiqlarni maydondan urib chiqaring.'):t('Soqqalarni doiradan urib chiqaring.'))+' '+t('Orqaga torting va qo‘yib yuboring');
function turn(pre){
  phase=G.over?'over':mine()?'aim':'think';
  if(G.over){hud();kick();return finish()}
  const nm=names()[G.cur];if(phase==='aim'&&!store.get('tut',0))pre=how();else if(!pre)pre=lead();
  if(Q.length){hud();say(pre||t('{x} otyapti',{x:G.watch?G.watch:nm}));auto(()=>Q.shift(),pre?800:500);return}
  hud();kick();
  if(phase==='aim'){if(G.opp==='net'&&!seen())toast(t('Navbat sizda'));say(pre||(G.opp==='solo'&&cfg.goal!=null&&G.left===5?t('{x} shu maydonda {n} ochko olgan. 5 otishda undan o‘ting.',{x:cfg.who?cap(cfg.who):t('Do‘stingiz'),n:cfg.goal}):G.opp==='two'?t('{x} otadi',{x:nm}):t('Navbat sizda')));if(G.opp==='net')poll()}
  else if(G.opp==='bot'){say(pre||t('{x} mo‘ljallayapti',{x:nm}));auto(()=>plan(G,tier(),Math.random),pre?750:350)}
  else{phase='wait';say(pre||t('{x} o‘ylayapti',{x:nm}));poll()}}
/* bot yoki qayta ko‘rsatish otadi: avval mo‘ljal ko‘rinadi */
function auto(get,wait){const k=tok;setTimeout(()=>{if(k!==tok)return;const sh=get();if(G.onLine)toLine(G,sh[0]);const v=Math.sqrt(sh[1]**2+sh[2]**2)||1,p=Math.max(.02,(v-VMIN)/(VM[G.mode]-VMIN)),t0=performance.now();
  const an=()=>{if(k!==tok)return;const q=Math.min(1,(performance.now()-t0)/650);aim={ux:sh[1]/v,uy:sh[2]/v,p:p*q,sx:sh[3],sy:sh[4]};kick();if(q<1)requestAnimationFrame(an);else setTimeout(()=>k===tok&&fire(sh),120)};an()},wait)}
function fire(sh){const me=mine();aim=drag=null;LS=sh;if(G.opp==='net'&&me&&!inc)sendShot(sh);if(G.pt!=null)kshot(sh);if(me&&!store.get('tut',0))store.set('tut',1);shoot(G,sh);if(me)spin(0,0);phase='move';say('');hud();acc=0;last=0;tick(Math.min(1,Math.hypot(sh[1],sh[2])/VMAX)*500);kick()}
/* navbat tugaganda maydon bir zum o‘z holicha turadi, keyin yangisi teriladi */
function done(){const who=G.cur,own=G.opp!=='two'&&!G.watch&&!inc&&who===side(),was={bs:G.bs,cur:who,tu:G.tu},r=settle(G),k=tok;
  inc=false;
  if(own){P.top=Math.max(P.top,r.got);if(r.got>1)bump('two');if(G.mode==='c'&&r.top===3)bump('c3');if(r.got&&LS[4]<0)bump('back');if(r.got&&Math.abs(LS[3])>1)bump('curve')}
  const so=G.opp==='solo',x=r.wrong?(so?t('Soqqangiz tushib ketdi.'):t('O‘z soqqasi tushib ketdi, navbat tugadi')):r.fill?t('Maydon tozalandi! Yangi terim'):r.pts?t('+{n} ochko!',{n:r.pts}):so||r.again?'':t('Bu safar tegmadi');
  if(!so&&(r.next||r.fill||G.over)){G.hold=was;phase='hold';hud();say(x);kick();setTimeout(()=>{if(k!==tok)return;G.hold=null;if(!G.over)born=performance.now();turn('')},r.wrong||r.fill?1300:950)}
  else turn(G.over?'':r.again||so?(x?x+' ':'')+(G.left>1?t('Yana {n} ta otish',{n:G.left}):t('Oxirgi otish')):'')}
/* ---------- natija kartasi ---------- */
const STAR=f=>`<svg viewBox="0 0 24 24" class="st${f?' f':''}"><path d="m12 2 3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.4 9 8.6z"/></svg>`;
function card({h,d,b,art,st,snd}){say('');$('en').hidden=true;$('et').textContent=h;$('ed').textContent=d;const e=$('ec').getContext('2d');e.clearRect(0,0,288,288);const ink=p=>{e.clearRect(0,0,288,288);marble(e,144,144,140,art||SK[skin],.4+p,.5,0)};if(art?.f)face(e,288,art.f);else ink(0);
  $('stars').hidden=st==null;$('stars').innerHTML=st==null?'':[1,2,3].map(i=>STAR(i<=st)).join('');
  $('eb').replaceChildren(...b.map(([x,f,u],i)=>{const q=document.createElement(u?'a':'button');q.className='btn'+(i?' alt':'');q.textContent=x;if(u)sender(q,u);else q.onclick=()=>f(q);return q}));
  const k=tok;setTimeout(()=>{if(k===tok){$('end').hidden=false;snd!=null&&chime(snd);
    an($('end').querySelector('div'),[{transform:'translateY(-46px) scale(.86)',opacity:0},{transform:'none',opacity:1}],440);if(art?.f)popIn($('ec'),420,140);else roll($('ec'),ink,-170,760,80);
    [...$('stars').children].forEach((x,i)=>{if(!x.classList.contains('f'))return;an(x,[{transform:'translateY(-30px) scale(2.2) rotate(-40deg)',opacity:0},{transform:'none',opacity:1}],380,{delay:380+i*190});setTimeout(()=>k===tok&&tick(800),440+i*190)});if(snd&&!(G.opp==='solo'&&!G.sc[0]))burst()}},450)}
/* uch yulduz uchun kerakli farq; ikki yulduzga yarmi */
const GAP={d:4,c:8,o:4};
function finish(){
  if(G.pt!=null)return kdone();
  const me=side(),duel=G.opp==='bot'||G.opp==='net',won=duel&&G.win===me,score=t('Hisob {a}:{b}.',{a:G.sc[me],b:G.sc[1-me]});
  if(G.watch){cfg.goal=G.sc[0];const s=G.sc[0];return card({h:t('{x}: {n} ochko',{x:G.watch,n:s}),d:t('Endi siz o‘ting.'),b:[[t('O‘ynash'),fresh]]})}
  P.plays++;{const w=G.mode+'.'+(G.st!=null?'yol':G.tour?'tour':G.opp);if(G.opp!=='net')log('play',w);else window.SOQQA_LOG?.('play');if(won)log('win',w)}if(G.opp==='bot'&&!G.tour&&!G.try)store.set('adn',store.get('adn',0)+1);if(duel){if(won){P.wins++;P.row++;P.best=Math.max(P.best,P.row)}else P.row=0}
  let st=null;if(G.st!=null&&won){const d=G.sc[0]-G.sc[1],k=GAP[G.mode];st=d>=k?3:d>=k/2?2:1;P.stars[G.st]=Math.max(P.stars[G.st]||0,st)}
  save();bump('play');if(won){bump('win');if(G.map!=='h')bump('map'+G.map);if(G.mode==='o')bump('osh');if(G.gone==null&&G.sc[me]-G.sc[1-me]>=3)bump('dry')}
  const nw=unlock(),extra=nw>=0?' '+t('Yangi soqqa: {x}',{x:skn(SK[nw])})+'.':'',take=nw>=0?[[t('Shu soqqani olish'),()=>{pick(nw);fresh()}]]:[];stat();
  if(G.opp==='solo'){const s=G.sc[0],k='b2'+G.mode+G.map+G.seed,b=store.get(k,0);if(s>b)store.set(k,s);if(G.seed===day())bump('day');
    const who=cfg.who?cap(cfg.who):t('Do‘stingiz');
    return card({h:t('{n} ochko',{n:s}),d:(cfg.goal!=null?(s>cfg.goal?t('{x} ortda qoldi. Endi navbat unga!',{x:who}):s===cfg.goal?t('{x} bilan teng. Yana urinib ko‘ring.',{x:who}):t('{x} natijasiga {n} ochko yetmadi.',{x:who,n:cfg.goal-s})):s>b&&b?t('Shu maydondagi yangi rekordingiz.'):b?t('Shu maydondagi rekordingiz: {n}.',{n:Math.max(b,s)}):t('Shu maydonni do‘stingizga yuboring, kim ko‘p urarkin?'))+extra,snd:true,art:nw>=0?SK[nw]:0,
      b:[...sends(t('Do‘stga chaqiriq'),'Soqqa: 5 otishda {n} ochko oldim. Shu maydonda yutib ko‘r: {u}',()=>({n:s,u:ghostUrl()})),[t('Yana o‘ynash'),fresh],[t('Boshqa maydon'),()=>{cfg.seed=rnd6();cfg.goal=null;fresh()}]]})}
  if(G.opp==='two'){if(G.tour)return tourDone();return card({h:t('{x} yutdi',{x:names()[G.win]}),d:t('Hisob {a}:{b}.',{a:G.sc[0],b:G.sc[1]}),snd:true,b:[[t('Yana o‘ynash'),fresh]]})}
  if(G.st!=null){road();const i=G.st,nx=i+1<STG.length;return card({h:won?t('{x} yutildi!',{x:t(STG[i].n)}):t('Bu safar {x} yutdi',{x:t(STG[i].n)}),d:score+(won&&!nx?' '+t('Yo‘l tugadi. Endi hamma yulduzni yig‘ing.'):'')+(won&&st<3?' '+t('Uch yulduz uchun {n} ochko farq kerak.',{n:GAP[G.mode]}):'')+extra,st:won?st:null,snd:won,art:nw>=0?SK[nw]:STG[i],
    b:[won&&nx?[t('Keyingi raqib'),gap(()=>stage(i+1))]:[t('Yana urinish'),gap(()=>stage(i))],...(won&&nx?[[t('Yana urinish'),gap(()=>stage(i))]]:[]),...take]}),ware(kitList())}
  if(G.opp==='net'){const x=foe(),q=G.gone!=null;store.set('live',0);card({h:q?won?t('Texnik g‘alaba!'):t('Texnik mag‘lubiyat'):won?t('Yutdingiz!'):t('Bu safar {x} yutdi',{x}),d:'',snd:won,art:nw>=0?SK[nw]:0,b:[[t('Yana o‘ynash'),again],...(N.z?[[t('Yangi raqib'),()=>{quit();online()}]]:[]),[t('Chiqish'),()=>{quit();fresh()}]]});N.d=(!q?score:G.idle?won?t('{x} ikki marta navbatini o‘tkazib yubordi.',{x}):t('Ikki marta navbatingizni o‘tkazib yubordingiz.'):won?t('{x} o‘yin tugamasdan chiqib ketdi.',{x}):t('O‘yin tugamasdan chiqib ketgansiz.'))+extra;ware([SK[N.st?.p[1-me]?.s]?.p,...(N.st?.p[1-me]?.x||'').split('.')]);return netEnd()}
  const T=G.try;if(T&&!full(T)&&price(T))return card({h:won?t('Yutdingiz!'):t('Bu safar raqib yutdi'),d:score+' '+t('«{x}» yoqdimi?',{x:gn(T)}),snd:won,art:partsOf(T).map(skOf).find(Boolean)||0,b:[[t('{n} yulduzga olish',{n:price(T)}),()=>buyOpen(T)],...(canRent(T)?[[t('Video ko‘rib, 1 kun ishlatish'),b=>rent(T,b)]]:[]),[t('Yana o‘ynash'),fresh]]});
  card({h:won?t('Yutdingiz!'):t('Bu safar {x} yutdi',{x:names()[1]}),d:score+(won?extra||nextUp():''),snd:won,art:nw>=0?SK[nw]:0,b:[G.on?[t('Onlayn o‘ynash'),gap(online)]:[t('Yana o‘ynash'),gap(fresh)],...(take.length?take:[[t('Do‘st bilan o‘ynash'),friend]])]});ware(kitList())}
/* raqib do‘kondagi narsa bilan o‘ynagan bo‘lsa, natija kartasida rasmi va narxi chiqadi. Bir nechta bo‘lsa, navbat bilan bittasi, maydon bo‘lsa, maydon */
const kitList=()=>{const k=botKit(),l=k?[k.m,k.i,k.e].filter(Boolean):[];if(k?.f)return[k.f,...l];return l.length?[...l.slice(k.n%l.length),...l.slice(0,k.n%l.length)]:l},WN={m:'Raqibning soqqasi',f:'Raqibning maydoni',i:'Raqibning izi',e:'Raqibning effekti'};
function ware(l){const y=l.find(x=>GOODS[x]&&!has(x)&&price(x)),e=$('en');e.hidden=!y;if(!y)return;const[c,b,p]=e.children;inkGood(y)(c);b.firstChild.textContent=t(WN[GOODS[y].k]);b.lastChild.textContent=gn(y);tag(p,y);e.onclick=()=>{sound();buyOpen(y)}}
const nextUp=()=>{const s=SK.find(s=>!s.p&&s.w>P.wins);return s?' '+t('Keyingi soqqagacha g‘alaba: {n}.',{n:s.w-P.wins}):''};
/* Telegramga yuborish: bot ichida o‘sha yerda, saytda oddiy havola orqali */
const tme=(k,v)=>`https://t.me/share/url?url=${encodeURIComponent(v.u)}&text=${encodeURIComponent(t(k,{...v,u:''}).replace(/[:\s]+$/,''))}`;
/* GIF va tugmali post: bot xizmati (config.js dagi SOQQA_API) tayyorlaydi. Ishlamasa, oddiy havola yuboriladi */
const rich=()=>API&&TW?.shareMessage&&TW.isVersionAtLeast?.('8.0');let shareBad=null;
if(TW)try{TW.onEvent?.('shareMessageFailed',e=>{if(e?.error!=='USER_DECLINED')shareBad?.();shareBad=null})}catch{}
async function sendPost(q,v,link){if(q.dataset.w)return;q.dataset.w=1;const o=q.textContent,back=s=>{delete q.dataset.w;q.textContent=s||o;if(s)setTimeout(()=>q.textContent=o,1800)},plain=()=>{back();TW.openTelegramLink(link)};q.textContent=t('Tayyorlanmoqda…');
  try{const c=new AbortController(),z=setTimeout(()=>c.abort(),7000),r=await fetch(API+'/invite',{method:'POST',headers:{'content-type':'application/json'},signal:c.signal,body:JSON.stringify({d:TW.initData,l:L,k:/(?:startapp=|#)([^#]+)$/.exec(v.u)?.[1]||'',n:v.n,e:v.e,r:v.r})}),j=await r.json();clearTimeout(z);if(!j.id)return plain();
    shareBad=plain;TW.shareMessage(j.id,ok=>{if(ok){shareBad=null;allow()}back(ok?t('Yuborildi'):'')})}catch{plain()}}
function sender(q,u){q.target='_blank';q.rel='noopener';q.href=u().link;q.onclick=e=>{log('share');const v=u();q.href=v.link;if(!TW)return;e.preventDefault();rich()?sendPost(q,v,v.link):TW.openTelegramLink(v.link)}}
const sends=(label,k,v)=>[[label,()=>{},()=>{const x=v();return{...x,link:tme(k,x)}}],[t('Nusxalash'),q=>share(q,t(k,v()))]];
/* egasining dashboardi uchun hisob: nima bosilgani yuboriladi, ism va xabarlar yuborilmaydi. 30 soniyada bir marta, to‘plab */
const EQ=[],cameBy=(s=>/^r[dco]-/.test(s)?'dost':/^s-/.test(s)?'sovga':/^g\d/.test(s)?'chaqiriq':/^shop/.test(s)?'dokon':/^(p[dco]-|guruh)/.test(s)?'guruh':'bot')(TW?.initDataUnsafe?.start_param||'');let et=0;
function flush(){clearTimeout(et);et=0;if(!EQ.length||!API)return;try{fetch(API+'/ev',{method:'POST',keepalive:true,headers:{'content-type':'text/plain'},body:JSON.stringify({d:TW?.initData||'',k:ID,l:L,s:cameBy,e:EQ.splice(0,50)})}).catch(()=>{})}catch{}}
const log=(k,v)=>{window.SOQQA_LOG?.(k);if(!API)return;EQ.push(v?[k,v]:[k]);if(!et)et=setTimeout(flush,30000)};
addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
function share(b,txt){log('share');const ok=()=>{const o=b.textContent;b.textContent=t('Nusxalandi');setTimeout(()=>b.textContent=o,1600)},no=()=>{$('ed').textContent=txt;$('ed').style.overflowWrap='anywhere'};
  navigator.clipboard?.writeText(txt).then(ok,no)??no()}
/* ---------- Mahalla yo‘li ---------- */
const nextStage=()=>{const i=STG.findIndex((_,i)=>!P.stars[i]);return i<0?STG.length-1:i};
function stage(i){cfg.opp='yol';$('oy').checked=true;panes();const s=STG[i],g=newGame(s.mode,'bot',rnd6(),0,s.map);g.st=i;start(g);$('yolt').textContent=t('{i}-bosqich: {x}. {m}, {g}.',{i:i+1,x:t(s.n),m:t(MN[s.map]),g:t(GN[s.mode])});road();if($('set').classList.contains('open')&&seen())return;view('oyin')}
function road(){const nx=nextStage();$('ysum').textContent=t('Yulduzlar: {a} / {b}',{a:stars(),b:STG.length*3});
  $('yolg').replaceChildren(...['h','m','b','t'].map((m,k)=>{const s=document.createElement('section');s.innerHTML='<h3></h3><div></div>';s.firstChild.textContent=t(MN[m]);
    s.lastChild.append(...STG.slice(k*4,k*4+4).map((q,j)=>{const i=k*4+j,b=document.createElement('button'),lock=i>nx;b.innerHTML='<canvas width="120" height="120"></canvas><b></b><span></span><em></em>';b.className=i===nx&&!P.stars[i]?'now':'';face(b.children[0].getContext('2d'),120,q.f);b.children[1].textContent=t(q.n);b.children[2].textContent=t(GN[q.mode]);b.children[3].innerHTML=[1,2,3].map(n=>STAR(n<=(P.stars[i]||0))).join('');b.setAttribute('aria-label',`${t(q.n)}, ${t(GN[q.mode])}, ${P.stars[i]||0}/3`);if(lock)b.setAttribute('aria-disabled',true);b.onclick=()=>{sound();if(!lock)return stage(i);shake(b);toast(t('Avval oldingi raqibni yuting'))};return b}));return s}))}
/* ---------- turnir ---------- */
function shuffle(a){for(let i=a.length;i-->1;){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function tourRound(n){TT={n,p:[],i:0,w:[]};for(let i=0;i+1<n.length;i+=2)TT.p.push([n[i],n[i+1]]);if(n.length%2)TT.bye=n[n.length-1];tourUI()}
function tourUI(){$('tl').replaceChildren(...(TT?[...TT.p.map((p,i)=>p.join(' — ')+(TT.w[i]?' · '+t('{x} yutdi',{x:TT.w[i]}):i===TT.i?' · '+t('hozir'):'')),...(TT.bye?[t('{x} raqibsiz o‘tadi',{x:TT.bye})]:[])]:[]).map(s=>{const l=document.createElement('li');l.textContent=s;return l}));$('ts').textContent=TT?(TT.n.length===2?t('Final'):t('{n} kishi qoldi',{n:TT.n.length})):''}
function tourPlay(){const g=newGame(cfg.mode,'two',rnd6(),TT.i%2,cfg.map);g.tn=TT.p[TT.i];g.tour=true;start(g);tourUI()}
function tourDone(){const w=G.tn[G.win];TT.w[TT.i]=w;TT.i++;tourUI();const d=t('Hisob {a}:{b}.',{a:G.sc[0],b:G.sc[1]});
  if(TT.i<TT.p.length)return card({h:t('{x} yutdi',{x:w}),d:d+' '+t('Keyingi juftlik: {x}.',{x:TT.p[TT.i].join(' — ')}),snd:true,b:[[t('Keyingi juftlik'),tourPlay]]});
  const n=[...(TT.bye?[TT.bye]:[]),...TT.w];if(n.length===1)return card({h:t('{x}, turnir g‘olibi!',{x:w}),d,snd:true,b:[[t('Yangi turnir'),()=>tourBegin()]]});
  card({h:t('{x} yutdi',{x:w}),d:d+' '+t('Bu davra tugadi.'),snd:true,b:[[t('Keyingi davra'),()=>{tourRound(n);tourPlay()}]]})}
function tourBegin(){const n=[...new Set($('tn').value.split(/[,;\n]+/).map(s=>s.trim().slice(0,12)).filter(Boolean))];if(n.length<3||n.length>8){$('ts').textContent=t('3 dan 8 tagacha har xil ism kerak.');return}store.set('tn',n.join(', '));tourRound(shuffle(n));tourPlay();sheet(false)}
$('tb').onclick=()=>{sound();tourBegin()};$('tn').value=store.get('tn','');
/* ---------- havolalar ---------- */
const CY2={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'x',ц:'s',ч:'ch',ш:'sh',щ:'sh',ы:'i',э:'e',ю:'yu',я:'ya',ў:'o',қ:'q',ғ:'g',ҳ:'h'};
const ascii=s=>[...s.toLowerCase()].map(c=>CY2[c]??c).join('').replace(/[^a-z0-9]/g,'').slice(0,10)||'x',nick=()=>ascii($('nick').value);
const url=k=>BOT&&k.length<=512?`https://t.me/${BOT}?startapp=${k}`:SITE+'#'+k;
/* do‘stingiz sizning soqqangizni ko‘radi */
const sfx=()=>skin?'_s'+skin.toString(36):'',skinIn=s=>parseInt(/_s([0-9a-z]{1,2})(?![0-9a-z])/.exec(s)?.[1],36);
const ghostUrl=()=>url(`g${ENG}-${G.mode}${G.map}-${G.seed.toString(36)}-${nick()}-${G.log.join('')}${sfx()}`);
const bad=()=>toast(t('Bu havola to‘liq emas yoki eski. Do‘stingizdan qayta so‘rang.'));
function openLink(s){
  let m=/(?:^|[#=])r([dco])-([a-z0-9]{6})(?![a-z0-9])/.exec(s);if(m){if(!G)fresh();enter(m[2],false,m[1]);return true}
  m=/(?:^|[#=])p([dco])-([a-z0-9]{6})(?![a-z0-9])/.exec(s);if(m||/(?:^|[#=])guruh(?![a-z])/.test(s)){if(!G)fresh();party(m?.[2],m?.[1]);return true}
  if(/(?:^|[#=])onlayn(?![a-z])/.test(s)){if(!G)fresh();online();return true}
  if(/(?:^|[#=])dost(?![a-z])/.test(s)){if(!G)fresh();friend();return true}
  m=/g(\d)-([dco])([hmbt])-([0-9a-z]{1,6})-([a-z0-9]{1,10})-((?:[0-9a-z]{7}){1,5})(?![0-9a-z])/.exec(s);
  if(m){const S=m[6].match(/.{7}/g).map(dec);Object.assign(cfg,{opp:'solo',mode:m[2],map:m[3],seed:parseInt(m[4],36),who:m[5]==='x'?'':m[5]});sync();if(+m[1]!==ENG||S.includes(null)){cfg.goal=null;fresh();return true}
    const g=newGame(m[2],'solo',cfg.seed,0,m[3]);let k=copy(g);for(const x of S)if(!k.over)[k]=dry(k,x);cfg.goal=k.sc[0];g.watch=cfg.who?cap(cfg.who):t('Do‘stingiz');g.ws=skinIn(s);start(g,S);soloText();return true}
  m=/#m-(d)-(\d{1,9})-(\d{1,2})$/.exec(s);if(m){Object.assign(cfg,{opp:'solo',mode:'d',map:'h',seed:+m[2],goal:+m[3],who:''});sync();fresh();return true}
  if(/(^|[#=])[tgrx]\d?[dco]?-/.test(s)){if(!G)fresh();bad();return true}
  return false}
/* ---------- chizish ---------- */
/* maydon balandlikka qarab sal kichraysa, hisob va tugmalar ham u bilan bir chiziqda turadi */
function align(){const y=$('yard');y.style.maxWidth='';if(innerWidth>860)return;const f=cv.parentNode.offsetWidth+12,d=y.clientWidth-f;if(d>0&&d<=30)y.style.maxWidth=f+'px'}
function size(){const w=cv.clientWidth;if(!w)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(w*d);cv.height=Math.round(w*d*H/W);scale=cv.width/W;base=null;kick()}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(n){raf=0;if(!G)return;
  if(phase==='move'){if(!last)last=n;acc+=Math.min(.05,(n-last)/1000);last=n;while(acc>=DT){acc-=DT;step(G,ev);if(still(G)){acc=0;for(const b of G.bs)if(b.out&&!b.gone)puff(b.x,b.y,8);const k=tok;setTimeout(()=>k===tok&&done(),160);phase='rest';break}}}
  draw(n);if(phase==='move'||fx.length||TRL.length||performance.now()-born<720)kick()}
function puff(x,y,n,txt){const t0=performance.now();for(let i=0;i<n;i++)fx.push({x,y,a:i*2.4,d:20+i*5%40,t:t0});if(txt)fx.push({x,y,txt,t:t0});kick()}
/* sotib olingan urish effekti */
function bang(x,y){const e=wear(G.cur).e;if(!e||calm.matches)return;fx.push({x,y,e,t:performance.now()});if(e==='e-salyut')[0,.14,.27].forEach(w=>{beep(180,w,.12,.12,'square');beep(2400,w+.04,.16,.05)});else if(e==='e-chaqmoq'){beep(70,0,.5,.3,'sawtooth');beep(3200,0,.08,.1)}else[880,1175,1568].forEach((f,i)=>beep(f,i*.05,.22,.07,'triangle'));kick()}
function ev(k,b,s){if(k==='hit')tick(s);else if(k==='wall')tick(s*.35);else if(k==='fall'){thud();if(!b.me)bang(HO[b.hole][0],HO[b.hole][1]);b.me?puff(b.x,b.y,8):puff(HO[b.hole][0],HO[b.hole][1],9,'+'+VAL[b.hole])}else{if(!b.me){FL.push([b.x,b.y]);bang(Math.min(W-90,Math.max(90,b.x)),Math.min(H-110,Math.max(130,b.y)))}puff(Math.min(W-60,Math.max(60,b.x)),Math.max(70,b.y),7,'+1')}}
function draw(n){
  if(!base){base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const b=base.getContext('2d');b.scale(scale,scale);ground(b,G.mode,G.map,lk('f')||botKit()?.f||'')}
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(base,0,0);cx.scale(scale,scale);
  const s=shooter(G);
  if(phase==='aim'&&s&&!aim){cx.strokeStyle='#ffd12e';cx.lineWidth=5;cx.beginPath();cx.arc(s.x,s.y,42+6*Math.sin(n/260),0,7);cx.stroke()}
  if(aim&&s)aimer(s);
  {const q=performance.now();TRL=TRL.filter(e=>q-e.t<620);for(const e of TRL)spark(cx,e.f,e.x,e.y,(q-e.t)/620,e.j,RS)}
  const age=performance.now()-born,fall=age<700&&phase!=='move'&&!calm.matches;
  for(const o of(G.hold||G).bs){if(o.gone)continue;if(o.vx||o.vy)o.dir=Math.atan2(o.vy,o.vx);let b=o;
    if(fall&&!o.me){const k=Math.min(1,Math.max(0,(age-o.c*34)/330));if(!k)continue;const q=k<.7?(k/.7)**2:1-Math.sin((k-.7)/.3*3.14)*.09;b={...o,y:o.y-(1-q)*170,r:o.r*(1+(1-q)*.35)}}
    if(b.me){const s=skinOf(b.me-1),tr=wear(b.me-1).i||s.fx,z=TRL[TRL.length-1];if(tr&&phase==='move'&&!calm.matches&&b.vx*b.vx+b.vy*b.vy>8000&&(!z||(z.x-b.x)**2+(z.y-b.y)**2>380))TRL.push({x:b.x,y:b.y,t:performance.now(),j:trj++,f:tr});marble(cx,b.x,b.y,b.r,s,b.ph,b.dir)}else if(G.mode==='o')oshiq(cx,b.x,b.y,b.r*1.1,OC[b.c%5],b.ph*.8);else marble(cx,b.x,b.y,b.r,TG[b.c%7],b.ph,b.dir)}
  if(phase==='aim'&&s&&!drag&&!aim&&!store.get('tut',0))hand(s,n);
  const now=performance.now();fx=fx.filter(f=>now-f.t<(f.e?950:f.txt?900:600));
  for(const f of fx){const k=(now-f.t)/(f.e?950:f.txt?900:600);if(f.e){if(k<1)boom(cx,f.e,f.x,f.y,k);continue}if(f.txt){cx.globalAlpha=1-k*k;cx.font='900 58px Unbounded,Rubik,sans-serif';cx.textAlign='center';cx.lineWidth=10;cx.lineJoin='round';cx.strokeStyle='#07262d';cx.strokeText(f.txt,f.x,f.y-30-k*50);cx.fillStyle='#ffd12e';cx.fillText(f.txt,f.x,f.y-30-k*50)}
    else{cx.globalAlpha=(1-k)*.5;cx.fillStyle='#fff0d2';cx.beginPath();cx.arc(f.x+Math.cos(f.a)*f.d*k*2,f.y+Math.sin(f.a)*f.d*k*2,5+k*12,0,7);cx.fill()}cx.globalAlpha=1}
  if(phase==='aim'&&!aim&&!calm.matches&&seen())setTimeout(kick,45)}
/* birinchi marta kirganda: barmoq qanday tortishni ko‘rsatadi */
function hand(s,n){const k=calm.matches?.7:(n/1700)%1,p=Math.min(1,k/.6),y=s.y-250+p*170,x=s.x+130;cx.globalAlpha=k>.75?(1-k)*4:1;cx.strokeStyle='#ffffffcc';cx.lineWidth=10;cx.lineCap='round';cx.setLineDash([2,18]);cx.beginPath();cx.moveTo(x,s.y-250);cx.lineTo(x,y);cx.stroke();cx.setLineDash([]);
  cx.save();cx.translate(x,y);cx.fillStyle='#07262d55';cx.beginPath();cx.ellipse(8,10,34,34,0,0,7);cx.fill();cx.fillStyle='#f3c79c';cx.strokeStyle='#07262d';cx.lineWidth=5;cx.beginPath();cx.moveTo(-17,0);cx.arc(0,0,17,Math.PI,0);cx.lineTo(17,46);cx.bezierCurveTo(60,44,66,60,62,92);cx.lineTo(52,140);cx.lineTo(-14,140);cx.bezierCurveTo(-24,110,-48,92,-40,76);cx.bezierCurveTo(-32,68,-24,78,-17,86);cx.closePath();cx.fill();cx.stroke();cx.restore();cx.globalAlpha=1}
/* yordamchi chiziq: osonda to‘liq, qiyin raqibda qisqa */
const guide=()=>{if(!store.get('tut',0))return[1500,110];if(G.opp==='bot'){const l=tier();return l<2?[1500,110]:l<4?[430,60]:[230,0]}return[430,60]};
function trail(){const k=copy(G),v=vel(aim.ux,aim.uy,aim.p,G.mode),pts=[];let hit=null;shoot(k,[G.at,v[0],v[1],aim.sx,aim.sy]);const s=shooter(k);
  for(let i=0;i<420&&!hit;i++){step(k,(e,b,_,q)=>{if(e==='hit'&&(b===s||q===s)&&!hit)hit={x:s.x,y:s.y,b:b===s?q:b}});if(s.gone||!s.vx&&!s.vy)break;if(i%2===0||hit)pts.push([s.x,s.y])}
  return{pts,hit}}
function aimer(s){
  const{ux,uy,p}=aim;if(p<=0)return;const[len,td]=mine()?guide():[430,60],T=trail();
  cx.lineCap='round';cx.strokeStyle='#07262d';cx.lineWidth=11;cx.beginPath();cx.moveTo(s.x,s.y);cx.lineTo(s.x-ux*(40+150*p),s.y-uy*(40+150*p));cx.stroke();
  cx.strokeStyle=p>.8?'#ff5a1f':'#ffd12e';cx.lineWidth=6;cx.stroke();
  let d=0,px=s.x,py=s.y,nx=46,end=true;cx.fillStyle='#fff';for(const[x,y]of T.pts){d+=Math.hypot(x-px,y-py);px=x;py=y;if(d>len){end=false;break}if(d>=nx){nx=d+21;cx.beginPath();cx.arc(x,y,4.5,0,7);cx.fill()}}
  if(T.hit&&end){const{x,y,b}=T.hit,v=Math.hypot(b.vx,b.vy)||1,o=G.bs.find(q=>q.c===b.c&&q.me===b.me);cx.strokeStyle='#ffffffcc';cx.lineWidth=4;cx.beginPath();cx.arc(x,y,s.r,0,7);cx.stroke();
    if(td&&o){const a=b.vx/v,e=b.vy/v;for(const[q,w]of[['#07262d',8],['#ffd12e',4]]){cx.strokeStyle=q;cx.lineWidth=w;cx.beginPath();cx.moveTo(o.x+a*34,o.y+e*34);cx.lineTo(o.x+a*(34+td),o.y+e*(34+td));cx.stroke()}}}
  cx.strokeStyle='#07262d';cx.lineWidth=12;cx.beginPath();cx.arc(s.x,s.y,48,-1.57,4.71);cx.stroke();cx.strokeStyle=p>.8?'#ff5a1f':'#ffd12e';cx.lineWidth=7;cx.beginPath();cx.arc(s.x,s.y,48,-1.57,-1.57+6.28*p);cx.stroke()}
/* ---------- boshqaruv ---------- */
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
cv.addEventListener('pointerdown',e=>{sound();if(phase!=='aim'||!mine())return;drag={id:e.pointerId,s:at(e)};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[x,y]=at(e),dx=drag.s[0]-x,dy=drag.s[1]-y,d=Math.hypot(dx,dy);aim=d<18?null:{ux:dx/d,uy:dy/d,p:Math.min(1,(d-18)/280),sx:SP.x,sy:SP.y};kick()});
const up=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;if(!aim||e.type==='pointercancel'||aim.p<.03){aim=null;kick();return}go()};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function go(){const v=vel(aim.ux,aim.uy,aim.p,G.mode);fire([G.onLine?G.at:0,v[0],v[1],SP.x,SP.y])}
cv.addEventListener('keydown',e=>{if(phase!=='aim'||!mine())return;const s=shooter(G),K=e.key;if(!/^(Arrow|Enter$| $|Escape$)/.test(K))return;e.preventDefault();sound();
  if(K==='Escape'){aim=null;return kick()}
  if(!aim||!aim.key){const dx=CX-s.x,dy=CY-s.y,d=Math.hypot(dx,dy)||1;aim={ux:dx/d,uy:dy/d||-1,p:.5,key:true,sx:SP.x,sy:SP.y};if(K==='Enter'||K===' ')return kick()}
  else if(K==='Enter'||K===' ')return go();
  const w=e.shiftKey?.005:.025,a=K==='ArrowLeft'?-w:K==='ArrowRight'?w:0,c=Math.cos(a),n=Math.sin(a);[aim.ux,aim.uy]=[aim.ux*c-aim.uy*n,aim.ux*n+aim.uy*c];aim.p=Math.min(1,Math.max(.05,aim.p+(K==='ArrowUp'?.05:K==='ArrowDown'?-.05:0)));kick()});
$('pos').oninput=e=>{if(phase==='aim'&&G.onLine&&mine()){aim=null;toLine(G,+e.target.value);kick()}};
/* zarba nuqtasi */
const dl=$('dial');
function spin(x,y){SP={x,y};const c=dl.getContext('2d');c.clearRect(0,0,264,264);marble(c,132,132,128,SK[skin],0,0,0);c.fillStyle='#07262d99';c.beginPath();c.arc(132,132,128,0,7);c.fill();c.strokeStyle='#ffffff77';c.lineWidth=4;c.beginPath();c.moveTo(24,132);c.lineTo(240,132);c.moveTo(132,24);c.lineTo(132,240);c.stroke();c.beginPath();c.arc(132,132,60,0,7);c.stroke();c.fillStyle='#ffd12e';c.strokeStyle='#07262d';c.lineWidth=7;c.beginPath();c.arc(132+x*31,132-y*31,25,0,7);c.fill();c.stroke();
  const s=[y>0?t('oldinga yuradi'):y<0?t('orqaga qaytadi'):'',x>0?t('o‘ngga buriladi'):x<0?t('chapga buriladi'):''].filter(Boolean).join(', ')||t('markaz');$('spt').textContent=s;dl.setAttribute('aria-valuetext',s);dl.setAttribute('aria-valuenow',y);if(aim&&aim.key){aim.sx=x;aim.sy=y;kick()}}
function dialAt(e){const r=dl.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;x*=4.1;y*=4.1;const d=Math.hypot(x,y);if(d>3.2){x*=3.2/d;y*=3.2/d}spin(Math.round(x)||0,Math.round(y)||0)}
dl.addEventListener('pointerdown',e=>{if(phase!=='aim')return;try{dl.setPointerCapture(e.pointerId)}catch{}dialAt(e)});dl.addEventListener('pointermove',e=>{if(e.buttons&&phase==='aim')dialAt(e)});
dl.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!d||phase!=='aim')return;e.preventDefault();const x=SP.x+d[0],y=SP.y+d[1];if(x*x+y*y<=10)spin(x,y)});
/* ---------- ovoz ---------- */
let ac=null,lt=0;
function sound(){if(!ac&&!mute)try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch{}ac?.state==='suspended'&&ac.resume()}
function beep(f,w,d,v,type='sine'){if(!ac||mute)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+w;o.type=type;o.frequency.setValueAtTime(f,n);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}
function tick(s){const n=performance.now();if(s<60||n-lt<18)return;lt=n;if(TW&&s>300&&phase==='move')try{TW.HapticFeedback?.impactOccurred(s>800?'medium':'light')}catch{}const v=Math.min(.32,s/4200),k=(.92+Math.random()*.16)*(G&&G.mode==='o'?.38:1);beep(2900*k,0,.07,v);beep(5300*k,0,.045,v*.6);beep(8100*k,0,.025,v*.3)}
function thud(){beep(170,0,.18,.4);beep(90,.02,.22,.35)}
function chime(w){if(TW)try{TW.HapticFeedback?.notificationOccurred(w?'success':'warning')}catch{}(w?[523,659,784,1047]:[440,392]).forEach((f,i)=>beep(f,i*.11,.32,.16,'triangle'))}
const snd=()=>$('snd').setAttribute('aria-pressed',!mute);
$('snd').onclick=()=>{mute=!mute;store.set('mute',mute);snd();sound();tick(900)};
/* ---------- do‘kon: soqqa, maydon, iz, effekt va to‘plamlar Telegram Stars’ga ----------
   Narx va chegirma goods.js da hisoblanadi, oxirgi so‘zni server aytadi (SHOP.goods). BI = ochiq turgan narsa */
const STR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.4 9 8.6z"/></svg>';
let SHOP={goods:null,open:false},BI='',braf=0,TAB='m',GF=null;
const KD={m:['Soqqa','Шарик','Marble'],f:['Maydon','Поле','Field'],i:['Iz','След','Trail'],e:['Effekt','Эффект','Effect'],t:['To‘plam','Наборы','Sets']},NONE={f:'Oddiy maydon',i:'Oddiy iz',e:'Oddiy effekt'};
const price=id=>SHOP.goods&&id in SHOP.goods?SHOP.goods[id]:priceOf(id,mineAll(),Date.now()),deal=()=>SHOP.deal??dealOf(mineAll(),Date.now()),full=id=>partsOf(id).every(has);
const daysLeft=id=>Math.max(1,Math.round((itemOf(id).till-Date.now())/864e5));
function pick(i){skin=i;store.set('skin',i);cloud();N&&hi(N);shelf();logo();ball(false);spin(SP.x,SP.y);kick()}
/* narsani taqib olish. To‘plam bo‘lsa, ichidagilarning hammasi */
function equip(id){if(!full(id)&&GOODS[id]?.k==='m'&&!RENT[SK[skin].p])store.set('skin0',skin);for(const x of partsOf(id)){const k=GOODS[x].k;if(k==='m'){skin=SK.indexOf(skOf(x));store.set('skin',skin)}else LOOK[k]=x}wearSave()}
function wearSave(){store.set('look',LOOK);cloud();base=null;N&&hi(N);shelf();logo();ball(false);spin(SP.x,SP.y);kick()}
const shelfInk=(c,s)=>p=>{const x=c.getContext('2d');x.clearRect(0,0,260,260);marble(x,130,116,88,s,.35+p,.55)};
function tag(e,id){const n=price(id),b=baseOf(id,mineAll());e.className='pr';e.innerHTML=(b>n?`<s>${b}</s>`:'')+STR+'<span></span>';e.lastChild.textContent=n}
/* bitta kartochka: rasm, nomi, narxi yoki holati */
function item({draw,name,on,own,id,cond,act}){const b=document.createElement('button'),lock=!!cond;b.innerHTML='<canvas width="260" height="260" aria-hidden="true"></canvas><b></b><span></span>';b.setAttribute('aria-pressed',!!on);if(lock)b.setAttribute('aria-disabled',true);
  b.children[1].textContent=name;const e=b.children[2];if(own)e.textContent=on?t('Tanlangan'):t('Tanlash');else if(lock)e.textContent=cond;else tag(e,id);
  if(id&&!own){b.className='sale';const n=price(id),f=baseOf(id,mineAll());if(n<f){const u=document.createElement('i');u.textContent='−'+Math.round((1-n/f)*100)+'%';b.append(u)}}
  draw(b.firstChild);b.onclick=()=>{sound();act(b)};return b}
const inkGood=id=>c=>{const x=c.getContext('2d');x.clearRect(0,0,260,260);SETS[id]?setPic(x,id,130,126,112):goodPic(x,id,130,GOODS[id].k==='m'?116:126,GOODS[id].k==='m'?113:104)};
function shelf(){lentEnd();const now=Date.now(),g=$('sk');
  [...$('ct').children].forEach(b=>b.setAttribute('aria-pressed',b.value===TAB));
  const paidList=Object.keys(TAB==='t'?SETS:GOODS).filter(id=>TAB==='t'||GOODS[id].k===TAB).filter(id=>has(id)||onSale(id,now)).sort((a,b)=>!!itemOf(b).till-!!itemOf(a).till);
  const good=id=>{const i=SK.indexOf(skOf(id)),k=TAB,on=k==='m'?i===skin:k!=='t'&&LOOK[k]===id,own=k==='t'?full(id):has(id);
    return item({draw:inkGood(id),name:gn(id),id,own,on,act:b=>{if(k==='t'||!own)return buyOpen(id);equip(id);const n=[...g.children].find(x=>x.dataset.id===id);if(n){nudge(n,1.07);if(k==='m')roll(n.firstChild,shelfInk(n.firstChild,SK[i]),-150,900,0,true)}tick(700)}})};
  const L1=paidList.map(id=>{const b=good(id);b.dataset.id=id;if(lent(id)&&!has(id))b.children[2].textContent=t('Ertagacha sizda');return b});
  if(TAB==='m'){const h=document.createElement('h3');h.textContent=t('Bepul soqqalar');const fr=SK.map((s,i)=>[s,i]).filter(x=>!x[0].p).map(([s,i])=>{const o=open(s);return item({draw:c=>shelfInk(c,s)(0),name:t(s.n),own:o,on:i===skin,cond:o?'':s.w!=null?t('{n} g‘alaba',{n:s.w}):s.s!=null?t('{n} yulduz',{n:s.s}):t('{n} kun ketma-ket',{n:s.d}),act:b=>{if(!o)return void shake(b);pick(i);tick(700)}})});g.replaceChildren(...L1,h,...fr)}
  else if(TAB==='t')g.replaceChildren(...L1);
  else g.replaceChildren(item({draw:c=>{const x=c.getContext('2d');if(TAB==='f'){fieldPic.x??=(()=>{const e=document.createElement('canvas');e.width=500;e.height=560;const y=e.getContext('2d');y.scale(.5,.5);ground(y,'d','h');return e})();x.save();x.translate(130,126);x.rotate(-.07);x.beginPath();x.roundRect(-90,-90,180,180,20);x.clip();x.drawImage(fieldPic.x,60,40,380,380,-90,-90,180,180);x.restore()}else marble(x,130,116,60,SK[skin],.4,.5)},name:t(NONE[TAB]),own:true,on:!has(LOOK[TAB])&&!lent(LOOK[TAB]),act:()=>{LOOK[TAB]='';wearSave();tick(700)}}),...L1);
  promo()}
/* tepadagi ikkita taklif: bayram to‘plami (muddati bilan) va kun narxi */
function promo(){const now=Date.now(),s=Object.keys(SETS).find(id=>SETS[id].till&&onSale(id,now)&&price(id)),d=deal(),B=$('bnr'),D=$('deal');B.hidden=!s;D.hidden=!d||!price(d)||has(d);
  if(s){const c=B.querySelector('canvas').getContext('2d');c.clearRect(0,0,420,300);const l=SETS[s].it;goodPic(c,l[1],265,112,96);goodPic(c,l[2],280,232,92,.4);goodPic(c,l[0],120,170,128);B.querySelector('h3').textContent=gn(s);B.querySelector('p').textContent=t('Yana {n} kun, keyin sotuvdan olinadi',{n:daysLeft(s)});tag(B.querySelector('.pr'),s);B.onclick=()=>{sound();buyOpen(s)}}
  if(!D.hidden){inkGood(d)(D.querySelector('canvas'));D.querySelector('b').textContent=gn(d);D.querySelector('small').textContent=t('Faqat bugun shu narxda');tag(D.querySelector('.pr'),d);D.onclick=()=>{sound();buyOpen(d)}}}
for(const k in KD){const b=document.createElement('button');b.value=k;b.onclick=()=>{sound();TAB=k;shelf();[...$('sk').children].forEach((e,i)=>i<9&&popIn(e,300,i*30,10))};$('ct').append(b)}
function stat(){$('stat').replaceChildren(...[[P.plays,'partiya'],[P.wins,'g‘alaba'],[P.best,'eng uzun g‘alabalar seriyasi'],[P.top,'bitta otishda eng ko‘p']].map(([n,s])=>{const d=document.createElement('div');d.innerHTML='<b></b><span></span>';d.firstChild.textContent=n;d.lastChild.textContent=t(s);return d}))}
function logo(p=0){const c=$('lg').getContext('2d');c.clearRect(0,0,75,75);marble(c,37,37,35,SK[skin],.3+p,.5,0)}
async function api(path,b){const c=new AbortController(),z=setTimeout(()=>c.abort(),9000);try{const r=await fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},signal:c.signal,body:JSON.stringify({d:TW.initData,l:L,have:P.old.map(i=>SK[i]?.p).filter(Boolean),...b})});return await r.json()}catch{return null}finally{clearTimeout(z)}}
async function shopLoad(){if(!TW||!API)return;const r=await api('/shop');if(!Array.isArray(r?.own))return;SHOP=r;OWN=new Set(r.own);store.set('own',r.own);known=SK.map(open);for(const k in LOOK)if(LOOK[k]&&!has(LOOK[k])&&!RENT[LOOK[k]])LOOK[k]='';store.set('look',LOOK);
  if(!known[skin])pick(0);else if(skin===0&&SK[want]?.p&&known[want]&&!shopLoad.did)pick(want);else shelf();shopLoad.did=true;buyUI()}
/* ko‘rish oynasi: narsa haqiqiy maydonda, harakatda ko‘rinadi */
function buyOpen(id){BI=id;GF=null;$('buy').hidden=false;$('bn').textContent=gn(id);buyUI();an($('buy').firstChild,[{transform:'translateY(40px) scale(.92)',opacity:0},{transform:'none',opacity:1}],380);$('bx').focus({preventScroll:true});log('see',id);
  const of=k=>partsOf(id).find(x=>GOODS[x].k===k)||'',s=of('m')?skOf(of('m')):SK[skin],tr=of('i')||s.fx,ef=of('e'),c=$('bc'),x=c.getContext('2d'),g=document.createElement('canvas');g.width=880;g.height=440;const q=g.getContext('2d');q.scale(1.46,1.46);q.translate(-199,-304);ground(q,'d','h',of('f'));let T=[],n=0,ph=0,px=0,py=0,bt=-9;const t0=performance.now();cancelAnimationFrame(braf);
  const f=()=>{if(BI!==id)return;const m=performance.now(),k=calm.matches?.6:(m-t0)/1000*1.5+3.6,X=430+225*Math.cos(k),Y=250+92*Math.sin(2*k),dx=X-px,dy=Y-py;if(n){ph+=Math.hypot(dx,dy)/74}x.drawImage(g,0,0);
    if(tr&&n&&!calm.matches&&(!T.length||(T[T.length-1].x-X)**2+(T[T.length-1].y-Y)**2>900))T.push({x:X,y:Y,t:m,j:n});T=T.filter(e=>m-e.t<900);for(const e of T)spark(x,tr,e.x,e.y,(m-e.t)/900,e.j,62);marble(x,X,Y,74,s,ph,n?Math.atan2(dy,dx):0);
    if(ef){const u=calm.matches?.35:((m-t0)/1000+.7)%1.9;if(u<1){const[a,b]=[[640,190],[250,230],[450,150]][Math.floor(((m-t0)/1000+.7)/1.9)%3];x.save();x.translate(a,b);x.scale(1.5,1.5);boom(x,ef,0,0,u);x.restore()}bt=u}px=X;py=Y;n++;if(!calm.matches)braf=requestAnimationFrame(f)};f()}
function buyClose(){if(!BI)return;BI='';GF=null;$('buy').hidden=true}
const tried=id=>{const q=store.get('try',{});return q.d===day()&&q.l?.includes(id)};
function buyUI(){if(!BI)return;const id=BI,b=$('bb'),o=full(id),n=price(id),f=baseOf(id,mineAll()),it=itemOf(id),part=SETS[id]&&SETS[id].it.some(has)&&!o,gp=priceOf(id,[],Date.now());delete b.dataset.w;
  $('bd').textContent=it.x[li()]+(part?' '+t('Sizda bori narxdan chiqarildi.'):'');$('bs').textContent=it.till&&onSale(id,Date.now())?t('Yana {n} kun, keyin sotuvdan olinadi',{n:daysLeft(id)}):!o&&n<f&&!SETS[id]?t('Faqat bugun shu narxda'):'';
  const buy=!o&&n;$('bp').hidden=!(buy&&n<f);if(buy&&n<f)$('bp').innerHTML=`<s>${f}</s> ${STR}<b>${n}</b> <i>−${Math.round((1-n/f)*100)}%</i>`;
  b.innerHTML=!buy||TW&&!SHOP.open?'':STR+'<span></span>';(b.lastChild||b).textContent=o?t('Tanlash'):!n?t('Hozir sotilmaydi'):!TW?t('{n} yulduz, Telegramda olish',{n}):SHOP.open?t('{n} yulduzga olish',{n}):t('Tez orada ochiladi');
  b.classList.toggle('alt',!o&&(!n||!!TW&&!SHOP.open));$('bv').hidden=o||live();{const v=$('bv'),l=lent(id),w=worn(id),r=canRent(id);v.disabled=l?w:tried(id)&&!r;v.textContent=l?w?t('Yana {n} soat sizda',{n:Math.max(1,Math.ceil((RENT[id]-Date.now())/36e5))}):t('Tanlash'):!tried(id)?t('Bepul sinash'):r?t('Video ko‘rib, 1 kun ishlatish'):t('Bugun sinab ko‘rdingiz')}$('bg').hidden=!gp||!!TW&&!SHOP.open;$('bg').innerHTML='<span></span> '+STR+gp;$('bg').firstChild.textContent=t('Sovg‘a');
  $('bt').innerHTML='';if(!o&&n){const u=SHOP.terms;$('bt').append((SHOP.was?.some(x=>partsOf(id).includes(x)&&!has(x))?t('Faqat ko‘rinishi farq qiladi, kuchi bir xil. Buni oldin qaytargansiz, bu safar qaytarib bo‘lmaydi.'):t('Faqat ko‘rinishi farq qiladi, kuchi bir xil. Yoqmasa, {n} soat ichida botda /paysupport orqali qaytarasiz.',{n:SHOP.hours||2}))+' ');if(u&&TW){const e=document.createElement('a');e.href=u;e.textContent=t('Sotib olsangiz, shartlarga rozisiz.');e.onclick=q=>{q.preventDefault();TW.openLink(u+'?l='+L)};$('bt').append(e)}}}
const toTg=id=>window.open('https://t.me/'+(BOT||'soqqagamesbot/play')+'?startapp=shop-'+id+(L==='uz'?'':'_'+L),'_blank','noopener'),nap=ms=>new Promise(z=>setTimeout(z,ms));
/* to‘lov: gift bo‘lsa, narsa odamning o‘ziga emas, do‘stiga ochiladigan sovg‘a bo‘ladi */
async function pay(b,gift){const id=BI;if(!id||b.dataset.w)return;if(!TW)return toTg(id);if(!SHOP.open)return;const h=b.innerHTML,back=()=>{delete b.dataset.w;b.innerHTML=h;if(BI===id)buyUI()};
  b.dataset.w=1;b.textContent=t('Tayyorlanmoqda…');const r=await api('/buy',{id,gift:gift?1:0});if(r?.error==='own'||r?.error==='over'){await shopLoad();return back()}
  if(!r?.url){toast(t('Ulanib bo‘lmadi. Birozdan keyin urinib ko‘ring.'));return back()}log(gift?'gift':'buy',id);
  TW.openInvoice(r.url,async st=>{if(st!=='paid'&&st!=='pending'){if(st==='failed')toast(t('To‘lov o‘tmadi, yulduz yechilmadi.'));return back()}
    if(gift){log('gifted');buyClose();chime(true);toast(t('Sovg‘a tayyor! Bot sizga yuborish tugmasini berdi.'));return back()}
    b.textContent=t('To‘lov tekshirilmoqda…');for(let k=0;k<9&&!full(id);k++){if(k)await nap(1200);await shopLoad();b.dataset.w=1}
    if(full(id)){log('paid');equip(id);if(BI===id)buyClose();chime(true);toast(t('{x} endi sizniki!',{x:gn(id)}))}else toast(t('To‘lov qabul qilindi. Bir-ikki daqiqada ochiladi.'));back()})}
$('bb').onclick=e=>{e.preventDefault();sound();if(GF)return GF();if(BI&&full(BI)){equip(BI);buyClose();toast(t('Tanlandi'));return}if(BI&&price(BI))pay($('bb'),false)};
$('bg').onclick=()=>{sound();pay($('bg'),true)};
/* ---------- reklama (AdsGram) ----------
   config.js dagi SOQQA_ADS bo‘sh tursa, hech narsa yuklanmaydi va ko‘rinmaydi. Ikki xil:
   video: odam o‘zi xohlab ko‘radi va do‘kondagi bitta narsani bir kunga oladi (har narsa haftada bir marta);
   ekran: bot bilan har 3-o‘yindan keyin. Yangi odamda, do‘st bilan o‘yinda va narsa sotib olgan odamda chiqmaydi.
   Reklama uchun otish, ochko yoki boshqa ustunlik berilmaydi */
const ADS=TW?.initData&&window.SOQQA_ADS||{},WEEK=6048e5;let adj=null,adAt=0;
const worn=id=>GOODS[id]&&(GOODS[id].k==='m'?SK[skin].p===id:LOOK[GOODS[id].k]===id),canRent=id=>!!ADS.video&&!!GOODS[id]&&!has(id)&&!live()&&!!price(id)&&Date.now()>(RENT[id]||0)+WEEK-864e5;
function adLoad(){return adj||=new Promise((ok,no)=>{const e=document.createElement('script');e.async=true;e.src='https://sad.adsgram.ai/js/sad.min.js';e.onload=()=>window.Adsgram?ok(window.Adsgram):no();e.onerror=()=>{adj=null;e.remove();no()};document.head.append(e)})}
/* true: ko‘rildi, false: yarmida yopildi, null: reklama yo‘q yoki {ms} ichida ochilmadi, 'uzun': AdsGram ilovani qayta ochishni so‘radi.
   MUTE dagi uch holatda AdsGram o‘z oynasini chiqaradi, tinglovchi qo‘yilsa chiqarmaydi: gapni o‘zimiz aytamiz */
const MUTE=['onBannerNotFound','onNonStopShow','onTooLongSession'];
async function adShow(id,ms){const t0=Date.now();let c;try{c=(await Promise.race([adLoad(),nap(ms).then(()=>{throw 0})])).init({blockId:String(id),...(ADS.sinov?{debug:true}:{})})}catch{return null}
  return new Promise(z=>{let on=false,no=null;const go=()=>{on=true;adAt=Date.now()},M=MUTE.map(k=>[k,()=>{if(k==='onTooLongSession')no='uzun'}]);c.addEventListener('onStart',go);M.forEach(x=>c.addEventListener(...x));const end=v=>{clearTimeout(h);z(v);setTimeout(()=>{c.removeEventListener('onStart',go);M.forEach(x=>c.removeEventListener(...x))},1500)},h=setTimeout(()=>{if(!on){try{c.destroy()}catch{}end(null)}},Math.max(500,ms-(Date.now()-t0)));c.show().then(()=>end(true),()=>setTimeout(()=>end(on?false:no),30))})}
async function rent(id,b){if(!canRent(id)||b.dataset.w)return;sound();b.dataset.w=1;b.disabled=true;b.textContent=t('Tayyorlanmoqda…');const r=await adShow(ADS.video,9000);delete b.dataset.w;b.disabled=false;b.textContent=t('Video ko‘rib, 1 kun ishlatish');
  if(r!==true){toast(r==='uzun'?t('Video uchun o‘yinni yopib, qayta oching.'):r===null?t('Hozir video yo‘q. Birozdan keyin urinib ko‘ring.'):t('Video oxirigacha ko‘rilmadi.'));if(BI===id)buyUI();return}
  log('video',id);RENT[id]=Date.now()+864e5;equip(id);store.set('rent',RENT);known=SK.map(open);shelf();if(BI===id)buyClose();chime(true);toast(t('{x} ertagacha sizda!',{x:gn(id)}));if(!$('end').hidden&&G.opp!=='net')fresh()}
/* muddati tugagan narsa yechiladi */
function lentEnd(){for(const id in RENT){if(lent(id)||has(id))continue;if(Date.now()>RENT[id]+WEEK){delete RENT[id];store.set('rent',RENT);continue}if(!worn(id))continue;const k=GOODS[id].k;if(k==='m'){const i=store.get('skin0',0);skin=SK[i]&&open(SK[i])?i:0;store.set('skin',skin);known=SK.map(open)}else LOOK[k]='';store.set('look',LOOK);cloud();base=null;setTimeout(()=>{logo();toast(t('«{x}» bir kuni tugadi. Yoqqan bo‘lsa, do‘konda bor.',{x:gn(id)}))},900)}}
/* to‘liq ekranli reklama: o‘yindan keyingi tugma bosilganda. f: tugmaning asl ishi */
const gap=f=>async()=>{const n=store.get('adn',0);if(!ADS.ekran||n<3||P.plays<=5||OWN.size||Date.now()-adAt<12e4)return f();const k=tok,e=$('eb');if(e.inert)return;e.inert=true;const r=await adShow(ADS.ekran,3500);e.inert=false;const ko=typeof r==='boolean';store.set('adn',ko?0:1);if(ko)log('ad');if(k===tok)f()};
/* sinash: bot bilan bitta o‘yin, har narsani kuniga bir marta */
$('bv').onclick=()=>{const id=BI;if(!id)return;if(lent(id)){sound();equip(id);buyClose();return toast(t('Tanlandi'))}if(tried(id))return rent(id,$('bv'));sound();const q=store.get('try',{});store.set('try',{d:day(),l:[...(q.d===day()?q.l:[]),id]});log('try',id);buyClose();view('oyin');cfg.opp='bot';sync();const g=newGame(cfg.mode,'bot',rnd6(),0,cfg.map);g.try=id;start(g);toast(t('{x}: bitta o‘yin bepul sinov',{x:gn(id)}))};
/* do‘st yuborgan sovg‘a */
async function giftOpen(code){if(!TW){window.open('https://t.me/'+(BOT||'soqqagamesbot/play')+'?startapp=s-'+code,'_blank','noopener');return}const r=await api('/claim',{code});view('kolleksiya');if(!r||r.error&&!r.id)return toast(!r?t('Ulanib bo‘lmadi. Birozdan keyin urinib ko‘ring.'):r.error==='taken'?t('Bu sovg‘ani boshqa odam ochib bo‘lgan'):t('Sovg‘a topilmadi yoki qaytarib olingan'));
  if(r.error==='self')return toast(r.open?t('Bu siz tayyorlagan sovg‘a. Uni do‘stingizga yuboring.'):t('Do‘stingiz bu sovg‘ani ochgan'));if(r.error==='own')return toast(t('Bu sizda bor. Sovg‘ani boshqa do‘stingizga uzatishingiz mumkin.'));
  await shopLoad();log('claimed');buyOpen(r.id);$('bn').textContent=t('Sizga sovg‘a!');$('bd').textContent=(r.from?t('{x} sizga «{y}» sovg‘a qildi.',{x:r.from,y:gn(r.id)}):'«'+gn(r.id)+'»');$('bs').textContent='';$('bv').hidden=$('bg').hidden=true;$('bt').textContent='';$('bb').textContent=t('Hozir o‘rnatish');GF=()=>{equip(r.id);buyClose();toast(t('Tanlandi'))};chime(true)}
$('bx').onclick=buyClose;$('buy').onclick=e=>{if(e.target===$('buy'))buyClose()};addEventListener('keydown',e=>{if(e.key==='Escape')buyClose()});
/* ---------- qoida rasmlari ---------- */
function scene(id,mode,map,y0,f){const c=$(id),w=c.clientWidth||500,d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=w*d*.625;const x=c.getContext('2d'),k=c.width/760;x.scale(k,k);x.translate(-120,-y0);ground(x,mode,map);f(x)}
function scenes(){
  const line=(x,P,h=1)=>{const n=P.length,[c,d]=P[n-1],[a,b]=P[n-2],q=Math.atan2(d-b,c-a);x.lineCap=x.lineJoin='round';for(const[s,w]of[['#07262d',15],['#ffd12e',8]]){x.strokeStyle=s;x.lineWidth=w;x.beginPath();P.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));if(h){x.moveTo(c-26*Math.cos(q-.6),d-26*Math.sin(q-.6));x.lineTo(c,d);x.lineTo(c-26*Math.cos(q+.6),d-26*Math.sin(q+.6))}x.stroke()}},M=(x,l)=>l.forEach(b=>marble(x,b[0],b[1],RT+4,TG[b[2]],b[2],b[2]));
  scene('r1','d','h',172,x=>{line(x,[[556,560],[640,372]]);M(x,[[500,455,0],[420,455,1],[500,375,2],[415,330,3],[590,470,4],[500,540,5]]);marble(x,540,600,RS+5,SK[0],.3,.6);line(x,[[704,313],[793,279]]);marble(x,665,328,RT+4,TG[6],.5,1);marble(x,836,262,RT+4,TG[2],.5,1)});
  scene('r2','c','h',140,x=>{line(x,[[722,366],[630,390]]);marble(x,772,354,RS+6,SK[1],.4,.4);marble(x,580,402,RT+5,TG[1],.6,1.1);line(x,[[536,420],[418,468]]);marble(x,455,250,RT+5,TG[2],0,0);marble(x,215,340,RT+5,TG[0],.2,.4);marble(x,760,520,RT+5,TG[3],.8,1.4)});
  scene('r3','o','b',190,x=>{[0,1,2,3,5,6,7,8].forEach(i=>oshiq(x,172+i*82,455+(i%3-1)*10,30,OC[i%5],i*1.3));line(x,[[506,590],[502,505]]);marble(x,508,632,RS+5,SK[2],.3,.6);line(x,[[500,420],[494,330]]);oshiq(x,490,262,30,OC[3],.7)});
  scene('r4','d','m',470,x=>{line(x,[[500,1010],[470,950],[430,880],[405,800],[410,715],[438,650]].map(p=>[p[0]+20,p[1]-20]));marble(x,520,1000,RS+8,SK[4],0,0);x.fillStyle='#ffd12e';x.strokeStyle='#07262d';x.lineWidth=4;x.beginPath();x.arc(499,1000,10,0,7);x.fill();x.stroke();M(x,[[470,590,0],[620,640,3],[700,560,1],[330,610,2]])})}
/* ---------- do‘st bilan jonli o‘yin ----------
   Taklif = 6 belgili xona. Ikkalasi kirishi bilan sanoq boshlanadi va o‘yin ochiladi. Navbat, vaqt va g‘olibni server (bot/room.js) belgilaydi,
   telefon esa har otishni o‘zi qayta hisoblab ko‘rsatadi. n.log = maydonda bo‘lgan otishlar, n.q = hali ko‘rsatilmaganlari. */
const ID=store.get('id','')||[...crypto.getRandomValues(new Uint8Array(14))].map(b=>(b%36).toString(36)).join('');store.set('id',ID);
const foe=()=>N?.st?.p[1-N.side]?.n||(N?.z?t('Raqib'):t('Do‘stingiz')),foeOn=()=>!!N?.st?.p[1-N.side]?.on,tx=(n,m)=>{if(n.http){n.out.push(m);ask(n,0)}else if(n.ws?.readyState===1)n.ws.send(JSON.stringify(m))};
const card0=n=>({t:'hi',open:n.fresh?1:0,d:TW?.initData||'',k:ID,z:n.z?1:0,n:(TW?.initDataUnsafe?.user?.first_name||$('nick').value).trim().slice(0,14),s:skin,x:[LOOK.i,LOOK.e].filter(has).join('.'),l:L,mode:n.mode,map:cfg.map}),hi=n=>n.http?ask(n,0):tx(n,card0(n));
const allow=()=>{const u=TW?.initDataUnsafe?.user;if(N&&!N.gid&&u&&!u.allows_write_to_pm&&TW.isVersionAtLeast?.('6.9')&&!store.get('ask',0)){store.set('ask',1);try{TW.requestWriteAccess?.()}catch{}}};
function friend(){if(K)kleave();sound();sheet(false);if(!API){window.open('https://soqqa.saqla.workers.dev/#dost','_blank','noopener');return}
  if(live())return;view('oyin');if(N&&!N.gid){$('fr').hidden=false;return friendUI()}
  enter([...crypto.getRandomValues(new Uint8Array(6))].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join(''),true,cfg.mode)}
/* o‘yin tugamasdan ketgan odamga mag‘lubiyat yoziladi. Ilova yopilib qolsa, qayta ochilganda o‘sha o‘yinga qaytadi (server 30 soniya kutadi) */
const lose=()=>{P.plays++;P.row=0;save();stat()};
function back(){const v=store.get('live',0),w=store.get('pt',0);if(K){if(v?.c){store.set('live',0);lose()}return}
  /* guruh o‘yini paytida ilova yopilib qolgan bo‘lsa, 2 daqiqagacha o‘sha xonaga qaytadi */
  if(w?.c&&!N){store.set('pt',0);if(Date.now()-w.t<12e4)return party(w.c,w.m,true)}
  if(!v?.c)return;if(!N)enter(v.c,false,v.m,true,v.z);else if(N.code!==v.c){store.set('live',0);lose()}}
function enter(code,host,mode,quiet,z){if(K)kleave();calloff();unlinger();if(N&&N.code===code&&!N.end){$('fr').hidden=!!N.gid;return friendUI()}quit();
  const lv=store.get('live',0),n=N={code,host,mode,z:z?1:0,side:host?0:1,st:null,ws:null,ret:lv?.c===code?lv.g:0,quiet,awd:0,fresh:lv?.c!==code,gid:0,log:[],q:[],dl:0,sent:!host,note:null,err:'',end:false,at:0,tries:0,bk:'',ask:0,http:false,out:[]};
  n.iv=setInterval(()=>pulse(n),1000);if(!z)log('friend');join(n);if(quiet)return chip();$('fr').hidden=false;$('end').hidden=true;friendUI();popIn($('fr').firstElementChild,360,0,-30)}
function join(n){clearTimeout(n.rt);n.err='';if(n.http)return ask(n,0);let w;try{w=n.ws=new WebSocket(API.replace(/^http/,'ws')+'/room?c='+n.code)}catch{return drop(n)}n.at=Date.now();setTimeout(()=>{if(N===n&&n.ws===w&&w.readyState===0){w.onclose=null;w.close();n.tries=1;drop(n)}},5000);
  w.onopen=()=>{if(n.ws===w){n.at=Date.now();hi(n)}};w.onmessage=e=>{if(N!==n||n.ws!==w)return;n.at=Date.now();n.tries=0;if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch{return}got(n,m)};
  w.onclose=()=>{if(N===n&&n.ws===w)drop(n)}}
/* tarmoq WebSocket’ni to‘ssa: har soniyada oddiy so‘rov */
async function ask(n,ms){clearTimeout(n.rt);if(n.busy){n.now=true;return}if(ms){n.rt=setTimeout(()=>N===n&&ask(n,0),ms);return}n.busy=true;const m=n.out.splice(0);let r=null;
  try{const c=new AbortController(),z=setTimeout(()=>c.abort(),8000),q=await fetch(API+'/room?c='+n.code,{method:'POST',headers:{'content-type':'application/json'},signal:c.signal,body:JSON.stringify({...card0(n),m})});r=q.ok?await q.json():null;clearTimeout(z)}catch{}
  n.busy=false;if(N!==n||n.end)return;if(!r){n.out.unshift(...m);if(!n.st&&n.tries++>=3){n.err='net';return friendUI()}return ask(n,2000)}n.tries=0;n.at=Date.now();if(r.note!=null)n.note=r.note;got(n,r);if(N===n&&!n.end)ask(n,n.now?50:document.hidden?4000:live()?1000:1800);n.now=false}
function drop(n){n.ws=null;if(n.end||N!==n)return;if(!n.st&&n.tries>=1){n.http=true;n.tries=0;return ask(n,0)}n.rt=setTimeout(()=>N===n&&join(n),[300,900,1800,3000][Math.min(3,n.tries++)])}
/* har soniyada: aloqa tirikmi va vaqt qancha qoldi */
function pulse(n){if(N!==n)return clearInterval(n.iv);const q=Date.now()-n.at;if(n.http);else if(n.ws&&q>27000){const w=n.ws;n.ws=null;w.onclose=null;w.close();drop(n)}else if(q>18000&&n.ws?.readyState===1)n.ws.send('ping');
  if(!live()||!n.dl)return;const s=Math.max(0,Math.ceil((n.dl-Date.now())/1000));const w=n.awd?Math.max(0,Math.ceil((n.awd-Date.now())/1000)):0;if(phase==='aim'&&s<=10)say(t('{n} soniya qoldi',{n:s}));else if(n.awd&&(phase==='aim'||phase==='wait'))say(t('{x} chiqib ketdi. {n} soniyada qaytmasa, siz yutasiz',{x:foe(),n:w}))}
function quit(dup){const n=N;if(!n)return;if(!dup&&live()){store.set('live',0);lose()}n.end=true;clearInterval(n.iv);clearTimeout(n.rt);clearTimeout(n.ct);if(n.http)try{fetch(API+'/room?c='+n.code,{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({...card0(n),open:0,m:[...n.out,{t:'bye'}]})}).catch(()=>{})}catch{}else tx(n,{t:'bye'});const w=n.ws;N=null;if(w)setTimeout(()=>w.close(),200);$('fr').hidden=true;guard(false);if(G)chip()}
const guard=on=>{if(TW?.isVersionAtLeast?.('6.2'))try{on?TW.enableClosingConfirmation():TW.disableClosingConfirmation()}catch{}};
const put=(g,x)=>{if(x[0]==='!'){g=copy(g);g.over=true;g.win=1-+x[1];g.gone=+x[1];g.idle=x[2]==='t';return g}if(x==='-'){g=copy(g);g.n++;pass(g,{});return g}return dry(g,dec(x))[0]};
function got(n,m){
  if(m.t==='full'||m.t==='dup'){n.end=true;n.err=m.t;if(m.t==='dup'){quit(true);toast(t('O‘yin boshqa oynada ochildi'));fresh()}else friendUI();return}
  if(m.t==='note'){n.note=!!m.ok;return friendUI()}
  if(m.t==='shot'){if(m.g!==n.gid)return;if(m.i!==n.log.length+n.q.length)return hi(n);n.q.push(m.s);n.dl=m.ms?Date.now()+m.ms:0;return poll()}
  if(m.t!=='room')return;const g=m.g,on=foeOn();n.st=m;n.side=m.me;n.fresh=false;n.awd=g?.aw?.[1-m.me]?Date.now()+g.aw[1-m.me]:0;if(n.ret){const same=g&&g.id===n.ret;n.ret=0;if(!same){store.set('live',0);lose();if(n.quiet){quit();return}hi(Object.assign(n,{fresh:true}));n.fresh=false}else if(n.quiet&&!m.g.log.some(x=>x[0]==='!'))toast(t('O‘yinga qaytdingiz'))}if(!g||m.again[m.me])n.mode=m.mode;
  if(g){n.dl=g.ms?Date.now()+g.ms:0;
    if(g.id!==n.gid){n.gid=g.id;n.log=[];n.q=[];if(m.cd&&!g.log.length)return count(n,g);let s=newGame(g.mode,'net',g.seed,g.first,g.map);for(const x of g.log)s=put(s,x);n.log=[...g.log];if(s.over&&m.again[m.me]){n.over=s;return friendUI()}return play(n,s)}
    const a=[...n.log,...n.q];if(a.length<=g.log.length&&a.every((x,i)=>x===g.log[i])){n.q.push(...g.log.slice(a.length));poll()}
    else if(g.log.every((x,i)=>x===a[i]))for(let i=g.log.length;i<a.length;i++)tx(n,{t:'shot',g:g.id,i,s:a[i]});
    else{let s=newGame(g.mode,'net',g.seed,g.first,g.map);for(const x of g.log)s=put(s,x);n.log=[...g.log];n.q=[];return play(n,s)}}
  friendUI();if(G?.opp==='net'){hud();if(G.over)netEnd();else if(on!==foeOn()&&(phase==='wait'||phase==='aim')&&(foeOn()||n.awd))say(foeOn()?t('{x} qaytdi',{x:foe()}):t('{x} chiqib ketdi. {n} soniyada qaytmasa, siz yutasiz',{x:foe(),n:Math.ceil((n.awd-Date.now())/1000)}))}}
function play(n,g){$('fr').hidden=true;n.bk='';guard(!g.over);if(!g.over)store.set('live',{c:n.code,m:n.mode,g:n.gid,z:n.z});start(g)}
/* 3, 2, 1: ikkalasida bir vaqtda */
function count(n,g){$('toast').hidden=true;view('oyin');sheet(false);buyClose();tok++;phase='idle';aim=drag=null;$('end').hidden=true;$('ctl').classList.add('off');$('fr').hidden=false;n.cd=3;friendUI();chip();chime(true);
  const step=()=>{if(N!==n)return;if(!n.cd){play(n,newGame(g.mode,'net',g.seed,g.first,g.map));return}$('fv').textContent=n.cd;an($('fv'),[{transform:'scale(1.9)',opacity:0},{transform:'none',opacity:1}],380);tick(700);n.cd--;n.ct=setTimeout(step,850)};n.ct=setTimeout(step,500)}
function sendShot(sh){const s=enc(sh),n=N;n.log.push(s);n.dl=Date.now()+47000;tx(n,{t:'shot',g:n.gid,i:n.log.length-1,s})}
/* do‘stining otishi, vaqt tugashi yoki chiqib ketishi navbati bilan ko‘rsatiladi */
function poll(){const n=N;if(!n||!live()||!n.q.length)return;const x=n.q[0];if(phase!=='wait'&&!(phase==='aim'&&(x==='-'||x[0]==='!')))return;n.q.shift();n.log.push(x);aim=drag=null;
  if(x[0]==='!'){Object.assign(G,{over:true,win:1-+x[1],gone:+x[1],idle:x[2]==='t'});return turn('')}
  if(x==='-'){const me=G.cur===side(),k=foe();G.n++;pass(G,{});born=performance.now();return turn(me?t('Vaqt tugadi, navbat o‘tdi'):t('{x} ulgurmadi, navbat o‘tdi',{x:k}))}
  phase='think';inc=true;say(t('{x} otyapti',{x:foe()}));auto(()=>dec(x),120)}
function again(){const n=N;if(!n)return fresh();if(n.z&&!foeOn()){const x=foe();quit();online();return toast(t('{x} chiqib ketdi, yangi raqib qidiramiz',{x}))}tx(n,{t:'again'});n.st.again[n.side]=1;if(!foeOn()){$('end').hidden=true;n.over=G;$('fr').hidden=false;return friendUI()}netEnd()}
function netEnd(){const n=N;if(!n||!n.st)return;const a=n.st.again,me=a[n.side],o=a[1-n.side],b=$('eb').firstChild,x=foe();$('ed').textContent=n.d+' '+(o&&!me?t('{x} yana o‘ynamoqchi!',{x}):me?t('{x} rozi bo‘lishini kutyapmiz…',{x}):!foeOn()&&G.gone==null?t('O‘yin tugagach, {x} chiqib ketdi.',{x}):'');if(b){b.classList.toggle('dim',!!me);if(o&&!me&&!n.nud){n.nud=1;nudge(b,1.08);tick(700)}if(!o)n.nud=0}}
/* do‘st kartasi: bitta ekran, holatiga qarab matni almashadi */
const sl=(e,s,nm,on)=>{e.className=s?on?'':'off':'no';e.lastElementChild.textContent=nm;const c=e.firstElementChild.getContext('2d');c.clearRect(0,0,176,176);if(s)marble(c,88,88,80,s,.4,.5,0)};
function friendUI(){const n=N;if(!n||$('fr').hidden){if(G)chip();return}const st=n.st,o=st?.p[1-n.side],go=!!n.cd,key='r'+n.mode+'-'+n.code,x=foe();chip();
  const full=n.err==='full',err=n.err==='net';$('fr').classList.toggle('cnt',go);
  $('ft').textContent=full?t('O‘yinda joy band'):err?t('Ulanib bo‘lmadi'):go?t('O‘yin boshlanyapti!'):n.z?t('Haqiqiy raqib topildi!'):o?t('{x} kutilmoqda',{x}):n.host?t('Do‘st bilan o‘ynash'):t('Do‘stingizni kutyapmiz');
  $('fp').textContent=full?t('Bu taklif bilan ikki kishi o‘ynayapti. O‘zingiz ham do‘stingizni chaqiring.'):err?t('Internetni tekshirib, qayta urinib ko‘ring.'):go?t('3 davra, har birida 3 ta otish. Ko‘p ochko yiqqan yutadi.'):n.z?t('Kirishi bilan o‘yin boshlanadi.'):o?(n.note===false?t('Unga yozib qo‘ying: kirishi bilan o‘yin boshlanadi.'):n.note?t('Bot unga xabar yubordi. Kirishi bilan o‘yin boshlanadi.'):t('Kirishi bilan o‘yin boshlanadi.')):!n.host?t('U ham shu havolani ochishi bilan o‘yin boshlanadi.'):n.sent?(TW?t('Do‘stingiz kirishi bilan o‘yin boshlanadi. Ilovani yopsangiz ham, bot sizni chaqiradi.'):t('Do‘stingiz kirishi bilan o‘yin boshlanadi. Sahifani yopmang.')):t('Havolani yuboring. Do‘stingiz ochishi bilan o‘yin o‘zi boshlanadi.');
  document.querySelector('.vs').hidden=full||err;$('fx').hidden=go;$('fm').hidden=go||full||err||!!o||n.side!==0||!n.host;$('m2'+n.mode).checked=true;if(!go)$('fv').textContent='VS';
  sl($('f0'),SK[skin],t('Siz'),true);const had=$('f1').className;sl($('f1'),o?SK[o.s]||SK[4]:null,o?x:n.z?t('Raqib'):t('Do‘stingiz'),!!o?.on);if(o?.on&&had!=='')popIn($('f1'),460,0,-40);
  const bk=go?'go':full?'full':err?'err':n.z?'z':'w'+key;if(bk===n.bk)return;n.bk=bk;
  const B=go||n.z&&!full&&!err?[]:full?[[t('Do‘stni chaqirish'),()=>{quit();friend()}],[t('Bot bilan o‘ynash'),()=>quit()]]:err?[[t('Qayta urinish'),()=>{n.tries=0;n.err='';n.bk='';n.http=false;join(n);friendUI()}],[t('Bot bilan o‘ynash'),()=>quit()]]:[...sends(t('Do‘stni chaqirish'),'Soqqa o‘ynaymizmi? Kir, seni kutyapman: {u}',()=>({u:url(key)})),...(o||!n.host?[]:[[t('Guruh bilan o‘ynash'),()=>{quit();party()}]])];
  $('fb').replaceChildren(...B.map(([l,f,u],i)=>{const q=document.createElement(u?'a':'button');q.className='btn'+(i?' alt':'');q.textContent=i===1&&u===undefined&&!full&&!err?t('Havolani nusxalash'):l;if(u)sender(q,u);else q.onclick=()=>f(q);if(!full&&!err&&i<2)q.addEventListener('click',()=>{n.sent=true;setTimeout(friendUI,600)});return q}))}
/* kartani yopish: havola yuborilgan bo‘lsa, xona ochiq qoladi va do‘sti kelganda sanoq chiqadi */
$('fx').onclick=()=>{if(SR)return SR.k==='offer'?refuse():(calloff(),$('fr').hidden=true,G.over&&fresh());const n=N;$('fr').hidden=true;if(n&&(!n.sent||n.end||n.err||n.over)){quit();if(G.over||G.opp==='net')fresh()}else if(n)toast(t('Do‘stingiz kirsa, o‘yin o‘zi ochiladi'));if(G)chip()};
for(const r of document.querySelectorAll('#fm input'))r.onchange=()=>{const n=N;if(!n)return;n.mode=cfg.mode=r.value;store.set('cfg',{mode:cfg.mode,map:cfg.map,lvl:cfg.lvl});sync();tx(n,{t:'cfg',mode:n.mode,map:cfg.map});friendUI()};
document.addEventListener('visibilitychange',()=>{const n=N;if(document.hidden||!n||n.end)return;if(n.http)return ask(n,0);if(!n.ws||Date.now()-n.at>8000){const w=n.ws;n.ws=null;if(w){w.onclose=null;w.close()}n.tries=0;join(n)}});
$('frb').onclick=()=>live()?0:friend();$('frs').onclick=friend;$('inv').onclick=friend;
/* ---------- onlayn raqib ----------
   Tugma bosilganda 5 soniya haqiqiy odam qidiriladi (bot/lobby.js). Topilmasa, ismli bot bilan boshlanadi va buni ochiq aytamiz.
   Bot bilan o‘ynab turganda ham qidiruv davom etadi (linger): kimdir kirsa, taklif chiqadi. SR = ekrandagi qidiruv kartasi, LG = orqa fondagi kutish */
const SEEK=5000;
const ring=(c,o)=>fetch(API+'/match',{method:'POST',keepalive:!c,headers:{'content-type':'text/plain'},signal:c?.signal,body:JSON.stringify({d:TW?.initData||'',k:ID,...o})}).then(r=>r.ok?r.json():null).catch(()=>null);
function calloff(){const s=SR;SR=null;if(!s)return;clearInterval(s.iv);clearTimeout(s.tm);if(s.c){s.c.abort();ring(null,{x:1})}}
function unlinger(){const s=LG;LG=null;if(!s)return;s.c.abort();ring(null,{x:1})}
async function online(){sound();sheet(false);if(!API){window.open('https://soqqa.saqla.workers.dev/#onlayn','_blank','noopener');return}
  if(live())return;if(N)quit();if(K)kleave();calloff();unlinger();view('oyin');window.SOQQA_LOG?.('online');
  const s=SR={k:'seek',c:new AbortController(),t0:Date.now(),f:0};$('end').hidden=true;$('fr').hidden=false;$('fb').replaceChildren();seekUI();popIn($('fr').firstElementChild,360,0,-30);s.iv=setInterval(()=>SR===s&&seekUI(),300);
  const z=setTimeout(()=>s.c.abort(),SEEK+2500),r=await ring(s.c,{w:SEEK});clearTimeout(z);if(SR!==s)return;s.c=null;if(r?.c){calloff();return meet(r.c,r.bg)}
  botIn(r?'':'net')}
/* kelishilgan xonaga kirish. Raqib ham kirmasa, bot bilan davom etadi */
function meet(code,late){enter(code,false,'d',false,1);const n=N;chime(true);setTimeout(()=>{if(N!==n||n.gid||n.cd)return;quit();if(G.on&&!G.over&&G.opp==='bot')return toast(t('Raqib kirmadi, o‘yin davom etadi'));$('fr').hidden=false;botIn('late')},late?11000:8000)}
/* botning kuchi odamga qarab: yangi odamga oson, ketma-ket yutayotganga qiyinroq */
function botIn(why){calloff();const bn=rndBot(),s=SR={k:'bot',bn,why,kit:kit(cfg.map)};seekUI();popIn($('f1'),460,0,-40);tick(700);
  s.tm=setTimeout(()=>{if(SR!==s)return;calloff();$('fr').hidden=true;cfg.opp='bot';sync();const g=newGame('d','bot',rnd6(),0,cfg.map);Object.assign(g,{bn,on:1,kit:s.kit,lv:P.wins<2?1:Math.min(4,2+Math.min(2,P.row>>1))});start(g);if(why!=='net')linger(g)},2400)}
async function linger(g){while(API&&G===g&&!N&&!SR&&!document.hidden&&(g.lg=(g.lg||0)+1)<8){const s=LG={g,c:new AbortController()},r=await ring(s.c,{w:25000,bg:1});if(LG!==s)return;LG=null;if(r?.c)return G===g&&!N&&!SR?offer(r.c,r.bg):0;if(!r)await nap(8000)}}
function offer(code,late){const s=SR={k:'offer',code,late,to:Date.now()+7000,e:$('end').hidden};$('end').hidden=true;$('fr').hidden=false;
  $('fb').replaceChildren(...[[t('O‘ynash'),()=>{calloff();meet(code,late)}],[t('Bot bilan davom etish'),refuse]].map(([l,f],i)=>{const q=document.createElement('button');q.className='btn'+(i?' alt':'');q.textContent=l;q.onclick=()=>{sound();f()};return q}));
  seekUI();popIn($('fr').firstElementChild,360,0,-30);chime(true);try{TW?.HapticFeedback?.notificationOccurred('success')}catch{}s.iv=setInterval(()=>{if(SR!==s)return;if(Date.now()>s.to)return refuse();seekUI()},300)}
function refuse(){const e=SR?.e;calloff();G.lg=99;$('fr').hidden=true;if(G.over&&e===false)$('end').hidden=false}
function seekUI(){const s=SR;if(!s)return;const k=s.k,x=s.bn!=null?BN[s.bn]:'';$('fr').classList.toggle('cnt',k==='seek');$('fm').hidden=true;$('fx').hidden=k==='bot';document.querySelector('.vs').hidden=false;if(k==='bot')$('fb').replaceChildren();
  $('ft').textContent=k==='seek'?t('Raqib qidirilmoqda'):k==='bot'?t('{x} bilan o‘ynaysiz',{x}):t('Haqiqiy raqib topildi!');
  $('fp').textContent=k==='seek'?t('Hozir o‘ynamoqchi bo‘lgan odamni qidiryapmiz.'):k==='bot'?s.why==='net'?t('Internetga ulanib bo‘lmadi. Hozircha bot bilan o‘ynang.'):t('Hozir onlayn odam yo‘q, shuning uchun bot bilan o‘ynaysiz. Kimdir kirsa, darrov aytamiz.'):t('Bot bilan o‘yinni qoldirib, u bilan o‘ynaysizmi?');
  const v=k==='seek'?String(Math.max(1,Math.ceil((s.t0+SEEK-Date.now())/1000))):k==='offer'?String(Math.max(0,Math.ceil((s.to-Date.now())/1000))):'VS';if($('fv').textContent!==v){$('fv').textContent=v;if(k!=='bot')an($('fv'),[{transform:'scale(1.35)'},{transform:'none'}],300)}
  sl($('f0'),SK[skin],t('Siz'),true);if(k==='seek'){if(!s.f||!calm.matches)s.f++;sl($('f1'),SK[(s.f*7)%SK.length],'…',false)}else if(k==='bot'){sl($('f1'),skOf(s.kit.m)||SK[4],x+' ',true);const m=document.createElement('small');m.className='bt';m.textContent=t('bot');$('f1').lastElementChild.append(m)}else sl($('f1'),SK[4],t('Raqib'),true)}
$('onb').onclick=()=>live()?0:online();$('grs').onclick=()=>party();$('ons').onclick=online;
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(LG)unlinger()}else if(G?.on&&!G.over&&!LG)linger(G)});
/* ---------- guruh o‘yini (2–8 kishi) ----------
   Hamma bir vaqtda, har kim o‘z maydonida otadi: maydon hammada bir xil. Davra, vaqt va ochkoni server (bot/party.js) yuritadi.
   K = xona: K.st serverdan kelgan to‘liq holat, K.log shu davradagi otishlarim. Ekrandagi maydon G.pt = davra raqami */
const kme=()=>K?.st?.p.find(p=>p.id===K.st.me),ksum=p=>p.sc.reduce((a,b)=>a+(b||0),0),kname=p=>p.id===K.st.me?t('Siz'):p.n,ktx=(k,m)=>{if(k.http){k.q.push(m);kask(k,0)}else if(k.ws?.readyState===1)k.ws.send(JSON.stringify(m))};
const kcard=k=>({t:'hi',open:k.st||k.ret?0:1,d:TW?.initData||'',k:ID,n:(TW?.initDataUnsafe?.user?.first_name||$('nick').value).trim().slice(0,14),s:skin,x:[LOOK.i,LOOK.e].filter(x=>has(x)||lent(x)).join('.'),l:L,mode:k.mode});
function party(code,mode,again){sound();sheet(false);buyClose();if(!API){window.open('https://soqqa.saqla.workers.dev/#guruh','_blank','noopener');return}
  if(live())return;if(K&&(!code||K.code===code)&&!K.end)return kUI();if(N)quit();calloff();unlinger();kleave();view('oyin');
  const k=K={again:0,ret:again,code:code||[...crypto.getRandomValues(new Uint8Array(6))].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join(''),mode:mode||cfg.mode,own:!code,st:null,ws:null,http:false,q:[],log:[],key:'',at:0,tries:0,dl:0,err:'',end:false,out:0,cd:0,won:0,bk:''};
  tok++;phase='idle';aim=drag=null;G.hold=null;$('end').hidden=$('fr').hidden=true;hud();say('');k.iv=setInterval(()=>kpulse(k),250);kjoin(k);$('kcd').hidden=false;kUI();popIn($('kcd').firstElementChild,360,0,-30)}
function kjoin(k){clearTimeout(k.rt);k.err='';if(k.http)return kask(k,0);let w;try{w=k.ws=new WebSocket(API.replace(/^http/,'ws')+'/party?c='+k.code)}catch{return kdrop(k)}k.at=Date.now();setTimeout(()=>{if(K===k&&k.ws===w&&w.readyState===0){w.onclose=null;w.close();k.tries=1;kdrop(k)}},5000);
  w.onopen=()=>{if(k.ws===w){k.at=Date.now();ktx(k,kcard(k))}};w.onmessage=e=>{if(K!==k||k.ws!==w)return;k.at=Date.now();k.tries=0;if(e.data==='pong')return;let m;try{m=JSON.parse(e.data)}catch{return}kgot(k,m)};w.onclose=()=>{if(K===k&&k.ws===w)kdrop(k)}}
function kdrop(k){k.ws=null;if(k.end||K!==k)return;if(!k.st&&k.tries>=1){k.http=true;k.tries=0;return kask(k,0)}k.rt=setTimeout(()=>K===k&&kjoin(k),[300,900,1800,3000][Math.min(3,k.tries++)])}
/* tarmoq WebSocket’ni to‘ssa: har soniyada oddiy so‘rov */
async function kask(k,ms){clearTimeout(k.rt);if(k.busy){k.now=true;return}if(ms){k.rt=setTimeout(()=>K===k&&kask(k,0),ms);return}k.busy=true;const m=k.q.splice(0);let r=null;
  try{const c=new AbortController(),z=setTimeout(()=>c.abort(),8000),q=await fetch(API+'/party?c='+k.code,{method:'POST',headers:{'content-type':'application/json'},signal:c.signal,body:JSON.stringify({...kcard(k),m})});r=q.ok?await q.json():null;clearTimeout(z)}catch{}
  k.busy=false;if(K!==k||k.end)return;if(!r){k.q.unshift(...m);if(!k.st&&k.tries++>=3){k.err='net';return kUI()}return kask(k,2000)}k.tries=0;k.at=Date.now();kgot(k,r);if(K===k&&!k.end)kask(k,k.now?50:document.hidden?4000:1000);k.now=false}
function kleave(){const k=K;if(!k)return;k.end=true;store.set('pt',0);clearInterval(k.iv);clearTimeout(k.rt);clearTimeout(k.ct);if(k.http)try{fetch(API+'/party?c='+k.code,{method:'POST',keepalive:true,headers:{'content-type':'application/json'},body:JSON.stringify({...kcard(k),open:0,m:[...k.q,{t:'bye'}]})}).catch(()=>{})}catch{}else ktx(k,{t:'bye'});const w=k.ws;K=null;if(w)setTimeout(()=>w.close(),200);$('kcd').hidden=true;guard(false);if(G){$('yard').classList.remove('party');$('tmr').style.width='0'}}
function kgot(k,m){if(m.t==='full'){k.end=true;k.err='full';clearInterval(k.iv);return kUI()}if(m.t==='dup'){k.ws=null;kleave();toast(t('O‘yin boshqa oynada ochildi'));return fresh()}if(m.t!=='pt')return;
  const o=k.st;k.st=m;k.mode=m.mode;if(Date.now()-(k.sv||0)>4e3){k.sv=Date.now();store.set('pt',m.st==='end'?0:{c:k.code,m:m.mode,t:k.sv})}k.dl=m.ms?Date.now()+m.ms:0;const me=kme();if(o&&m.st==='wait'&&m.p.length>o.p.length&&o.st==='wait')chime(true);
  if(m.st==='play'&&me?.in){const key=m.n+'.'+m.rd;if(k.key!==key){k.key=key;k.log=[...m.log];return kround(k,m)}
    /* aloqa uzilib qaytganda: serverga yetmagan otishlar qayta yuboriladi, farq bo‘lsa server holati olinadi */
    if(m.log.length<k.log.length&&m.log.every((x,i)=>x===k.log[i])){if(!k.again||Date.now()-k.again>1500){k.again=Date.now();for(let i=m.log.length;i<k.log.length;i++)ktx(k,{t:'shot',n:m.n,rd:m.rd,i,s:k.log[i]})}}
    else if(m.log.length>k.log.length||m.log.some((x,i)=>x!==k.log[i])){k.log=[...m.log];return kplay(k,m)}}
  /* davra yopildi: hali otmagan bo‘lsam, maydon to‘xtaydi */
  if(inK()&&m.st!=='play'&&phase==='aim'){phase='idle';aim=drag=null;kick();say('')}if(inK())hud();kUI()}
function kround(k,m){guard(true);$('toast').hidden=true;if(m.rd===0){view('oyin');sheet(false);buyClose()}clearTimeout(k.ct);
  if(m.cd<900)return void(k.ct=setTimeout(()=>K===k&&kplay(k,m),m.cd));k.cd=3;tok++;phase='idle';aim=drag=null;chime(true);kUI();popIn($('kcd').firstElementChild,360,0,-30);
  const step=()=>{if(K!==k)return;if(!k.cd)return kplay(k,m);kUI();an($('kn'),[{transform:'scale(1.9)',opacity:0},{transform:'none',opacity:1}],380);tick(700);k.ct=setTimeout(()=>{k.cd--;step()},Math.max(300,(m.cd-500)/3))};k.ct=setTimeout(step,300)}
function kplay(k,m){k.cd=0;if(K.st.st!=='play')return kUI();let g=newGame(m.mode,'solo',m.seed,0,m.map);g.left=m.shots;for(const x of k.log)g=dry(g,dec(x))[0];g.pt=m.rd;start(g);kUI()}
function kshot(sh){const k=K;if(!k)return;const s=enc(sh);k.log.push(s);k.again=Date.now();ktx(k,{t:'shot',n:k.st.n,rd:G.pt,i:k.log.length-1,s})}
/* otishlarim tugadi: boshqalar tugatguncha jonli jadval */
function kdone(){say('');hud();kUI();popIn($('kcd').firstElementChild,360,0,-30)}
function krank(){const k=K.st,me=K.st.me,l=k.p.filter(p=>p.in||k.st==='wait').map(p=>({p,t:p.id===me&&!K.cd&&inK()&&k.st==='play'&&k.rd===G.pt?p.sc.slice(0,k.rd).reduce((a,b)=>a+b,0)+G.sc[0]:ksum(p)})).sort((a,b)=>a.p.out-b.p.out||b.t-a.t||a.p.id-b.p.id);return l.map(x=>({...x,r:1+l.findIndex(y=>y.t===x.t&&y.p.out===x.p.out)}))}
/* tepadagi jonli ochkolar: eng ko‘p yiqqan birinchi turadi */
function khud(){const l=krank(),e=$('khd'),old=new Map([...e.children].map(c=>[c.dataset.id,c]));$('p1').hidden=$('rd').hidden=true;e.className=l.length>4?'two':l.length>2?'mid':'';e.style.gridTemplateColumns=`repeat(${l.length>4?4:Math.max(2,l.length)},minmax(0,1fr))`;
  const was=new Map([...old].map(([i,c])=>[i,c.getBoundingClientRect()]));
  e.replaceChildren(...l.map(({p,t:n,r})=>{const id=String(p.id);let c=old.get(id);if(!c){c=document.createElement('div');c.dataset.id=id;c.innerHTML='<canvas width="60" height="60"></canvas><b></b><span></span>'}if(c.dataset.s!==String(p.s)){c.dataset.s=p.s;const x=c.firstChild.getContext('2d');x.clearRect(0,0,60,60);marble(x,30,30,28,SK[p.s]||SK[4],.4,.5,0)}
    c.className=(p.id===K.st.me?'me':'')+(p.on?'':' off')+(p.fin?' fin':'');c.children[1].textContent=kname(p);const q=c.children[2];if(q.textContent!==String(n)){const up=q.textContent!=='';q.textContent=n;if(up)an(q,[{transform:'none'},{transform:'scale(1.5)',offset:.4},{transform:'none'}],420)}c.setAttribute('aria-label',`${r}. ${p.n}, ${n}`);return c}));
  for(const c of e.children){const a=was.get(c.dataset.id),b=c.getBoundingClientRect();if(a&&b.width&&(a.left!==b.left||a.top!==b.top))an(c,[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px)`},{transform:'none'}],420)}
  kchip();const on=phase==='aim';$('ctl').classList.toggle('off',!on);$('posw').classList.toggle('off',!(on&&G.onLine));if(on&&G.onLine)$('pos').value=G.at}
const kleft=()=>K?.dl?Math.max(0,Math.ceil((K.dl-Date.now())/1000)):0,mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function kchip(){const k=K.st;$('onb').hidden=true;$('frb').className='live';$('frt').textContent=k.st==='wait'?t('Guruh o‘yini'):t('{n}-davra',{n:G.pt+1})+(k.st==='play'&&k.rd===G.pt?' · '+mmss(kleft()):'');$('sett').textContent=t('Chiqish');$('setb').classList.add('out');$('ctl').classList.toggle('easy',P.plays<2)}
function kpulse(k){if(K!==k)return clearInterval(k.iv);const q=Date.now()-k.at;if(k.http);else if(k.ws&&q>27000){const w=k.ws;k.ws=null;w.onclose=null;w.close();kdrop(k)}else if(q>18000&&k.ws?.readyState===1&&Date.now()-(k.pg||0)>5000){k.pg=Date.now();k.ws.send('ping')}
  const m=k.st;if(!m)return;const s=kleft();if(inK()&&m.st==='play'&&m.rd===G.pt){kchip();$('tmr').style.width=Math.min(100,Math.max(0,(k.dl-Date.now())/m.len*100))+'%';$('tmr').classList.toggle('hot',s<=10);
    if(phase==='aim'&&s<=10&&s!==k.sec){k.sec=s;if(s){say(t('{n} soniya qoldi',{n:s}));if(s<=5)tick(500)}else{phase='idle';aim=drag=null;hud();kick();say(t('Vaqt tugadi'))}}}else $('tmr').style.width='0';
  if(k.lag&&phase!=='move'&&phase!=='rest')kUI();if(!$('kcd').hidden&&k.cs!==s){k.cs=s;ksub()}}
/* karta: bitta joy, xona holatiga qarab to‘rt xil ko‘rinish */
function ksub(){const k=K,m=k?.st;if(!k)return;const s=kleft(),c=m?m.p.filter(p=>p.on).length:0;
  $('kp').textContent=k.err==='full'?t('Bu o‘yinda 8 kishi bor. O‘zingiz yangi o‘yin oching.'):k.err?t('Internetni tekshirib, qayta urinib ko‘ring.'):!m?t('Xona ochilyapti…'):k.cd?t('Hamma bir vaqtda otadi. 3 davra, har birida 4 ta otish.'):m.st==='wait'?c<2?t('Yana kamida bitta odam kerak. Havolani guruhga yuboring.'):t('O‘yin {n} soniyadan keyin boshlanadi.',{n:s}):m.st==='play'?kme()?.in?t('Qolganlar otyapti. {n} soniya qoldi.',{n:s}):t('O‘yin ketyapti. Keyingisida siz ham o‘ynaysiz.'):m.st==='show'?t('Keyingi davra {n} soniyadan keyin.',{n:s}):k.end2||''}
function kUI(){const k=K,e=$('kcd');if(!k)return;const m=k.st,me=kme(),busy=inK()&&(phase==='move'||phase==='rest'),mine=m?.st==='play'&&me?.in&&!k.cd;k.lag=busy;
  /* o‘z navbatida otayotgan odamga karta xalaqit bermaydi, oxirgi otish to‘xtaguncha natija ham kutadi */
  if(!k.err&&(busy||mine&&!(inK()&&G.pt===m.rd&&(G.over||phase==='idle'&&kleft()<1)))){e.hidden=true;return}
  const was=e.hidden;e.hidden=false;const st=k.err||(!m?'join':k.cd?'cd':m.st);e.dataset.st=st;$('kn').hidden=st!=='cd';$('kn').textContent=k.cd||'';$('kx').hidden=st==='cd';
  const end=st==='end',L0=m&&!k.err?end||st==='show'||st==='play'?krank():[]:[],mr=L0.find(x=>x.p.id===m.me);
  if(end&&me?.in&&k.won!==m.n){k.won=m.n;kwin(L0,mr)}
  $('kt').textContent=k.err==='full'?t('O‘yinda joy band'):k.err?t('Ulanib bo‘lmadi'):st==='cd'?t('O‘yin boshlanyapti!'):st==='wait'||!m?t('Guruh o‘yini'):st==='show'?t('{n}-davra tugadi',{n:m.rd+1}):st==='play'?t('{n}-davra',{n:m.rd+1}):!mr?t('O‘yin tugadi'):mr.r===1?L0.filter(x=>x.r===1).length>1?t('Birinchi o‘rin teng!'):t('Siz yutdingiz!'):t('{n}-o‘rin',{n:mr.r});
  const wn=L0.filter(x=>x.r===1).length;k.end2=end&&L0.length?wn>2?t('{n} kishining ochkosi teng.',{n:wn}):mr?.r===1?L0.filter(x=>!x.p.out).length<2?t('Qolganlar chiqib ketdi.'):L0.filter(x=>x.r===1).length>1?t('{x} bilan ochkongiz teng.',{x:L0.filter(x=>x.r===1&&x!==mr).map(x=>x.p.n).join(', ')}):t('{n} kishidan eng ko‘p ochko sizda.',{n:L0.length}):t('{x} yutdi.',{x:L0.filter(x=>x.r===1).map(x=>x.p.n).join(', ')}):'';ksub();
  /* yig‘ilishda 8 ta joy, o‘yinda jadval */
  const ls=$('kl'),tb=$('kr');ls.hidden=!(st==='wait');tb.hidden=!L0.length;
  if(st==='wait'){const sig=m.p.map(p=>[p.id,p.s,p.n,p.on]).join()+m.host;if(ls.dataset.g!==sig){ls.dataset.g=sig;const had=new Set([...ls.children].map(x=>x.dataset.id));ls.replaceChildren(...Array.from({length:m.max},(_,i)=>{const p=m.p[i],d=document.createElement('div');d.innerHTML='<canvas width="110" height="110"></canvas><b></b>';d.className=p?p.id===m.me?'me':'':'no';if(p){d.dataset.id=p.id;marble(d.firstChild.getContext('2d'),55,55,50,SK[p.s]||SK[4],.4,.5,0);d.lastChild.textContent=kname(p)}return d}));if(had.size)for(const d of ls.children)if(d.dataset.id&&!had.has(d.dataset.id))popIn(d,460,0,-30)}}
  if(L0.length){tb.className=L0.length>5?'many':'';tb.replaceChildren(...L0.map(({p,t:n,r})=>{const d=document.createElement('li');d.className=(p.id===m.me?'me':'')+(p.on?'':' off')+(r===1&&end?' win':'');d.innerHTML='<i></i><canvas width="64" height="64"></canvas><b></b><span></span><strong></strong>';const c=d.children;c[0].textContent=r;marble(c[1].getContext('2d'),32,32,29,SK[p.s]||SK[4],.4,.5,0);c[2].textContent=kname(p);
      const v=p.id===m.me&&inK()&&st==='play'&&G.pt===m.rd?G.sc[0]:p.sc[m.rd]||0;c[3].textContent=p.out?t('chiqdi'):st==='play'&&!p.fin&&p.id!==m.me?t('otyapti'):end?'':'+'+v;c[4].textContent=n;return d}))}
  const host=m&&m.host===m.me,c=m?m.p.filter(p=>p.on).length:0,bk=[st,c>1,host,L].join();if(k.bk===bk&&!was)return;k.bk=bk;
  const key='p'+k.mode+'-'+k.code,sh=sends(t('Guruhga yuborish'),'Kim soqqa o‘ynaydi? Hamma bir vaqtda otadi: {u}',()=>({u:url(key)})),bye=[t('Chiqish'),()=>{kleave();fresh()}];sh[1][0]=t('Havolani nusxalash');
  const add=BOT?[[t('Botni guruhga qo‘shish'),()=>{const u=`https://t.me/${BOT.split('/')[0]}?startgroup=guruh`;TW?TW.openTelegramLink(u):window.open(u,'_blank','noopener')}]]:[];
  const B=k.err==='full'?[[t('Yangi guruh o‘yini'),()=>{kleave();party()}],bye]:k.err?[[t('Qayta urinish'),()=>{k.tries=0;k.err='';k.bk='';k.http=false;kjoin(k);kUI()}],bye]:st==='wait'?c>1?[...(host?[[t('Hozir boshlash'),()=>ktx(k,{t:'go'})]]:[]),...sh]:[...sh,...add]:end?[[t('Yana o‘ynash'),()=>ktx(k,{t:'again'})],...(TW&&m.p.filter(p=>p.in).length>1?[[t('Natijani yuborish'),()=>{},()=>({n:0,u:url(key),r:1,link:tme('Kim soqqa o‘ynaydi? Hamma bir vaqtda otadi: {u}',{u:url(key)})})]]:[]),bye]:[];
  $('kb').replaceChildren(...B.map(([l,f,u],i)=>{const q=document.createElement(u?'a':'button');q.className='btn'+(i?' alt':'');q.textContent=l;if(u)sender(q,u);else q.onclick=()=>{sound();f(q)};return q}))}
/* o‘yin tugadi: birinchi o‘rin g‘alaba hisoblanadi */
function kwin(l,mr){guard(false);P.plays++;const w=mr&&mr.r===1&&mr.t>0&&l.length>1;if(w){P.wins++;P.row++;P.best=Math.max(P.best,P.row)}else P.row=0;save();bump('play');if(w)bump('win');unlock();stat();chime(!!w);if(w)setTimeout(()=>{if(K&&K.st?.st==='end')burst()},350)}
$('kx').onclick=()=>{const k=K;if(!k)return $('kcd').hidden=true;if(inK()&&k.st?.st!=='end'&&!k.err){if(Date.now()-k.out<4500){kleave();return fresh()}k.out=Date.now();return toast(t('Guruh o‘yinidan chiqasizmi? Chiqish uchun yana bosing.'))}kleave();fresh()};
document.addEventListener('visibilitychange',()=>{const k=K;if(document.hidden||!k||k.end)return;if(k.http)return kask(k,0);if(!k.ws||Date.now()-k.at>8000){const w=k.ws;k.ws=null;if(w){w.onclose=null;w.close()}k.tries=0;kjoin(k)}});
$('nick').value=store.get('nick',(TW?.initDataUnsafe?.user?.first_name||'').slice(0,14));$('nick').onchange=e=>{store.set('nick',e.target.value.trim());N&&hi(N)};
$('nickw').hidden=!!TW;
/* ---------- tanlovlar ---------- */
function panes(){document.querySelectorAll('[data-for]').forEach(e=>e.hidden=!e.dataset.for.split(' ').includes(cfg.opp))}
function sync(){$({yol:'oy',bot:'ob',two:'ot',tour:'ok',solo:'os'}[cfg.opp]).checked=true;$('m'+cfg.mode).checked=true;$('p'+cfg.map).checked=true;$('l'+cfg.lvl).checked=true;panes()}
for(const r of document.querySelectorAll('aside input[type=radio]'))r.onchange=()=>{const k=r.name;an(r.parentNode,[{transform:'scale(.9)'},{transform:'none'}],320);cfg[k]=k==='lvl'?+r.value:r.value;store.set('cfg',{mode:cfg.mode,map:cfg.map,lvl:cfg.lvl});
  if(k!=='lvl'){cfg.goal=null;cfg.who='';cfg.seed=0}panes();
  if(k==='opp'&&cfg.opp==='tour'){fresh();return}fresh()};
$('ng').onclick=()=>{sound();sheet(false);if(cfg.opp==='yol'&&G.st!=null)stage(G.st);else fresh();if(cfg.opp==='tour')sheet(true)};
$('dg').onclick=()=>{sound();const q=rng(day()*3);Object.assign(cfg,{opp:'solo',seed:0,goal:null,who:'',mode:'dco'[Math.floor(q()*3)],map:'hmbt'[Math.floor(q()*4)]});sync();fresh();view('oyin')};
/* guruh: manzili config.js da */
for(const i of['gr']){const e=$(i),g=window.SOQQA_GROUP;e.hidden=!g;e.target='_blank';e.rel='noopener';e.href='https://t.me/'+g;e.onclick=q=>{log('group');if(TW){q.preventDefault();TW.openTelegramLink(e.href)}}}
/* ---------- til ---------- */
function tongue(){[...$('ct').children].forEach(b=>b.textContent=KD[b.value][li()]);document.documentElement.lang=L;$('lang').value=L;$('lx').textContent=L.toUpperCase();$('fx').setAttribute('aria-label',t('Yopish'));$('sx').setAttribute('aria-label',t('Yopish'));$('bx').setAttribute('aria-label',t('Yopish'));
  document.querySelectorAll('[data-t]').forEach(e=>{e.dataset.k??=e.textContent.trim();e.textContent=t(e.dataset.k)});
  document.querySelectorAll('[data-p]').forEach(e=>{e.placeholder=t(e.dataset.p);e.setAttribute('aria-label',t(e.dataset.p))});
  todayUI();road();shelf();stat();soloText();tourUI();spin(SP.x,SP.y);ball(false)}
$('lang').onchange=e=>{L=e.target.value;store.set('lang',L);tongue();if(G){hud();if(phase==='aim'||phase==='idle')say('');if(N){N.bk='';friendUI()}if(K)kUI()}};
/* ---------- boshlash ---------- */
const go2=()=>VW.includes(location.hash.slice(1))?view(location.hash.slice(1)):openLink(location.hash)&&view('oyin');
addEventListener('hashchange',go2);
const boot=d=>{log('open');setTimeout(flush,1200);lentEnd();if(ADS.video||ADS.ekran)setTimeout(()=>adLoad().catch(()=>{}),4000);const s=d&&d.g;if(s&&Array.isArray(s.bs)&&s.map&&s.pt==null&&s.opp!=='net'&&!s.over&&shooter(s)){Object.assign(cfg,d.c);TT=d.tt;sync();soloText();tourUI();start(s)}else{sync();const sp=TW?.initDataUnsafe?.start_param||'';if(!openLink(sp||location.hash))fresh();back();if(store.get('dl',0)!==day())$('nk').hidden=false;const g=/^shop(?:-([a-z-]+))?(?:_(?:ru|en))?$/.exec(sp),q=/(?:^|#)s-([0-9a-f]{12})/.exec(sp||location.hash);if(g){view('kolleksiya');if(g[1]&&itemOf(g[1]))buyOpen(g[1])}if(q)giftOpen(q[1])}};
if(TW)try{TW.ready();TW.expand();if(TW.isVersionAtLeast('7.7'))TW.disableVerticalSwipes()}catch{}
tongue();snd();logo();view(VW.includes(location.hash.slice(1))?location.hash.slice(1):'oyin');cloudLoad();shopLoad();addEventListener('resize',align);TW?.onEvent?.('viewportChanged',align);
roll($('lg'),logo,-46,1100,150);const sz=new ResizeObserver(size);sz.observe(cv);let nwd=0;new ResizeObserver(()=>{const w=document.querySelector('nav').clientWidth;if(w!==nwd){if(nwd)ball(false);nwd=w}align()}).observe(document.querySelector('nav'));let sw=0;const sc=new ResizeObserver(()=>{const w=$('r1').clientWidth;if(w&&w!==sw){sw=w;scenes()}});sc.observe($('r1'));
const hot=window.claude?.hot;hot?.snapshot?.(()=>({g:G&&phase==='aim'?copy(G):null,c:cfg,tt:TT}));
hot?.ready?hot.ready(boot):boot(hot?.data);
document.fonts?.ready.then(()=>{base=null;scenes();kick()});
}
