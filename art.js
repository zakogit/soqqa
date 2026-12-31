/* Chizmalar: soqqalar, oshiqlar, maydonlar, qahramonlar. Rasm fayllari yo‘q, hammasi canvas'da. */
/* Bepul soqqaning ochilish sharti: w g‘alaba, s yulduz, d ketma-ket kun. p: do‘kondagi nomi (goods.js). fx: o‘zining izi.
   Tartibini o‘zgartirmang: tanlov raqam bilan saqlanadi */
const SK=[
 {n:'Mushuk ko‘z',w:0,t:'eye',a:'#bfe9c4',b:'#2f7d5b',c:['#ffb300','#ff5a1f']},
 {n:'Dengiz',w:5,t:'swirl',a:'#5cc8ff',b:'#0b3fa8',c:['#ffffff','#a9ecff']},
 {n:'Anor',w:15,t:'dots',a:'#ff6b6b',b:'#8d0a26',c:['#ffd0c9','#ff9c8f']},
 {n:'Sutli',d:5,t:'swirl',a:'#ffffff',b:'#c3ced8',c:['#17b3ad','#ff7fa5']},
 {n:'Temir',s:20,t:'steel',a:'#f2f6f8',b:'#4a5a66',c:['#26343d','#9fb0ba','#7d8f9a']},
 {p:'atlas',t:'atlas',a:'#ffe14d',b:'#b0116a',c:['#e6187f','#1f49d6','#0f9d6b','#fff']},
 {p:'registon',t:'star',a:'#35d6cf',b:'#075a7a',c:['#ffd24a','#fff3c0']},
 {p:'tun',t:'dots',a:'#5a4bd1',b:'#0d0a33',c:['#ffffff','#9ad7ff']},
 {p:'tarvuz',t:'melon',a:'#8fdc5a',b:'#1f6b2a',c:['#14511f','#ff5d5d']},
 {p:'doppi',t:'doppi',a:'#3a4a55',b:'#0a1216',c:['#ffffff','#e9f3f2']},
 {p:'olov',t:'swirl',a:'#ffd84d',b:'#c81e0a',c:['#ff7a1a','#fff3a6']},
 {p:'oltin',t:'steel',a:'#fff3b0',b:'#a06a00',c:['#7a4b00','#ffd24a','#e0a010']},
 {p:'muz',t:'eye',a:'#f2fdff',b:'#6fb7dc',c:['#ffffff','#bfeaff']},
 {p:'kamalak',t:'atlas',a:'#ffffff',b:'#7a3cc8',c:['#ff4d4d','#ffb800','#23b35f','#2f7bff']},
 {p:'paxta',fx:'paxta',t:'paxta',a:'#5b93ff',b:'#061c74',c:['#ffffff','#ffd24a','#dbe8ff']},
 {p:'suzani',fx:'suzani',t:'suzani',a:'#fffaf0',b:'#d9a878',c:['#c4122f','#1d3f8f','#f2a81d','#2c7a4b']},
 {p:'kahkashon',fx:'kahkashon',t:'galaxy',a:'#9a6bff',b:'#0d0730',c:['#ff7ad9','#6fe3ff','#ffffff']},
 {p:'futbol',t:'ball',a:'#ffffff',b:'#aab6bf',c:['#1c2a33']},
 {p:'kozmunchoq',t:'bead',a:'#3f7bff',b:'#0a1f8f',c:['#ffffff','#7fd0ff','#0b1030']},
 {p:'archa',t:'bauble',a:'#ff5a5a',b:'#8d0616',c:['#ffd24a','#ffffff']}];
/* maxsus soqqaning izi: k 0..1 eskirishi, j tartib raqami, z soqqa radiusi */
function spark(c,f,x,y,k,j,z){const w=j*2.4,d=z*(.25+k*.9),u=x+Math.cos(w)*d*.6,v=y+Math.sin(w)*d*.6;c.save();c.translate(u,v);
  if(f==='paxta'){c.globalAlpha=(1-k)*.85;c.fillStyle=j%3?'#ffffff':'#a9c8ff';for(let i=0;i<3;i++){c.beginPath();c.arc(Math.cos(i*2.1+w)*z*.16,Math.sin(i*2.1+w)*z*.16,z*(.2+.12*k),0,7);c.fill()}}
  else if(f==='suzani'){c.globalAlpha=1-k*k;c.rotate(w+k*2.5);c.fillStyle=['#c4122f','#f2a81d','#1d3f8f','#c4122f','#2c7a4b'][j%5];c.beginPath();c.moveTo(0,-z*.34);c.bezierCurveTo(z*.26,-z*.12,z*.18,z*.24,0,z*.3);c.bezierCurveTo(-z*.18,z*.24,-z*.26,-z*.12,0,-z*.34);c.fill()}
  else if(f==='i-alanga'){const h=z*(.75-.5*k);c.globalAlpha=(1-k)*.9;c.translate(0,-k*z*.5);for(const[q,m]of[['#ff3d0a',1],['#ff9a1f',.68],['#ffe98a',.36]]){c.fillStyle=q;c.beginPath();c.moveTo(0,-h*m*1.25);c.bezierCurveTo(h*m*.75,-h*m*.3,h*m*.7,h*m*.7,0,h*m*.75);c.bezierCurveTo(-h*m*.7,h*m*.7,-h*m*.75,-h*m*.3,0,-h*m*1.25);c.fill()}}
  else if(f==='i-kamalak'){c.translate(x-u,y-v);c.globalAlpha=(1-k)*.8;['#ff4d4d','#ffb800','#3ddc84','#3aa0ff','#a86bff'].forEach((q,i)=>{c.fillStyle=q;c.beginPath();c.arc(0,0,z*(.86-i*.15)*(1-k*.35),0,7);c.fill()})}
  else if(f==='i-qor'){c.globalAlpha=1-k*k;c.rotate(w+k);c.lineCap='round';const h=z*(j%3?.32:.48);c.beginPath();for(let i=0;i<3;i++){const q=i*1.0472;c.moveTo(-Math.cos(q)*h,-Math.sin(q)*h);c.lineTo(Math.cos(q)*h,Math.sin(q)*h)}c.strokeStyle='#3f9fdc';c.lineWidth=z*.17;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=z*.085;c.stroke()}
  else{const s=z*(.42-.3*k)*(j%3?.7:1.15);c.globalAlpha=1-k;c.rotate(k*1.2);c.fillStyle=['#fff','#6fe3ff','#ff9be4'][j%3];c.beginPath();for(let i=0;i<8;i++){const q=i&1?s*.24:s;c.lineTo(Math.cos(i*Math.PI/4)*q,Math.sin(i*Math.PI/4)*q)}c.fill()}
  c.restore()}
