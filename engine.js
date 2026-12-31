'use strict';
/* Soqqa fizikasi. Faqat + - * / va sqrt ishlatiladi, shuning uchun bir xil otish har qurilmada
   bir xil natija beradi. Havola orqali o‘yin shunga tayanadi: fizika o‘zgarsa, ENG ni oshiring. */
const ENG=3,W=1000,H=1120,CX=500,CY=455,R=350,LINE=500,HR=47,RT=27,RO=24,RS=31,DT=1/120,VMIN=200,VMAX=1650,ZN=62,LN=165,LX=400;
const VM={d:1400,c:1650,o:1500},RULE={rounds:3,shots:3},VAL=[1,2,3],HO=[[655,725],[335,500],[655,250]];
/* h hovli, m maktab, b bozor, t tom. mu ishqalanish, gx/gy qiyalik, ob to‘siqlar [x,y,r] */
const MAPS={
  h:{mu:1100,gx:0,gy:0,ob:{d:[],c:[],o:[]}},
  m:{mu:930,gx:0,gy:0,ob:{d:[[297,806,27],[500,862,27],[703,806,27]],c:[[500,360,27],[500,610,27],[180,300,27]],o:[[370,790,27],[630,790,27]]}},
  b:{mu:1100,gx:0,gy:0,ob:{d:[[232,300,45],[768,300,45],[500,768,45]],c:[[500,480,45],[830,490,45],[170,730,45]],o:[[290,735,45],[710,735,45],[500,800,45]]}},
  t:{mu:1100,gx:300,gy:90,ob:{d:[[700,780,33]],c:[[500,610,33],[190,240,33]],o:[[600,780,33]]}}};
/* to‘siq o‘rtada turgan maydonlarda soqqa ochiq yo‘l oldida turadi */
MAPS.m.at={d:15};MAPS.b.at={d:20,o:12};
const home=g=>(MAPS[g.map].at||{})[g.mode]||0;
/* bot darajalari 0..4 */
const TRY=[10,14,22,34,60],WOB=[.085,.06,.044,.032,.02],WOC=[.055,.036,.026,.019,.012];
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* me: 0 oddiy soqqa, 1 yoki 2 o‘yinchining soqqasi */
function body(x,y,c,me,o){const r=me?RS:o?RO:RT;return{x,y,vx:0,vy:0,r,m:r*r,f:o&&!me?1.7:1,c,me:me||0,hole:-1,out:false,gone:false,sx:0,sy:0,ph:c*1.7,dir:c}}
function layout(mode,seed,solo,map){
  const q=rng(seed),a0=q()*6.283,bs=[],ob=MAPS[map].ob[mode];
  const put=(n,d,off)=>{for(let i=0;i<n;i++){const a=a0+off+i*6.283185/n;bs.push(body(Math.round(CX+Math.cos(a)*d+(q()-.5)*10),Math.round(CY+Math.sin(a)*d+(q()-.5)*10),bs.length))}};
  if(mode==='d'){put(1,0,0);if(solo){put(5,92,0);put(6,188,.3)}else{put(4,115,0);put(4,225,.6)}}
  else if(mode==='o')for(let i=0;i<9;i++)bs.push(body(CX+(i-4)*82,Math.round(CY+(q()-.5)*46),i,0,true));
  /* chuqurcha: har bir chuqurcha yonida 3 tadan soqqa */
  else HO.forEach((o,k)=>{for(let i=0;i<300&&bs.length<3*k+3;i++){const a=q()*6.283,d=[116,142,168][bs.length-3*k],x=Math.round(o[0]+Math.cos(a)*d),y=Math.round(o[1]+Math.sin(a)*d);
    if(x>150&&x<W-150&&y>140&&y<850&&HO.every(e=>(e[0]-x)**2+(e[1]-y)**2>108**2)&&bs.every(b=>(b.x-x)**2+(b.y-y)**2>72**2)&&ob.every(e=>(e[0]-x)**2+(e[1]-y)**2>(e[2]+42)**2))bs.push(body(x,y,bs.length))}});
  return bs}
