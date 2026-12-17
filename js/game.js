{
const COLS=8,ROWS=9,D4=[[1,0],[-1,0],[0,1],[0,-1]];
const $=id=>document.getElementById(id);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,RM?Math.min(ms,40):ms));
const BN={hammer:'Ciocan',rake:'Greblă',glove:'Mănușă',rocket:'Rachetă',bomb:'Bombă',rainbow:'Curcubeu'};
const BD={hammer:'Sparge o singură piesă sau lovește o ladă.',rake:'Curăță un rând întreg.',glove:'Schimbă două piese vecine fără să consumi o mutare.'};

/* ---------- salvare ---------- */
const DEF={lvl:1,stars:0,coins:500,b:{hammer:3,rake:2,glove:2,rocket:2,bomb:2,rainbow:1},done:[],snd:1,intro:0,codes:[],daily:''};
let SV;
try{SV=Object.assign(JSON.parse(JSON.stringify(DEF)),JSON.parse(localStorage.getItem('livada-v1')||'{}'));SV.b=Object.assign({},DEF.b,SV.b)}catch(e){SV=JSON.parse(JSON.stringify(DEF))}
const save=()=>{try{localStorage.setItem('livada-v1',JSON.stringify(SV))}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};

/* ---------- sunet ---------- */
let AC=null;
function au(){if(!SV.snd)return null;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){AC=null}return AC}
function tone(f,d=.1,type='sine',v=.07,f2){const a=au();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}catch(e){}}
const sfx={
 pop:n=>tone(520+n*90,.12,'triangle',.08,800+n*90),
 swap:()=>tone(380,.08,'sine',.05,460),
 bad:()=>tone(220,.15,'square',.03,180),
 rocket:()=>tone(300,.35,'sawtooth',.04,1400),
 bomb:()=>tone(120,.4,'triangle',.12,40),
 rainbow:()=>{[660,880,1100,1320].forEach((f,i)=>setTimeout(()=>tone(f,.15,'sine',.06),i*60))},
 crate:()=>tone(160,.12,'square',.05,90),
 win:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.08),i*120))},
 coin:()=>tone(1200,.08,'sine',.05,1600)
};

/* ---------- desene ---------- */
function mk(sz,fn){const c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d');g.scale(sz/100,sz/100);fn(g);return c}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function shade(g,on){if(on){g.shadowColor='rgba(0,0,0,.35)';g.shadowOffsetY=4;g.shadowBlur=4}else{g.shadowColor='transparent';g.shadowOffsetY=0;g.shadowBlur=0}}
function rad(g,x,y,r,a,b,c){const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,a);gr.addColorStop(.55,b);gr.addColorStop(1,c);return gr}
function hl(g,x,y,rx,ry,rot){g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x,y,rx,ry,rot,0,7);g.fill()}
const PIECE=[
 g=>{ // măr
  shade(g,1);g.fillStyle=rad(g,50,58,42,'#ff9a80','#ec2a2a','#a10d16');
  g.beginPath();g.moveTo(50,30);g.bezierCurveTo(30,14,6,26,9,54);g.bezierCurveTo(12,80,32,94,50,87);g.bezierCurveTo(68,94,88,80,91,54);g.bezierCurveTo(94,26,70,14,50,30);g.fill();shade(g,0);
  g.strokeStyle='#6b3b12';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(50,32);g.quadraticCurveTo(49,18,55,9);g.stroke();
  g.fillStyle='#4cc02c';g.beginPath();g.ellipse(66,17,13,6,-.5,0,7);g.fill();hl(g,30,44,7,13,-.4)},
 g=>{ // pară
  shade(g,1);g.fillStyle=rad(g,50,64,40,'#fff6b0','#ffcb2a','#d68a00');
  g.beginPath();g.moveTo(50,14);g.bezierCurveTo(39,14,37,30,34,40);g.bezierCurveTo(14,52,14,92,50,92);g.bezierCurveTo(86,92,86,52,66,40);g.bezierCurveTo(63,30,61,14,50,14);g.fill();shade(g,0);
  g.strokeStyle='#6b3b12';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(50,16);g.lineTo(54,4);g.stroke();
  g.fillStyle='#4cc02c';g.beginPath();g.ellipse(62,10,9,4.5,-.3,0,7);g.fill();hl(g,36,60,6,12,.3)},
 g=>{ // struguri
  const B=[[38,34],[62,34],[26,54],[50,54],[74,54],[38,73],[62,73],[50,89]];shade(g,1);
  for(const[x,y]of B){g.fillStyle=rad(g,x,y,14,'#e3b4ff','#9a3fe0','#5a1a9a');g.beginPath();g.arc(x,y,13.5,0,7);g.fill()}shade(g,0);
  for(const[x,y]of B)hl(g,x-4,y-5,3,4.5,-.5);
  g.fillStyle='#4cc02c';g.beginPath();g.ellipse(50,16,16,7,-.2,0,7);g.fill();g.strokeStyle='#6b3b12';g.lineWidth=4;g.beginPath();g.moveTo(50,22);g.lineTo(52,8);g.stroke()},
 g=>{ // frunză
  shade(g,1);g.fillStyle=rad(g,50,50,46,'#c6ff7a','#46c42a','#1e7a12');
  g.beginPath();g.moveTo(50,6);g.bezierCurveTo(88,24,92,66,50,94);g.bezierCurveTo(8,66,12,24,50,6);g.fill();shade(g,0);
  g.strokeStyle='#1e7a12';g.lineWidth=3.5;g.lineCap='round';g.beginPath();g.moveTo(50,14);g.lineTo(50,88);
  for(let i=0;i<4;i++){const y=30+i*14;g.moveTo(50,y+8);g.lineTo(32+i*2,y);g.moveTo(50,y+8);g.lineTo(68-i*2,y)}g.stroke();hl(g,36,34,5,11,.4)},
 g=>{ // floare albastră
  shade(g,1);for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2,x=50+Math.cos(a)*24,y=52+Math.sin(a)*24;g.fillStyle=rad(g,x,y,20,'#bfe4ff','#3a8cf5','#1747b8');g.beginPath();g.arc(x,y,19,0,7);g.fill()}shade(g,0);
  g.fillStyle=rad(g,50,52,14,'#fff7a0','#ffcc22','#d08a00');g.beginPath();g.arc(50,52,13,0,7);g.fill();hl(g,32,34,5,8,-.6)}
];
const COLR=['#ff4a3a','#ffcc2a','#b25cff','#55d02e','#3a8cf5'];
function drawRocket(g){shade(g,1);
 g.fillStyle='#e2302a';g.beginPath();g.moveTo(24,36);g.lineTo(10,26);g.lineTo(14,46);g.closePath();g.moveTo(24,64);g.lineTo(10,74);g.lineTo(14,54);g.closePath();g.fill();
 const gr=g.createLinearGradient(0,32,0,68);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#c9d2e0');g.fillStyle=gr;rr(g,18,33,52,34,14);g.fill();shade(g,0);
 g.fillStyle='#e2302a';g.beginPath();g.moveTo(66,33);g.quadraticCurveTo(94,40,95,50);g.quadraticCurveTo(94,60,66,67);g.closePath();g.fill();
 g.fillRect(36,33,9,34);g.fillStyle='#3a8cf5';g.beginPath();g.arc(56,50,7,0,7);g.fill();g.fillStyle='#ffd02c';g.beginPath();g.moveTo(18,42);g.lineTo(3,50);g.lineTo(18,58);g.fill()}
const SPEC={
 rh:g=>drawRocket(g),
 rv:g=>{g.translate(50,50);g.rotate(-Math.PI/2);g.translate(-50,-50);drawRocket(g)},
 bomb:g=>{shade(g,1);g.fillStyle=rad(g,50,58,34,'#8a91a3','#3a3f4d','#14161c');g.beginPath();g.arc(50,58,32,0,7);g.fill();shade(g,0);
  g.strokeStyle='#ffc72c';g.lineWidth=7;g.beginPath();g.ellipse(50,58,32,10,-.35,0,7);g.stroke();
  g.strokeStyle='#8a5a2a';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(56,28);g.quadraticCurveTo(62,12,76,14);g.stroke();
  g.fillStyle='#ffe14a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?4:10;g.lineTo(78+Math.cos(a)*r,13+Math.sin(a)*r)}g.fill();hl(g,38,46,6,9,-.5)},
 rainbow:g=>{shade(g,1);const c=['#ff3b30','#ff9500','#ffd60a','#34c759','#0a84ff','#af52de','#ff3b30'];
  for(let i=0;i<6;i++){g.fillStyle=c[i];g.beginPath();g.moveTo(50,50);g.arc(50,50,33,i*Math.PI/3,(i+1)*Math.PI/3+.02);g.fill()}shade(g,0);
  const w=g.createRadialGradient(42,40,2,50,50,33);w.addColorStop(0,'rgba(255,255,255,.95)');w.addColorStop(.5,'rgba(255,255,255,.25)');w.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=w;g.beginPath();g.arc(50,50,33,0,7);g.fill();
  g.strokeStyle='#2a2f3a';g.lineWidth=11;g.beginPath();g.arc(50,50,38,0,7);g.stroke();g.strokeStyle='#ffc72c';g.lineWidth=6;g.beginPath();g.arc(50,50,38,0,7);g.stroke();
  for(let i=0;i<3;i++){const a=i*Math.PI*2/3-Math.PI/2;g.fillStyle='#ffc72c';g.beginPath();g.arc(50+Math.cos(a)*38,50+Math.sin(a)*38,8,0,7);g.fill()}}
};
function drawCrate(g,hp){shade(g,1);g.fillStyle=hp>1?'#b0682a':'#e09a48';rr(g,6,6,88,88,10);g.fill();shade(g,0);
 g.strokeStyle=hp>1?'#6b3a12':'#8a4f1d';g.lineWidth=5;rr(g,8,8,84,84,9);g.stroke();
 g.lineWidth=3;g.beginPath();g.moveTo(10,36);g.lineTo(90,36);g.moveTo(10,64);g.lineTo(90,64);g.stroke();
 g.fillStyle='rgba(255,255,255,.25)';g.fillRect(14,13,72,6);
 if(hp>1){g.strokeStyle='#6b3a12';g.lineWidth=9;g.beginPath();g.moveTo(16,16);g.lineTo(84,84);g.stroke();g.fillStyle='#a9b3c0';
  for(const[x,y]of[[8,8],[74,8],[8,74],[74,74]]){rr(g,x,y,18,18,4);g.fill()}g.fillStyle='#5a6370';for(const[x,y]of[[17,17],[83,17],[17,83],[83,83]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}}
 else{g.fillStyle='#8a4f1d';for(const[x,y]of[[16,22],[84,22],[16,50],[84,50],[16,78],[84,78]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}}}
function drawChain(g){g.lineCap='round';
 for(const d of[1,-1])for(let i=0;i<6;i++){const t=i/5,x=10+t*80,y=d>0?10+t*80:90-t*80;g.save();g.translate(x,y);g.rotate(d*Math.PI/4+(i%2?Math.PI/2:0));
  g.strokeStyle='#6b4a00';g.lineWidth=9;g.beginPath();g.ellipse(0,0,10,6,0,0,7);g.stroke();g.strokeStyle='#ffcf3a';g.lineWidth=5;g.stroke();g.restore()}}
function drawWeed(g,hp){g.lineCap='round';const n=hp>1?14:9;g.fillStyle=hp>1?'rgba(60,110,20,.55)':'rgba(110,170,40,.45)';rr(g,2,2,96,96,14);g.fill();
 for(let i=0;i<n;i++){const x=10+((i*37)%80),y=30+((i*53)%62);g.strokeStyle=hp>1?(i%2?'#2f6a10':'#3f8a18'):(i%2?'#5aa82a':'#7cc63a');g.lineWidth=5;
  g.beginPath();g.moveTo(x,y+12);g.quadraticCurveTo(x-6,y,x-10,y-14);g.moveTo(x,y+12);g.quadraticCurveTo(x+2,y-4,x+3,y-18);g.moveTo(x,y+12);g.quadraticCurveTo(x+6,y,x+12,y-10);g.stroke()}}
const TOOL={
 hammer:g=>{shade(g,1);g.save();g.translate(50,50);g.rotate(-.7);g.fillStyle='#d98a3a';rr(g,-7,-10,14,58,6);g.fill();g.fillStyle='#8a95a6';rr(g,-28,-34,56,26,7);g.fill();g.fillStyle='#c3ccd8';rr(g,-28,-34,56,9,5);g.fill();g.fillStyle='#ff5a4a';rr(g,-8,-36,16,30,4);g.fill();g.restore();shade(g,0)},
 rake:g=>{shade(g,1);g.save();g.translate(50,50);g.rotate(.5);g.fillStyle='#d98a3a';rr(g,-5,-10,10,58,5);g.fill();g.fillStyle='#3a8cf5';rr(g,-32,-22,64,14,6);g.fill();g.fillStyle='#8a95a6';for(let i=0;i<6;i++){rr(g,-30+i*11.5,-44,6,24,3);g.fill()}g.restore();shade(g,0)},
 glove:g=>{shade(g,1);g.fillStyle=rad(g,50,55,44,'#ffe08a','#ffb020','#d67a00');rr(g,26,40,48,46,16);g.fill();
  for(let i=0;i<4;i++){rr(g,28+i*12,12+(i===0||i===3?8:0),11,40,6);g.fill()}g.save();g.translate(28,62);g.rotate(-.9);rr(g,-6,-24,12,32,6);g.fill();g.restore();shade(g,0);
  g.fillStyle='#e2302a';rr(g,24,80,52,14,5);g.fill()},
 rocket:g=>drawRocket(g),bomb:g=>SPEC.bomb(g),rainbow:g=>SPEC.rainbow(g),
 star:g=>{shade(g,1);g.fillStyle=rad(g,50,50,44,'#fff6a0','#ffd02c','#d08a00');g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?20:44;g.lineTo(50+Math.cos(a)*r,54+Math.sin(a)*r)}g.closePath();g.fill();shade(g,0);g.strokeStyle='#b37400';g.lineWidth=4;g.stroke()},
 coin:g=>{shade(g,1);g.fillStyle=rad(g,50,50,40,'#fff0a0','#ffc72c','#c98a00');g.beginPath();g.arc(50,50,40,0,7);g.fill();shade(g,0);g.strokeStyle='#b37400';g.lineWidth=5;g.beginPath();g.arc(50,50,28,0,7);g.stroke()}
};
const ICONS={};
function icon(k){if(ICONS[k])return ICONS[k];let f;
 if(/^c\d$/.test(k))f=PIECE[+k.slice(1)];else if(k==='crate')f=g=>drawCrate(g,1);else if(k==='weed')f=g=>{g.fillStyle='#f3e2bd';rr(g,4,4,92,92,14);g.fill();drawWeed(g,2)};else f=TOOL[k];
 return ICONS[k]=mk(120,f).toDataURL()}

/* ---------- niveluri ---------- */
const TPL=[
['xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx'],
['.xxxxxx.','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','.xxxxxx.'],
['xxx..xxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','.xxxxxx.'],
['xxxxxxxx','xxxxxxxx','xxxxxxxx','xxx..xxx','xxx..xxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx'],
['..xxxx..','.xxxxxx.','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','.xxxxxx.','..xxxx..'],
['xxxxxxxx','xxxxxxxx','.xxxxxx.','..xxxx..','..xxxx..','.xxxxxx.','xxxxxxxx','xxxxxxxx','xxxxxxxx'],
['xx.xx.xx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx'],
['xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','xxxxxxxx','.xxxxxx.','..xxxx..','...xx...']];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const Z=()=>Array.from({length:ROWS},()=>Array(COLS).fill(0));
function makeLevel(n,noPrev){
 const R=rng(n*977+31),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
 const mask=TPL[n<=2?0:n<=4?1:ri(0,TPL.length-1)].map(s=>[...s].map(ch=>ch==='x'));
 const DC=[0,-1,1,2,0,1,-1,3,1,2],diff=n<=2?-1:n<=4?0:n<8&&DC[n%10]===3?2:DC[n%10],colors=n<=3?4:5;
 const crate=Z(),weed=Z(),chain=Z();
 const type=n<=2?'color':n===3?'weed':n===4?'crate':diff>=2?'all':['color','weed','crate','mix','all','weed','mix','crate','color','all','mix'][ri(0,10)];
 const sym=(r,c,f)=>{f(r,c);f(r,COLS-1-c)};
 if(type==='weed'||type==='mix'||type==='all'){
  const rows=Math.min(6,ri(2,4)+(n>12?1:0)),st=ri(0,2),hp2=n>10?.35:0;
  for(let r=ROWS-rows;r<ROWS;r++)for(let c=0;c<COLS;c++)if(mask[r][c]&&(st===0||(st===1&&(r+c)%2===0)||(st===2&&c>0&&c<COLS-1)))weed[r][c]=R()<hp2?2:1;
 }
 if(type==='crate'||type==='mix'||type==='all'){
  const cnt=ri(3,5)+(n>10?1:0);
  for(let i=0;i<cnt;i++){const r=ri(3,ROWS-1),c=ri(0,3),hp=n>6&&R()<.4?2:1;sym(r,c,(a,b)=>{if(mask[a][b]){crate[a][b]=hp;weed[a][b]=0}})}
 }
 if(n>=6||type==='all'){const cnt=ri(2,4)+Math.floor(n/10);for(let i=0;i<cnt;i++){const r=ri(2,ROWS-1),c=ri(0,3);sym(r,c,(a,b)=>{if(mask[a][b]&&!crate[a][b])chain[a][b]=1})}}
 let wc=0,wh=0,cc=0,ch=0;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(weed[r][c]){wc++;wh+=weed[r][c]}if(crate[r][c]){cc++;ch+=crate[r][c]}}
 const goals=[];if(wc)goals.push({k:'weed',n:wc});if(cc)goals.push({k:'crate',n:cc});
 const nc=type==='color'?(n===1?2:3):type==='mix'||type==='all'?1:goals.length<2?1:0;
 const pool=[0,1,2,3,4].slice(0,colors);let sum=0;
 for(let i=0;i<nc;i++){const t=pool.splice(ri(0,pool.length-1),1)[0],a=Math.round(((type==='color'?10:7)+Math.min(14,n>>1)+ri(0,4))*(diff<0?.8:1));sum+=a;goals.push({k:'c',t,n:a})}
 let moves=Math.round((9+wh*.3+ch*.8+sum*.2)*({'-1':1.15,0:.9,1:.75,2:.65,3:.55})[diff])+ri(-2,2);
 moves=Math.max(diff>=2?9:11,Math.min(26,moves));if(n<=4)moves+=3;
 if(!noPrev&&n>1){const pm=makeLevel(n-1,1).moves;if(moves===pm)moves+=moves>20?-2:2}
 return{n,mask,crate,weed,chain,colors,goals,moves,diff};
}

/* ---------- stare joc ---------- */
let hintT=0,L,mask,grid,crate,weed,chain,goals,moves,busy=false,mode=null,sel=null,pid=0,lastAct=0,hint=null,shake=0,ended=false;
let dying=[],parts=[],beams=[],rings=[],bolts=[],settleQ=[];
const cv=$('cv'),cx=cv.getContext('2d');
let S=40,PAD=6,DPR=1,SP=null;
const newP=(t,sp=null)=>({id:++pid,t,sp,x:0,y:0,r:0,c:0,v:0,pop:0});
const put=(r,c,p)=>{grid[r][c]=p;if(p){p.r=r;p.c=c}};
const inb=(r,c)=>r>=0&&c>=0&&r<ROWS&&c<COLS;
const movable=(r,c)=>inb(r,c)&&mask[r][c]&&!crate[r][c]&&grid[r][c]&&!chain[r][c];
const colAt=(r,c)=>{if(!inb(r,c)||!mask[r][c]||crate[r][c])return -1;const p=grid[r][c];return p&&p.sp!=='rainbow'?p.t:-1};
const randC=()=>Math.floor(Math.random()*L.colors);

function sizeBoard(){
 const w=$('bwrap').clientWidth-8,h=$('bwrap').clientHeight-8;if(w<=0||h<=0)return;
 S=Math.floor(Math.min(w/(COLS+.3),h/(ROWS+.3)));PAD=Math.round(S*.15);DPR=Math.min(devicePixelRatio||1,2.5);
 const W=COLS*S+PAD*2,H=ROWS*S+PAD*2;cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';
 const z=Math.round(S*DPR);
 SP={p:PIECE.map(f=>mk(z,f)),rh:mk(z,SPEC.rh),rv:mk(z,SPEC.rv),bomb:mk(z,SPEC.bomb),rainbow:mk(z,SPEC.rainbow),
  crate:[0,mk(z,g=>drawCrate(g,1)),mk(z,g=>drawCrate(g,2))],chain:mk(z,drawChain),weed:[0,mk(z,g=>drawWeed(g,1)),mk(z,g=>drawWeed(g,2))]};
}
new ResizeObserver(()=>{if(!$('game').hidden)sizeBoard()}).observe($('bwrap'));
const spr=p=>p.sp?SP[p.sp]:SP.p[p.t];

/* ---------- logică ---------- */
function findMatches(){
 const runs=[];
 for(let r=0;r<ROWS;r++){let c=0;while(c<COLS){const t=colAt(r,c);if(t<0){c++;continue}let e=c;while(e+1<COLS&&colAt(r,e+1)===t)e++;if(e-c>=2){const cs=[];for(let i=c;i<=e;i++)cs.push(r*COLS+i);runs.push({d:'h',cs})}c=e+1}}
 for(let c=0;c<COLS;c++){let r=0;while(r<ROWS){const t=colAt(r,c);if(t<0){r++;continue}let e=r;while(e+1<ROWS&&colAt(e+1,c)===t)e++;if(e-r>=2){const cs=[];for(let i=r;i<=e;i++)cs.push(i*COLS+c);runs.push({d:'v',cs})}r=e+1}}
 const groups=[];
 for(const run of runs){const hit=groups.filter(g=>run.cs.some(k=>g.cells.has(k)));
  const ng={cells:new Set(run.cs),runs:[run]};for(const g of hit){g.cells.forEach(k=>ng.cells.add(k));ng.runs.push(...g.runs);groups.splice(groups.indexOf(g),1)}groups.push(ng)}
 return groups;
}
function specFor(g){let hs=0,vs=0,mx=0;for(const r of g.runs){mx=Math.max(mx,r.cs.length);if(r.d==='h')hs=1;else vs=1}
 if(mx>=5)return'rainbow';if(hs&&vs)return'bomb';if(mx===4)return g.runs.find(r=>r.cs.length===4).d==='h'?'rh':'rv';return null}
function pickCell(g,swapK,sp){
 const ok=k=>{const r=k/COLS|0,c=k%COLS,p=grid[r][c];return p&&!p.sp&&!chain[r][c]};
 const cand=[];if(swapK)for(const k of swapK)if(g.cells.has(k))cand.push(k);
 if(sp==='bomb'){const cnt={};for(const r of g.runs)for(const k of r.cs)cnt[k]=(cnt[k]||0)+1;for(const k in cnt)if(cnt[k]>1)cand.push(+k)}
 const lr=g.runs.reduce((a,b)=>b.cs.length>a.cs.length?b:a);cand.push(lr.cs[lr.cs.length>>1],...g.cells);
 return cand.find(ok);
}
function matchAt(r,c){const t=colAt(r,c);if(t<0)return false;let h=1,v=1;
 for(let i=c-1;colAt(r,i)===t;i--)h++;for(let i=c+1;colAt(r,i)===t;i++)h++;for(let i=r-1;colAt(i,c)===t;i--)v++;for(let i=r+1;colAt(i,c)===t;i++)v++;return h>=3||v>=3}
function rawSwap(a,b){const t=grid[a[0]][a[1]];put(a[0],a[1],grid[b[0]][b[1]]);put(b[0],b[1],t)}
function findMove(){
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(!movable(r,c))continue;if(grid[r][c].sp)return[[r,c]];
  for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(!movable(r2,c2))continue;if(grid[r2][c2].sp)return[[r2,c2]];
   rawSwap([r,c],[r2,c2]);const ok=matchAt(r,c)||matchAt(r2,c2);rawSwap([r,c],[r2,c2]);if(ok)return[[r,c],[r2,c2]]}}
 return null}