/* urib chiqarish effekti: k 0..1. Bir xil raqamlardan bir xil rasm chiqadi */
function boom(c,f,x,y,k){c.save();c.translate(x,y);const e=1-(1-k)**3,n=i=>((Math.sin(i*127.1)*43758.5)%1+1)%1;
  if(f==='e-salyut'){for(let b=0;b<3;b++){const q=Math.min(1,Math.max(0,(k-b*.16)/.68));if(!q)continue;const o=1-(1-q)**3,cx=[0,-86,78][b],cy=[0,-56,-84][b],C=[['#ffd12e','#fff'],['#ff5fa8','#ffd0e6'],['#4fd8ff','#e4fbff']][b];c.lineCap='round';for(let i=0;i<14;i++){const a=i*.4488+b,d=o*[112,84,92][b],s=d*(q<.5?.45:.9);c.globalAlpha=1-q*q;c.strokeStyle=C[i&1];c.lineWidth=7*(1-q)+2;c.beginPath();c.moveTo(cx+Math.cos(a)*s,cy+Math.sin(a)*s+q*q*26);c.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d+q*q*30);c.stroke()}}}
  else if(f==='e-gul'){for(let i=0;i<13;i++){const a=i*2.4,d=e*(50+n(i)*110),z=17+n(i+9)*13;c.save();c.globalAlpha=Math.min(1,(1-k)*2.2);c.translate(Math.cos(a)*d,Math.sin(a)*d+k*k*70);c.rotate(a+k*4);c.fillStyle=['#ff5fa8','#fff','#ff8a3d','#c04bff','#ffd12e'][i%5];for(let p=0;p<5;p++){const q=p*1.2566;c.beginPath();c.arc(Math.cos(q)*z*.5,Math.sin(q)*z*.5,z*.38,0,7);c.fill()}c.fillStyle=i%5===4?'#e6187f':'#ffd12e';c.beginPath();c.arc(0,0,z*.28,0,7);c.fill();c.restore()}}
  else{const v=k<.12?1:k<.2?.25:k<.45?1:Math.max(0,1-(k-.45)/.4);c.globalAlpha=v;c.lineJoin=c.lineCap='round';for(let b=0;b<3;b++){const P=[[0,0]];for(let i=1;i<7;i++)P.push([(b-1)*i*17+(n(i*7+b*31)-.5)*62,-i*(b===1?56:34)]);for(const[q,w]of[['#7a5bff88',b===1?26:14],['#bfe3ff',b===1?11:6],['#ffffff',b===1?5:3]]){c.strokeStyle=q;c.lineWidth=w;c.beginPath();P.forEach(p=>c.lineTo(...p));c.stroke()}}
    c.globalAlpha=(1-k)*.9;const g=c.createRadialGradient(0,0,0,0,0,70+60*e);g.addColorStop(0,'#fff');g.addColorStop(.4,'#9fc4ffaa');g.addColorStop(1,'#7a5bff00');c.fillStyle=g;c.beginPath();c.arc(0,0,130,0,7);c.fill()}
  c.restore()}
