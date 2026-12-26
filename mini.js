/* ミニゲーム4種。得点は大きいほど良い値で返す */
const IMG={};for(const k in ART){const i=new Image();i.src=PIC[k].full;IMG[k]=i}
const MINI_RULE=['6秒間、画面をひたすら連打！エナジーをいちばん高くためた人の勝ち。','ランプが金色に光ったらすぐタップ！早押しはペナルティ。3回の平均で競う。','動く針が中央に来たらタップ！3回の合計点で競う。だんだん速くなる。','タップでジャンプ！ハードルにぶつかると減速。先にゴールした人の勝ち。'];
const MINI_UNIT=[v=>v+'回',v=>(-v)+'ms',v=>v+'点',v=>(-v).toFixed(2)+'秒'];

function makeMini(root,{sfx,alive}){
 const $=s=>root.querySelector(s),F='"Reggae One","Zen Kaku Gothic New",sans-serif';
 const stage=()=>{root.innerHTML='<canvas aria-label="ミニゲーム。タップかスペースキーで操作"></canvas>';const c=$('canvas'),x=c.getContext('2d'),r=Math.min(2,devicePixelRatio||1),W=root.clientWidth,H=root.clientHeight;c.width=W*r;c.height=H*r;x.scale(r,r);x.textAlign='center';x.textBaseline='middle';return{x,W,H}};
 let tap=null;const hit=e=>{if(tap&&(e.type==='pointerdown'||(e.code==='Space'||e.code==='Enter')&&!e.repeat)){e.preventDefault();tap()}};root.addEventListener('pointerdown',hit);addEventListener('keydown',hit);
 const loop=f=>new Promise(r=>{const a=alive();let t0=performance.now(),l=t0;const k=t=>{if(!a())return;const dt=Math.min(.05,Math.max(0,(t-l)/1000));l=t;if(f(dt,Math.max(0,(t-t0)/1000))===false)return r();requestAnimationFrame(k)};requestAnimationFrame(k)});
 const txt=(x,s,a,b,z,c='#fff',w=0,al='center')=>{x.font=`${z}px ${F}`;x.textAlign=al;if(w){x.lineWidth=w;x.strokeStyle='#2a0a10';x.lineJoin='round';x.strokeText(s,a,b)}x.fillStyle=c;x.fillText(s,a,b)};
 const box=(x,a,b,w,h,r,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.fill()};
 const bg=(x,W,H,a,b)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)};
 const count=async(S,draw)=>{let last=9;await loop((d,t)=>{draw();const n=3-Math.floor(t/.6);if(n!==last){last=n;sfx(n>0?'tick':'go')}S.x.fillStyle='#0006';S.x.fillRect(0,0,S.W,S.H);txt(S.x,n>0?n:'開始！',S.W/2,S.H*.45,n>0?120:76,'#ffd34a',12);if(t>2.3)return false})};
 const G=[
 async(P,h,au)=>{const S=stage(),{x,W,H}=S,T=6,c=P.map(()=>0);let fl=0;const cw=Math.min(120,(W-24)/P.length),x0=(W-cw*P.length)/2,bt=H*.8,top=H*.24;
  const draw=t=>{bg(x,W,H,'#3b1161','#c22a5a');txt(x,t==null?'連打の準備！':`残り ${Math.max(0,T-t).toFixed(1)}秒`,W/2,H*.09,30,'#fff',6);P.forEach((p,i)=>{const a=x0+cw*i+8,w=cw-16,hh=(bt-top)*Math.min(1,c[i]/62);box(x,a,top,w,bt-top,16,'#0005');if(hh>6)box(x,a+5,bt-hh,w-10,hh-4,10,p.color);if(hh>30)box(x,a+11,bt-hh+8,7,hh-24,3.500,'#fff6');const q=w+(i===h&&fl>0?12:0);x.drawImage(IMG[p.id],a+w/2-q/2,bt-hh-q*.86,q,q);txt(x,Math.floor(c[i]),a+w/2,bt+24,26,i===h?'#ffd34a':'#fff',5);if(i===h)txt(x,'あなた',a+w/2,bt+50,15,'#ffd34a')});txt(x,'画面を連打！',W/2,H*.95,20)};
  await count(S,()=>draw());tap=()=>{c[h]++;fl=.08;sfx('tap')};
  await loop((d,t)=>{fl-=d;P.forEach((_,i)=>{if(i!==h)c[i]=au[i]*Math.min(1,t/T+(t<T?Math.sin(t*5+i)*.015:0))});draw(t);if(t>=T)return false});tap=null;return c.map((v,i)=>i===h?v:au[i])},
 async(P,h,au)=>{const S=stage(),{x,W,H}=S,res=P.map(()=>[]);let st='wait',msg='';const cw=Math.min(130,(W-20)/P.length),x0=(W-cw*P.length)/2,R=Math.min(W*.3,H*.19);
  const draw=n=>{bg(x,W,H,st==='go'?'#ff9a1f':'#13204a',st==='go'?'#ffe07a':'#2f5aa8');txt(x,`${n+1}／3回目`,W/2,H*.08,28,'#fff',6);x.fillStyle='#0004';x.beginPath();x.arc(W/2,H*.36+10,R+14,0,7);x.fill();x.fillStyle='#2a0a10';x.beginPath();x.arc(W/2,H*.36,R+14,0,7);x.fill();x.fillStyle=st==='go'?'#ffe14a':st==='bad'?'#e0392f':'#4a5a86';x.beginPath();x.arc(W/2,H*.36,R,0,7);x.fill();x.fillStyle='#ffffff40';x.beginPath();x.ellipse(W/2-R*.3,H*.36-R*.4,R*.4,R*.22,-.6,0,7);x.fill();txt(x,st==='go'?'今だ！':st==='wait'?'まだ…':msg,W/2,H*.36,st==='go'?R*.55:R*.36,st==='go'?'#a3121f':'#fff',st==='go'?0:6);
   P.forEach((p,i)=>{const a=x0+cw*i+cw/2;x.drawImage(IMG[p.id],a-cw*.36,H*.62,cw*.72,cw*.72);[0,1,2].forEach(k=>txt(x,res[i][k]?`${res[i][k]}ms`:'—',a,H*.62+cw*.85+k*24,17,i===h?'#ffd34a':'#fff',4))})};
  await count(S,()=>draw(0));
  for(let n=0;n<3;n++){st='wait';const w=1.100+Math.random()*2.100;let v=0,g0=0;tap=()=>{if(st==='wait'){v=900;st='bad';msg='早い！'}else if(st==='go'){v=Math.round(performance.now()-g0);st='ok';msg=v+'ms'}tap=null;sfx(v>=900?'bad':'good')};
   await loop((d,t)=>{if(st==='wait'&&t>=w){st='go';sfx('go')}draw(n);if(st==='go'&&!g0)g0=performance.now();if(v)return false;if(st==='go'&&performance.now()-g0>1200){v=1200;st='bad';msg='おそい…';tap=null;return false}});
   P.forEach((_,i)=>res[i].push(i===h?v:Math.max(160,Math.round(-au[i]+[-30,45,-15][n]+(Math.random()-.5)*20))));await loop((d,t)=>{draw(n);if(t>1)return false})}
  return res.map(r=>-Math.round(r.reduce((a,b)=>a+b)/3))},
 async(P,h,au)=>{const S=stage(),{x,W,H}=S,pt=P.map((_,i)=>{if(i===h)return[];const a=au[i]/3,o=[a+(Math.random()-.5)*12,a+(Math.random()-.5)*12];return[...o,au[i]-o[0]-o[1]].map(v=>Math.max(0,Math.min(100,Math.round(v))))});let pos=0,msg='',shown=0;const gw=Math.min(W-40,560),gx=W/2,gy=H*.34;
  const draw=n=>{bg(x,W,H,'#0c4a4f','#1f9c86');txt(x,`${n+1}／3回目`,W/2,H*.08,28,'#fff',6);box(x,gx-gw/2-8,gy-44,gw+16,88,24,'#2a0a10');[['#e0392f',1],['#ff9a3a',.62],['#ffe14a',.32],['#fff6c8',.1]].forEach(([c,k])=>box(x,gx-gw/2*k,gy-34,gw*k,68,Math.min(16,gw*k/2),c));x.fillStyle='#2a0a10';x.fillRect(gx+pos*gw/2-5,gy-56,10,112);x.beginPath();x.moveTo(gx+pos*gw/2-16,gy-72);x.lineTo(gx+pos*gw/2+16,gy-72);x.lineTo(gx+pos*gw/2,gy-46);x.fill();txt(x,msg||'中央でタップ！',W/2,gy+86,30,'#ffd34a',6);
   P.forEach((p,i)=>{const y=H*.56+i*Math.min(62,H*.1),s=Math.min(52,H*.09),v=pt[i].slice(0,i===h?3:shown).reduce((a,b)=>a+b,0),bw=Math.min(W-160,420),bx=(W-bw-110)/2;x.drawImage(IMG[p.id],bx,y-s/2,s,s);box(x,bx+58,y-11,bw,22,11,'#0005');if(v>8)box(x,bx+58,y-11,bw*v/300,22,11,p.color);txt(x,v,bx+bw+86,y,22,i===h?'#ffd34a':'#fff',4)})};
  await count(S,()=>draw(0));for(let n=0;n<3;n++){let v=null,ph=Math.random()*6;msg='';tap=()=>{v=Math.max(0,Math.round(100*(1-1.300*Math.abs(pos))));tap=null;sfx(v>75?'good':'dice')};
   await loop((d,t)=>{if(v!=null)return false;ph+=d*[3,4,5.200][n];pos=Math.sin(ph);draw(n);if(t>7){v=0;tap=null}});pt[h].push(v);shown=n+1;msg=v>=95?`ど真ん中！ ${v}点`:v>=70?`いいね！ ${v}点`:`${v}点`;await loop((d,t)=>{draw(n);if(t>1)return false})}
  return pt.map(a=>a.reduce((p,q)=>p+q,0))},
 async(P,h)=>{const S=stage(),{x,W,H}=S,L=100,V=L/11,HU=[...Array(9)].map((_,i)=>12+i*10),J=.62;const O=P.map((p,i)=>({x:0,j:-1,slow:0,n:0,end:0,miss:HU.map(()=>i!==h&&Math.random()<.52-.55*p.mini),delay:i===h?0:Math.random()*.4}));
  const lh=Math.min(120,H*.6/P.length),y0=H*.29,sx=Math.max(24,W/46);const hgt=o=>o.j<0?0:Math.sin(Math.min(1,o.j/J)*Math.PI);
  const draw=t=>{bg(x,W,H,'#58b8f0','#d8f4ff');const cam=O[h].x;x.fillStyle='#7cc35a';x.fillRect(0,y0-26,W,H);for(let i=0;i<14;i++){const a=((i*90-cam*sx*.35)%(W+180)+W+180)%(W+180)-90;x.fillStyle='#4f9e45';x.beginPath();x.arc(a,y0-24,34,Math.PI,0);x.fill()}
   txt(x,t==null?'位置について':`${t.toFixed(1)}秒`,W/2,H*.09,30,'#fff',6);const X=u=>W*.27+(u-cam)*sx;
   P.forEach((p,i)=>{const y=y0+lh*i;x.fillStyle=i===h?'#e8703a':'#c9552c';x.fillRect(0,y,W,lh-6);x.fillStyle='#fff';x.fillRect(0,y+lh-9,W,3);const g=X(L);for(let k=0;k<6;k++){x.fillStyle=k%2?'#111':'#fff';x.fillRect(g,y+k*(lh-6)/6,10,(lh-6)/6)}
    HU.forEach((u,k)=>{const a=X(u);if(a<-30||a>W+30)return;x.fillStyle='#fff';x.fillRect(a-3,y+lh*.42,5,lh*.46);x.fillStyle=O[i].hits?.[k]?'#888':'#ffd34a';x.fillRect(a-12,y+lh*.4,24,9)});
    const o=O[i],s=lh*.82,yy=y+lh*.86-s-hgt(o)*lh*.62+(o.j<0?Math.abs(Math.sin(o.x*2))*-4:0);x.fillStyle='#0003';x.beginPath();x.ellipse(X(o.x),y+lh*.86,s*.3,5,0,0,7);x.fill();x.save();x.translate(X(o.x),yy+s/2);x.rotate(o.slow>0?-.35:.08);x.drawImage(IMG[p.id],-s/2,-s/2,s,s);x.restore();if(o.end)txt(x,o.end.toFixed(2)+'秒',W-54,y+lh*.45,20,'#fff',5);if(i===h&&!o.end)txt(x,'あなた',X(o.x),yy-6,14,'#fff',4)});
   box(x,20,H*.145,W-40,8,4,'#0004');P.forEach((p,i)=>x.drawImage(IMG[p.id],14+(W-60)*O[i].x/L,H*.145-10,28,28));txt(x,'タップでジャンプ！',W/2,H*.95,22,'#fff',5)};
  await count(S,()=>draw());tap=()=>{if(O[h].j<0&&!O[h].end){O[h].j=0;sfx('hop')}};
  await loop((d,t)=>{O.forEach((o,i)=>{if(o.end)return;if(t<o.delay)return;if(o.j>=0){o.j+=d;if(o.j>=J)o.j=-1}const u=HU[o.n];if(i!==h&&u!=null&&!o.miss[o.n]&&o.j<0&&u-o.x<V*J*.48)o.j=0;o.slow-=d;o.x+=V*(o.slow>0?.25:1)*d;if(u!=null&&o.x>=u){if(hgt(o)<.42){o.slow=1.200;(o.hits??={})[o.n]=1;if(i===h)sfx('bad')}o.n++}if(o.x>=L){o.x=L;o.end=t;if(i===h){tap=null;sfx('good')}}});draw(t);if(O[h].end&&t>O[h].end+1.200||t>24)return false});tap=null;
  return O.map(o=>-(Math.round((o.end||11+(L-o.x)/V+9)*100)/100))}];
 const kit={root,stage,loop,txt,box,bg,count,sfx,setTap:f=>tap=f};
 return Object.assign(async(g,P,title,sides,note)=>{const h=P.findIndex(p=>p.kind==='human'),au=P.map(p=>miniAuto(g,p.mini));if(h<0)return au;
  root.hidden=false;const mem=l=>l.map(p=>`<span>${port(p.id)}<b>${p.name}</b></span>`).join('');
  root.innerHTML=`<div class="mcard"><p class="fmt">${title}</p><h2>${MINI_NAMES[g]}</h2><div class="mt">${sides?`<div class="tb">${mem(sides[0])}</div><i>VS</i><div class="tr">${mem(sides[1])}</div>`:P.length===2?`<div class="tb">${mem([P[0]])}</div><i>VS</i><div class="tr">${mem([P[1]])}</div>`:`<div>${mem(P)}</div>`}</div><p>${MINI_RULE[g]}</p>${note?`<p><b>${note}</b></p>`:''}<button class="pri">はじめる</button></div>`;
  await new Promise(r=>$('button').onclick=()=>{sfx('tap');r()});const s=await G[g](P,h,au);root.hidden=true;root.innerHTML='';return s},{kit})}