function allMoves(){const out=[],sp=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){if(!movable(r,c))continue;if(grid[r][c].sp){sp.push([[r,c]]);continue}
  for(const[dr,dc]of[[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(!movable(r2,c2)||grid[r2][c2].sp)continue;
   rawSwap([r,c],[r2,c2]);const ok=matchAt(r,c)||matchAt(r2,c2);rawSwap([r,c],[r2,c2]);if(ok)out.push([[r,c],[r2,c2]])}}
 return out.length?out:sp}
function pickHint(){const m=allMoves();return m.length?m[Math.random()*m.length|0]:null}
function shuffle(anim){
 const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(movable(r,c)&&!grid[r][c].sp)cells.push([r,c]);
 const ps=cells.map(([r,c])=>grid[r][c]),t0=ps.map(p=>p.t);
 for(let tries=0;tries<300;tries++){
  const a=ps.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
  if(tries>=150)a.forEach(p=>p.t=randC());
  cells.forEach(([r,c],i)=>put(r,c,a[i]));
  if(!findMatches().length&&findMove())break}
 if(!anim)ps.forEach(p=>{p.x=p.c;p.y=p.r});else ps.forEach(p=>p.pop=.6)
}
function gravity(){
 const sc=Array(COLS).fill(0);let moved=true,guard=0;
 while(moved&&guard++<2000){moved=false;
  for(let r=ROWS-1;r>=0;r--)for(let c=0;c<COLS;c++){
   if(!mask[r][c]||crate[r][c]||grid[r][c])continue;
   let ar=r-1;while(ar>=0&&!mask[ar][c])ar--;
   if(ar<0){const p=newP(randC());p.x=c;p.y=Math.min(r,0)-1-sc[c]++;put(r,c,p);moved=true;continue}
   const ap=grid[ar][c];if(ap&&!crate[ar][c]&&!chain[ar][c]){put(r,c,ap);grid[ar][c]=null;moved=true}
  }
  if(moved)continue;
  outer:for(let r=ROWS-1;r>0;r--)for(let c=0;c<COLS;c++){
   if(!mask[r][c]||crate[r][c]||grid[r][c])continue;
   for(const dc of[-1,1]){const sr=r-1,s2=c+dc;if(movable(sr,s2)){put(r,c,grid[sr][s2]);grid[sr][s2]=null;moved=true;break outer}}
  }
 }
}
function settle(){return new Promise(res=>settleQ.push(res))}

function goalHit(k,t){let gi=-1;goals.forEach((g,i)=>{if(gi<0&&g.k===k&&(k!=='c'||g.t===t)&&g.left>0){g.left--;gi=i;const el=$('goals').children[i];if(el){el.querySelector('b').textContent=g.left||'✓';el.classList.toggle('ok',!g.left);el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}}});return gi}
const cxy=(r,c)=>[PAD+(c+.5)*S,PAD+(r+.5)*S];
function burst(r,c,col,n=8,sp=1){if(RM)return;const[x,y]=cxy(r,c);for(let i=0;i<n;i++){const a=Math.random()*7,v=(60+Math.random()*180)*sp;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.6+Math.random()*.3,c:col,s:S*(.06+Math.random()*.06)})}for(let i=0;i<3;i++){const a=Math.random()*7,v=40+Math.random()*90;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:.5+Math.random()*.4,c:i%2?'#fff':'#ffe14a',s:S*.13,st:1})}}
let flying=0;function flyTo(img,r,c,i){if(RM||flying>16||i<0)return;const el=$('goals').children[i];if(!el)return;const t=el.getBoundingClientRect(),b=cv.getBoundingClientRect(),[px,py]=cxy(r,c),z=S*.85,f=new Image();f.src=img;f.className='fly';f.style.width=f.style.height=z+'px';document.body.appendChild(f);flying++;
 const x0=b.left+px-z/2,y0=b.top+py-z/2,x1=t.left+t.width/2-z/2,y1=t.top+t.height/2-z/2,mx=(x0+x1)/2+(Math.random()-.5)*120,my=Math.min(y0,y1)-30-Math.random()*50;
 const an=f.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`},{transform:`translate(${x0}px,${y0-12}px) scale(1.2)`,offset:.15},{transform:`translate(${mx}px,${my}px) scale(1)`,offset:.55},{transform:`translate(${x1}px,${y1}px) scale(.55)`}],{duration:700+Math.random()*250,easing:'cubic-bezier(.45,0,.55,1)'});
 an.onfinish=()=>{f.remove();flying--;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');tone(900+Math.random()*300,.05,'sine',.03)}}
function kill(p){dying.push({p,x:p.x,y:p.y,l:1});burst(p.r,p.c,p.t>=0?COLR[p.t]:'#fff',7);if(p.t>=0){flyTo(icon('c'+p.t),p.r,p.c,goalHit('c',p.t));stat('c'+p.t)}}
function hitCrate(r,c){crate[r][c]--;burst(r,c,'#c98140',10);sfx.crate();if(!crate[r][c]){flyTo(icon('crate'),r,c,goalHit('crate'));stat('crate')}}
function hitWeed(r,c){weed[r][c]--;burst(r,c,'#5aa82a',6,.7);if(!weed[r][c]){flyTo(icon('weed'),r,c,goalHit('weed'));stat('weed')}}
function mostColor(){const n=Array(5).fill(0);for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=colAt(r,c);if(t>=0)n[t]++}return n.indexOf(Math.max(...n))}
function cellsOf(p){const o=[],r0=p.r,c0=p.c;
 if(p.sp==='rh')for(let c=0;c<COLS;c++)o.push([r0,c]);
 else if(p.sp==='rv')for(let r=0;r<ROWS;r++)o.push([r,c0]);
 else if(p.sp==='bomb'){for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)if(Math.abs(r)+Math.abs(c)<=2)o.push([r0+r,c0+c])}
 else if(p.sp==='rainbow'){const t=p.target!=null?p.target:mostColor();for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(colAt(r,c)===t){o.push([r,c]);bolts.push({a:[r0,c0],b:[r,c],l:.5})}}
 return o}
function fx(p){
 if(p.sp==='rh'||p.sp==='rv'){sfx.rocket();beams.push({d:p.sp==='rh'?'h':'v',r:p.r,c:p.c,l:0})}
 else if(p.sp==='bomb'){sfx.bomb();rings.push({r:p.r,c:p.c,l:0,R:2.6});burst(p.r,p.c,'#ffb020',18,1.8);burst(p.r,p.c,'#555',10,1.4);shake=.35}
 else if(p.sp==='rainbow')sfx.rainbow();
 try{navigator.vibrate&&navigator.vibrate(p.sp==='bomb'?40:15)}catch(e){}
}
async function blast(list,fromMatch){
 const done=new Set,q=[],ch=new Set;
 const adj=(r,c)=>{for(const[dr,dc]of D4){const a=r+dr,b=c+dc;if(inb(a,b)&&mask[a][b]&&crate[a][b])ch.add(a*COLS+b)}};
 const clr=(r,c,m)=>{if(!inb(r,c)||!mask[r][c])return;const k=r*COLS+c;if(done.has(k))return;done.add(k);
  if(crate[r][c]){hitCrate(r,c);return}
  const p=grid[r][c];
  if(p&&chain[r][c]){chain[r][c]=0;burst(r,c,'#ffcf3a',8);sfx.crate();if(m)adj(r,c);return}
  if(weed[r][c])hitWeed(r,c);
  if(!p)return;
  if(p.sp&&!p.used){p.used=1;q.push(p)}
  kill(p);grid[r][c]=null;if(m)adj(r,c)};
 for(const[r,c]of list)clr(r,c,fromMatch);
 for(const k of ch)if(!done.has(k)){done.add(k);hitCrate(k/COLS|0,k%COLS)}
 while(q.length){await wait(110);const p=q.shift();fx(p);for(const[r,c]of cellsOf(p))clr(r,c,false)}
}
async function resolve(swapK){
 let n=0;
 while(true){
  const gs=findMatches();if(!gs.length)break;n++;sfx.pop(n);
  const all=[],cr=[];
  for(const g of gs){g.cells.forEach(k=>all.push([k/COLS|0,k%COLS]));const sp=specFor(g);
   if(sp){const k=pickCell(g,swapK,sp);if(k!=null){const p=grid[k/COLS|0][k%COLS];cr.push({k,sp,t:sp==='rainbow'?-1:p.t});stat(sp==='rh'||sp==='rv'?'rocket':sp)}}}
  await blast(all,true);
  for(const o of cr){const r=o.k/COLS|0,c=o.k%COLS;if(!grid[r][c]&&mask[r][c]&&!crate[r][c]){const p=newP(o.t,o.sp);p.x=c;p.y=r;p.pop=1;put(r,c,p)}}
  if(n>=3)toast(['Bravo!','Super!','Minunat!','Fantastic!'][Math.min(n-3,3)]);
  await wait(140);gravity();await settle();swapK=null;
 }
}
async function settleAll(){gravity();await settle();await resolve(null)}

async function combo(pa,pb){ // pa a fost mutat peste pb (pb e la destinație)
 const A=pa.sp,B=pb.sp,R=pb.r,C=pb.c;
 const rocket=s=>s==='rh'||s==='rv';
 if(A==='rainbow'&&B==='rainbow'){pa.used=pb.used=1;sfx.rainbow();shake=.4;const all=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)all.push([r,c]);kill(pa);kill(pb);grid[pa.r][pa.c]=grid[R][C]=null;await blast(all,false);return}
 if(A==='rainbow'||B==='rainbow'){
  const rb=A==='rainbow'?pa:pb,ot=A==='rainbow'?pb:pa;
  if(!ot.sp){rb.target=ot.t;await blast([[rb.r,rb.c]],false);return}
  rb.used=1;const t=mostColor(),cells=[];sfx.rainbow();
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(colAt(r,c)===t&&!chain[r][c]){const p=grid[r][c];p.sp=ot.sp==='bomb'?'bomb':Math.random()<.5?'rh':'rv';p.pop=1;bolts.push({a:[rb.r,rb.c],b:[r,c],l:.6});cells.push([r,c])}
  await wait(450);kill(rb);grid[rb.r][rb.c]=null;cells.push([ot.r,ot.c]);await blast(cells,false);return}
 if(A&&B){pa.used=pb.used=1;let cells=[];
  if(rocket(A)&&rocket(B)){for(let i=0;i<COLS;i++)cells.push([R,i]);for(let i=0;i<ROWS;i++)cells.push([i,C]);beams.push({d:'h',r:R,c:C,l:0},{d:'v',r:R,c:C,l:0});sfx.rocket()}
  else if(A==='bomb'&&B==='bomb'){for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++)if(Math.abs(r)+Math.abs(c)<=4)cells.push([R+r,C+c]);rings.push({r:R,c:C,l:0,R:4.2});sfx.bomb();shake=.4}
  else{for(let d=-1;d<=1;d++){for(let i=0;i<COLS;i++)cells.push([R+d,i]);for(let i=0;i<ROWS;i++)cells.push([i,C+d]);beams.push({d:'h',r:R+d,c:C,l:0},{d:'v',r:R,c:C+d,l:0})}sfx.rocket();sfx.bomb();shake=.3}
  cells.push([pa.r,pa.c]);await blast(cells,false);return}
 const s=A?pa:pb;await blast([[s.r,s.c]],false);
}

async function doSwap(a,b,free){
 if(busy||ended)return;
 if(!movable(a[0],a[1])||!movable(b[0],b[1])){sfx.bad();return}
 busy=true;sel=null;hint=null;lastAct=performance.now();
 const pa=grid[a[0]][a[1]],pb=grid[b[0]][b[1]];
 rawSwap(a,b);sfx.swap();await settle();
 const glove=mode==='glove';
 if(pa.sp||pb.sp){if(glove)useB('glove');else moves--;upd();await combo(pa,pb);await settleAll()}
 else if(findMatches().length||glove){if(glove)useB('glove');else moves--;upd();await resolve([a[0]*COLS+a[1],b[0]*COLS+b[1]])}
 else{sfx.bad();rawSwap(a,b);await settle();busy=false;return}
 await after();
}
async function tapSpecial(r,c){busy=true;sel=null;moves--;upd();await blast([[r,c]],false);await settleAll();await after()}
function useB(k){SV.b[k]--;stat('boost');save();mode=null;updB()}
async function useTool(r,c){
 if(!mask[r][c])return;const k=mode;if(k==='hammer'&&!grid[r][c]&&!crate[r][c])return;
 busy=true;useB(k);
 if(k==='hammer'){rings.push({r,c,l:0,R:.9});sfx.crate();shake=.15;await blast([[r,c]],false)}
 else{beams.push({d:'h',r,c:-1,l:0});sfx.rocket();await blast(Array.from({length:COLS},(_,i)=>[r,i]),false)}
 await settleAll();await after();
}
async function after(){
 upd();
 if(goals.every(g=>!g.left)){await win();return}
 if(moves<=0){ended=true;busy=false;setTimeout(()=>show('mLose'),500);return}
 if(!findMove()){busy=true;toast('Nu mai sunt mutări – amestecăm!');sfx.swap&&sfx.swap();await wait(900);shuffle(1);await settle();await wait(150)}
 busy=false;lastAct=performance.now();
}
async function win(){
 ended=true;busy=true;sfx.win();toast('Nivel terminat!');await wait(1100);
 const n=Math.min(moves,12),bonus=[];
 for(let i=0;i<n;i++){const cs=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(movable(r,c)&&!grid[r][c].sp)cs.push([r,c]);if(!cs.length)break;
  const[r,c]=cs[Math.random()*cs.length|0];grid[r][c].sp=Math.random()<.5?'rh':'rv';grid[r][c].pop=1;bonus.push([r,c]);moves--;upd();sfx.coin();await wait(110)}
 if(bonus.length){await blast(bonus,false);gravity();await settle()}
 const mult=({'-1':1,0:1,1:2,2:3,3:4})[L.diff],coins=(30+n*10)*mult;
 SV.coins+=coins;SV.stars++;SV.lvl=L.n+1;stat('win');
 const rw=[];if(L.n%3===0){const ks=['hammer','rake','glove','rocket','bomb','rainbow'],k=ks[Math.random()*ks.length|0];SV.b[k]++;rw.push([k,1])}
 save();
 $('wLvl').textContent=L.n;$('wCoins').textContent=coins;$('wRew').innerHTML=rw.map(([k,v])=>`<div><img src="${icon(k)}" alt="${BN[k]}"><b class="o">+${v}</b></div>`).join('');
 show('mWin');
}

/* ---------- desen ---------- */
let lastT=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-lastT)/1000);lastT=now;
 if(!$('game').hidden&&grid&&SP)draw(dt,now/1000);fxStep(dt);
 requestAnimationFrame(frame);
}
function draw(dt,t){
 let moving=false;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(!p)continue;
  const dx=c-p.x,dy=r-p.y,d=Math.hypot(dx,dy);
  if(d>.001){moving=true;if(RM){p.x=c;p.y=r;continue}p.v=Math.min(p.v+dt*60,18);const s=p.v*dt;if(s>=d){if(p.v>6&&Math.abs(dy)>=Math.abs(dx))p.land=1;p.x=c;p.y=r;p.v=0}else{p.x+=dx/d*s;p.y+=dy/d*s}}
  if(p.pop>0)p.pop=Math.max(0,p.pop-dt*3);if(p.land>0)p.land=Math.max(0,p.land-dt*3.5)}
 if(!moving&&settleQ.length){const q=settleQ;settleQ=[];q.forEach(f=>f())}
 if(!busy&&!ended&&!mode&&!hint&&now()-lastAct>4000){hint=pickHint();hintT=0}if(hint)hintT=Math.min(1,hintT+dt*2.5);
 const W=cv.width/DPR,H=cv.height/DPR;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
 if(shake>0){shake-=dt;const m=S*.08*Math.max(0,shake)*4;cx.translate((Math.random()-.5)*m,(Math.random()-.5)*m)}
 // ramă + plăci
 cx.fillStyle=THM.frame[0];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(mask[r][c]){rr(cx,PAD+c*S-PAD*.8,PAD+r*S-PAD*.8,S+PAD*1.6,S+PAD*1.6,S*.25);cx.fill()}
 cx.fillStyle=THM.frame[1];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(mask[r][c]){rr(cx,PAD+c*S-PAD*.35,PAD+r*S-PAD*.35,S+PAD*.7,S+PAD*.7,S*.2);cx.fill()}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(mask[r][c]){cx.fillStyle=THM.tile[(r+c)%2];cx.fillRect(PAD+c*S,PAD+r*S,S,S);
  if(weed[r][c])cx.drawImage(SP.weed[weed[r][c]],PAD+c*S,PAD+r*S,S,S)}
 if(sel){cx.strokeStyle='#fff';cx.lineWidth=3;rr(cx,PAD+sel[1]*S+2,PAD+sel[0]*S+2,S-4,S-4,S*.18);cx.stroke()}
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(crate[r][c])cx.drawImage(SP.crate[Math.min(2,crate[r][c])],PAD+c*S,PAD+r*S,S,S);
 cx.save();cx.beginPath();cx.rect(0,PAD-2,W,H);cx.clip();
 const hk=hint?hint.map(([r,c])=>r*COLS+c):[];
 if(hint){const g=.55+Math.sin(t*6)*.25;cx.fillStyle=`rgba(255,236,120,${g*hintT*.75})`;for(const[r,c]of hint){rr(cx,PAD+c*S+1,PAD+r*S+1,S-2,S-2,S*.22);cx.fill()}
  cx.strokeStyle=`rgba(255,255,255,${hintT})`;cx.lineWidth=3;for(const[r,c]of hint){rr(cx,PAD+c*S+2,PAD+r*S+2,S-4,S-4,S*.2);cx.stroke()}}
 const nud=hint&&hint.length===2?Math.max(0,Math.sin(t*7))*.14*hintT:0;
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const p=grid[r][c];if(!p)continue;
  let s=1-p.pop*.5+(p.pop>0?Math.sin(p.pop*Math.PI)*.4:0);
  const hi=hk.indexOf(r*COLS+c);if(hi>=0)s*=1+Math.sin(t*8)*.06;
  cx.globalAlpha=hint&&hi<0?1-.55*hintT:1;let ox=0,oy=0;if(hi>=0&&nud){const o=hint[1-hi];ox=(o[1]-c)*nud*S;oy=(o[0]-r)*nud*S}
  if(sel&&sel[0]===r&&sel[1]===c)s*=1.08+Math.sin(t*10)*.03;
  let sx=s,sy=s;if(p.v>4&&Math.abs(p.y-r)>.05){const k=Math.min(p.v/130,.12);sy*=1+k;sx*=1-k*.6}
  if(p.land>0){const q=Math.sin((1-p.land)*Math.PI*2.4)*p.land*.22;sy*=1-q;sx*=1+q*.8}
  const zw=S*sx,zh=S*sy,x=PAD+(p.x+.5)*S-zw/2+ox,y=PAD+(p.y+.5)*S+S*s/2-zh+oy;cx.drawImage(spr(p),x,y,zw,zh)}
 cx.globalAlpha=1;cx.restore();
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(chain[r][c])cx.drawImage(SP.chain,PAD+c*S,PAD+r*S,S,S);
 dying=dying.filter(d=>(d.l-=dt*4)>0);
 for(const d of dying){const k=1-d.l,sc=k<.3?1+k*.8:1.24*d.l/.7,s=S*sc,X=PAD+(d.x+.5)*S,Y=PAD+(d.y+.5)*S;cx.globalAlpha=Math.min(1,d.l*1.6);cx.drawImage(spr(d.p),X-s/2,Y-s/2,s,s);
  if(k<.45){cx.globalAlpha=(.45-k)*1.6;cx.fillStyle='#fff';cx.beginPath();cx.arc(X,Y,S*.4*sc,0,7);cx.fill()}}cx.globalAlpha=1;
 // rachete
 beams=beams.filter(b=>(b.l+=dt)<.45);
 for(const b of beams){const a=1-b.l/.45;cx.fillStyle=`rgba(255,240,170,${a*.7})`;
  if(b.d==='h'){cx.fillRect(PAD,PAD+(b.r+.3)*S,COLS*S,S*.4);if(b.c>=0)for(const s of[-1,1]){const x=b.c+s*b.l*26;if(!RM)parts.push({x:PAD+(x+.5-s*.4)*S,y:PAD+(b.r+.5)*S+(Math.random()-.5)*S*.2,vx:-s*60,vy:(Math.random()-.5)*40,l:.35,c:Math.random()<.5?'#ffb020':'#ff5a2a',s:S*.09});cx.save();cx.translate(PAD+(x+.5)*S,PAD+(b.r+.5)*S);if(s<0)cx.scale(-1,1);cx.drawImage(SP.rh,-S/2,-S/2,S,S);cx.restore()}}
  else{cx.fillRect(PAD+(b.c+.3)*S,PAD,S*.4,ROWS*S);for(const s of[-1,1]){const y=b.r+s*b.l*26;if(!RM)parts.push({x:PAD+(b.c+.5)*S+(Math.random()-.5)*S*.2,y:PAD+(y+.5-s*.4)*S,vx:(Math.random()-.5)*40,vy:-s*60,l:.35,c:Math.random()<.5?'#ffb020':'#ff5a2a',s:S*.09});cx.save();cx.translate(PAD+(b.c+.5)*S,PAD+(y+.5)*S);if(s>0)cx.scale(1,-1);cx.drawImage(SP.rv,-S/2,-S/2,S,S);cx.restore()}}}
 rings=rings.filter(g=>(g.l+=dt)<.4);
 for(const g of rings){const[x,y]=cxy(g.r,g.c),k=g.l/.4;cx.strokeStyle=`rgba(255,200,60,${1-k})`;cx.lineWidth=S*.25*(1-k)+2;cx.beginPath();cx.arc(x,y,S*g.R*k+4,0,7);cx.stroke();cx.fillStyle=`rgba(255,250,210,${(1-k)*.5})`;cx.fill()}
 bolts=bolts.filter(b=>(b.l-=dt)>0);
 for(const b of bolts){const[x1,y1]=cxy(...b.a),[x2,y2]=cxy(...b.b);cx.strokeStyle=`hsla(${(t*400+x2)%360},100%,70%,${b.l*1.6})`;cx.lineWidth=3;cx.beginPath();cx.moveTo(x1,y1);const mx=(x1+x2)/2+(Math.random()-.5)*S*.6,my=(y1+y2)/2+(Math.random()-.5)*S*.6;cx.lineTo(mx,my);cx.lineTo(x2,y2);cx.stroke()}
 parts=parts.filter(p=>(p.l-=dt)>0);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;cx.globalAlpha=Math.min(1,p.l*2);cx.fillStyle=p.c;if(p.st)star(cx,p.x,p.y,p.s*Math.min(1,p.l*2));else{cx.beginPath();cx.arc(p.x,p.y,p.s,0,7);cx.fill()}}cx.globalAlpha=1;
}
const now=()=>performance.now();
requestAnimationFrame(frame);

/* ---------- control ---------- */
let down=null;
function cellAt(e){const b=cv.getBoundingClientRect(),c=Math.floor((e.clientX-b.left-PAD)/S),r=Math.floor((e.clientY-b.top-PAD)/S);return inb(r,c)&&mask[r][c]?[r,c]:null}
cv.addEventListener('pointerdown',e=>{au();if(busy||ended)return;hint=null;lastAct=now();const cell=cellAt(e);if(!cell)return;down={cell,x:e.clientX,y:e.clientY,m:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!down||down.m||mode==='hammer'||mode==='rake')return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)<S*.35)return;down.m=1;
 const[r,c]=down.cell,t=Math.abs(dx)>Math.abs(dy)?[r,c+Math.sign(dx)]:[r+Math.sign(dy),c];if(inb(...t)&&mask[t[0]][t[1]])doSwap(down.cell,t)});
cv.addEventListener('pointerup',e=>{if(!down)return;const d=down;down=null;if(d.m||busy||ended)return;tap(d.cell)});
cv.addEventListener('pointercancel',()=>down=null);
function tap([r,c]){
 lastAct=now();hint=null;
 if(mode==='hammer'||mode==='rake'){useTool(r,c);return}
 if(sel&&Math.abs(sel[0]-r)+Math.abs(sel[1]-c)===1){const s=sel;sel=null;doSwap(s,[r,c]);return}
 if(mode!=='glove'&&movable(r,c)&&grid[r][c].sp){tapSpecial(r,c);return}
 sel=sel&&sel[0]===r&&sel[1]===c?null:movable(r,c)?[r,c]:null;
}

/* ---------- UI ---------- */
function show(id){$(id).hidden=false}
function hide(id){$(id).hidden=true}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>hide(b.closest('.modal').id));
let tt;function toast(s){const el=$('toast');el.textContent=s;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('go'),1200)}
function goalHTML(g,n){const k=g.k==='c'?'c'+g.t:g.k;return`<img src="${icon(k)}" alt=""><b class="o">${n}</b>`}
function upd(){$('moves').textContent=Math.max(0,moves);$('moves').classList.toggle('low',moves<=5)}
function updB(){document.querySelectorAll('.bst').forEach(b=>{const k=b.dataset.b,n=SV.b[k],i=b.querySelector('i');i.textContent=n>0?n:'+';i.className=n>0?'':'plus';b.classList.toggle('on',mode===k)});
 const m=$('hintbar');m.hidden=!mode;m.textContent=mode==='hammer'?'Atinge o piesă de spart':mode==='rake'?'Atinge un rând':mode==='glove'?'Schimbă două piese':''}
document.querySelectorAll('.bst').forEach(b=>{b.querySelector('img').src=icon(b.dataset.b);b.onclick=()=>{if(busy||ended)return;const k=b.dataset.b;
 if(mode===k){mode=null;updB();return}if(SV.b[k]>0){mode=k;sel=null;updB()}else openShop(k)}});
let shopK;
function openShop(k){shopK=k;$('shT').textContent=BN[k];$('shImg').src=icon(k);$('shD').textContent=BD[k]+' Ai '+SV.coins+' monede.';$('shBuy').disabled=SV.coins<200;show('mShop')}
$('shBuy').onclick=()=>{if(SV.coins<200)return;SV.coins-=200;SV.b[shopK]+=3;save();sfx.coin();updB();hide('mShop')};

function startLevel(n,pre){
 L=makeLevel(n);mask=L.mask;crate=L.crate.map(r=>r.slice());weed=L.weed.map(r=>r.slice());chain=L.chain.map(r=>r.slice());
 goals=L.goals.map(g=>({...g,left:g.n}));moves=L.moves;grid=Array.from({length:ROWS},()=>Array(COLS).fill(null));
 busy=true;ended=false;mode=null;sel=null;hint=null;dying=[];parts=[];beams=[];rings=[];bolts=[];
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(mask[r][c]&&!crate[r][c]){let t,i=0;
  do{t=randC()}while(i++<30&&((c>1&&colAt(r,c-1)===t&&colAt(r,c-2)===t)||(r>1&&colAt(r-1,c)===t&&colAt(r-2,c)===t)));
  const p=newP(t);p.x=c;p.y=r-ROWS-1;put(r,c,p)}
 if(!findMove())shuffle();
 for(const k of pre){const cs=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(movable(r,c)&&!grid[r][c].sp)cs.push([r,c]);if(!cs.length)break;
  const[r,c]=cs[Math.random()*cs.length|0],p=grid[r][c];p.sp=k==='rocket'?(Math.random()<.5?'rh':'rv'):k;if(k==='rainbow')p.t=-1;SV.b[k]--;stat('boost')}
 save();
 $('gLvl').textContent='Nivelul '+n;$('goals').innerHTML=goals.map(g=>`<div class="goal">${goalHTML(g,g.left)}</div>`).join('');
 hide('home');$('game').hidden=false;sizeBoard();upd();updB();
 settle().then(()=>{busy=false;lastAct=now()});
}
let preSel=new Set;
function openLevel(){
 const n=SV.lvl,l=makeLevel(n);preSel=new Set;
 $('lvT').textContent='Nivelul '+n;
 const pop=$('lvPop');pop.className='pop'+(l.diff===-1?' green':l.diff===1?' purple':l.diff===2?' redp':l.diff===3?' dark':'');
 const tag=$('lvTag');tag.hidden=!l.diff;tag.textContent=l.diff===3?'Extrem · monede ×4':l.diff===2?'Foarte greu · monede ×3':l.diff===1?'Greu · monede ×2':'Ușor';tag.style.background=l.diff===3?'#000':l.diff===2?'#8a140c':l.diff===1?'#40208f':'#155f20';
 $('lvGoals').innerHTML=l.goals.map(g=>`<div class="gi">${goalHTML(g,g.n)}</div>`).join('');
 renderPre();show('mLevel');
}
function renderPre(){$('preB').innerHTML=['rocket','bomb','rainbow'].map(k=>`<button class="pb${preSel.has(k)?' on':''}" data-k="${k}" aria-label="${BN[k]}"${SV.b[k]>0?'':' disabled'}><img src="${icon(k)}" alt=""><i>${preSel.has(k)?'✓':SV.b[k]}</i></button>`).join('');
 $('preB').querySelectorAll('.pb').forEach(b=>b.onclick=()=>{const k=b.dataset.k;preSel.has(k)?preSel.delete(k):preSel.add(k);renderPre()})}
$('lvlBtn').onclick=()=>{au();openLevel()};
$('playBtn').onclick=()=>{hide('mLevel');startLevel(SV.lvl,[...preSel])};
$('buyMoves').onclick=()=>{if(SV.coins<300){toast('Monede insuficiente');return}SV.coins-=300;save();moves+=5;ended=false;busy=false;upd();hide('mLose');lastAct=now()};
$('loseX').onclick=$('giveUp').onclick=()=>{hide('mLose');show('mFail')};
$('failRetry').onclick=()=>{hide('mFail');openLevel();goHome(true)};
$('failHome').onclick=()=>{hide('mFail');goHome()};
$('winGo').onclick=()=>{hide('mWin');goHome();const nx=curTasks().find(t=>!SV.done.includes(t.id));if(nx&&SV.stars>=nx.cost)say('Ai destule stele! Apasă pe <b>Sarcini</b> să facem ceva frumos.')};
$('gearBtn').onclick=()=>{$('sndBtn').textContent='Sunet: '+(SV.snd?'Da':'Nu');show('mMenu')};
$('sndBtn').onclick=()=>{SV.snd=SV.snd?0:1;save();$('sndBtn').textContent='Sunet: '+(SV.snd?'Da':'Nu')};
$('quitBtn').onclick=()=>{hide('mMenu');ended=true;goHome()};
function goHome(keepModal){$('game').hidden=true;$('home').hidden=false;grid=null;renderHome()}

/* ---------- teme ---------- */
function easter(y){const a=y%4,b=y%7,c=y%19,d=(19*c+15)%30,e=(2*a+4*b-d+34)%7,m=Math.floor((d+e+114)/31),dd=(d+e+114)%31+1;const t=new Date(y,m-1,dd);t.setDate(t.getDate()+13);return t}
function autoTheme(dt=new Date()){const m=dt.getMonth()+1,d=dt.getDate(),y=dt.getFullYear();
 if(m===12||(m===1&&d<=7))return'craciun';if(m===3&&d<=8)return'martisor';
 const df=Math.round((new Date(y,m-1,d)-easter(y))/864e5);if(df>=-7&&df<=2)return'paste';
 if(m<=2)return'iarna';if(m<=5)return'primavara';if(m<=8)return'vara';return'toamna'}
const WIN={sky:['#86aee0','#e4eef9'],hill:['#e6eef8','#f3f7fc'],lawn:['#f7faff','#d6e3f3'],path:'#c6d4e6',stone:'#aebfd4',crown:['#2f7a4a','#3f8f5a'],fruit:null,fx:'snow',snow:1,game:['#5f86b8','#203a62'],tile:['#f4f8fd','#e1e9f5'],frame:['#33507a','#6f8fb8']};
const SPR={sky:['#7fd0ff','#e8f8ff'],hill:['#7ccf5a','#92dd6a'],lawn:['#9be065','#5cb83a'],path:'#ecd8a8',stone:'#d6bb86',crown:['#f39cc2','#ffc6dc'],fruit:'#fff',fx:'petal',game:['#86c9a4','#2c6e52'],tile:['#fff6f9','#ffe6ef'],frame:['#a8486f','#e08aae']};
const TH={
 craciun:{...WIN,name:'Crăciun',deco:'xmas',hat:1,col:'#c8302a',hi:'Crăciun fericit, dragă! Am pregătit <b>cadouri</b> pentru tine.'},
 iarna:{...WIN,name:'Iarnă',col:'#3f7fd0',hi:'Ce iarnă frumoasă! Hai să ne încălzim cu un nivel.'},
 martisor:{...SPR,name:'Mărțișor',deco:'martisor',col:'#e2302a',hi:'La mulți ani de 1 Martie! Ți-am agățat un <b>mărțișor</b> în măr.'},
 primavara:{...SPR,name:'Primăvară',col:'#e86a9a',hi:'A venit primăvara! Au înflorit pomii.'},
 paste:{...SPR,name:'Paște',deco:'paste',col:'#9b6cf4',hi:'Hristos a înviat! Caută <b>ouăle</b> din livadă.'},
 vara:{name:'Vară',sky:['#6cc4ff','#d4f0ff'],hill:['#5fb43c','#6fc448'],lawn:['#86d64e','#4ea52c'],path:'#e8cf98',stone:'#d4b47a',crown:['#3fa82a','#5cc63a'],fruit:'#ec2a2a',fx:null,game:['#9b6a3c','#5a361b'],tile:['#f6e8c6','#ecd9ae'],frame:['#6b3a16','#a8662c'],col:'#3cc020',hi:'E vară! Merele s-au copt.'},
 toamna:{name:'Toamnă',sky:['#ffb47a','#ffe6c6'],hill:['#c98a3a','#d9a04a'],lawn:['#bcc45c','#8a9a3a'],path:'#dcbc8c',stone:'#c29a6a',crown:['#e0702a','#f0a030'],fruit:'#b81c24',fx:'leaf',game:['#a8703c','#55301a'],tile:['#fcf0da','#f1ddba'],frame:['#6b3a16','#b0682a'],col:'#e0702a',hi:'Toamna a adus frunze aurii și mere coapte.'}};
let THM=TH.vara;
let homeBg='';
function applyTheme(){THM=TH[SV.theme&&SV.theme!=='auto'?SV.theme:autoTheme()]||TH.vara;const T=THM;
 document.body.classList.toggle('snow',!!T.snow);
 homeBg=`linear-gradient(${T.sky[0]},${T.sky[1]} 34%,${T.lawn[0]} 34%,${T.lawn[1]})`;$('home').style.background=homeBg;
 $('game').style.background=`radial-gradient(circle at 50% 40%,${T.game[0]},${T.game[1]} 75%)`;fxP=[]}
/* particule care cad */
const fxc=$('fx'),fg=fxc.getContext('2d');let fxP=[],fxS=[],fxOn=0;
function fxStep(dt){const T=THM,flakes=!RM&&T.fx;if(!flakes&&!fxS.length&&!fxOn)return;
 const W=innerWidth,H=innerHeight,dp=Math.min(devicePixelRatio||1,2);
 if(fxc.width!==Math.round(W*dp)||fxc.height!==Math.round(H*dp)){fxc.width=Math.round(W*dp);fxc.height=Math.round(H*dp)}
 fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,fxc.width,fxc.height);fg.setTransform(dp,0,0,dp,0,0);fxOn=0;
 if(flakes){fxOn=1;const want=$('game').hidden?40:16;while(fxP.length<want)fxP.push({x:Math.random()*W,y:-10-Math.random()*H,v:20+Math.random()*40,s:2+Math.random()*4,a:Math.random()*6,w:.5+Math.random()*1.5});
 for(const p of fxP){p.y+=p.v*dt;p.a+=dt*p.w;p.x+=Math.sin(p.a)*20*dt;if(p.y>H+10){p.y=-10;p.x=Math.random()*W}
  fg.save();fg.translate(p.x,p.y);fg.rotate(p.a);
  if(T.fx==='snow'){fg.fillStyle='rgba(255,255,255,.9)';fg.beginPath();fg.arc(0,0,p.s*.8,0,7);fg.fill()}
  else if(T.fx==='petal'){fg.fillStyle='#ffc0d8';fg.beginPath();fg.ellipse(0,0,p.s*1.4,p.s*.8,0,0,7);fg.fill()}
  else{fg.fillStyle=p.s>4?'#e0702a':'#f0b030';fg.beginPath();fg.ellipse(0,0,p.s*1.8,p.s*.9,0,0,7);fg.fill()}
  fg.restore()}}
 fxS=fxS.filter(p=>(p.l-=dt)>0);if(fxS.length)fxOn=1;
 for(const p of fxS){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=220*dt;p.vx*=.98;fg.globalAlpha=Math.min(1,p.l*1.5);fg.fillStyle=p.c;star(fg,p.x,p.y,5*Math.min(1,p.l+.3));}fg.globalAlpha=1}
function star(g,x,y,r){g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.4:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()}

/* ---------- recompense ---------- */
function give(r){for(const[x,v]of Object.entries(r)){if(x==='coins')SV.coins+=v;else if(x==='stars')SV.stars+=v;else SV.b[x]=(SV.b[x]||0)+v}save()}
const rewHTML=r=>Object.entries(r).map(([x,v])=>`<div><img src="${icon(x==='coins'?'coin':x==='stars'?'star':x)}" alt=""><b class="o">+${v}</b></div>`).join('');
const dkey=d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const yesterday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dkey(d)};
const weekKey=()=>{const d=new Date(),j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'w'+Math.ceil(((d-j)/864e5+j.getDay()+1)/7)};

/* ---------- coduri cadou ---------- */
const CODES={
 BUNICA:{daily:1,r:{coins:500,hammer:1,rake:1,glove:1,rocket:1,bomb:1,rainbow:1}},
 NEPOATA:{daily:1,r:{coins:300,rocket:1,bomb:1}},
 SAPTAMANA:{weekly:1,r:{coins:2000,rainbow:2,bomb:2,rocket:2,stars:1}},
 LIVADA:{r:{coins:1500,hammer:3,rake:2,glove:2}},
 FLORI:{r:{rocket:3,bomb:3,rainbow:2}},
 CRACIUN:{r:{coins:2000,rainbow:3,bomb:3}},
 MARIA:{r:{coins:1000,hammer:5,rake:5,glove:5,rocket:5,bomb:5,rainbow:5}},
 SOARE:{r:{coins:800,rocket:2}},
 ZAMBET:{r:{coins:600,glove:3}},
 NOROC:{r:{rainbow:2,bomb:2}},
 STELUTA:{r:{stars:3}},
 GRADINA:{r:{coins:1200,rake:3}},
 RATUSCA:{r:{hammer:4,glove:2}},
 COMOARA:{r:{coins:3000}},
 SUPER:{r:{hammer:3,rake:3,glove:3,rocket:3,bomb:3,rainbow:3}},
 IARNA:{r:{coins:1000,bomb:3}},
 PRIMAVARA:{r:{coins:1000,rocket:3}},
 VARA:{r:{coins:1000,rainbow:2}},
 TOAMNA:{r:{coins:1000,hammer:3,rake:2}},
 MARTISOR:{r:{coins:800,rainbow:1,stars:1}},
 PASTE:{r:{coins:1500,bomb:2,rocket:2,stars:1}},
 ANULNOU:{r:{coins:2027,rainbow:3,stars:2}},
 MOSCRACIUN:{r:{coins:1500,hammer:2,rake:2,glove:2,stars:2}}
};
$('codeBtn').onclick=()=>{$('codeIn').value='';$('codeMsg').textContent='';$('codeRew').innerHTML='';show('mCode');setTimeout(()=>$('codeIn').focus(),100)};
$('codeIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('codeGo').click()});
$('codeGo').onclick=()=>{
 const k=$('codeIn').value.trim().toUpperCase().replace(/[\s-]/g,'').replace(/Ă|Â/g,'A').replace(/Î/g,'I').replace(/Ș|Ş/g,'S').replace(/Ț|Ţ/g,'T'),c=CODES[k],m=$('codeMsg');$('codeRew').innerHTML='';
 SV.dc=SV.dc||{};SV.wk=SV.wk||{};const bad=t=>{m.style.color='#c8302a';m.textContent=t};
 if(!c)return bad('Cod necunoscut. Verifică literele.');
 if(c.daily&&(k==='BUNICA'?SV.daily:SV.dc[k])===today())return bad('L-ai folosit azi. Revino mâine!');
 if(c.weekly&&SV.wk[k]===weekKey())return bad('Merge o dată pe săptămână. Revino săptămâna viitoare!');
 if(!c.daily&&!c.weekly&&SV.codes.includes(k))return bad('Codul ăsta a fost deja folosit.');
 if(c.daily){if(k==='BUNICA')SV.daily=today();else SV.dc[k]=today()}else if(c.weekly)SV.wk[k]=weekKey();else SV.codes.push(k);
 give(c.r);sfx.win();m.style.color='#1d8a2a';m.textContent='Gata! Ai primit:';$('codeRew').innerHTML=rewHTML(c.r);renderHome();
};

/* ---------- cadouri zilnice ---------- */
const CAL=[{coins:200},{hammer:2},{coins:300,rocket:1},{bomb:2},{coins:500,glove:1},{rainbow:1,rake:2},{coins:1000,rocket:2,bomb:2,rainbow:1,stars:1}];
const WHEEL=[{coins:100},{hammer:1},{coins:250},{rocket:1},{bomb:1},{coins:500},{glove:1},{rainbow:1}];
const WCOL=['#ff5a4a','#ffc72c','#3cc020','#3a8cf5','#b25cff','#ff8a2a','#1fb5a8','#e84a8a'];
const MIS=[
 {k:'win',a:[2,3],t:n=>`Termină ${n} niveluri`,i:'star'},
 {k:'rocket',a:[3,6],t:n=>`Fă ${n} rachete`,i:'rocket'},
 {k:'bomb',a:[2,4],t:n=>`Fă ${n} bombe`,i:'bomb'},
 {k:'rainbow',a:[1,2],t:n=>`Fă ${n} ${n>1?'bile':'bilă'} curcubeu`,i:'rainbow'},
 {k:'crate',a:[8,16],t:n=>`Sparge ${n} lăzi`,i:'crate'},
 {k:'weed',a:[15,30],t:n=>`Curăță ${n} buruieni`,i:'weed'},
 {k:'c0',a:[40,70],t:n=>`Adună ${n} mere`,i:'c0'},
 {k:'c1',a:[40,70],t:n=>`Adună ${n} pere`,i:'c1'},
 {k:'c2',a:[40,70],t:n=>`Adună ${n} struguri`,i:'c2'},
 {k:'c3',a:[40,70],t:n=>`Adună ${n} frunze`,i:'c3'},
 {k:'c4',a:[40,70],t:n=>`Adună ${n} flori`,i:'c4'},
 {k:'boost',a:[2,3],t:n=>`Folosește ${n} ajutoare`,i:'hammer'}];
const MREW=[{coins:150,hammer:1},{coins:250,bomb:1},{coins:400,rainbow:1}];
function day(){const t=today();if(!SV.dd||SV.dd.date!==t){let h=0;for(const ch of t)h=h*31+ch.charCodeAt(0)|0;const R=rng(h),pool=MIS.map((_,i)=>i),mis=[];
  for(let i=0;i<3;i++){const j=pool.splice(Math.floor(R()*pool.length),1)[0],m=MIS[j];mis.push({j,n:m.a[0]+Math.floor(R()*(m.a[1]-m.a[0]+1)),got:0})}
  SV.dd={date:t,st:{},spin:0,mis}}return SV.dd}
let svT;function stat(k,v=1){const d=day();d.st[k]=(d.st[k]||0)+v;clearTimeout(svT);svT=setTimeout(save,800)}
SV.streak=SV.streak||{n:0,last:''};
const calOK=()=>SV.streak.last!==today();
function giftCount(){const d=day();return(calOK()?1:0)+(d.spin?0:1)+d.mis.filter(m=>!m.got&&(d.st[MIS[m.j].k]||0)>=m.n).length}
let wRot=0;
function wheelSVG(){let s='';for(let i=0;i<8;i++){const a0=i*45*Math.PI/180,a1=(i+1)*45*Math.PI/180,P=a=>`${100+95*Math.sin(a)} ${100-95*Math.cos(a)}`,am=(i*45+22.5)*Math.PI/180,k=Object.keys(WHEEL[i])[0];
  s+=`<path d="M100 100L${P(a0)}A95 95 0 0 1 ${P(a1)}Z" fill="${WCOL[i]}" stroke="#fff" stroke-width="3"/><image href="${icon(k==='coins'?'coin':k)}" x="${100+62*Math.sin(am)-17}" y="${100-62*Math.cos(am)-17}" width="34" height="34"/>`}
 return`<svg viewBox="0 0 200 200" id="wsvg" style="transform:rotate(${wRot}deg)"><circle cx="100" cy="100" r="99" fill="#ffc72c"/>${s}<circle cx="100" cy="100" r="18" fill="#fff" stroke="#ffc72c" stroke-width="6"/></svg>`}
function renderGifts(){const d=day(),st=SV.streak,ok=calOK();
 const pos=ok?(st.last===yesterday()?st.n:0)%7:(st.n-1)%7;
 $('gCal').innerHTML=CAL.map((r,i)=>`<div class="day${i===pos?' today':''}${i<pos||(i===pos&&!ok)?' got':''}">Ziua ${i+1}<div class="rew" style="gap:2px;margin:2px 0 0">${Object.entries(r).slice(0,2).map(([x,v])=>`<div style="width:30px;height:30px"><img src="${icon(x==='coins'?'coin':x==='stars'?'star':x)}" alt=""><b class="o" style="font-size:13px;right:-4px;bottom:-6px">${v}</b></div>`).join('')}</div></div>`).join('');
 $('calGo').disabled=!ok;$('calGo').textContent=ok?'Ia cadoul de azi':'Revino mâine';
 $('wheel').innerHTML='<div class="ptr"></div>'+wheelSVG();$('spinGo').disabled=!!d.spin;$('spinGo').textContent=d.spin?'Revino mâine':'Învârte gratis';
 $('gMis').innerHTML=d.mis.map((m,i)=>{const M=MIS[m.j],v=Math.min(m.n,d.st[M.k]||0),done=v>=m.n;
  return`<div class="mis"><img src="${icon(M.i)}" alt=""><div>${M.t(m.n)}<div class="mbar"><i style="width:${v/m.n*100}%"></i></div><small>${v}/${m.n}</small></div>${m.got?'<b style="color:#25963a;font-size:26px">✓</b>':`<button class="btn sm o" data-m="${i}"${done?'':' disabled'}>Ia</button>`}</div>`}).join('');
 $('gMis').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=d.mis[+b.dataset.m];m.got=1;give(MREW[+b.dataset.m]);sfx.win();toast('Misiune gata!');renderGifts();renderHome()});
 $('gMisR').innerHTML=MREW.map(r=>rewHTML(r)).join('<span style="width:8px"></span>');
}
$('calGo').onclick=()=>{if(!calOK())return;const st=SV.streak;st.n=st.last===yesterday()?st.n+1:1;st.last=today();const r=CAL[(st.n-1)%7];give(r);sfx.win();$('calMsg').innerHTML=rewHTML(r);renderGifts();renderHome()};
$('spinGo').onclick=()=>{const d=day();if(d.spin)return;d.spin=1;save();$('spinGo').disabled=true;const i=Math.floor(Math.random()*8),tgt=(360-(i*45+22.5))%360;
 wRot+=360*5+((tgt-wRot%360)+360)%360;$('wsvg').style.transform=`rotate(${wRot}deg)`;tone(500,.1);
 setTimeout(()=>{give(WHEEL[i]);sfx.win();$('spinMsg').innerHTML=rewHTML(WHEEL[i]);$('spinGo').textContent='Revino mâine';renderHome()},RM?50:4100)};
$('giftBtn').onclick=()=>{au();$('calMsg').innerHTML='';$('spinMsg').innerHTML='';renderGifts();show('mGifts')};

/* ---------- teme: alegere ---------- */
$('themeBtn').onclick=()=>{const a=TH[autoTheme()].name;
 $('thList').innerHTML=[['auto','Automat ('+a+')','#2c62d8'],...Object.entries(TH).map(([k,t])=>[k,t.name,t.col])].map(([k,n,c])=>`<button class="o${(SV.theme||'auto')===k?' on':''}" data-th="${k}" style="background:${c}">${n}</button>`).join('');
 $('thList').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{SV.theme=b.dataset.th;save();applyTheme();hide('mTheme');renderHome();say(THM.hi)});show('mTheme')};

/* ---------- livada ---------- */
const TASKS=[
 {id:'weeds',name:'Smulge buruienile',cost:1,say:'Uite ce frumos se vede iarba acum!'},
 {id:'fence',name:'Repară gardul',cost:1,say:'Un gard nou-nouț. Gata cu caprele vecinului!'},
 {id:'paint',name:'Renovează căsuța',cost:2,say:'Parcă am o casă nouă! Mulțumesc, dragă!'},
 {id:'well',name:'Repară fântâna',cost:2,say:'Apă rece din fântână, ca pe vremuri.'},
 {id:'bench',name:'Așază o bancă',cost:1,say:'Aici o să-mi beau ceaiul seara.'},
 {id:'flowers',name:'Plantează flori',cost:2,say:'Ce culori! Vin albinele imediat.'},
 {id:'mailbox',name:'Pune o cutie poștală',cost:1,say:'Acum îmi pot scrie nepoții!'},
 {id:'swing',name:'Leagăn în măr',cost:2,say:'Nepoții o să se bucure tare.'},
 {id:'beds',name:'Fă straturi de legume',cost:2,say:'Morcovi și varză din grădina noastră!'},
 {id:'pond',name:'Sapă un iaz',cost:3,say:'Au venit și rățuștele!'},
 {id:'hive',name:'Așază un stup',cost:2,say:'Miere de casă, ce bunătate!'},
 {id:'cat',name:'Adoptă o pisicuță',cost:2,say:'Bine ai venit, Pufulețe!'},
 {id:'lights',name:'Agață lampioane',cost:2,say:'Seara, livada strălucește.'},
 {id:'scarecrow',name:'Fă o sperietoare',cost:2,say:'Gata cu ciorile pe la straturi!'},
 {id:'gazebo',name:'Construiește foișorul',cost:3,say:'Foișorul e gata! Livada mea e iar frumoasă!'}];
function scene(){if(useArt())return sceneArt();const d=id=>SV.done.includes(id),T=THM,W=!!T.snow;
 const pick=(x,y)=>`<rect x="${x}" y="${y}" width="9" height="34" fill="#fff8ea" stroke="#b08a5a" stroke-width="1.5"/><path d="M${x} ${y}l4.5-6 4.5 6z" fill="#fff8ea" stroke="#b08a5a" stroke-width="1.5"/>`;
 let fence='';for(let x=8;x<124;x+=14)fence+=pick(x,262);for(let x=278;x<392;x+=14)fence+=pick(x,262);
 let weeds='';for(let i=0;i<22;i++){const x=20+(i*67)%360,y=300+(i*89)%270;weeds+=`<path d="M${x} ${y}q-6-14-12-18M${x} ${y}q0-16 4-22M${x} ${y}q6-12 14-14" stroke="${i%2?'#3d6a18':'#5a5a1e'}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
 const fc=W?['#ff4a4a','#fff','#c8302a','#ffd02c','#fff']:['#ff4a6a','#ffd02c','#b25cff','#ff8a2a','#fff'];let fl='';
 for(let i=0;i<14;i++){const s=i%2?1:-1,x=200+s*(42+(i>>1)*5),y=360+(i>>1)*26;fl+=`<g transform="translate(${x} ${y})"><path d="M0 0v10" stroke="#2f8a18" stroke-width="3"/>${[0,72,144,216,288].map(a=>`<circle cx="${Math.cos(a*Math.PI/180)*5}" cy="${Math.sin(a*Math.PI/180)*5}" r="4.5" fill="${fc[i%5]}"/>`).join('')}<circle r="3" fill="#ffcc22"/></g>`}
 let bulbs='';const bc=['#ff4a4a','#ffd02c','#4ac0ff','#7cf04f'];for(let i=0;i<7;i++){const t=i/6;bulbs+=`<circle cx="${70+t*68}" cy="${238+Math.sin(t*Math.PI)*24}" r="5" fill="${bc[i%4]}" stroke="#333" stroke-width="1"/>`}for(let i=0;i<6;i++){const t=i/5;bulbs+=`<circle cx="${262+t*90}" cy="${228+Math.sin(t*Math.PI)*26}" r="5" fill="${bc[(i+1)%4]}" stroke="#333" stroke-width="1"/>`}
 const P=d('paint');
 const fruit=T.fruit?[[34,210],[62,190],[82,226],[20,236],[100,240],[52,234],[74,206],[40,186]].map(([x,y],i)=>T.fruit==='#fff'?`<circle cx="${x}" cy="${y}" r="4.5" fill="${i%2?'#fff':'#ff8ab8'}"/>`:`<circle cx="${x}" cy="${y}" r="5.5" fill="${T.fruit}"/>`).join(''):'';
 let deco='';
 if(T.deco==='xmas'){let rb='';for(let i=0;i<=12;i++){const t=i/12,x=t<.5?122+t*2*78:200+(t-.5)*2*78,y=t<.5?212-t*2*62:150+(t-.5)*2*62;rb+=`<circle cx="${x}" cy="${y+4}" r="4" fill="${bc[i%4]}"/>`}
  deco=`${rb}<g transform="translate(200 284)"><circle r="12" fill="none" stroke="#2f8a3a" stroke-width="7"/><path d="M-6 8l6-6 6 6" fill="#e2302a"/><circle cy="2" r="3" fill="#e2302a"/></g>
  <g transform="translate(372 304) scale(.8)"><rect x="-5" y="0" width="10" height="14" fill="#7a4a22"/><path d="M-34 2L0-34L34 2Z" fill="#1f7a3a"/><path d="M-28-18L0-50L28-18Z" fill="#2a8f45"/><path d="M-20-36L0-62L20-36Z" fill="#35a352"/><path d="M-34 2L0-34L34 2" fill="none" stroke="#fff" stroke-width="3"/>${[[-14,-6,'#e2302a'],[12,-10,'#ffd02c'],[-6,-30,'#4ac0ff'],[10,-38,'#e2302a'],[0,-18,'#fff']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join('')}<path d="M0-74l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd02c"/></g>
  <g transform="translate(252 582)"><rect x="-14" y="-18" width="28" height="22" fill="#e2302a" stroke="#8a140c" stroke-width="2"/><path d="M0-18v22M-14-8h28" stroke="#ffd02c" stroke-width="4"/><rect x="12" y="-10" width="20" height="14" fill="#3a8cf5" stroke="#173f9e" stroke-width="2"/><path d="M22-10v14" stroke="#fff" stroke-width="3"/></g>`}
 if(T.deco==='martisor')deco=`<g><path d="M96 246q4 18-2 34q6 10 2 22" stroke="#e2302a" stroke-width="3" fill="none"/><path d="M99 246q4 18-2 34q6 10 2 22" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 6"/><path d="M90 302l7 18 7-18z" fill="#e2302a"/><circle cx="97" cy="302" r="6" fill="#fff" stroke="#e2302a" stroke-width="2"/></g>
  ${[[150,470],[270,420],[120,560],[300,560],[60,440]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 0q2-14 6-18M-6 0q-1-12 2-16" stroke="#2f8a18" stroke-width="2.5" fill="none"/><ellipse cx="7" cy="-15" rx="4" ry="6" fill="#fff"/><ellipse cx="-3" cy="-14" rx="3.5" ry="5.5" fill="#fff"/></g>`).join('')}`;
 if(T.deco==='paste')deco=[[150,470,'#e2302a'],[270,430,'#ffd02c'],[118,560,'#3a8cf5'],[300,575,'#b25cff'],[60,450,'#3cc020'],[260,520,'#ff8a2a']].map(([x,y,c])=>`<g transform="translate(${x} ${y})"><ellipse rx="9" ry="12" fill="${c}" stroke="#0003" stroke-width="1.5"/><path d="M-9 0h18M-7-6h14" stroke="#fff" stroke-width="2"/></g>`).join('')+`<g transform="translate(284 472)"><path d="M-18-6h36l-5 20h-26z" fill="#c98a3a" stroke="#7a4a22" stroke-width="2"/><path d="M-16-6q16-26 32 0" fill="none" stroke="#7a4a22" stroke-width="3"/><ellipse cx="-6" cy="-8" rx="6" ry="8" fill="#e2302a"/><ellipse cx="6" cy="-8" rx="6" ry="8" fill="#ffd02c"/></g>`;
 const cs=W?'<ellipse cx="58" cy="170" rx="36" ry="10" fill="#fff"/><ellipse cx="96" cy="202" rx="22" ry="7" fill="#fff"/><ellipse cx="20" cy="210" rx="18" ry="6" fill="#fff"/>':'';
 return`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset="1" stop-color="${T.sky[1]}"/></linearGradient><linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.lawn[0]}"/><stop offset="1" stop-color="${T.lawn[1]}"/></linearGradient><radialGradient id="water"><stop offset="0" stop-color="${W?'#e6f6ff':'#9ee6ff'}"/><stop offset="1" stop-color="${W?'#9cc8e8':'#2a9ad8'}"/></radialGradient></defs>
 <rect x="-800" y="-1600" width="2000" height="1610" fill="${T.sky[0]}"/><rect x="-800" width="2000" height="260" fill="url(#sky)"/><circle cx="335" cy="70" r="30" fill="${W?'#fff6d8':'#ffe680'}"/><circle cx="335" cy="70" r="44" fill="#ffe68044"/>
 <g class="drift" fill="#fff"><ellipse cx="80" cy="70" rx="38" ry="14"/><ellipse cx="104" cy="60" rx="24" ry="14"/><ellipse cx="240" cy="44" rx="30" ry="11"/><ellipse cx="258" cy="36" rx="18" ry="10"/></g>
 <path d="M-800 235H0Q70 180 160 220T400 205H1200V300H-800Z" fill="${T.hill[0]}"/><path d="M-800 250H0Q120 210 220 245T400 235H1200V300H-800Z" fill="${T.hill[1]}"/>
 <rect x="-800" y="250" width="2000" height="350" fill="url(#lawn)"/><rect x="-800" y="599" width="2000" height="1600" fill="${T.lawn[1]}"/>
 <path d="M188 330L212 330L262 600L138 600Z" fill="${T.path}"/><g fill="${T.stone}">${[[196,360],[206,400],[190,440],[210,480],[192,525],[214,565]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="6"/>`).join('')}</g>
 <g><rect x="48" y="235" width="18" height="90" rx="6" fill="#8a5a2a"/><path d="M57 270q30-12 40-30" stroke="#8a5a2a" stroke-width="9" fill="none" stroke-linecap="round"/>
 <g class="sway"><g fill="${T.crown[0]}"><circle cx="58" cy="210" r="46"/><circle cx="20" cy="232" r="28"/><circle cx="98" cy="228" r="30"/></g><g fill="${T.crown[1]}"><circle cx="46" cy="196" r="24"/><circle cx="86" cy="212" r="18"/></g>${cs}${fruit}</g></g>
 <g id="house"${justBuilt==='paint'?' class="new"':''}>${P?smoke(244,134):''}<rect x="236" y="140" width="16" height="40" fill="${P?'#c0503a':'#7a6e64'}"/>${W?'<rect x="233" y="136" width="22" height="8" rx="4" fill="#fff"/>':''}
 <rect x="135" y="205" width="130" height="125" fill="${P?'#fff4dc':'#b8b0a3'}" stroke="${P?'#d9b98a':'#857d72'}" stroke-width="3"/>
 <path d="M118 212L200 148L282 212Z" fill="${P?'#e0482b':'#7d6f63'}" stroke="${P?'#9c2a14':'#554a42'}" stroke-width="4" stroke-linejoin="round"/>
 ${W?'<path d="M112 214L200 144L288 214Q282 204 272 207L200 156L128 207Q118 204 112 214Z" fill="#fff"/>':''}
 <rect x="184" y="268" width="32" height="62" rx="14" fill="${P?'#2f7fd0':'#6b5a4a'}" stroke="${P?'#1d4f8f':'#4a3d32'}" stroke-width="3"/><circle cx="208" cy="302" r="3" fill="#ffd02c"/>
 ${[150,222].map(x=>`<rect x="${x}" y="228" width="30" height="30" fill="${P?(W||T.deco==='xmas'?'#ffe9a0':'#bfe6ff'):'#5a6470'}" stroke="${P?'#2f7fd0':'#4a3d32'}" stroke-width="4"/>${P?`<rect x="${x-10}" y="226" width="9" height="34" fill="#3fa82a"/><rect x="${x+31}" y="226" width="9" height="34" fill="#3fa82a"/><rect x="${x-2}" y="258" width="34" height="8" fill="#a8662c"/><circle cx="${x+6}" cy="256" r="4" fill="#ff4a6a"/><circle cx="${x+16}" cy="255" r="4" fill="#ffd02c"/><circle cx="${x+25}" cy="256" r="4" fill="#ff4a6a"/>`:`<path d="M${x-3} 232l36 22M${x-3} 252l36-18" stroke="#8a6a4a" stroke-width="5"/>`}`).join('')}
 ${P?'':'<path d="M150 290l12 14-6 10M250 220l-8 16 6 10" stroke="#6a6258" stroke-width="2" fill="none"/>'}</g>
 ${d('fence')?`<g>${fence}<rect x="6" y="274" width="120" height="5" fill="#fff8ea"/><rect x="276" y="274" width="118" height="5" fill="#fff8ea"/></g>`:`<g opacity=".8"><path d="M20 290l10-26M60 296l-6-28M300 292l14-22M360 296l-4-30" stroke="#8a7a62" stroke-width="5"/></g>`}
 ${B('lights',`<g><path d="M70 238Q104 268 138 238M262 228Q307 258 352 228" stroke="#333" stroke-width="1.5" fill="none"/>${bulbs}</g>`)}
 ${B('swing',`<g><path d="M86 248v92M112 246v94" stroke="#6b4a2a" stroke-width="2.5"/><rect x="80" y="338" width="38" height="8" rx="3" fill="#e0482b"/></g>`)}
 ${B('mailbox',`<g transform="translate(116 336)"><rect x="-2" y="0" width="5" height="28" fill="#6b4a2a"/><rect x="-13" y="-15" width="28" height="17" rx="8" fill="#e0482b" stroke="#9c2a14" stroke-width="2"/><rect x="13" y="-17" width="3" height="11" fill="#ffd02c"/><rect x="13" y="-17" width="9" height="5" fill="#ffd02c"/></g>`)}
 ${B('hive',`<g transform="translate(382 428)"><rect x="-3" y="0" width="6" height="16" fill="#6b4a2a"/><ellipse cx="0" cy="-2" rx="16" ry="6" fill="#d98a2a"/><ellipse cx="0" cy="-10" rx="14" ry="6" fill="#f0a830"/><ellipse cx="0" cy="-18" rx="11" ry="6" fill="#d98a2a"/><ellipse cx="0" cy="-25" rx="7" ry="5" fill="#f0a830"/><circle cx="0" cy="-8" r="2.5" fill="#4a2a0a"/>${W?'':'<circle cx="20" cy="-26" r="2.5" fill="#ffd02c" stroke="#222"/><circle cx="-18" cy="-32" r="2.5" fill="#ffd02c" stroke="#222"/>'}</g>`)}
 ${B('well',`<g transform="translate(62 360)"><rect x="-6" y="-58" width="6" height="58" fill="#8a5a2a"/><rect x="50" y="-58" width="6" height="58" fill="#8a5a2a"/><path d="M-16-56L25-80L66-56Z" fill="#e0482b" stroke="#9c2a14" stroke-width="3"/>${W?'<path d="M-18-55L25-82L68-55Q60-60 50-58L25-74L0-58Q-10-60-18-55Z" fill="#fff"/>':''}<rect x="-4" y="-10" width="58" height="36" rx="6" fill="#a9a29a" stroke="#6a6258" stroke-width="3"/><path d="M-4 2h58M10-10v12M28 2v12M42-10v12M14 14v12M36 14v12" stroke="#6a6258" stroke-width="2"/><ellipse cx="25" cy="-10" rx="29" ry="7" fill="#2a6ab0"/><path d="M25-56v24" stroke="#555" stroke-width="2"/><rect x="18" y="-34" width="14" height="12" rx="2" fill="#a8662c"/></g>`)}
 ${B('bench',`<g transform="translate(286 360)"><rect x="0" y="0" width="74" height="9" rx="3" fill="#a8662c"/><rect x="0" y="-22" width="74" height="8" rx="3" fill="#a8662c"/><rect x="0" y="-11" width="74" height="7" rx="3" fill="#a8662c"/><rect x="6" y="9" width="6" height="18" fill="#4a3a2a"/><rect x="62" y="9" width="6" height="18" fill="#4a3a2a"/></g>`)}
 ${B('cat',`<g transform="translate(${d('bench')?'322 350':'332 405'})"><path d="M14 0q14-4 12-18" stroke="#8a8f99" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-4" rx="14" ry="10" fill="#a3a8b3"/><circle cx="-12" cy="-16" r="9" fill="#a3a8b3"/><path d="M-20-22l2-9 5 6zM-10-24l4-8 3 8z" fill="#a3a8b3"/><circle cx="-15" cy="-17" r="1.5" fill="#222"/><circle cx="-9" cy="-17" r="1.5" fill="#222"/><path d="M-12-13l-1.5 1.5h3z" fill="#ff8a9a"/></g>`)}
 ${B('beds',`<g transform="translate(96 420)">${[0,26].map(y=>`<rect x="0" y="${y}" width="66" height="16" rx="5" fill="#7a4a22"/>${[8,22,36,50].map(x=>W?`<ellipse cx="${x+4}" cy="${y+2}" rx="7" ry="3" fill="#fff"/>`:y?`<circle cx="${x+4}" cy="${y+2}" r="7" fill="#7cc63a"/><circle cx="${x+4}" cy="${y+2}" r="4" fill="#a8e070"/>`:`<path d="M${x+4} ${y+6}l-4-10M${x+4} ${y+6}l0-12M${x+4} ${y+6}l4-10" stroke="#3fa82a" stroke-width="3"/><path d="M${x} ${y+6}h8l-4 6z" fill="#ff8a2a"/>`).join('')}`).join('')}</g>`)}
 ${B('flowers',`<g>${fl}</g>`)}
 ${B('scarecrow',`<g transform="translate(336 448)"><path d="M0-50v62M-22-32h44" stroke="#7a4a22" stroke-width="5"/><path d="M-14-38h28l-4 26h-20z" fill="${W?'#c8302a':'#3a8cf5'}"/><circle cy="-50" r="10" fill="#e8d0a0"/><path d="M-16-56h32l-6-6h-20z" fill="#d9a83a"/><rect x="-9" y="-66" width="18" height="8" rx="3" fill="#d9a83a"/>${W?'<path d="M-12-42h24" stroke="#fff" stroke-width="4"/>':''}<circle cx="-4" cy="-51" r="1.5"/><circle cx="4" cy="-51" r="1.5"/></g>`)}
 ${B('pond',`<g transform="translate(316 510)"><ellipse rx="70" ry="34" fill="${W?'#e8f0fa':'#4a8a2a'}"/><ellipse rx="64" ry="29" fill="url(#water)"/>${W?'<path d="M-30-6l20 10M10-14l26 8" stroke="#fff" stroke-width="3"/>':`<ellipse cx="-30" cy="6" rx="10" ry="5" fill="#3fa82a"/><ellipse cx="26" cy="-10" rx="9" ry="4" fill="#3fa82a"/><circle cx="26" cy="-12" r="3" fill="#ff8ab0"/>`}${[[-6,-4],[14,8]].map(([x,y])=>`<g transform="translate(${x} ${y})"><g class="swim"><ellipse rx="11" ry="7" fill="#ffd02c"/><circle cx="8" cy="-7" r="6" fill="#ffd02c"/><path d="M13-7l6 1-6 2z" fill="#ff8a2a"/><circle cx="9" cy="-8" r="1.3" fill="#222"/></g></g>`).join('')}</g>`)}
 ${B('gazebo',`<g transform="translate(76 520)"><ellipse cx="0" cy="34" rx="62" ry="13" fill="#c9a26a"/>${[-46,-16,16,46].map(x=>`<rect x="${x-4}" y="-20" width="8" height="54" fill="#fff8ea" stroke="#b08a5a" stroke-width="1.5"/>`).join('')}<path d="M-62-18L0-64L62-18Z" fill="#e0482b" stroke="#9c2a14" stroke-width="4" stroke-linejoin="round"/>${W?'<path d="M-66-16L0-68L66-16Q58-22 48-20L0-58L-48-20Q-58-22-66-16Z" fill="#fff"/>':''}<circle cy="-68" r="6" fill="#ffd02c"/><path d="M-50 12h100" stroke="#fff8ea" stroke-width="5"/></g>`)}
 ${deco}
 ${d('weeds')?'':`<g>${weeds}<g fill="#6a5a2a" opacity=".6"><ellipse cx="330" cy="430" rx="40" ry="16"/><ellipse cx="80" cy="470" rx="44" ry="18"/></g></g>`}
 ${granny(236,410,T,W)}`;
}
/* ---------- livada: grafică pictată (primăvară) ---------- */
const ART='assets/livada/primavara/',ART_TH=['primavara','martisor','paste'];
const AR={nori:.1677,buruiana_1:.7826,buruiana_2:.7899,buruiana_3:.7536,fantana:1.208,banca:.52,flori_hortensii:.9074,flori_lavanda:.8667,flori_margarete:.6852,cutie_postala:2.3636,straturi_legume:.5481,iaz:.4882,rata:.7429,stup:1.2391,felinar:1.4,sperietoare:1.2406,foisor:.8519,casa_renovata:.7056,casa_veche:.7056,gard_nou:.3343,gard_rupt:.3343,bunica:1.9615,caine:.7029,pisica:1.5435,mar:.9171,leagan:1.3333};
const ART_FILES=['fundal','nori','buruiana_1','buruiana_2','buruiana_3','gard_rupt','gard_nou','casa_veche','casa_renovata','fantana','banca','flori_hortensii','flori_lavanda','flori_margarete','cutie_postala','mar','leagan','straturi_legume','iaz','rata','stup','pisica','pisica_clipit','felinar','sperietoare','foisor','bunica','bunica_clipit','bunica_bucurie','caine','caine_clipit','prim_plan'];
/* iarnă + Crăciun: aceleași poziții ca primăvara; WP = marginile în plus ale imaginii de iarnă (stânga, dreapta, jos; × lățimea) */
const ARTW='assets/livada/iarna/',ARTC='assets/livada/craciun/';
const WAR={prim_plan:0.3555,buruiana_1:0.7826,buruiana_2:0.7899,buruiana_3:0.7754,fantana:1.2191,banca:0.5236,cutie_postala:2.2128,straturi_legume:0.5513,iaz:0.4854,stup:1.2536,sperietoare:1.2394,foisor:0.8478,mar:0.9218,leagan:1.3245,casa_renovata:0.7056,casa_veche:0.7056,casa_craciun:0.7056,gard_nou:0.3324,gard_rupt:0.3324,bunica:1.943,bunica_clipit:1.943,bunica_bucurie:1.943,flori_ilice:0.9143,flori_erica:0.8609,flori_spanz:0.7,brad_craciun:1.3771};
const WP={buruiana_3:[0.0, 0.0, 0.0204],fantana:[0.0, 0.0048, 0.0],cutie_postala:[0.0383, 0.0303, 0.0],iaz:[0.0, 0.0046, 0.0],stup:[0.0, 0.001, 0.0],sperietoare:[0.0, 0.0046, 0.0],foisor:[0.0, 0.003, 0.0],mar:[0.0, 0.0039, 0.0],leagan:[0.008, 0.0, 0.0011],gard_nou:[0.0038, 0.0024, 0.0005],gard_rupt:[0.0038, 0.0024, 0.0005],bunica:[0.0, 0.009, 0.0],bunica_clipit:[0.0, 0.009, 0.0],bunica_bucurie:[0.0, 0.009, 0.0]};
const W_FILES=['fundal','buruiana_1','buruiana_2','buruiana_3','gard_rupt','gard_nou','casa_veche','casa_renovata','fantana','banca','flori_ilice','flori_erica','flori_spanz','cutie_postala','mar','leagan','straturi_legume','iaz','stup','sperietoare','foisor','bunica','bunica_clipit','bunica_bucurie','prim_plan'];
const C_FILES=['casa_craciun','brad_craciun'];
const W_REUSE=['nori','felinar','rata','pisica','pisica_clipit','caine','caine_clipit'];
let AS='p';// setul de imagini al scenei curente: p = primăvară, w = iarnă, c = Crăciun
const artSet=k=>ART_TH.includes(k)?'p':k==='iarna'?'w':k==='craciun'?'c':null;
const artSrc=f=>AS==='p'?ART+f+'.webp':C_FILES.includes(f)?ARTC+f+'.webp':W_FILES.includes(f)?ARTW+f+'.webp':ART+f+'.webp';
const arF=f=>(AS!=='p'&&WAR[f])||AR[f];
const artSt={};
function artLoad(set){if(artSt[set]!==undefined)return artSt[set]===true;artSt[set]=null;const was=AS;AS=set;
 const fl=set==='p'?ART_FILES:[...W_FILES,...W_REUSE,...(set==='c'?C_FILES:[])],urls=fl.map(artSrc);AS=was;
 let left=urls.length,bad=false;for(const u of urls){const i=new Image();i.onload=i.onerror=e=>{if(e.type==='error')bad=true;if(--left)return;artSt[set]=!bad;if(!bad&&!$('home').hidden&&useArt())renderHome()};i.src=u}return false}
artLoad('p');
const thKey=()=>{const k=SV.theme&&SV.theme!=='auto'?SV.theme:autoTheme();return TH[k]?k:'vara'};
const useArt=()=>{if(SV.view!==0)return false;const set=artSet(thKey());return!!set&&artLoad(set)};
// imagine ancorată la mijlocul bazei (x,y = punctul de sprijin; w = lățimea în scenă)
const im=(f,x,y,w,ar,extra='')=>{const P=AS!=='p'&&WP[f];if(P){x+=(P[1]-P[0])*w/2;y+=P[2]*w;w=w*(1+P[0]+P[1])}const h=w*(ar||arF(f));return`<image href="${artSrc(f)}" x="${(x-w/2).toFixed(1)}" y="${(y-h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${extra}/>`};
const shadow=(x,y,rx,o=.28)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${(rx*.22).toFixed(1)}" fill="#2a3a10" opacity="${o}" filter="url(#soft)"/>`;
const VB='32 0 920 1536';
function sceneArt(){const d=isDone;let s='';AS=artSet(thKey())||'p';const WI=AS!=='p',XM=AS==='c';
 const skyStops=WI?['#5ea1fa', '#5ca3fc', '#59a3fd', '#57a2fc', '#58a3fc', '#55a1fd', '#56a3fd', '#58a3fc', '#5aa4fc', '#5ba3fd', '#5ba4fd', '#5aa3fd', '#59a3fc', '#58a2fc', '#59a3fd', '#58a2fc', '#5da5fb']:['#599df7','#4899f9','#3a93f8','#3292f8','#2e90fa','#2b8ff8','#268df7','#258df9','#258cf7','#268bf6','#218af8','#218af8','#1d8bf9','#1887f7','#1889f9','#1889fa','#1486f6'];
 s+=`<defs><filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter><radialGradient id="lglow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient><linearGradient id="skyx" spreadMethod="reflect" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1024" y2="0">${skyStops.map((c,i)=>`<stop offset="${(i/(skyStops.length-1)).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient><linearGradient id="skyy" gradientUnits="userSpaceOnUse" x1="0" y1="-700" x2="0" y2="0"><stop offset="0" stop-color="${WI?'#2c7ee6':'#0b62d6'}" stop-opacity=".55"/><stop offset="1" stop-color="${WI?'#2c7ee6':'#0b62d6'}" stop-opacity="0"/></linearGradient></defs>`;
 // cerul continuă natural deasupra imaginii (aceleași culori ca primul rând al fundalului)
 s+=`<rect x="-1024" y="-2400" width="3072" height="2402" fill="url(#skyx)"/><rect x="-1024" y="-2400" width="3072" height="2402" fill="url(#skyy)"/>`;
 // ecrane late (tabletă / orizontal): marginile fundalului prelungite și estompate
 s+=`<filter id="edgeblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="18"/></filter><g filter="url(#edgeblur)"><svg x="-1200" y="0" width="1212" height="1536" viewBox="0 0 30 1536" preserveAspectRatio="none"><image href="${artSrc('fundal')}" width="1024" height="1536"/></svg><svg x="1012" y="0" width="1212" height="1536" viewBox="994 0 30 1536" preserveAspectRatio="none"><image href="${artSrc('fundal')}" width="1024" height="1536"/></svg></g>`;
 s+=`<image href="${artSrc('fundal')}" x="0" y="0" width="1024" height="1536"/>`;
 {const W=900,H=W*AR.nori,X=42,Y=140,cuts=[0,.201,.34,.657,.862,1],dy=[-34,22,-12,30,-46];
  s+=cuts.slice(0,-1).map((a,i)=>{const b=cuts[i+1],w=(b-a)*W;return`<g class="a-drift" style="animation-duration:${36+i*5}s;animation-delay:-${i*7}s"><svg x="${(X+a*W).toFixed(1)}" y="${Y+dy[i]}" width="${w.toFixed(1)}" height="${H.toFixed(1)}" viewBox="${(a*W).toFixed(1)} 0 ${w.toFixed(1)} ${H.toFixed(1)}" overflow="hidden"><image href="${ART}nori.webp" width="${W}" height="${H.toFixed(1)}"/></svg></g>`}).join('')}
 // sol: buruieni (înainte de T1)
 if(!d('weeds'))s+=`<g>${[[600,722,70,2],[400,738,72,0],[930,802,80,2],[90,806,82,1],[330,862,95,0],[700,878,86,1],[160,985,100,2],[880,992,95,0],[250,1105,92,1],[790,1092,100,2],[120,1262,95,0],[900,1252,90,1]].map(([x,y,w,v])=>im('buruiana_'+(v+1),x,y,w)).join('')}</g>`;
 // gardul din spate (stânga + dreapta)
 const fence=d('fence')?'gard_nou':'gard_rupt';s+=`<g data-id="fence"${justBuilt==='fence'?' class="new"':''}>${im(fence,165,712,270)}${im(fence,872,712,270)}</g>`;
 // căsuța
 const P=d('paint');s+=`<g id="house"${justBuilt==='paint'?' class="new"':''}>${shadow(512,772,240,.25)}${im(P?(XM?'casa_craciun':'casa_renovata'):'casa_veche',512,775,470)}${P?`<g transform="translate(624 452) scale(2.4)">${smoke(0,0)}</g>`:''}</g>`;
 // lampioane: ghirlandă deasupra ușii, sub streașină
 if(d('lights')){const gar=(ax,bx,ay,cy,n,o)=>{let L=`<path d="M${ax} ${ay}Q${(ax+bx)/2} ${cy} ${bx} ${ay}" fill="none" stroke="#5a3a1a" stroke-width="2"/>`;
   for(let i=1;i<=n;i++){const t=i/(n+1),x=(1-t)*(1-t)*ax+2*t*(1-t)*(ax+bx)/2+t*t*bx,y=(1-t)*(1-t)*ay+2*t*(1-t)*cy+t*t*ay,k=i+o;
    L+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle cy="18" r="20" fill="url(#lglow)" class="a-glow" style="animation-delay:-${(k*.37).toFixed(2)}s"/><g class="a-lsw" style="animation-delay:-${(k*.5).toFixed(1)}s">${im('felinar',0,34,22)}</g></g>`}return L};
  // de Crăciun casa are instalația ei: lampioanele stau în două ghirlande scurte, deasupra ferestrelor, ușa rămâne liberă
  const L=XM&&P?gar(318,442,572,592,3,0)+gar(588,712,572,592,3,3):gar(322,702,572,600,9,0);
  s+=B('lights',`<g>${L}</g>`)}
 // foișorul (spate dreapta)
 s+=B('gazebo',`<g>${shadow(818,878,140,.22)}${im('foisor',818,880,272)}</g>`);
 s+=B('hive',`<g>${shadow(908,953,34)}${im('stup',908,955,72)}${[0,1,2].map(i=>`<g transform="translate(908 898)"><g class="a-orbit" style="animation-duration:${3+i}s;animation-delay:-${i}s"><g transform="translate(${26+i*8} 0)"><ellipse rx="5" ry="3.6" fill="#ffd02c" stroke="#3a2a00" stroke-width="1.2"/><path d="M-1-3.5v7M2-3v6" stroke="#3a2a00" stroke-width="1.2"/><ellipse cx="-1" cy="-4" rx="3.5" ry="2.2" fill="#fff" opacity=".8" class="a-flap"/></g></g></g>`).join('')}</g>`);
 // mărul + leagănul (atârnă de creanga dreaptă)
 const TX=72,TB=852,TW=387,TH=TW*arF('mar'),tx=TX-.31*TW,ty=TB-TH,hy=ty+(WI?.515:.5)*TH,rl=WI?.139:.144,rr=WI?.861:.87,LA=arF('leagan'),sw=63/(rr-rl)*TW/450,sx=tx+.66*TW-rl*sw,sh=sw*LA,need=TB-25-hy-sh*.7;
 const swing=`<g class="a-swing"><svg x="${sx.toFixed(1)}" y="${hy.toFixed(1)}" width="${sw.toFixed(1)}" height="${need.toFixed(1)}" viewBox="0 0 100 ${(100*LA*.3).toFixed(2)}" preserveAspectRatio="none" overflow="hidden"><image href="${artSrc('leagan')}" x="0" y="0" width="100" height="${(100*LA).toFixed(2)}"/></svg><svg x="${sx.toFixed(1)}" y="${(hy+need).toFixed(1)}" width="${sw.toFixed(1)}" height="${(sh*.7).toFixed(1)}" viewBox="0 ${(100*LA*.3).toFixed(2)} 100 ${(100*LA*.7).toFixed(2)}" overflow="hidden"><image href="${artSrc('leagan')}" x="0" y="0" width="100" height="${(100*LA).toFixed(2)}"/></svg></g>`;
 s+=`<g>${shadow(TX,TB-2,66)}<g class="a-sway">${WI?im('mar',tx+TW/2,TB,TW):`<image href="${ART}mar.webp" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${TW}" height="${TH.toFixed(1)}"/>`}${B('swing',swing)}</g></g>`;
 s+=B('mailbox',`<g>${shadow(628,848,26)}${im('cutie_postala',628,850,56)}</g>`);
 const FW={flori_lavanda:'flori_erica',flori_hortensii:'flori_ilice',flori_margarete:'flori_spanz'};
 const fl=(f,x,y,w)=>(WI&&(f=FW[f]),B('flowers',`<g>${shadow(x,y-2,w*.42,.18)}${im(f,x,y,w)}</g>`));
 s+=fl('flori_lavanda',668,905,92);
 // banca – separată de foișor, pe iarbă lângă cărare, cu pisica
 s+=B('bench',`<g>${shadow(300,938,84)}${im('banca',300,940,168)}</g>`);
 const cat=(x,y)=>`<g>${shadow(x,y-2,30)}<g class="a-breathe">${im('pisica',x,y,62)}<g class="a-blink" style="animation-duration:4.3s">${im('pisica_clipit',x,y,62)}</g></g></g>`;
 s+=B('cat',d('bench')?cat(268,900):cat(700,1180));
 s+=fl('flori_hortensii',405,995,112);
 
 // iazul – mai mare, în fața foișorului, vizibil integral
 s+=B('pond',`<g>${shadow(800,1106,150,.2)}${im('iaz',800,1110,300)}${[[770,1052,0],[838,1074,1.8]].map(([x,y,dl])=>`<g transform="translate(${x} ${y})"><g class="a-swim" style="animation-delay:-${dl}s"><g class="a-bob">${im('rata',0,0,48)}</g></g></g>`).join('')}<g class="a-twinkle">${[[730,1034],[815,1024],[880,1064]].map(([x,y],i)=>`<path d="M${x} ${y-7}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" style="animation-delay:${i*.7}s"/>`).join('')}</g></g>`);
 
 // bunica (+15%; respiră, clipește; salută când se termină o sarcină)
 const GW=129,g=(f,c='')=>`<g${c}>${im(f,540,1120,GW)}</g>`,cheer=!!justBuilt;
 s+=`<g>${shadow(540,1117,58,.3)}<g class="a-breathe"><g${cheer?' class="a-hideCheer"':''}>${g('bunica')}<g class="a-blink" style="animation-duration:5.2s">${g('bunica_clipit')}</g></g>${cheer?g('bunica_bucurie',' class="a-cheer"'):''}</g></g>`;
 s+=fl('flori_margarete',XM?690:800,XM?1250:1210,112)+(XM?'':fl('flori_lavanda',912,1232,80));
 // Crăciun: bradul împodobit (decor de sezon, în locul erica din dreapta), cu steaua care sclipește
 if(XM){const bx=842,by=1250,bw=132,top=by-bw*arF('brad_craciun');s+=`<g>${shadow(bx,by-3,64,.25)}${im('brad_craciun',bx,by,bw)}<circle cx="${bx}" cy="${(top+13).toFixed(1)}" r="24" fill="url(#lglow)" class="a-glow"/></g>`}
 // cățelul (decor)
 s+=`<g>${shadow(430,1222,60)}<g class="a-breathe" style="animation-duration:3.4s">${im('caine',430,1225,130)}<g class="a-blink" style="animation-duration:6.1s">${im('caine_clipit',430,1225,130)}</g></g></g>`;
 s+=B('scarecrow',`<g>${shadow(128,1000,36)}${im('sperietoare',128,1002,134)}</g>`);
 s+=B('beds',`<g>${shadow(150,1103,115,.2)}${im('straturi_legume',150,1107,236)}</g>`);
 s+=B('well',`<g>${shadow(150,1298,82)}${im('fantana',150,1302,172)}</g>`);
 // fluturi (nu iarna)
 if(!WI)s+=[[420,930,0],[700,1120,2.5]].map(([x,y,dl])=>`<g transform="translate(${x} ${y})"><g class="a-fly" style="animation-delay:-${dl}s"><g class="a-flap2"><path d="M0 0c-8-10-18-6-12 4c-6 4-2 10 4 6zM0 0c8-10 18-6 12 4c6 4 2 10-4 6z" fill="${dl?'#ffd02c':'#ff9ec4'}" stroke="#7a4a22" stroke-width="1"/></g></g></g>`).join('');
 return s}
/* ---------- zone noi ---------- */
let justBuilt=null;
const isDone=id=>SV.done.includes(id);
const B=(id,svg)=>isDone(id)?`<g data-id="${id}"${justBuilt===id?' class="new"':''}>${svg}</g>`:'';
function bgSVG(T,W,extra=''){return`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset="1" stop-color="${T.sky[1]}"/></linearGradient><linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.lawn[0]}"/><stop offset="1" stop-color="${T.lawn[1]}"/></linearGradient><radialGradient id="water"><stop offset="0" stop-color="${W?'#eef8ff':'#9ee6ff'}"/><stop offset="1" stop-color="${W?'#a8cde8':'#2a8ad0'}"/></radialGradient></defs>
 <rect x="-800" y="-1600" width="2000" height="1610" fill="${T.sky[0]}"/><rect x="-800" width="2000" height="260" fill="url(#sky)"/><circle cx="335" cy="70" r="30" fill="${W?'#fff6d8':'#ffe680'}"/><circle class="glow" cx="335" cy="70" r="46" fill="#ffe68044"/>
 <g class="drift" fill="#fff"><ellipse cx="80" cy="70" rx="38" ry="14"/><ellipse cx="104" cy="60" rx="24" ry="14"/><ellipse cx="240" cy="44" rx="30" ry="11"/><ellipse cx="258" cy="36" rx="18" ry="10"/></g>${extra}
 <path d="M-800 235H0Q70 180 160 220T400 205H1200V300H-800Z" fill="${T.hill[0]}"/><path d="M-800 250H0Q120 210 220 245T400 235H1200V300H-800Z" fill="${T.hill[1]}"/>
 <rect x="-800" y="250" width="2000" height="350" fill="url(#lawn)"/><rect x="-800" y="599" width="2000" height="1600" fill="${T.lawn[1]}"/>`}
function junk(){let s='';for(let i=0;i<20;i++){const x=20+(i*71)%360,y=300+(i*83)%270;s+=i%4===0?`<rect x="${x-12}" y="${y-4}" width="26" height="6" rx="2" fill="#7a5a3a" transform="rotate(${(i*37)%60-30} ${x} ${y})"/>`:`<path d="M${x} ${y}q-6-14-12-18M${x} ${y}q0-16 4-22M${x} ${y}q6-12 14-14" stroke="${i%2?'#3d6a18':'#5a5a1e'}" stroke-width="4" fill="none" stroke-linecap="round"/>`}return`<g>${s}</g>`}
function granny(x,y,T,W){return`<g transform="translate(${x} ${y})"><g class="bob"><ellipse cx="0" cy="56" rx="22" ry="6" fill="#0003"/><path d="M-20 52Q-18 10 0 8Q18 10 20 52Z" fill="${W?'#c8302a':'#2f7fd0'}"/><path d="M-11 52Q-10 20 0 18Q10 20 11 52Z" fill="#fff8ea"/><path d="M-6 30h12" stroke="#ff4a6a" stroke-width="3"/>
 <circle cy="-6" r="15" fill="#f6c9a0"/><path d="M-16-6Q-16-24 0-24Q16-24 16-6Q12-16 0-16Q-12-16-16-6Z" fill="#d8d8d8"/>${T.hat?'<path d="M-17-12Q-6-40 20-34Q24-22 17-12Z" fill="#e2302a"/><rect x="-18" y="-16" width="36" height="8" rx="4" fill="#fff"/><circle cx="21" cy="-32" r="5" fill="#fff"/>':'<circle cy="-26" r="7" fill="#d8d8d8"/>'}
 <circle cx="-6" cy="-6" r="4.5" fill="none" stroke="#5a3a1a" stroke-width="1.8"/><circle cx="6" cy="-6" r="4.5" fill="none" stroke="#5a3a1a" stroke-width="1.8"/><path d="M-1.5-6h3" stroke="#5a3a1a" stroke-width="1.8"/>
 <g class="blink"><circle cx="-6" cy="-6" r="1.4" fill="#333"/><circle cx="6" cy="-6" r="1.4" fill="#333"/></g><path d="M-5 3q5 4 10 0" stroke="#a0402a" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-10" cy="1" r="3" fill="#ff8a8a88"/><circle cx="10" cy="1" r="3" fill="#ff8a8a88"/></g></g>`}
const pine=(x,y,s,W)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="sway"><rect x="-4" y="-6" width="8" height="16" fill="#6b4a2a"/><path d="M-24 0L0-36L24 0Z" fill="#1f6a3a"/><path d="M-19-20L0-52L19-20Z" fill="#2a7f45"/><path d="M-13-38L0-64L13-38Z" fill="#35924f"/>${W?'<path d="M-6-52L0-64L6-52Z M-10-32L0-48L10-32Q0-36-10-32Z" fill="#fff"/>':''}</g></g>`;
const smoke=(x,y)=>`<g transform="translate(${x} ${y})"><g class="smoke"><circle r="6" fill="#ffffffaa"/><circle r="6" fill="#ffffffaa"/><circle r="6" fill="#ffffffaa"/></g></g>`;

function sceneFerma(){const T=THM,W=!!T.snow,P=isDone('f_barn');
 let rails='';for(let x=20;x<=185;x+=33)rails+=`<rect x="${x}" y="396" width="7" height="34" fill="#8a5a2a"/><rect x="${x}" y="500" width="7" height="34" fill="#8a5a2a"/>`;
 for(let y=396;y<=500;y+=26)rails+=`<rect x="18" y="${y}" width="7" height="34" fill="#8a5a2a"/><rect x="182" y="${y}" width="7" height="34" fill="#8a5a2a"/>`;
 let sun='';for(let i=0;i<10;i++){const x=310+(i%5)*18,y=262+(i>4?26:0);sun+=W?`<ellipse cx="${x}" cy="${y+18}" rx="9" ry="3" fill="#fff"/><path d="M${x} ${y+18}v-12" stroke="#8a6a4a" stroke-width="2"/>`:`<path d="M${x} ${y+22}v-20" stroke="#3f8a18" stroke-width="3"/><g class="sway"><circle cx="${x}" cy="${y}" r="8" fill="#ffc72c"/><circle cx="${x}" cy="${y}" r="4" fill="#6b3a12"/></g>`}
 const chick=(x,y)=>`<g transform="translate(${x} ${y})"><g class="peck"><ellipse cx="0" cy="0" rx="9" ry="7" fill="#fff"/><circle cx="7" cy="-6" r="5" fill="#fff"/><path d="M11-6l5 1-5 2z" fill="#ff9a2a"/><path d="M5-11l2-4 2 4z" fill="#e2302a"/><circle cx="8" cy="-7" r="1" fill="#222"/></g></g>`;
 const pig=(x,y,f)=>`<g transform="translate(${x} ${y}) scale(${f} 1)"><g class="bob"><ellipse rx="18" ry="12" fill="#ffaec0"/><circle cx="16" cy="-4" r="9" fill="#ffaec0"/><ellipse cx="23" cy="-2" rx="4" ry="3.5" fill="#ff8aa6"/><path d="M12-12l2-6 4 5z" fill="#ff8aa6"/><circle cx="17" cy="-7" r="1.3" fill="#222"/><path d="M-18-2q-8-2-5-8" stroke="#ff8aa6" stroke-width="2" fill="none"/><rect x="-12" y="8" width="5" height="8" fill="#ff8aa6"/><rect x="8" y="8" width="5" height="8" fill="#ff8aa6"/></g></g>`;
 return bgSVG(T,W)+`
 <path d="M190 320L210 320L262 600L138 600Z" fill="${T.path}"/>
 ${B('f_windmill',`<g transform="translate(70 0)"><path d="M-18 300L18 300L10 190L-10 190Z" fill="${W?'#e8e0d0':'#efe2c4'}" stroke="#9a8a6a" stroke-width="2"/><rect x="-6" y="270" width="12" height="30" fill="#8a5a2a"/><path d="M-14 192L0 176L14 192Z" fill="#c8302a"/><g transform="translate(0 188)"><g class="spin"><rect x="-3" y="-62" width="6" height="62" fill="#8a5a2a"/><rect x="-3" y="0" width="6" height="62" fill="#8a5a2a"/><rect x="-62" y="-3" width="62" height="6" fill="#8a5a2a"/><rect x="0" y="-3" width="62" height="6" fill="#8a5a2a"/><rect x="3" y="-58" width="12" height="46" fill="#fff8ea"/><rect x="-15" y="12" width="12" height="46" fill="#fff8ea"/><rect x="12" y="3" width="46" height="12" fill="#fff8ea"/><rect x="-58" y="-15" width="46" height="12" fill="#fff8ea"/><circle r="6" fill="#5a3a1a"/></g></g></g>`)}
 ${B('f_field',`<g>${sun}</g>`)}
 <g><rect x="272" y="178" width="32" height="142" fill="#b8c0cc" stroke="#7a8494" stroke-width="2"/><path d="M272 180Q288 154 304 180Z" fill="#8a94a4"/>${W?'<path d="M272 180Q288 152 304 180Q288 170 272 180Z" fill="#fff"/>':''}<path d="M272 210h32M272 245h32M272 280h32" stroke="#8a94a4" stroke-width="2"/></g>
 <g id="barn"${justBuilt==='f_barn'?' class="new"':''}><rect x="140" y="200" width="122" height="120" fill="${P?'#c8302a':'#8a7a6a'}" stroke="${P?'#8a140c':'#5a4e44'}" stroke-width="3"/>
 <path d="M128 206L150 160L201 134L252 160L274 206Z" fill="${P?'#5a2a1a':'#5a4e44'}" stroke="${P?'#3a1a0a':'#3a322c'}" stroke-width="3"/>${W?'<path d="M124 208L150 158L201 130L252 158L278 208Q270 200 262 202L248 166L201 142L154 166L140 202Q132 200 124 208Z" fill="#fff"/>':''}
 <rect x="176" y="252" width="50" height="68" fill="${P?'#fff8ea':'#6b5a4a'}"/><path d="M176 252l50 68M226 252l-50 68" stroke="${P?'#c8302a':'#4a3d32'}" stroke-width="5"/><rect x="176" y="252" width="50" height="68" fill="none" stroke="${P?'#fff':'#4a3d32'}" stroke-width="4"/>
 <rect x="189" y="172" width="24" height="22" fill="${P?'#fff8ea':'#3a322c'}" stroke="${P?'#fff':'#4a3d32'}" stroke-width="3"/>${P?'':'<path d="M146 230l14 10-4 12M250 220l-8 18" stroke="#4a3d32" stroke-width="2" fill="none"/>'}</g>
 ${B('f_hay',`<g>${[[104,326],[132,334],[118,310]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect x="-14" y="-10" width="28" height="20" rx="4" fill="#f0c860" stroke="#b08a2a" stroke-width="2"/><path d="M-14-3h28M-14 4h28" stroke="#d9a83a" stroke-width="2"/>${W?'<rect x="-14" y="-12" width="28" height="5" rx="2" fill="#fff"/>':''}</g>`).join('')}</g>`)}
 ${B('f_dog',`<g transform="translate(140 372)"><rect x="-20" y="-10" width="40" height="30" fill="#a8662c" stroke="#6b3a16" stroke-width="2"/><path d="M-26-8L0-30L26-8Z" fill="#c8302a"/>${W?'<path d="M-28-7L0-32L28-7Q20-12 0-24Q-20-12-28-7Z" fill="#fff"/>':''}<path d="M-9 20v-14a9 9 0 0 1 18 0v14z" fill="#3a2410"/><g transform="translate(24 14)"><ellipse rx="12" ry="7" fill="#c98a4a"/><circle cx="-10" cy="-8" r="7" fill="#c98a4a"/><path d="M-16-12l-3 8 5-2z" fill="#8a5a2a"/><circle cx="-12" cy="-9" r="1.3" fill="#222"/><g class="wag"><path d="M11-2q8-8 6-14" stroke="#c98a4a" stroke-width="4" fill="none" stroke-linecap="round"/></g></g></g>`)}
 ${B('f_fence',`<g>${rails}<rect x="18" y="404" width="171" height="6" fill="#a8662c"/><rect x="18" y="418" width="171" height="6" fill="#a8662c"/><rect x="18" y="508" width="171" height="6" fill="#a8662c"/><rect x="18" y="522" width="171" height="6" fill="#a8662c"/></g>`)}
 ${B('f_cow',`<g transform="translate(100 468)"><g class="bob"><ellipse rx="34" ry="20" fill="#fff" stroke="#333" stroke-width="1.5"/><path d="M-14-16q8 6 2 14q-10 2-12-8zM10 0q10-4 14 6q-4 8-12 4z" fill="#333"/><rect x="-26" y="14" width="7" height="18" fill="#fff" stroke="#333"/><rect x="18" y="14" width="7" height="18" fill="#fff" stroke="#333"/><g transform="translate(34 -12)"><ellipse rx="13" ry="11" fill="#fff" stroke="#333" stroke-width="1.5"/><ellipse cx="6" cy="5" rx="8" ry="6" fill="#ffb0c0"/><path d="M-8-10l-6-6M4-10l4-8" stroke="#c9a26a" stroke-width="3"/><circle cx="-2" cy="-3" r="1.6" fill="#222"/></g><g class="wag"><path d="M-34-6q-10 10-6 22" stroke="#333" stroke-width="2.5" fill="none"/></g></g></g>`)}
 ${B('f_chicken',`<g><g transform="translate(345 362)"><rect x="-26" y="-18" width="52" height="34" fill="#e0482b" stroke="#8a140c" stroke-width="2"/><path d="M-32-16L0-40L32-16Z" fill="#8a5a2a"/>${W?'<path d="M-34-15L0-42L34-15Q20-22 0-34Q-20-22-34-15Z" fill="#fff"/>':''}<rect x="-8" y="-2" width="16" height="18" fill="#3a2410"/><path d="M-8 16L-30 30" stroke="#a8662c" stroke-width="5"/></g>${chick(312,402)}${chick(338,414)}${chick(372,404)}</g>`)}
 ${B('f_tractor',`<g transform="translate(300 452)"><rect x="-30" y="-20" width="44" height="22" rx="4" fill="#3cae2a" stroke="#1d6a12" stroke-width="2"/><rect x="-4" y="-42" width="26" height="24" rx="3" fill="#3cae2a" stroke="#1d6a12" stroke-width="2"/><rect x="0" y="-38" width="18" height="12" fill="#bfe6ff"/><rect x="-24" y="-34" width="5" height="16" fill="#555"/><g transform="translate(12 6)"><g class="spin" style="animation-duration:3s"><circle r="17" fill="#222"/><circle r="8" fill="#ffc72c"/><path d="M-17 0h34M0-17v34" stroke="#444" stroke-width="3"/></g></g><g transform="translate(-22 10)"><circle r="10" fill="#222"/><circle r="4" fill="#ffc72c"/></g>${smoke(-22,-38)}</g>`)}
 ${B('f_pigs',`<g><ellipse cx="320" cy="545" rx="64" ry="22" fill="${W?'#c9d6e6':'#7a5a3a'}"/>${pig(300,536,1)}${pig(346,550,-1)}</g>`)}
 ${B('f_sign',`<g transform="translate(130 568)"><rect x="-4" y="-10" width="8" height="34" fill="#6b4a2a"/><rect x="-44" y="-34" width="88" height="28" rx="6" fill="#a8662c" stroke="#6b3a16" stroke-width="3"/><text x="0" y="-15" text-anchor="middle" font-family="Baloo 2,system-ui" font-weight="800" font-size="14" fill="#fff8ea">Ferma bunicii</text></g>`)}
 ${isDone('f_clean')?'':junk()}
 ${granny(236,410,T,W)}`}

function sceneLac(){const T=THM,W=!!T.snow,P=isDone('l_house');
 const mts=`<path d="M0 240L60 150L110 205L170 120L240 215L300 140L370 210L400 180V260H0Z" fill="${W?'#8fa6c4':'#7d8fb0'}"/><path d="M170 120L150 150L162 146L172 154L186 144ZM60 150L46 172L58 168L68 176ZM300 140L284 162L298 158L310 166Z" fill="#fff"/>`;
 const lamp=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-2" y="-40" width="4" height="40" fill="#333"/><rect x="-7" y="-50" width="14" height="12" rx="2" fill="#ffe680" stroke="#333" stroke-width="2"/><circle class="glow" cy="-44" r="18" fill="#ffe68066"/></g>`;
 return bgSVG(T,W,mts)+`
 <ellipse cx="290" cy="440" rx="150" ry="100" fill="${W?'#e6eef8':'#5aa83a'}"/><ellipse cx="290" cy="440" rx="140" ry="92" fill="url(#water)"/>
 ${W?'<path d="M200 420l40 10M300 390l50 14M260 480l60-6" stroke="#fff" stroke-width="3"/>':'<g class="swim"><path d="M220 410q10-4 20 0M330 470q10-4 20 0M280 500q10-4 20 0" stroke="#ffffff88" stroke-width="2" fill="none"/></g>'}
 <path d="M95 330L125 330L150 600L60 600Z" fill="${T.path}"/>
 ${pine(18,300,1,W)}${pine(185,262,.8,W)}${pine(386,268,.7,W)}
 <g id="cabin"${justBuilt==='l_house'?' class="new"':''}><rect x="34" y="246" width="128" height="86" fill="${P?'#b0703a':'#8a7a6a'}" stroke="${P?'#6b3a16':'#5a4e44'}" stroke-width="3"/>
 ${[258,272,286,300,314].map(y=>`<path d="M34 ${y}h128" stroke="${P?'#8a5226':'#6a5e54'}" stroke-width="2"/>`).join('')}
 <path d="M22 252L98 196L174 252Z" fill="${P?'#2f7a4a':'#5a4e44'}" stroke="${P?'#1d5030':'#3a322c'}" stroke-width="4" stroke-linejoin="round"/>${W?'<path d="M18 254L98 192L178 254Q170 246 160 248L98 204L36 248Q26 246 18 254Z" fill="#fff"/>':''}
 <rect x="130" y="196" width="14" height="30" fill="#8a7a6a"/>${P?smoke(137,190):''}
 <rect x="94" y="280" width="30" height="52" rx="4" fill="${P?'#6b3a16':'#4a3d32'}"/><rect x="48" y="268" width="30" height="26" fill="${P?'#ffe9a0':'#3a322c'}" stroke="${P?'#6b3a16':'#4a3d32'}" stroke-width="4"/>${P?'<circle class="glow" cx="63" cy="281" r="20" fill="#ffe68044"/>':'<path d="M44 270l38 22M44 292l38-22" stroke="#8a6a4a" stroke-width="4"/>'}</g>
 ${B('l_roses',`<g>${[[205,330],[225,338],[245,330],[265,338]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="10" fill="${W?'#e6eef8':'#3f8a2a'}"/>${W?'':`<circle cx="-4" cy="-3" r="3.5" fill="${i%2?'#ff4a6a':'#fff'}"/><circle cx="4" cy="2" r="3.5" fill="#ff4a6a"/><circle cx="2" cy="-6" r="3" fill="${i%2?'#fff':'#ffd02c'}"/>`}</g>`).join('')}</g>`)}
 ${B('l_lighthouse',`<g transform="translate(366 330)"><ellipse cx="0" cy="12" rx="24" ry="8" fill="#8a8f99"/><path d="M-10 10L-6-50L6-50L10 10Z" fill="#fff"/><path d="M-9-6h18v12h-18zM-7-34h14v12h-14z" fill="#e2302a"/><rect x="-8" y="-62" width="16" height="12" fill="#ffe680" stroke="#333" stroke-width="2"/><path d="M-10-62L0-72L10-62Z" fill="#e2302a"/><circle class="glow" cy="-56" r="22" fill="#fff6a088"/></g>`)}
 ${B('l_dock',`<g><rect x="160" y="412" width="96" height="16" fill="#a8662c" stroke="#6b3a16" stroke-width="2"/>${[172,190,208,226,244].map(x=>`<path d="M${x} 412v16" stroke="#6b3a16" stroke-width="1.5"/><rect x="${x-2}" y="426" width="5" height="14" fill="#6b3a16"/>`).join('')}</g>`)}
 ${B('l_boat',`<g transform="translate(310 480)"><g class="swim"><path d="M-34-4L34-4L24 12L-24 12Z" fill="#a8662c" stroke="#6b3a16" stroke-width="2"/><path d="M-30-4h60" stroke="#e2302a" stroke-width="4"/><path d="M-10-6L-30 16M10-6L30 16" stroke="#6b4a2a" stroke-width="3"/></g></g>`)}
 ${B('l_swans',`<g>${[[330,400,1],[372,424,-1]].map(([x,y,f])=>`<g transform="translate(${x} ${y}) scale(${f} 1)"><g class="swim"><ellipse rx="14" ry="7" fill="#fff"/><path d="M8-2q8-4 6-20q-2-6 4-6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M18-28l6 2-6 2z" fill="#ff8a2a"/><circle cx="17" cy="-28" r="1.2" fill="#222"/></g></g>`).join('')}</g>`)}
 ${B('l_tent',`<g transform="translate(62 410)"><path d="M-30 20L0-26L30 20Z" fill="#ff8a2a" stroke="#c45a0a" stroke-width="2"/><path d="M0-26L0 20L-10 20Z" fill="#c45a0a"/>${W?'<path d="M-6-17L0-26L6-17Q0-20-6-17Z" fill="#fff"/>':''}</g>`)}
 ${B('l_fire',`<g transform="translate(112 486)"><circle class="glow" r="30" fill="#ffb02044"/><path d="M-14 8L14 2M-14 2L14 8" stroke="#6b3a16" stroke-width="5" stroke-linecap="round"/><g class="flame"><path d="M0 4Q-12-6-4-18Q-2-10 2-14Q2-24 8-28Q12-14 10-4Q8 4 0 4Z" fill="#ff8a2a"/><path d="M0 4Q-6-4-1-10Q2-6 4-10Q8-2 0 4Z" fill="#ffe14a"/></g>${[...Array(5)].map((_,i)=>`<circle cx="${Math.cos(i*1.25)*20}" cy="${10+Math.sin(i*1.25)*6}" r="5" fill="#9a9a9a"/>`).join('')}</g>`)}
 ${B('l_lamps',`<g>${lamp(150,372)}${lamp(162,452)}${lamp(166,540)}</g>`)}
 ${B('l_bridge',`<g><path d="M232 520Q190 560 168 600H212Q226 566 262 528Z" fill="url(#water)"/><path d="M168 560Q212 532 256 560" stroke="#a8662c" stroke-width="12" fill="none"/><path d="M170 546Q212 518 254 546" stroke="#6b3a16" stroke-width="3" fill="none"/>${[180,200,220,240].map(x=>`<path d="M${x} ${x<212?556-(x-168)*.6:540+(x-212)*.6}v-14" stroke="#6b3a16" stroke-width="3"/>`).join('')}</g>`)}
 ${B('l_hammock',`<g>${pine(22,580,.9,W)}${pine(96,584,.9,W)}<path d="M28 540Q60 568 90 540" stroke="#e2302a" stroke-width="7" fill="none"/><path d="M28 540Q60 562 90 540" stroke="#ffd02c" stroke-width="3" fill="none"/></g>`)}
 ${isDone('l_clean')?'':junk()}
 ${granny(206,470,T,W)}`}

const TASKS_F=[
 {id:'f_clean',name:'Curăță curtea fermei',cost:1,say:'Ce de vechituri! Acum e curat.'},
 {id:'f_barn',name:'Repară hambarul',cost:3,say:'Hambarul e ca nou, roșu ca un măr!'},
 {id:'f_hay',name:'Adu baloți de fân',cost:1,say:'Fân pentru toată iarna.'},
 {id:'f_fence',name:'Fă un țarc',cost:2,say:'Un țarc trainic pentru animale.'},
 {id:'f_cow',name:'Adu o văcuță',cost:2,say:'Ea e Joiana. Lapte proaspăt în fiecare zi!'},
 {id:'f_dog',name:'Cușcă pentru cățel',cost:2,say:'Grivei păzește ferma acum.'},
 {id:'f_chicken',name:'Coteț cu găini',cost:2,say:'Ouă proaspete la micul dejun!'},
 {id:'f_windmill',name:'Ridică moara de vânt',cost:3,say:'Uite cum se învârte moara!'},
 {id:'f_field',name:'Seamănă floarea-soarelui',cost:2,say:'Un lan întreg de sori mici.'},
 {id:'f_tractor',name:'Repară tractorul',cost:3,say:'Pornește din prima! Brrr!'},
 {id:'f_pigs',name:'Adu purceluși',cost:2,say:'Purcelușii adoră noroiul.'},
 {id:'f_sign',name:'Pune firma fermei',cost:1,say:'Ferma bunicii e gata! Ce mândră sunt!'}];
const TASKS_LK=[
 {id:'l_clean',name:'Curăță malul lacului',cost:1,say:'Malul e curat, se vede apa limpede.'},
 {id:'l_house',name:'Renovează cabana',cost:3,say:'Ce cabană călduroasă!'},
 {id:'l_dock',name:'Construiește debarcaderul',cost:2,say:'De aici pescuia bunicul.'},
 {id:'l_tent',name:'Întinde un cort',cost:1,say:'Dormim sub stele!'},
 {id:'l_fire',name:'Aprinde focul de tabără',cost:2,say:'Hai la povești lângă foc.'},
 {id:'l_boat',name:'Barcă cu vâsle',cost:2,say:'O plimbare pe lac?'},
 {id:'l_lamps',name:'Felinare pe alee',cost:2,say:'Acum nu ne mai rătăcim seara.'},
 {id:'l_swans',name:'Lebede pe lac',cost:2,say:'Ce lebede grațioase!'},
 {id:'l_roses',name:'Plantează trandafiri',cost:2,say:'Miroase a trandafiri peste tot.'},
 {id:'l_bridge',name:'Podeț peste pârâu',cost:3,say:'Un podeț ca în povești.'},
 {id:'l_hammock',name:'Hamac între pini',cost:2,say:'Locul perfect de odihnă.'},
 {id:'l_lighthouse',name:'Construiește farul',cost:3,say:'Farul luminează tot lacul! Am terminat totul, dragă!'}];
const AREAS=[
 {name:'Livada',tasks:()=>TASKS,scene:()=>scene()},
 {name:'Ferma',tasks:()=>TASKS_F,scene:sceneFerma,intro:'Livada e gata! Hai să reparăm și <b>ferma</b> de alături.'},
 {name:'Casa de la lac',tasks:()=>TASKS_LK,scene:sceneLac,intro:'Ferma merge strună! Acum aducem la viață <b>cabana de la lac</b>.'}];
SV.area=SV.area||0;if(SV.view==null||SV.view>SV.area)SV.view=SV.area;
const curTasks=()=>AREAS[SV.area].tasks();
function sparkleAt(id){const el=document.querySelector(`#scene [data-id="${id}"],#scene #${id==='paint'?'house':id==='f_barn'?'barn':'cabin'}`);if(!el)return;const r=el.getBoundingClientRect();
 for(let i=0;i<40;i++){const a=Math.random()*7,v=60+Math.random()*160;fxS.push({x:r.left+r.width/2+(Math.random()-.5)*r.width*.6,y:r.top+r.height/2+(Math.random()-.5)*r.height*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,l:.9+Math.random()*.6,c:['#ffe14a','#fff','#ffb020','#ff8ab8'][i%4]})}}

const TICON=`<svg viewBox="0 0 40 40"><path d="M20 3l5 10.5 11.5 1.5-8.4 8 2.1 11.5L20 29l-10.2 5.5 2.1-11.5-8.4-8L15 13z" fill="#ffd02c" stroke="#b37400" stroke-width="2.5"/></svg>`;
let bt;function say(h){const b=$('bubble');b.innerHTML='<span>'+h+'</span>';b.hidden=false;b.style.animation='none';void b.offsetWidth;b.style.animation='';clearTimeout(bt);bt=setTimeout(()=>b.hidden=true,5500)}
function renderHome(){
 const art=useArt(),sc=$('scene');if(art)AS=artSet(thKey())||'p';sc.setAttribute('viewBox',art?VB:'0 0 400 600');sc.setAttribute('preserveAspectRatio',art?'xMidYMax meet':'xMidYMid meet');
 $('home').classList.toggle('art',art);$('home').style.background=art?(AS==='p'?'#1f86f2':'#5ea1fa'):homeBg;if(art){const pr=$('prim'),u=artSrc('prim_plan');if(pr.getAttribute('src')!==u)pr.setAttribute('src',u)}
 sc.innerHTML=AREAS[SV.view].scene();justBuilt=null;$('hStars').textContent=SV.stars;$('hCoins').textContent=SV.coins;$('lvlBtn').textContent='Nivelul '+SV.lvl;
 const ct=curTasks(),nx=ct.find(t=>!SV.done.includes(t.id));$('tBadge').hidden=!((nx&&SV.stars>=nx.cost)||(!nx&&AREAS[SV.area+1]));$('cBadge').hidden=SV.daily===today();
 const g=giftCount();$('gBadge').hidden=!g;$('gBadge').textContent=g;
}
function renderTasks(){
 const ct=curTasks(),n=ct.filter(t=>SV.done.includes(t.id)).length;$('tTitle').textContent=AREAS[SV.area].name;
 $('tProg').style.width=n/ct.length*100+'%';$('tProgT').textContent=n+'/'+ct.length;
 $('tAreas').innerHTML=SV.area?AREAS.slice(0,SV.area+1).map((a,i)=>`<button class="btn sm ${i===SV.view?'':'blue '}o" data-a="${i}">${a.name}</button>`).join(''):'';
 $('tAreas').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{SV.view=+b.dataset.a;save();renderHome();renderTasks()});
 const todo=ct.filter(t=>!SV.done.includes(t.id)).slice(0,3),nx=AREAS[SV.area+1];
 $('tList').innerHTML=todo.length?todo.map(t=>`<div class="task">${TICON}<b>${t.name}</b><button class="btn sm o" data-t="${t.id}"${SV.stars<t.cost?' disabled':''}>Fă-o ${t.cost}★</button></div>`).join('')
  :nx?`<div class="inner" style="font-size:19px">${AREAS[SV.area].name} e gata! Urmează: <b>${nx.name}</b></div><button class="btn o" id="nextArea">Mergi la ${nx.name}</button>`
  :'<div class="inner" style="font-size:19px">Ai terminat toate zonele! Joacă mai departe pentru monede și ajutoare. Zone noi vin în curând.</div>';
 $('tList').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const t=ct.find(x=>x.id===b.dataset.t);if(SV.stars<t.cost)return;SV.stars-=t.cost;SV.done.push(t.id);SV.view=SV.area;save();sfx.win();hide('mTasks');justBuilt=t.id;renderHome();setTimeout(()=>sparkleAt(t.id),RM?0:350);say(t.say)});
 const na=$('nextArea');if(na)na.onclick=()=>{SV.area++;SV.view=SV.area;save();hide('mTasks');renderHome();sfx.win();toast('Zonă nouă!');say(AREAS[SV.area].intro)};
}
$('tasksBtn').onclick=()=>{au();renderTasks();show('mTasks')};
applyTheme();day();renderHome();
if(!SV.intro){SV.intro=1;save();setTimeout(()=>say('Bună, dragă! Livada mea s-a sălbăticit. Joacă niveluri, câștigă <b>stele</b> și hai s-o aducem la viață!'),400)}
else if(SV.lastHi!==today()+THM.name){SV.lastHi=today()+THM.name;save();setTimeout(()=>say(THM.hi),400)}
}