const TG=[['#ff8a5c','#b3260f'],['#ffe066','#c97a00'],['#8fe388','#1c7a3a'],['#7fd0ff','#1657b8'],['#f49ad2','#a01773'],['#c7b2ff','#5a35b8'],['#9ff0e2','#0e8a82']].map((p,i)=>({t:i%2?'eye':'swirl',a:p[0],b:p[1],c:['#ffffffcc','#ffffff77']}));
const OC=[['#fff3d8','#cda66a'],['#ff8a70','#b3301a'],['#fff3d8','#cda66a'],['#7fd8ff','#1c64b4'],['#ffe27a','#cf8a00']];
function shadow(c,r,k=1){const g=c.createRadialGradient(r*.42,r*.5,r*.2,r*.42,r*.5,r*1.12*k);g.addColorStop(0,'#1c0d0499');g.addColorStop(.75,'#1c0d0455');g.addColorStop(1,'#1c0d0400');c.fillStyle=g;c.beginPath();c.arc(r*.42,r*.5,r*1.12*k,0,7);c.fill()}
function marble(c,x,y,r,s,ph=0,dir=0,shade=1){
  c.save();c.translate(x,y);let g;
  if(shade){shadow(c,r);
    if(s.t!=='steel'){g=c.createRadialGradient(r*.72,r*.82,0,r*.72,r*.82,r*.6);g.addColorStop(0,s.a+'d0');g.addColorStop(1,s.a+'00');c.fillStyle=g;c.beginPath();c.arc(r*.72,r*.82,r*.6,0,7);c.fill()}}
  c.beginPath();c.arc(0,0,r,0,7);c.clip();
  g=c.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.05);g.addColorStop(0,s.a);g.addColorStop(1,s.b);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
  c.save();c.rotate(dir);const k=.22+.78*Math.abs(Math.cos(ph)),wrap=(u,w)=>((u+w)%(2*w)+2*w)%(2*w)-w;
  if(s.t==='eye'){c.scale(k,1);s.c.forEach((q,i)=>{c.fillStyle=q;c.beginPath();const w=r*(.5-.24*i);c.moveTo(0,-r*.82);c.quadraticCurveTo(w,0,0,r*.82);c.quadraticCurveTo(-w,0,0,-r*.82);c.fill()})}
  else if(s.t==='swirl'){c.lineCap='round';for(let i=-1;i<2;i++){c.strokeStyle=s.c[i&1];c.lineWidth=r*(i?.13:.22);c.beginPath();const o=i*r*.55+Math.sin(ph)*r*.45;c.moveTo(o-r*.2,-r);c.bezierCurveTo(o+r*.6,-r*.3,o-r*.6,r*.3,o+r*.2,r);c.stroke()}}
  else if(s.t==='dots'){for(let i=0;i<13;i++){const a=i*2.4,d=r*.24*Math.sqrt(i);c.fillStyle=s.c[i&1];c.beginPath();c.arc(wrap(Math.cos(a)*d+ph*r*.5,r),Math.sin(a)*d,r*(i%3?.055:.1),0,7);c.fill()}}
  else if(s.t==='atlas'){const o=((ph*r*.4)%(r*1.6)+r*1.6)%(r*1.6);for(let i=-5;i<4;i++){const u=i*r*.4+o-r*.2;c.fillStyle=s.c[((i%4)+4)%4];c.beginPath();c.moveTo(u,-r);for(let j=0;j<=8;j++)c.lineTo(u+(j&1?r*.13:0),-r+j*r/4);for(let j=8;j>=0;j--)c.lineTo(u+r*.24+(j&1?-r*.1:r*.06),-r+j*r/4);c.fill()}}
  else if(s.t==='star'){c.scale(.45+.55*Math.abs(Math.cos(ph)),1);c.fillStyle=s.c[0];for(let q=0;q<2;q++){c.rotate(Math.PI/4);c.fillRect(-r*.42,-r*.42,r*.84,r*.84)}c.fillStyle=s.b;c.beginPath();c.arc(0,0,r*.3,0,7);c.fill();c.fillStyle=s.c[1];c.beginPath();c.arc(0,0,r*.15,0,7);c.fill()}
  else if(s.t==='melon'){c.strokeStyle=s.c[0];c.lineWidth=r*.17;c.lineJoin='round';for(let i=-3;i<4;i++){const u=wrap(i*r*.5+ph*r*.4,r*1.75);c.beginPath();c.moveTo(u*.35,-r);for(let j=1;j<8;j++)c.lineTo(u*(1-((j-4)/5)**2)+(j&1?r*.07:-r*.07),-r+j*r/4);c.lineTo(u*.35,r);c.stroke()}}
  else if(s.t==='doppi'){for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+ph*.5);c.translate(0,-r*.5);c.fillStyle=s.c[0];c.beginPath();c.moveTo(-r*.05,r*.26);c.bezierCurveTo(-r*.34,r*.05,-r*.16,-r*.32,r*.16,-r*.26);c.bezierCurveTo(-r*.02,-r*.16,r*.2,r*.06,-r*.05,r*.26);c.fill();c.restore()}c.strokeStyle=s.c[1];c.lineWidth=r*.05;c.beginPath();c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke()}
  else if(s.t==='ball'){const P=(u,v,z,a)=>{c.beginPath();for(let i=0;i<5;i++){const q=a+i*1.2566;c.lineTo(u+Math.cos(q)*z,v+Math.sin(q)*z)}c.fill()},o=wrap(ph*r*.55,r*1.35);c.fillStyle=c.strokeStyle=s.c[0];c.lineWidth=r*.05;
    for(const u of[o-r*1.35,o,o+r*1.35]){P(u,0,r*.34,-1.57);for(let i=0;i<5;i++){const q=-1.57+i*1.2566;P(u+Math.cos(q)*r*.93,Math.sin(q)*r*.93,r*.27,q+3.14);c.beginPath();c.moveTo(u+Math.cos(q)*r*.34,Math.sin(q)*r*.34);c.lineTo(u+Math.cos(q)*r*.68,Math.sin(q)*r*.68);c.stroke()}}}
  else if(s.t==='bead'){const u=wrap(ph*r*.5,r*1.5);for(const x of[u-r*1.5,u,u+r*1.5]){const k=Math.max(.35,1-Math.abs(x)/r*.45);for(const[q,z]of[[0,.62],[1,.42],[2,.21]]){c.fillStyle=s.c[q];c.beginPath();c.ellipse(x,0,r*z*k,r*z,0,0,7);c.fill()}}}
  else if(s.t==='bauble'){c.strokeStyle=s.c[0];c.lineWidth=r*.1;for(const m of[-1,1]){c.beginPath();c.moveTo(-r,m*r*.62);c.lineTo(r,m*r*.62);c.stroke();c.lineWidth=r*.07;c.beginPath();const o=wrap(ph*r*.4,r*.18);for(let i=-7;i<8;i++)c.lineTo(i*r*.18+o,m*r*(i&1?.76:.9));c.stroke();c.lineWidth=r*.1}
    const o=wrap(ph*r*.55,r*1.4);c.strokeStyle=s.c[1];c.lineCap='round';c.lineWidth=r*.09;for(const u of[o-r*1.4,o,o+r*1.4])for(let i=0;i<6;i++){c.save();c.translate(u,0);c.rotate(i*1.0472);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*.46);c.moveTo(-r*.13,-r*.42);c.lineTo(0,-r*.28);c.lineTo(r*.13,-r*.42);c.stroke();c.restore()}}
  else if(s.t==='paxta'){const o=wrap(ph*r*.55,r*1.5);c.strokeStyle=s.c[1];c.lineWidth=r*.07;for(const y of[-.74,.74]){c.beginPath();c.moveTo(-r,r*y);c.lineTo(r,r*y);c.stroke()}
    for(const u of[o-r*1.5,o,o+r*1.5]){c.save();c.translate(u,0);c.fillStyle=s.c[1];for(let i=0;i<5;i++){c.save();c.rotate(i*1.2566+.63);c.beginPath();c.moveTo(-r*.09,0);c.lineTo(0,-r*.62);c.lineTo(r*.09,0);c.fill();c.restore()}
      for(let i=0;i<5;i++){const q=i*1.2566-Math.PI/2;c.fillStyle=s.c[i&1?2:0];c.beginPath();c.arc(Math.cos(q)*r*.27,Math.sin(q)*r*.27,r*.25,0,7);c.fill()}c.fillStyle=s.c[0];c.beginPath();c.arc(0,0,r*.2,0,7);c.fill();c.strokeStyle='#0b2f9a55';c.lineWidth=r*.035;for(let i=0;i<5;i++){const q=i*1.2566-Math.PI/2+.63;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(q)*r*.42,Math.sin(q)*r*.42);c.stroke()}c.restore()}}
  else if(s.t==='suzani'){const o=wrap(ph*r*.55,r*1.3),gul=(x,y,z)=>{c.save();c.translate(x,y);c.fillStyle=s.c[0];for(let i=0;i<10;i++){c.save();c.rotate(i*.6283);c.beginPath();c.ellipse(0,-z*.72,z*.2,z*.32,0,0,7);c.fill();c.restore()}for(const[q,w]of[[0,.66],[2,.5],[1,.38],[0,.18]]){c.fillStyle=s.c[q];c.beginPath();c.arc(0,0,z*w,0,7);c.fill()}c.restore()};
    c.strokeStyle=s.c[3];c.lineWidth=r*.08;c.lineCap='round';for(const m of[-1,1])for(const u of[o-r*1.3,o,o+r*1.3]){c.beginPath();c.moveTo(u+r*.65,m*r*.1);c.quadraticCurveTo(u+r*.35,m*r*.72,u-r*.1,m*r*.86);c.stroke()}for(const u of[o-r*1.3,o,o+r*1.3]){gul(u,0,r*.6);gul(u+r*.65,-r*.78,r*.3);gul(u+r*.65,r*.78,r*.3)}}
  else if(s.t==='galaxy'){c.save();c.scale(1,.72);c.rotate(ph*.55);c.lineCap='round';for(let m=0;m<2;m++)for(let i=0;i<54;i++){const q=i*.083+m*Math.PI,d=r*(.1+i*.0185),u=i/54;c.globalAlpha=.3*(1-u*.75);c.fillStyle=s.c[m];c.beginPath();c.arc(Math.cos(q)*d,Math.sin(q)*d,r*(.24-u*.1),0,7);c.fill();c.globalAlpha=.4*(1-u);c.fillStyle='#fff';c.beginPath();c.arc(Math.cos(q)*d,Math.sin(q)*d,r*.05,0,7);c.fill()}c.restore();
    c.fillStyle='#fff';c.globalAlpha=.95;c.beginPath();c.arc(0,0,r*.15,0,7);c.fill();for(let i=0;i<16;i++){const q=i*2.4+1,d=r*.23*Math.sqrt(i+1);c.globalAlpha=.55+.45*Math.sin(ph*3+i);c.beginPath();c.arc(wrap(Math.cos(q)*d+ph*r*.3,r),Math.sin(q)*d,r*(i%4?.03:.055),0,7);c.fill()}c.globalAlpha=1}
  c.restore();
  if(s.t==='steel'){g=c.createLinearGradient(0,-r,0,r);g.addColorStop(0,'#fff');g.addColorStop(.46,s.c[1]);g.addColorStop(.5,s.c[0]);g.addColorStop(.72,s.c[2]);g.addColorStop(1,'#f0c890');c.fillStyle=g;c.globalAlpha=.85;c.fillRect(-r,-r,2*r,2*r);c.globalAlpha=1}
  g=c.createRadialGradient(-r*.1,-r*.15,r*.55,0,0,r);g.addColorStop(0,'#0000');g.addColorStop(1,'#03121c88');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
  g=c.createRadialGradient(r*.45,r*.55,0,r*.45,r*.55,r*.55);g.addColorStop(0,'#ffffff88');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
  c.fillStyle='#fffffff0';c.beginPath();c.ellipse(-r*.38,-r*.45,r*.24,r*.14,-.7,0,7);c.fill();c.beginPath();c.arc(-r*.62,-r*.12,r*.06,0,7);c.fill();
  c.restore()}