function newGame(mode,opp,seed,cur=0,map='h'){const g={mode,map,opp,seed,bs:layout(mode,seed,opp==='solo',map),sc:[0,0],cur,first:cur,tu:0,fill:0,n:0,left:opp==='solo'?5:RULE.shots,over:false,log:[],at:0};if(opp==='solo')toLine(g,home(g));else rack(g);return g}
function shooter(g){return g.bs.find(b=>b.me===g.cur+1&&!b.gone)}
function atLine(deg){const a=deg*Math.PI/180;return[Math.round(CX+LINE*Math.sin(a)),Math.round(CY+LINE*Math.cos(a))]}
function free(g,x,y){return g.bs.every(b=>b.me===g.cur+1||b.gone||(b.x-x)**2+(b.y-y)**2>(b.r+RS+2)**2)}
/* soqqani otish chizig‘iga qo‘yadi, band bo‘lsa eng yaqin bo‘sh joyga; g.at haqiqiy burchak */
function toLine(g,deg){for(let k=0;k<97;k++)for(const s of[1,-1]){const d=deg+s*k;if(d<-48||d>48)continue;const[x,y]=atLine(d);if(free(g,x,y)){g.bs=g.bs.filter(b=>g.mode!=='c'?!b.me:b.me!==g.cur+1);g.bs.push(body(x,y,0,g.cur+1));g.onLine=true;g.at=d;return d}}return deg}
function step(g,ev){
  const bs=g.bs,mode=g.mode,M=MAPS[g.map],ob=M.ob[mode];
  for(const b of bs){if(b.gone)continue;
    let s=Math.sqrt(b.vx*b.vx+b.vy*b.vy);
    if(s>0){const n=s-M.mu*b.f*DT;if(n<=0){b.vx=b.vy=0;s=0}else{b.vx*=n/s;b.vy*=n/s;s=n;
      if(M.gx){b.vx+=M.gx*DT;b.vy+=M.gy*DT}
      if(b.sx){const px=-b.vy/s,py=b.vx/s;b.vx+=px*b.sx*230*DT;b.vy+=py*b.sx*230*DT}
      b.x+=b.vx*DT;b.y+=b.vy*DT;b.ph+=s*DT/b.r}}
    for(const o of ob){const dx=b.x-o[0],dy=b.y-o[1],q=o[2]+b.r,d2=dx*dx+dy*dy;if(d2>=q*q||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=o[0]+nx*q;b.y=o[1]+ny*q;const v=b.vx*nx+b.vy*ny;if(v<0){b.vx-=1.85*v*nx;b.vy-=1.85*v*ny;b.sx=0;ev&&ev('wall',b,-v)}}
    const X=b.x-CX,Y=b.y-CY;
    if(mode!=='c'){
      if(!b.me&&!b.out&&(mode==='d'?X*X+Y*Y>R*R:Y>LN||Y<-LN||X>LX||X<-LX)){b.out=true;ev&&ev('out',b,s)}
      if(b.x<-60||b.x>W+60||b.y<-60||b.y>H+60)b.gone=true
    }else{
      const lo=44+b.r,hx=W-44-b.r,hy=H-44-b.r;let hit=0;
      if(b.x<lo){b.x=lo;b.vx*=-.7;hit=1}else if(b.x>hx){b.x=hx;b.vx*=-.7;hit=1}
      if(b.y<lo){b.y=lo;b.vy*=-.7;hit=1}else if(b.y>hy){b.y=hy;b.vy*=-.7;hit=1}
      if(hit){b.sx=0;ev&&ev('wall',b,s)}
      /* devor yoni qiya: soqqa devorga yopishib qolmaydi */
      if(b.x<lo+ZN)b.vx+=1500*DT;else if(b.x>hx-ZN)b.vx-=1500*DT;
      if(b.y<lo+ZN)b.vy+=1500*DT;else if(b.y>hy-ZN)b.vy-=1500*DT;
      for(let k=0;k<3;k++){const hx=b.x-HO[k][0],hy=b.y-HO[k][1],e2=hx*hx+hy*hy;if(e2>=HR*HR)continue;const d=Math.sqrt(e2);
        if(d<HR*.55&&s<900||d<HR*.85&&s<420){b.out=b.gone=true;b.hole=k;b.x=HO[k][0];b.y=HO[k][1];b.vx=b.vy=0;ev&&ev('fall',b,s)}
        else{b.vx-=hx/d*3000*DT;b.vy-=hy/d*3000*DT}
        break}
    }}
  for(let i=0;i<bs.length;i++){const p=bs[i];if(p.gone)continue;for(let j=i+1;j<bs.length;j++){const q=bs[j];if(q.gone)continue;
    const dx=q.x-p.x,dy=q.y-p.y,s=p.r+q.r,d2=dx*dx+dy*dy;if(d2>=s*s||d2===0)continue;
    const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,o=s-d,w=p.m+q.m;
    p.x-=nx*o*q.m/w;p.y-=ny*o*q.m/w;q.x+=nx*o*p.m/w;q.y+=ny*o*p.m/w;
    const v=(q.vx-p.vx)*nx+(q.vy-p.vy)*ny;if(v>=0)continue;
    /* zarba nuqtasi birinchi to‘qnashuvda ishlaydi: tepa oldinga, past orqaga */
    const a=p.sx||p.sy?p:q.sx||q.sy?q:null,ax=a?a.vx*a.sy*.17:0,ay=a?a.vy*a.sy*.17:0;
    const J=-1.93*v*p.m*q.m/w;p.vx-=J*nx/p.m;p.vy-=J*ny/p.m;q.vx+=J*nx/q.m;q.vy+=J*ny/q.m;
    if(a){a.vx+=ax;a.vy+=ay;a.sx=a.sy=0}
    ev&&ev('hit',p,-v,q)}}}
function still(g){return g.bs.every(b=>b.gone||b.vx===0&&b.vy===0)}
function copy(g){return{...g,sc:[...g.sc],log:[...g.log],bs:g.bs.map(b=>({...b}))}}
/* Adolat qoidasi: 3 davra. Har davrada ikkalasi aynan bir xil terilgan maydonda 3 tadan otadi, shuning uchun birinchi boshlash
   ustunlik bermaydi. Davrani navbatma-navbat boshlashadi: A B, B A, A B (botda har doim odam boshlaydi, bot kutdirmasin).
   Hisob teng bo‘lsa, yana bir davra. */
const sd=(s,t)=>(s*31+t*7919)%899999+1;
const who=g=>(g.tu&1)^(g.opp==='bot'?0:g.tu>>1&1)^g.first;
function rack(g){g.bs=layout(g.mode,sd(g.seed,(g.tu>>1)+g.fill*101),false,g.map);toLine(g,home(g))}
function pass(g,R0){g.tu++;g.fill=0;
  if(g.tu>=2*RULE.rounds&&!(g.tu&1)&&g.sc[0]!==g.sc[1]){g.over=true;g.win=g.sc[0]>g.sc[1]?0:1;return R0}
  g.cur=who(g);g.left=RULE.shots;rack(g);return{...R0,next:true}}
function settle(g){
  let got=0,pts=0,wrong=false,top=0;const me=g.cur;g.n++;
  for(const b of g.bs){if(b.me){if(b.hole>=0&&b.me===me+1)wrong=true}else if(b.out){const v=g.mode==='c'?VAL[b.hole]:1;got++;pts+=v;if(v>top)top=v}}
  g.sc[me]+=pts;
  g.bs=g.bs.filter(b=>!b.gone&&(b.me||!b.out));
  for(const b of g.bs){b.x=Math.round(b.x*100)/100;b.y=Math.round(b.y*100)/100;b.sx=b.sy=0}
  const s=shooter(g),X=s?s.x-CX:0,Y=s?s.y-CY:0,stay=!!s&&(g.mode==='c'||(g.mode==='d'?X*X+Y*Y<=R*R:Y<=LN&&Y>=-LN&&X<=LX&&X>=-LX)),rest=g.bs.some(b=>!b.me),R0={got,pts,wrong,top};
  if(g.opp==='solo'){g.left--;g.over=g.left<=0||!rest;if(!g.over){if(stay)g.onLine=false;else toLine(g,home(g))}return R0}
  g.left--;if(g.left<=0||wrong)return pass(g,R0);
  /* hammasi chiqib ketsa, shu navbatda yangi terim */
  if(!rest){g.fill++;rack(g);return{...R0,again:true,fill:true}}
  if(stay)g.onLine=false;else toLine(g,home(g));return{...R0,again:true}}
/* otish: [burchak, vx, vy, yon, tepa] */
function shoot(g,sh){if(g.onLine)toLine(g,sh[0]);const b=shooter(g);b.vx=sh[1];b.vy=sh[2];b.sx=sh[3];b.sy=sh[4];g.log.push(enc(sh))}
function dry(g,sh){const k=copy(g);shoot(k,sh);let i=0;while(i++<1600&&!still(k))step(k);return[k,settle(k)]}
const N1=3401;
function enc(s){return((((s[0]+48)*N1+s[1]+1700)*N1+s[2]+1700)*49+(s[3]+3)*7+s[4]+3).toString(36).padStart(7,'0')}
function dec(t){let n=parseInt(t,36);const k=n%49;n=(n-k)/49;const y=n%N1;n=(n-y)/N1;const x=n%N1,a=(n-x)/N1,s=[a-48,x-1700,y-1700,Math.floor(k/7)-3,k%7-3];return s[0]<=48&&s[1]*s[1]+s[2]*s[2]<=(VMAX+3)**2?s:null}
function vel(ux,uy,p,m){const v=VMIN+(VM[m]-VMIN)*p;return[Math.round(ux*v),Math.round(uy*v)]}
function plan(g,lvl,rnd){
  const c=g.mode==='c',M=MAPS[g.map],tries=TRY[lvl]*(c?2:1),wob=(c?WOC:WOB)[lvl],tg=g.bs.filter(b=>!b.me&&!b.gone);let best=null;
  for(let i=0;i<tries;i++){const k=copy(g);if(g.onLine)toLine(k,Math.round((rnd()-.5)*96));
    const s=shooter(k),t=tg[Math.floor(rnd()*tg.length)];let ax=t.x,ay=t.y,p=g.mode==='o'?.7+rnd()*.3:.45+rnd()*.55,sp=g.mode==='o'?18:44,sx=0,sy=0;
    if(c){const o=HO[Math.floor(rnd()*3)],hx=o[0]-t.x,hy=o[1]-t.y,D=Math.sqrt(hx*hx+hy*hy)||1,gx=t.x-hx/D*(RT+RS),gy=t.y-hy/D*(RT+RS),ex=gx-s.x,ey=gy-s.y,E=Math.sqrt(ex*ex+ey*ey)||1,q=(ex*hx+ey*hy)/E/D;
      if(q>.25){ax=gx;ay=gy;sp=8;const vt=Math.sqrt(2*M.mu*D)*(1+rnd()*.35),vi=vt/q/1.097;p=Math.min(1,Math.max(.02,(Math.sqrt(vi*vi+2*M.mu*E)-VMIN)/(VM.c-VMIN)))}}
    if(M.gx){ax-=rnd()*70;ay-=rnd()*30}
    if(lvl>2&&rnd()<.35){sx=Math.round((rnd()-.5)*6);sy=Math.round((rnd()-.5)*6);ax-=sx*rnd()*14}
    ax+=(rnd()-.5)*sp;ay+=(rnd()-.5)*sp;
    const dx=ax-s.x,dy=ay-s.y,d=Math.sqrt(dx*dx+dy*dy)||1,v=vel(dx/d,dy/d,p,g.mode),[e,r]=dry(k,[k.at,v[0],v[1],sx,sy]);
    const val=r.pts*8+r.got*2+(r.again&&!e.onLine?1:0)-(r.wrong?9:0)+rnd();
    if(!best||val>best.val)best={val,at:k.at,ux:dx/d,uy:dy/d,p,sx,sy}}
  const a=(rnd()+rnd()-1)*wob*2,co=Math.cos(a),si=Math.sin(a),p=Math.min(1,Math.max(.02,best.p*(1+(rnd()-.5)*wob*3))),v=vel(best.ux*co-best.uy*si,best.ux*si+best.uy*co,p,g.mode);
  return[best.at,v[0],v[1],best.sx,best.sy]}
if(typeof module!=='undefined')module.exports={newGame,plan,dry,enc,dec,shooter,rng,copy,step,still,shoot,settle,layout,MAPS,vel,RULE,pass,who};