/* oshiq: qo‘y oyog‘idagi suyak, tepadan ko‘rinishi */
function oshiq(c,x,y,r,q,a){
  c.save();c.translate(x,y);shadow(c,r*.95);c.rotate(a);
  const B=()=>{c.beginPath();c.moveTo(-r*1.12,-r*.42);c.bezierCurveTo(-r*1.05,-r*.98,-r*.4,-r*.92,-r*.2,-r*.52);c.quadraticCurveTo(0,-r*.38,r*.2,-r*.52);c.bezierCurveTo(r*.4,-r*.92,r*1.05,-r*.98,r*1.12,-r*.42);c.bezierCurveTo(r*1.2,0,r*1.2,r*.1,r*1.1,r*.46);c.bezierCurveTo(r*.98,r*.94,r*.42,r*.9,r*.24,r*.56);c.quadraticCurveTo(0,r*.44,-r*.24,r*.56);c.bezierCurveTo(-r*.42,r*.9,-r*.98,r*.94,-r*1.1,r*.46);c.bezierCurveTo(-r*1.2,r*.1,-r*1.2,0,-r*1.12,-r*.42)};
  const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,q[0]);g.addColorStop(1,q[1]);B();c.fillStyle=g;c.fill();c.lineWidth=2.5;c.strokeStyle='#3a1c07aa';c.stroke();
  c.strokeStyle='#3a1c0766';c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.moveTo(-r*.12,-r*.3);c.quadraticCurveTo(r*.1,0,-r*.12,r*.34);c.stroke();
  c.fillStyle='#ffffff99';c.beginPath();c.ellipse(-r*.66,-r*.5,r*.24,r*.13,-.3,0,7);c.fill();c.beginPath();c.ellipse(r*.58,-r*.52,r*.2,r*.11,.2,0,7);c.fill();c.restore()}
/* ---------- maydonlar ---------- */
function leaf(c,x,y,s,a){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(0,46);c.bezierCurveTo(-18,40,-46,44,-44,18);c.bezierCurveTo(-60,6,-50,-22,-30,-20);c.bezierCurveTo(-26,-44,-8,-46,0,-60);c.bezierCurveTo(8,-46,26,-44,30,-20);c.bezierCurveTo(50,-22,60,6,44,18);c.bezierCurveTo(46,44,18,40,0,46);c.fill();c.restore()}
let CK=['#fffffff0','#ffffff99','#ffffff66'];
function chalk(c,x,y,r,q){c.lineCap='round';for(let k=0;k<3;k++){c.strokeStyle=CK[k];c.lineWidth=[8,4,3][k];c.beginPath();for(let i=0;i<=90;i++){const a=i/90*6.31+k,e=r+(q()-.5)*[3,8,13][k];c[i?'lineTo':'moveTo'](x+Math.cos(a)*e,y+Math.sin(a)*e)}c.stroke()}}
function chalkLine(c,x0,y0,x1,y1,q,w=1){c.lineCap='round';for(let k=0;k<3;k++){c.strokeStyle=CK[k];c.lineWidth=[8,4,3][k]*w;c.beginPath();for(let i=0;i<=24;i++){const j=[2,6,9][k]*w;c[i?'lineTo':'moveTo'](x0+(x1-x0)*i/24+(q()-.5)*j,y0+(y1-y0)*i/24+(q()-.5)*j)}c.stroke()}}
function varrak(c,x,y){c.save();c.translate(x,y);c.rotate(.5);
  const K=(o)=>{c.beginPath();c.moveTo(o,-88+o);c.lineTo(62+o,-14+o);c.lineTo(o,78+o);c.lineTo(-62+o,-14+o);c.closePath()},tail=()=>{c.beginPath();c.moveTo(0,78);c.bezierCurveTo(46,104,-34,120,14,150)};
  c.lineCap=c.lineJoin='round';c.save();c.translate(9,12);c.fillStyle=c.strokeStyle='#3a1c0755';K(0);c.fill();c.lineWidth=7;tail();c.stroke();c.restore();
  c.strokeStyle='#fff';c.lineWidth=5;tail();c.stroke();for(const[u,v,q]of[[16,102,'#ffd12e'],[-4,122,'#1fb0aa'],[14,148,'#ffd12e']]){c.fillStyle=q;c.beginPath();c.moveTo(u,v);c.lineTo(u-17,v-9);c.lineTo(u-15,v+10);c.lineTo(u+15,v-10);c.lineTo(u+17,v+9);c.fill()}
  c.fillStyle='#e8317f';K(0);c.fill();c.fillStyle='#ffffffee';c.beginPath();c.moveTo(0,-88);c.lineTo(62,-14);c.lineTo(0,-14);c.fill();c.beginPath();c.moveTo(0,78);c.lineTo(-62,-14);c.lineTo(0,-14);c.fill();
  c.strokeStyle='#8a5a2b';c.lineWidth=5;c.beginPath();c.moveTo(0,-86);c.lineTo(0,76);c.moveTo(-60,-14);c.lineTo(60,-14);c.stroke();c.restore()}
function shippak(c,x,y){for(const[s,a,o]of[[-1,-.22,-44],[1,.12,40]]){c.save();c.translate(x+o,y+(s>0?10:0));c.rotate(a);const P=()=>{c.beginPath();c.moveTo(-26,-58);c.bezierCurveTo(-34,-92,34,-92,30,-54);c.bezierCurveTo(28,-10,20,0,26,40);c.bezierCurveTo(26,84,-26,84,-26,40);c.bezierCurveTo(-20,0,-24,-20,-26,-58)};c.save();c.translate(13,16);c.fillStyle='#3a1c0755';P();c.fill();c.restore();c.fillStyle='#0f7f86';P();c.fill();c.save();P();c.clip();c.translate(-3,-4);c.fillStyle='#19a9a8';P();c.fill();c.restore();c.strokeStyle='#ffd12e';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(-25,2);c.quadraticCurveTo(-8,-26,2,-50);c.quadraticCurveTo(12,-26,24,2);c.stroke();c.restore()}}
function toppy(c,x,y,r){c.save();c.translate(x,y);shadow(c,r);c.beginPath();c.arc(0,0,r,0,7);c.clip();const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.1);g.addColorStop(0,'#fff');g.addColorStop(1,'#b9c4cc');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.fillStyle='#1c2a33';const P=(u,v,s,a)=>{c.beginPath();for(let i=0;i<5;i++){const q=a+i*1.2566;c.lineTo(u+Math.cos(q)*s,v+Math.sin(q)*s)}c.fill()};P(0,0,r*.34,-1.57);c.strokeStyle='#1c2a33';c.lineWidth=r*.05;for(let i=0;i<5;i++){const q=-1.57+i*1.2566;P(Math.cos(q)*r*.95,Math.sin(q)*r*.95,r*.3,q+3.14);c.beginPath();c.moveTo(Math.cos(q)*r*.34,Math.sin(q)*r*.34);c.lineTo(Math.cos(q)*r*.66,Math.sin(q)*r*.66);c.stroke()}c.restore()}
function crate(c,x,y,a,f){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#1c0d0455';c.fillRect(-66,-50,160,128);c.fillStyle='#7a4a1e';c.fillRect(-80,-64,160,128);c.fillStyle='#3d220b';c.fillRect(-68,-52,136,104);for(let i=0;i<12;i++){const u=-51+(i%4)*34,v=-34+Math.floor(i/4)*34,g=c.createRadialGradient(u-6,v-7,2,u,v,18);g.addColorStop(0,f[0]);g.addColorStop(1,f[1]);c.fillStyle=g;c.beginPath();c.arc(u,v,17,0,7);c.fill();c.fillStyle='#ffffff88';c.beginPath();c.arc(u-6,v-7,3,0,7);c.fill()}c.fillStyle='#a56a30';for(const v of[-64,52])c.fillRect(-80,v,160,12);c.fillStyle='#c4853f';for(const u of[-80,68])c.fillRect(u,-64,12,128);c.restore()}
function kaptar(c,x,y,a,q){c.save();c.translate(x,y);c.rotate(a);const B=()=>{c.beginPath();c.moveTo(0,-58);c.bezierCurveTo(20,-58,18,-34,16,-30);c.bezierCurveTo(48,-14,40,34,16,44);c.lineTo(20,84);c.lineTo(-20,84);c.lineTo(-16,44);c.bezierCurveTo(-40,34,-48,-14,-16,-30);c.bezierCurveTo(-18,-34,-20,-58,0,-58)};c.save();c.translate(10,14);c.fillStyle='#1c0d0455';B();c.fill();c.restore();c.fillStyle=q[0];B();c.fill();c.fillStyle=q[1];for(const s of[1,-1]){c.beginPath();c.moveTo(s*12,-22);c.bezierCurveTo(s*46,-10,s*38,36,s*10,48);c.bezierCurveTo(s*22,14,s*8,0,s*12,-22);c.fill()}c.fillStyle='#ff9a3d';c.beginPath();c.moveTo(-5,-56);c.lineTo(0,-72);c.lineTo(5,-56);c.fill();c.fillStyle='#1c2a33';for(const s of[8,-8]){c.beginPath();c.arc(s,-46,2.6,0,7);c.fill()}c.restore()}
function obstacle(c,map,[x,y,r]){c.save();c.translate(x,y);
  if(map==='m'){c.fillStyle='#1c0d0466';c.fillRect(-r+9,-r+11,2*r,2*r);c.fillStyle='#c94a12';c.beginPath();c.roundRect(-r,-r,2*r,2*r,7);c.fill();[['#ff7a2e',.82],['#fff',.62],['#ff7a2e',.42],['#ffb27d',.17]].forEach(([q,k])=>{c.fillStyle=q;c.beginPath();c.arc(-r*.06*(1-k)*4,-r*.06*(1-k)*4,r*k,0,7);c.fill()})}
  else if(map==='b'){shadow(c,r,1.05);c.beginPath();c.arc(0,0,r,0,7);c.save();c.clip();const g=c.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.05);g.addColorStop(0,'#9fe06a');g.addColorStop(1,'#2c7d31');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.strokeStyle='#174f22';c.lineWidth=r*.13;c.lineJoin='round';for(let i=0;i<9;i++){const a=i*.698;c.beginPath();for(let k=1;k<7;k++){const d=r*k/5.6,e=a+(k&1?.09:-.09);c[k>1?'lineTo':'moveTo'](Math.cos(e)*d,Math.sin(e)*d)}c.stroke()}c.restore();c.strokeStyle='#8a6a2b';c.lineWidth=r*.13;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.05,-r*.2,r*.22,-r*.24);c.stroke();c.fillStyle='#ffffff66';c.beginPath();c.ellipse(-r*.4,-r*.45,r*.24,r*.12,-.7,0,7);c.fill()}
  else{shadow(c,r,1.1);let g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#e8edf0');g.addColorStop(1,'#6b7a84');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#10181d');g.addColorStop(1,'#4c5a63');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.68,0,7);c.fill()}
  c.restore()}
/* do‘kondagi maydonlar: faqat yer ko‘rinishi. To‘siqlar va chiziqlar o‘rnida qoladi */
const FD={
  'f-qor'(c,q,wash){wash('#ffffff','#e3f0f8','#b3cfe0');for(let i=0;i<30;i++){const x=q()*W,y=q()*H,r=70+q()*150,g=c.createRadialGradient(x-r*.2,y-r*.3,0,x,y,r);g.addColorStop(0,'#ffffffcc');g.addColorStop(.7,'#ffffff33');g.addColorStop(1,'#8fb8d022');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.6,q()*3,0,7);c.fill()}
    c.fillStyle='#7fa9c255';for(let k=0;k<2;k++)for(let i=0;i<9;i++){const x=k?930-i*8:60+i*14,y=k?120+i*66:760+i*36;c.beginPath();c.ellipse(x+(i&1?16:-16),y,9,15,k?.1:-.3,0,7);c.fill()}for(let i=0;i<150;i++){c.fillStyle=i%3?'#ffffff':'#9fd0ec88';c.beginPath();c.arc(q()*W,q()*H,1.5+q()*3,0,7);c.fill()}},
  'f-gilam'(c,q){let g=c.createRadialGradient(500,480,80,500,560,860);g.addColorStop(0,'#a3202f');g.addColorStop(1,'#6d0f1f');c.fillStyle=g;c.fillRect(0,0,W,H);
    const fr=(m,w,q)=>{c.strokeStyle=q;c.lineWidth=w;c.strokeRect(m,m,W-2*m,H-2*m)};fr(14,28,'#3b0a14');fr(42,14,'#e0b46a');fr(74,46,'#16305c');fr(104,8,'#e0b46a');fr(116,6,'#3b0a14');
    const D=(x,y,z,q)=>{c.fillStyle=q;c.beginPath();c.moveTo(x,y-z);c.lineTo(x+z*.7,y);c.lineTo(x,y+z);c.lineTo(x-z*.7,y);c.fill()};for(let i=0;i<14;i++)for(const y of[74,H-74]){D(74+i*65.5,y,19,'#e0b46a');D(74+i*65.5,y,9,'#a3202f')}for(let i=1;i<15;i++)for(const x of[74,W-74]){D(x,74+i*64.8,19,'#e0b46a');D(x,74+i*64.8,9,'#a3202f')}
    c.save();c.beginPath();c.rect(120,120,W-240,H-240);c.clip();for(let j=0;j<6;j++)for(let i=0;i<5;i++){const x=(i+(j&1?.5:0))*200+100,y=j*180+120;c.globalAlpha=.55;D(x,y,82,'#7a1322');D(x,y,60,'#17305a');D(x,y,38,'#8f1b2b');D(x,y,17,'#c99a55');c.globalAlpha=.4;for(const[u,v]of[[-46,-56],[46,-56],[-46,56],[46,56]])D(x+u,y+v,12,'#c99a55')}c.restore();
    c.globalAlpha=1;c.lineWidth=1;for(let y=0;y<H;y+=5){c.strokeStyle=y%10?'#00000016':'#ffffff0c';c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}},
  'f-maysa'(c,q){for(let i=0;i<10;i++){c.fillStyle=i&1?'#3b9a45':'#2f8439';c.fillRect(0,i*112,W,112)}const g=c.createRadialGradient(400,380,100,500,560,820);g.addColorStop(0,'#c9ff9a30');g.addColorStop(1,'#04220a66');c.fillStyle=g;c.fillRect(0,0,W,H);c.lineCap='round';c.lineWidth=2;for(let i=0;i<900;i++){const x=q()*W,y=q()*H;c.strokeStyle=q()<.5?'#c7f59a30':'#0b3a1438';c.beginPath();c.moveTo(x,y);c.lineTo(x+(q()-.5)*7,y-7-q()*7);c.stroke()}
    c.strokeStyle='#ffffff8c';c.lineWidth=9;c.strokeRect(28,28,W-56,H-56);c.beginPath();c.moveTo(28,CY);c.lineTo(W-28,CY);c.stroke();for(const[x,y,a]of[[28,28,0],[W-28,28,1.57],[W-28,H-28,3.14],[28,H-28,4.71]]){c.beginPath();c.arc(x,y,56,a,a+1.57);c.stroke()}},
  'f-koshin'(c,q){let g=c.createRadialGradient(420,380,80,500,560,880);g.addColorStop(0,'#1f86ad');g.addColorStop(1,'#0a3f66');c.fillStyle=g;c.fillRect(0,0,W,H);const z=125;for(let j=0;j<10;j++)for(let i=0;i<9;i++){const x=i*z,y=j*z;c.save();c.translate(x,y);c.globalAlpha=.42;c.fillStyle=(i+j)&1?'#0e6a94':'#17769c';c.fillRect(-z/2+2,-z/2+2,z-4,z-4);c.fillStyle='#37c3c4';for(let k=0;k<2;k++){c.rotate(Math.PI/4);c.fillRect(-32,-32,64,64)}c.fillStyle='#0b4a73';c.beginPath();c.arc(0,0,25,0,7);c.fill();c.fillStyle='#f0c75a';for(let k=0;k<8;k++){c.rotate(Math.PI/4);c.beginPath();c.ellipse(0,-14,4.5,9,0,0,7);c.fill()}c.fillStyle='#eafcff';c.beginPath();c.arc(0,0,5,0,7);c.fill();c.globalAlpha=.55;c.fillStyle='#eafcff';c.translate(z/2,z/2);c.rotate(Math.PI/4);c.fillRect(-10,-10,20,20);c.restore()}
    c.strokeStyle='#052b47aa';c.lineWidth=3;c.beginPath();for(let i=0;i<10;i++){c.moveTo(i*z-z/2,0);c.lineTo(i*z-z/2,H);c.moveTo(0,i*z-z/2);c.lineTo(W,i*z-z/2)}c.stroke()}};
function ground(c,mode,map='h',fd=''){
  const q=rng(7);let g;CK=fd==='f-qor'?['#1f6fa8ee','#1f6fa888','#1f6fa855']:['#fffffff0','#ffffff99','#ffffff66'];const wash=(a,b,d)=>{g=c.createRadialGradient(380,360,60,500,520,900);g.addColorStop(0,a);g.addColorStop(.55,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(0,0,W,H)};
  if(FD[fd])FD[fd](c,q,wash);
  else if(map==='h'){wash('#f2c283','#dea05c','#bd7438');
    c.lineWidth=2.5;for(let i=0;i<34;i++){const x=q()*1100-50,y=q()*1250-40,r=130+q()*140,a=q()*.5+3.6;for(let k=0;k<6;k++){c.strokeStyle=k&1?'#fff1d41f':'#8a4a1b1c';c.beginPath();c.arc(x,y,r+k*9,a,a+1.1);c.stroke()}}}
  else if(map==='m'){wash('#8896a1','#6c7a86','#4d5a66');c.strokeStyle='#2c363e55';c.lineWidth=3;for(let i=0;i<7;i++){let x=q()*W,y=q()*H;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++){x+=(q()-.5)*130;y+=q()*70;c.lineTo(x,y)}c.stroke()}}
  else if(map==='b'){wash('#b89a7c','#9a7b60','#74583f');for(let j=0;j<13;j++)for(let i=-1;i<9;i++){const x=i*130+(j&1?65:0),y=j*90;c.fillStyle=q()<.5?'#ffffff12':'#00000014';c.fillRect(x+2,y+2,126,86);c.strokeStyle='#4a321f66';c.lineWidth=4;c.strokeRect(x,y,130,90)}}
  else{wash('#a98fc4','#7a68a6','#4b4080');for(let i=0;i<17;i++){g=c.createLinearGradient(i*62,0,i*62+62,0);g.addColorStop(0,'#1d153c55');g.addColorStop(.35,'#ffffff1c');g.addColorStop(1,'#1d153c10');c.fillStyle=g;c.fillRect(i*62,0,62,H)}c.fillStyle='#1d153c50';for(const y of[330,700,1040])c.fillRect(0,y,W,8);g=c.createLinearGradient(0,0,W,300);g.addColorStop(0,'#ff9d5c55');g.addColorStop(1,'#ff9d5c00');c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(!FD[fd])for(let i=0;i<(map==='t'?160:520);i++){c.fillStyle=q()<.5?'#2a140640':'#fff4e040';c.beginPath();c.arc(q()*W,q()*H,1+q()*2.6,0,7);c.fill()}
  if(map==='h'&&!FD[fd])for(let i=0;i<26;i++){const x=q()*W,y=q()*H,r=4+q()*6;if((x-CX)**2+(y-CY)**2<390**2)continue;c.fillStyle='#6b371355';c.beginPath();c.ellipse(x+3,y+4,r*1.1,r*.8,0,0,7);c.fill();c.fillStyle=['#cbb69c','#a98d72','#e4d6c2'][i%3];c.beginPath();c.ellipse(x,y,r,r*.75,i,0,7);c.fill()}
  if(mode==='d')chalk(c,CX,CY,R,q);
  if(mode==='o'){for(const s of[-1,1]){chalkLine(c,CX-LX,CY+s*LN,CX+LX,CY+s*LN,q);chalkLine(c,CX+s*LX,CY-LN,CX+s*LX,CY+LN,q)}}
  if(mode==='c'){const dk=fd==='f-qor'?['#33566e','#7fa8c0','#ffffff']:fd==='f-maysa'?['#17321a','#275a2c','#8fd07c']:fd==='f-koshin'?['#062a44','#0c4a70','#7fdfe0']:fd==='f-gilam'?['#2a0710','#4d0d19','#e0b46a']:map==='h'?['#5a2b0d','#8a4c1f','#f5cd93']:map==='m'?['#1d262d','#39454e','#a9b6bf']:map==='b'?['#33200f','#5c4029','#d3b594']:['#191234','#3a2f66','#c3b1e0'];
    HO.forEach(([x,y],i)=>{g=c.createRadialGradient(x,y,HR*.4,x,y,HR*1.7);g.addColorStop(0,dk[0]);g.addColorStop(.5,dk[1]);g.addColorStop(.62,dk[2]);g.addColorStop(1,dk[2]+'00');c.fillStyle=g;c.beginPath();c.arc(x,y,HR*1.7,0,7);c.fill();
      g=c.createRadialGradient(x+14,y+16,4,x,y,HR);g.addColorStop(0,dk[0]);g.addColorStop(1,'#0e0703');c.fillStyle=g;c.beginPath();c.arc(x,y,HR,0,7);c.fill();
      c.strokeStyle='#ffe3b480';c.lineWidth=5;c.beginPath();c.arc(x,y,HR-1,.2,2.2);c.stroke();
      c.font='900 64px Unbounded,Rubik,sans-serif';c.textAlign='center';c.fillStyle=fd==='f-qor'?'#1f6fa8':'#fffffff2';c.fillText('+'+VAL[i],x+(i===1?-118:118),y+23)})}
  c.setLineDash([2,16]);c.lineWidth=7;c.lineCap='round';c.strokeStyle=fd==='f-qor'?'#1f6fa8b0':'#ffffffb0';c.beginPath();c.arc(CX,CY,LINE,Math.PI*.234,Math.PI*.766);c.stroke();c.setLineDash([]);
  if(map==='t'){c.save();c.translate(mode==='c'?810:850,mode==='c'?840:930);c.rotate(.29);chalkLine(c,-60,0,50,0,q,.8);chalkLine(c,50,0,18,-24,q,.8);chalkLine(c,50,0,18,24,q,.8);c.restore()}
  if(mode!=='c'){
    if(map==='h'){varrak(c,120,990);shippak(c,888,1010)}
    if(map==='m'){c.save();c.translate(60,1090);c.rotate(-.2);for(let i=0;i<4;i++){const y=-60*i-60;if(i===2){for(const x of[-30,30])chalkLine(c,x,y,x+60,y,q,.5),chalkLine(c,x,y+60,x,y,q,.5);chalkLine(c,90,y+60,90,y,q,.5);chalkLine(c,-30,y+60,90,y+60,q,.5)}else{chalkLine(c,0,y,60,y,q,.5);chalkLine(c,0,y+60,0,y,q,.5);chalkLine(c,60,y+60,60,y,q,.5)}}c.restore();toppy(c,890,1015,62)}
    if(map==='b'){crate(c,112,1030,-.12,['#ff8a70','#a80f2a']);crate(c,892,1030,.1,['#ffd98a','#e08a10'])}
    if(map==='t'){kaptar(c,110,1000,.5,['#f3f1f7','#c9c2dd']);kaptar(c,215,1050,-.4,['#8f98ab','#5d667c'])}
  }else{
    const pal=map==='m'?['#d9e0e4','#c3ccd2','#eef2f4']:map==='b'?['#7a4a1e','#8b5826','#6a3f18']:map==='t'?['#8d4a5a','#9b566a','#7d3f50']:['#c8552d','#b7482a','#d5673a'];
    const br=(x,y,w,h,i)=>{c.fillStyle='#2a1206';c.fillRect(x,y,w,h);c.fillStyle=pal[i%3];c.fillRect(x+2,y+2,w-4,h-4);c.fillStyle='#ffffff26';c.fillRect(x+2,y+2,w-4,6)};
    for(const[a,b,e,f]of[[44,0,44+ZN+30,0],[W-44,0,W-74-ZN,0],[0,44,0,44+ZN+30],[0,H-44,0,H-74-ZN]]){g=c.createLinearGradient(a,b,e,f);g.addColorStop(0,'#2a120688');g.addColorStop(1,'#2a120600');c.fillStyle=g;c.fillRect(44,44,W-88,H-88)}
    for(let i=0;i<10;i++){br(i*100,0,100,44,i);br(i*100,H-44,100,44,i+1)}for(let i=0;i<10;i++){br(0,44+i*103.2,44,103.2,i+2);br(W-44,44+i*103.2,44,103.2,i)}}
  for(const o of MAPS[map].ob[mode])obstacle(c,map,o);
  if(map==='h'&&(!fd||fd==='f-qor')){c.fillStyle='#123f4b38';for(const l of[[40,60,1.5,.4],[150,20,1.3,1.2],[70,190,1.2,-.5],[215,110,1,2.2],[290,30,1.1,.1],[20,320,1,.9],[960,40,1.5,-.6],[860,20,1.2,.7],[950,180,1.3,1.6],[800,110,.9,-1.2],[985,320,1.1,.2],[900,265,.8,2.6]])leaf(c,...l);
    c.strokeStyle='#123f4b38';c.lineWidth=7;c.beginPath();c.moveTo(-10,120);c.quadraticCurveTo(160,60,360,-10);c.moveTo(1010,120);c.quadraticCurveTo(900,90,720,-10);c.stroke()}}
/* ---------- qahramonlar ---------- */
function face(c,z,f){const[bg,skin,hair,hat,x]=f;c.save();c.scale(z/100,z/100);c.beginPath();c.arc(50,50,50,0,7);c.clip();c.fillStyle=bg;c.fillRect(0,0,100,100);
  const E=(x,y,a,b,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y,a,b,0,0,7);c.fill()};
  if(hat==='g'){E(50,56,31,36,hair);c.fillStyle=hair;c.fillRect(19,56,14,40);c.fillRect(67,56,14,40)}
  if(hat==='s')E(50,54,35,39,x);
  E(50,103,34,22,x);E(50,84,9,12,skin);E(50,56,24,27,skin);E(26,58,5,7,skin);E(74,58,5,7,skin);
  if(hat==='g'){c.fillStyle=hair;c.beginPath();c.moveTo(25,52);c.bezierCurveTo(24,18,76,18,75,52);c.bezierCurveTo(66,40,54,36,46,36);c.bezierCurveTo(38,38,30,42,25,52);c.fill()}
  else if(hat==='s'){c.fillStyle=x;c.beginPath();c.moveTo(22,56);c.bezierCurveTo(20,14,80,14,78,56);c.bezierCurveTo(70,38,60,34,50,34);c.bezierCurveTo(40,34,30,38,22,56);c.fill();c.fillStyle='#ffffffaa';for(const p of[[34,30],[50,24],[66,30]])E(p[0],p[1],3,3,'#ffffffaa')}
  else{c.fillStyle=hair;c.beginPath();c.moveTo(25,54);c.bezierCurveTo(20,16,80,16,75,54);c.bezierCurveTo(72,42,66,38,50,38);c.bezierCurveTo(34,38,28,42,25,54);c.fill();
    if(hat==='d'){c.fillStyle='#12181c';c.beginPath();c.moveTo(27,38);c.lineTo(31,15);c.quadraticCurveTo(50,8,69,15);c.lineTo(73,38);c.quadraticCurveTo(50,30,27,38);c.fill();c.strokeStyle='#fff';c.lineWidth=2.4;c.beginPath();for(const u of[38,50,62]){c.moveTo(u-4,28);c.quadraticCurveTo(u-3,17,u+4,19)}c.stroke();c.lineWidth=1.6;c.beginPath();c.moveTo(28,35);c.quadraticCurveTo(50,27,72,35);c.stroke()}
    if(hat==='k'){c.fillStyle=x;c.beginPath();c.moveTo(24,40);c.bezierCurveTo(24,12,76,12,76,40);c.fill();E(58,40,28,6,x);c.fillStyle='#00000022';c.fillRect(30,38,56,4)}}
  E(41,56,3.2,4.2,'#1c2a33');E(59,56,3.2,4.2,'#1c2a33');E(42,54.5,1.1,1.3,'#fff');E(60,54.5,1.1,1.3,'#fff');
  c.strokeStyle='#1c2a33';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.moveTo(36,48);c.quadraticCurveTo(41,45,45,48);c.moveTo(55,48);c.quadraticCurveTo(59,45,64,48);c.stroke();
  if(f[5]==='m'){c.fillStyle=hair;c.beginPath();c.moveTo(50,66);c.bezierCurveTo(40,62,34,68,33,72);c.bezierCurveTo(42,74,46,72,50,70);c.bezierCurveTo(54,72,58,74,67,72);c.bezierCurveTo(66,68,60,62,50,66);c.fill()}
  if(f[5]==='z'){c.strokeStyle='#1c2a33';c.lineWidth=2;c.beginPath();c.arc(41,56,8,0,7);c.moveTo(67,56);c.arc(59,56,8,0,7);c.moveTo(49,56);c.lineTo(51,56);c.stroke()}
  c.strokeStyle='#8a2f22';c.lineWidth=2.6;c.beginPath();c.moveTo(42,73);c.quadraticCurveTo(50,80,58,73);c.stroke();E(35,66,4,2.6,'#ff7a5a44');E(65,66,4,2.6,'#ff7a5a44');c.restore()}
/* ---------- do‘kon rasmlari: 0..1 oralig‘idagi vaqt p bo‘yicha takrorlanadigan ko‘rinish ---------- */
const skOf=id=>SK.find(s=>s.p===id);
const fieldPic={};function fieldImg(id){if(!fieldPic[id]){const e=document.createElement('canvas');e.width=500;e.height=560;const x=e.getContext('2d');x.scale(.5,.5);ground(x,'d','h',id);fieldPic[id]=e}return fieldPic[id]}
/* bitta narsa: markazi x,y, yarim o‘lchami z */
function goodPic(c,id,x,y,z,p=.35){const k=GOODS[id].k;c.save();
  if(k==='m')marble(c,x,y,z*.78,skOf(id),.35+p*6.283,.55);
  else if(k==='f'){c.translate(x,y);c.rotate(-.07);c.fillStyle='#07262d';c.beginPath();c.roundRect(-z*.95,-z*.95,z*1.9,z*1.9,z*.26);c.fill();c.beginPath();c.roundRect(-z*.87,-z*.87,z*1.74,z*1.74,z*.2);c.clip();const i=fieldImg(id);c.drawImage(i,60,40,380,380,-z*.87,-z*.87,z*1.74,z*1.74);for(const[u,v,q]of[[-.3,-.05,0],[.22,-.28,3],[.12,.3,1]])marble(c,z*u,z*v,z*.17,TG[q],.6,q)}
  else if(k==='i'){c.beginPath();c.rect(x-z*1.05,y-z*1.05,z*2.1,z*2.1);c.clip();const r=z*.38,X=q=>[x-z*.88+q*z*1.36,y+z*.42-q*z*.72-Math.sin(q*3.1)*z*.12];for(let i=0;i<13;i++){const q=i/13;spark(c,id,...X(q),1-q*.98,i+Math.floor(p*13),r)}marble(c,...X(1),r,SK[0],p*9,-.5)}
  else{c.beginPath();c.rect(x-z*1.05,y-z*1.05,z*2.1,z*2.1);c.clip();c.translate(x,y+(id==='e-chaqmoq'?z*.6:id==='e-salyut'?z*.28:0));c.scale(z/170,z/170);boom(c,id,0,0,.1+p*.85);if(p<.62)marble(c,0,0,44,TG[1],p*5,.4)}
  c.restore()}
function setPic(c,id,x,y,z,p=.35){const l=SETS[id].it,n=l.length,S=n===4?[[-.52,-.48,.5],[.52,-.48,.5],[-.52,.52,.5],[.52,.52,.5]]:[[-.46,-.46,.55],[.5,-.3,.5],[0,.52,.54]];l.forEach((q,i)=>goodPic(c,q,x+S[i][0]*z,y+S[i][1]*z,z*S[i][2],p))}
