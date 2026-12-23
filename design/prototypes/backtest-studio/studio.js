'use strict';
const D = window.DATA, $ = id => document.getElementById(id), CAP = D.capital;
const C = { up:'#2bb56a', dn:'#e0657a', gold:'#c9a66b', dim:'#9aa79d', edge:'#16211b', text:'#f4f1e8' };
const LINES = ['#c9a66b','#2bb56a','#6b95d8','#e0657a','#a08fe0','#56b3b3'];
const TABS = [['visual','Visual Backtest'],['practice','Practice Trading'],['report','Report'],['optimize','Optimizer'],['compare','Compare'],['robust','Robustness'],['prop','Prop Firm Test']];
const S = { tab:'visual', mkt:'GOLD', st:2, a:2, b:2, cur:4999, n:140, right:null, play:false, speed:8, sel:-1, pins:[], metric:'net',
  prac:{ cur:900, trades:[], risk:1, sl:2, tp:3, blind:false, notes:{} }, cost:1, rot:.7,
  prop:{ target:8, daily:5, total:10, days:5, limit:60, mult:1 } };
const nf = (v,d=0) => v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const money = v => (v<0?'−':'+')+'$'+nf(Math.abs(v)), pct = (v,d=1) => (v<0?'−':'+')+nf(Math.abs(v),d)+'%', cls = v => v>=0?'up':'dn';
const dt = ts => new Date(ts*1000).toISOString().slice(0,16).replace('T',' ');
const M = () => D.markets[S.mkt], key = (st=S.st,a=S.a,b=S.b) => `${st}_${a}_${b}`, stOf = i => D.strats[i];
const usd = v => (v<-49?'−':'')+'$'+nf(Math.abs(v)/1000,Math.abs(v)<2e4?1:0)+'k';
const px = v => nf(v, M().dp);
let raf = 0, toastT = 0;
function toast(t){ $('toast').textContent=t; $('toast').className='on'; clearTimeout(toastT); toastT=setTimeout(()=>$('toast').className='',1900); }

// ---------- numbers ----------
const cache = new Map();
/* Marks open trades to each bar's close and charges fees when they happen, like the engine. */
function curve(m, trades, fee){
  const n=m.c.length, eq=new Float64Array(n); let cash=CAP, k=0;
  const ev=trades.slice().sort((x,y)=>x[0]-y[0]); let open=[];
  for(let i=0;i<n;i++){
    while(k<ev.length&&ev[k][0]===i){ cash-=ev[k][3]*ev[k][7]*fee; open.push(ev[k++]); }
    open=open.filter(t=>{ if(t[1]===i){ cash+=(t[4]-t[3])*t[2]*t[7]-t[4]*t[7]*fee; return false; } return true; });
    let u=0; for(const t of open) u+=(m.c[i]-t[3])*t[2]*t[7];
    eq[i]=cash+u;
  }
  return eq;
}
function stats(m, trades, eq){
  const w=trades.filter(t=>t[8]>0), l=trades.filter(t=>t[8]<=0), sum=a=>a.reduce((s,t)=>s+t[8],0), gw=sum(w), gl=-sum(l);
  let pk=CAP,dd=0; for(const v of eq){ pk=Math.max(pk,v); dd=Math.max(dd,(pk-v)/pk*100); }
  return { net:gw-gl, n:trades.length, win:trades.length?w.length/trades.length*100:0, pf:gl?gw/gl:(gw?Infinity:0), dd,
    avg:trades.length?(gw-gl)/trades.length:0, aw:w.length?gw/w.length:0, al:l.length?-gl/l.length:0,
    fees:trades.reduce((s,t)=>s+t[9],0), bh:(m.c.at(-1)/m.o[0]-1)*100 };
}
function run(mkt=S.mkt, k=key()){
  const id=mkt+k; if(cache.has(id)) return cache.get(id);
  const m=D.markets[mkt], r=m.runs[k], eq=curve(m,r.t,m.fee), out={ ...stats(m,r.t,eq), net:r.net, dd:r.dd, sh:r.sh, t:r.t, eq };
  cache.set(id,out); return out;
}
const pfTxt = v => v===Infinity?'∞':nf(v,2);
function byDay(eq,ts){ const d=[]; let last=CAP; for(let i=0;i<eq.length;i++){ const a=Math.floor(ts[i]/86400), b=i+1<ts.length?Math.floor(ts[i+1]/86400):-1; if(a!==b){ d.push({day:a,r:eq[i]/last-1}); last=eq[i]; } } return d; }
function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const q = (a,p)=>a[Math.min(a.length-1,Math.floor(p*a.length))];
function monte(tr, runs=1000){
  const r=rng(7), n=tr.length, paths=Array.from({length:n+1},()=>new Float64Array(runs)), fin=[], dds=[];
  for(let s=0;s<runs;s++){ let e=CAP,p=CAP,d=0; paths[0][s]=CAP; for(let i=1;i<=n;i++){ e+=tr[Math.floor(r()*n)][8]; p=Math.max(p,e); d=Math.max(d,(p-e)/p*100); paths[i][s]=e; } fin.push(e); dds.push(d); }
  paths.forEach(a=>a.sort()); fin.sort((a,b)=>a-b); dds.sort((a,b)=>a-b); return { paths, fin, dds, loss:fin.filter(x=>x<CAP).length/runs*100 };
}
function neighbours(){ // share of adjacent settings that also make money
  let ok=0,n=0; for(let i=-1;i<2;i++) for(let j=-1;j<2;j++){ const a=S.a+i,b=S.b+j; if((i||j)&&a>=0&&b>=0&&a<8&&b<8){ n++; if(M().runs[key(S.st,a,b)].net>0) ok++; } } return ok/n*100;
}
function checks(){
  const r=run(), wf=M().wf[S.st], wins=wf.filter(f=>f.oosNetProfit>0).length, top=r.t.map(t=>t[8]).sort((a,b)=>b-a).slice(0,3).reduce((a,b)=>a+b,0);
  const mc=r.t.length?monte(r.t):{loss:100};
  return [[r.net>0,'Makes money after fees'],[r.t.length>=100,`At least 100 trades (${r.t.length})`],[r.dd<15,`Drawdown under 15% (${nf(r.dd,1)}%)`],
    [r.net-top>0,'Still wins without its 3 best trades'],[neighbours()>=70,`Nearby settings also win (${nf(neighbours())}%)`],
    [wins>=4,`Wins on unseen data (${wins} of ${wf.length})`],[mc.loss<10,`Loses in under 10% of reshuffles (${nf(mc.loss)}%)`]];
}
// ---------- canvas ----------
function canvas(el){ const w=el.clientWidth||300,h=el.clientHeight||200,d=devicePixelRatio||1; if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){ el.width=Math.round(w*d); el.height=Math.round(h*d); } const x=el.getContext('2d'); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h); x.font='11px system-ui,sans-serif'; return [x,w,h]; }
function axis(x,w,h,lo,hi,fmt,R=58,T=8,B=8,rows=4){ const y=v=>T+(hi-v)/(hi-lo||1)*(h-T-B); x.textAlign='left'; for(let i=0;i<=rows;i++){ const v=lo+(hi-lo)*i/rows; x.strokeStyle=C.edge; x.beginPath(); x.moveTo(0,y(v)); x.lineTo(w-R,y(v)); x.stroke(); x.fillStyle=C.dim; x.fillText(fmt(v),w-R+5,Math.min(h-3,Math.max(10,y(v)+4))); } return y; }
function path(x,n,X,Y,col,wd=1.6,dash=[]){ x.strokeStyle=col; x.lineWidth=wd; x.setLineDash(dash); x.beginPath(); for(let i=0;i<n;i++) i?x.lineTo(X(i),Y(i)):x.moveTo(X(i),Y(i)); x.stroke(); x.setLineDash([]); x.lineWidth=1; }
function lineChart(el, series, fmt, opts={}){ const [x,w,h]=canvas(el); let lo=Infinity,hi=-Infinity; for(const s of series) for(const v of s.d){ lo=Math.min(lo,v); hi=Math.max(hi,v); } if(!isFinite(lo)) return; const y=axis(x,w,h,lo,hi,fmt), W=w-58;
  for(const s of series){ const step=Math.max(1,Math.floor(s.d.length/W)), idx=[]; for(let i=0;i<s.d.length;i+=step) idx.push(i); if(idx.at(-1)!==s.d.length-1) idx.push(s.d.length-1); const X=i=>idx[i]/(s.d.length-1||1)*W, Y=i=>y(s.d[idx[i]]);
    if(s.fill){ x.fillStyle=s.fill; x.beginPath(); x.moveTo(0,y(opts.base??lo)); idx.forEach((_,i)=>x.lineTo(X(i),Y(i))); x.lineTo(W,y(opts.base??lo)); x.fill(); } path(x,idx.length,X,Y,s.c,s.w||1.6,s.dash); } }
function bars(el, vals, labels, fmt){ const [x,w,h]=canvas(el), lo=Math.min(0,...vals), hi=Math.max(0,...vals), y=axis(x,w,h,lo,hi,fmt,58,8,22), W=(w-58)/vals.length; x.textAlign='center'; vals.forEach((v,i)=>{ x.fillStyle=(labels.col?labels.col[i]:v>=0)?C.up:C.dn; const a=y(Math.max(v,0)), b=y(Math.min(v,0)); x.fillRect(i*W+W*.12,a,W*.76,Math.max(1,b-a)); if(labels.t[i]){ x.fillStyle=C.dim; x.fillText(labels.t[i],i*W+W/2,h-6); } }); }

/* Price chart. Nothing after `cur` is ever drawn. */
function price(el, cur, trades, sel, blind){
  const m=M(), [x,w,h]=canvas(el), R=66, W=w-R, bw=W/S.n, right=S.right==null?cur+6:S.right, left=Math.floor(right-S.n+1), i0=Math.max(0,left), i1=Math.min(cur,Math.ceil(right));
  el._geo={left,bw}; if(i1<i0){ x.fillStyle=C.dim; x.fillText('No candles revealed here yet. Press Follow to return to the test.',20,50); return; }
  let lo=Infinity,hi=-Infinity; for(let i=i0;i<=i1;i++){ lo=Math.min(lo,m.l[i]); hi=Math.max(hi,m.h[i]); }
  const vis=trades.filter(t=>t[0]<=Math.min(cur,right)&&t[1]>=left); 
  vis.forEach(t=>{ if(vis.length<9||t[1]>cur){ lo=Math.min(lo,t[5],t[6]); hi=Math.max(hi,t[5],t[6]); } });
  const pad=(hi-lo||1)*.09; lo-=pad; hi+=pad; const y=axis(x,w,h,lo,hi,px,R,4,22,6), X=i=>(i-left+.5)*bw;
  x.save(); x.beginPath(); x.rect(0,0,W,h-20); x.clip();
  for(const t of vis){ const a=X(t[0]), e=X(Math.min(t[1],cur)); x.fillStyle='rgba(43,181,106,.13)'; x.fillRect(a,Math.min(y(t[3]),y(t[6])),Math.max(2,e-a),Math.abs(y(t[3])-y(t[6]))); x.fillStyle='rgba(224,101,122,.13)'; x.fillRect(a,Math.min(y(t[3]),y(t[5])),Math.max(2,e-a),Math.abs(y(t[3])-y(t[5]))); }
  for(let i=i0;i<=i1;i++){ const u=m.c[i]>=m.o[i]; x.strokeStyle=x.fillStyle=u?C.up:C.dn; x.beginPath(); x.moveTo(X(i),y(m.h[i])); x.lineTo(X(i),y(m.l[i])); x.stroke(); const a=y(Math.max(m.o[i],m.c[i])), b=y(Math.min(m.o[i],m.c[i])); x.fillRect(X(i)-bw*.36,a,Math.max(1,bw*.72),Math.max(1,b-a)); }
  const lab=(i,p,txt,col,down)=>{ x.textAlign='center'; const yy=y(p)+(down?-10:10), s=down?-1:1; x.fillStyle=col; x.beginPath(); x.moveTo(X(i),yy); x.lineTo(X(i)-5,yy+7*s); x.lineTo(X(i)+5,yy+7*s); x.fill(); if(bw>4){ const tw=x.measureText(txt).width+8; x.fillRect(X(i)-tw/2,down?yy-23:yy+7,tw,16); x.fillStyle='#05080a'; x.fillText(txt,X(i),down?yy-11:yy+19); } };
  for(const t of vis){ const done=t[1]<=cur; if(done){ x.strokeStyle=t[8]>0?C.up:C.dn; x.setLineDash([4,3]); x.beginPath(); x.moveTo(X(t[0]),y(t[3])); x.lineTo(X(t[1]),y(t[4])); x.stroke(); x.setLineDash([]); }
    lab(t[0],t[2]>0?m.l[t[0]]:m.h[t[0]],t[2]>0?'BUY':'SELL',C.gold,t[2]<0); if(done) lab(t[1],t[2]>0?m.h[t[1]]:m.l[t[1]],money(t[8]),t[8]>0?C.up:C.dn,t[2]>0); }
  if(sel){ x.strokeStyle=C.gold; x.strokeRect(X(sel[0])-bw,3,X(Math.min(sel[1],cur))-X(sel[0])+2*bw,h-28); }
  x.restore(); if(right>=cur){ const v=m.c[cur]; x.strokeStyle=C.gold; x.setLineDash([2,3]); x.beginPath(); x.moveTo(0,y(v)); x.lineTo(W,y(v)); x.stroke(); x.setLineDash([]); x.fillStyle=C.gold; x.fillRect(W,y(v)-8,R,16); x.fillStyle='#05080a'; x.textAlign='left'; x.fillText(px(v),W+4,y(v)+4); }
  x.fillStyle=C.dim; x.textAlign='center'; const st=Math.max(1,Math.round(110/bw)); for(let i=Math.ceil(i0/st)*st;i<=i1;i+=st) if(X(i)>40&&X(i)<W-40) x.fillText(blind?'bar '+i:dt(m.ts[i]).slice(5),X(i),h-6);
}
function tip(i,cur,blind){ const m=M(), el=$('tip'); if(!el) return; i=i==null?cur:Math.max(0,Math.min(cur,i)); el.innerHTML=`${blind?'Hidden market':S.mkt+' · 1H · '+dt(m.ts[i])} &nbsp; O <b>${px(m.o[i])}</b> H <b>${px(m.h[i])}</b> L <b>${px(m.l[i])}</b> C <b>${px(m.c[i])}</b>`; }
function wire(el, cur, draw, blind){
  let drag=null; const at=e=>{ const g=el._geo, r=el.getBoundingClientRect(); return Math.floor((e.clientX-r.left)/g.bw+g.left); };
  el.onpointerdown=e=>{ drag={x:e.clientX,r:S.right??cur()+6}; el.setPointerCapture(e.pointerId); };
  el.onpointermove=e=>{ if(drag&&Math.abs(e.clientX-drag.x)>3){ S.right=Math.max(20,Math.min(M().c.length+20,drag.r-(e.clientX-drag.x)/el._geo.bw)); draw(); } tip(at(e),cur(),blind()); };
  el.onpointerup=el.onpointercancel=()=>drag=null; el.onpointerleave=()=>tip(null,cur(),blind());
  el.addEventListener('wheel',e=>{ e.preventDefault(); S.n=Math.max(30,Math.min(900,Math.round(S.n*(e.deltaY>0?1.15:.87)))); draw(); },{passive:false});
}
const opt=(a,b,t)=>`<option value="${a}"${String(a)===String(b)?' selected':''}>${t}</option>`;
const transport=()=>`<button id="back" aria-label="Back one candle" title="Back one candle (←)">◀ 1</button><button id="play" class="gold" title="Play or pause (Space)">▶ Play</button><button id="fwd" aria-label="Forward one candle" title="Forward one candle (→)">1 ▶</button>
 <select id="spd" aria-label="Playback speed">${[[2,'Slow'],[8,'Normal'],[30,'Fast'],[120,'Very fast']].map(z=>opt(z[0],S.speed,z[1])).join('')}</select><button id="fol" title="Return to the newest candle">Follow</button>`;
function kpis(r,extra=''){ const z=[['Net profit',money(r.net),cls(r.net)],['Return',pct(r.net/CAP*100),cls(r.net)],['Max drawdown',(r.dd?'−':'')+nf(r.dd,1)+'%',r.dd?'dn':''],['Win rate',nf(r.win,1)+'%',''],['Profit factor',pfTxt(r.pf),r.pf>=1?'up':'dn'],['Trades',r.n,''],['Avg trade',money(r.avg),cls(r.avg)]]; if(r.sh!=null) z.push(['Sharpe',nf(r.sh,2),cls(r.sh)],['Buy & hold',pct(r.bh),cls(r.bh)]); $('kpis').innerHTML=z.map(a=>`<div class="k"><span>${a[0]}</span><b class="${a[2]}">${a[1]}</b></div>`).join('')+extra; }

// ---------- views ----------
const V={};
/* Results so far: only trades already closed at `cur`, so the numbers never peek ahead. */
function soFar(m,tr,eq,cur){ const cl=tr.filter(t=>t[1]<=cur); return {...stats(m,cl,eq.subarray(0,cur+1)),bh:(m.c[cur]/m.o[0]-1)*100}; }
V.visual=()=>{
  const m=M(), r=run(); $('view').innerHTML=`<div class="vis"><div class="vl"><div class="bar"><button id="start">Watch from start</button>${transport()}<button id="end">Show all</button><span class="sp"></span><span class="dim" id="pos"></span></div>
  <div class="cv" id="cc"><canvas id="c1" aria-label="Price chart with strategy trades"></canvas><div id="tip"></div></div><input type="range" id="seek" min="200" max="${m.c.length-1}" aria-label="Test position"><div class="cv" id="ce"><canvas id="c2" aria-label="Account equity"></canvas></div></div>
  <div class="card vl"><h3>Trades <small>click one to jump to it</small></h3><div class="list" id="tl"></div></div></div>`;
  let shown=-1;
  const draw=()=>{ const cur=S.cur; $('seek').value=cur; $('pos').textContent=dt(m.ts[cur])+' UTC'; const st=cur===m.c.length-1?r:soFar(m,r.t,r.eq,cur); kpis(st);
    price($('c1'),cur,r.t,r.t[S.sel]); tip(null,cur);
    const [x,w,h]=canvas($('c2')), ds=[], bs=[], step=Math.max(1,Math.floor(cur/900)); let lo=Infinity,hi=-Infinity; for(let i=0;i<=cur;i+=step){ const b=CAP*m.c[i]/m.o[0]; ds.push(r.eq[i]); bs.push(b); lo=Math.min(lo,r.eq[i],b); hi=Math.max(hi,r.eq[i],b); }
    const y=axis(x,w,h,lo,hi,usd,66,20,6,2), full=(m.c.length-1)/step, X=i=>i/full*(w-66); path(x,bs.length,X,i=>y(bs[i]),C.dim,1,[3,3]); path(x,ds.length,X,i=>y(ds[i]),C.gold,1.8); x.fillStyle=C.gold; x.fillText('Your account',8,13); x.fillStyle=C.dim; x.fillText('┄ Buy and hold',88,13);
    const c=r.t.filter(t=>t[0]<=cur).length+'/'+r.t.filter(t=>t[1]<=cur).length+'/'+S.sel; if(c!==shown){ shown=c; $('tl').innerHTML='<table><tr><th>#</th><th>Entry</th><th>Result</th></tr>'+r.t.map((t,i)=>[t,i]).filter(z=>z[0][0]<=cur).reverse().map(([t,i])=>`<tr class="go ${i===S.sel?'sel':''}" data-i="${i}" tabindex="0"><td><span class="${t[2]>0?'up':'dn'}">${t[2]>0?'▲':'▼'}</span> ${i+1}</td><td>${dt(m.ts[t[0]]).slice(2)}</td><td class="${t[1]<=cur?cls(t[8]):'dim'}">${t[1]<=cur?money(t[8]):'open'}</td></tr>`).join('')+'</table>'; } };
  $('tl').onclick=e=>{ const el=e.target.closest('[data-i]'); if(!el) return; S.sel=+el.dataset.i; const t=r.t[S.sel]; stop(); S.right=Math.min(t[1],S.cur)+Math.round(S.n*.3); draw(); }; $('tl').onkeydown=e=>{ if(e.key==='Enter') e.target.click(); };
  const set=(v,keep)=>{ S.cur=Math.max(200,Math.min(m.c.length-1,v)); if(!keep) S.right=null; draw(); return S.cur<m.c.length-1; };
  $('seek').oninput=e=>{ stop(); set(+e.target.value); }; $('start').onclick=()=>{ S.sel=-1; S.n=140; set(200); start(); }; $('end').onclick=()=>{ stop(); set(1e9); };
  hook(()=>set(S.cur+1),()=>set(S.cur-1),draw); wire($('c1'),()=>S.cur,draw,()=>false); draw();
};
/* Practice trades are re-derived from the current candle every time, so stepping back really undoes them. */
function pracTrades(){ const m=M(),p=S.prac; return p.trades.filter(t=>t.i<=p.cur).map(t=>{ let x=t.close!=null&&t.close<=p.cur?t.close:null, xp=x!=null?m.c[x]:0; const end=x??p.cur;
  for(let j=t.i+1;j<=end;j++){ const s=t.d; if((m.o[j]-t.sl)*s<=0||(m.o[j]-t.tp)*s>=0){ x=j; xp=m.o[j]; break; } if((s>0?m.l[j]:m.h[j])*s<=t.sl*s){ x=j; xp=t.sl; break; } if((s>0?m.h[j]:m.l[j])*s>=t.tp*s){ x=j; xp=t.tp; break; } }
  const open=x==null, e=open?m.c[p.cur]:xp, fee=(t.p+e)*t.q*m.fee; return Object.assign([t.i,open?1e9:x,t.d,t.p,e,t.sl,t.tp,t.q,(e-t.p)*t.d*t.q-fee,fee],{id:t.id,src:t,open}); }); }
V.practice=()=>{
  const m=M(),p=S.prac; $('view').innerHTML=`<div class="vis"><div class="vl"><div class="bar">${transport()}<button id="rand">Random date</button><button id="blind" class="${p.blind?'on':''}" aria-pressed="${p.blind}">Blind mode</button><span class="sp"></span><span id="pos" class="dim"></span></div>
  <div class="cv" id="cc"><canvas id="c1" aria-label="Practice chart"></canvas><div id="tip"></div></div>
  <div class="bar card"><button class="buy" id="buy">BUY</button><button class="sell" id="sell">SELL</button><button id="flat">Close all</button><span class="dim">Risk %</span><input id="risk" aria-label="Risk percent" type="number" min=".1" max="5" step=".1" value="${p.risk}" style="width:66px"><span class="dim">Stop (ATR)</span><input id="sl" aria-label="Stop distance in ATR" type="number" min=".5" max="10" step=".5" value="${p.sl}" style="width:66px"><span class="dim">Target (ATR)</span><input id="tp" aria-label="Target distance in ATR" type="number" min=".5" max="20" step=".5" value="${p.tp}" style="width:66px"></div></div>
  <div class="card vl"><h3>Trade journal <small>add a note to each trade</small></h3><div class="list" id="tl"></div></div></div>`;
  let shown=''; const draw=()=>{ const tr=pracTrades(), done=tr.filter(t=>!t.open), open=tr.filter(t=>t.open); let e=CAP,pk=CAP,dd=0; done.slice().sort((a,b)=>a[1]-b[1]).forEach(t=>{ e+=t[8]; pk=Math.max(pk,e); dd=Math.max(dd,(pk-e)/pk*100); });
    const s={...stats(m,done,[CAP]),dd}, fl=open.reduce((a,t)=>a+t[8],0); kpis(s,`<div class="k"><span>Open P&L</span><b class="${cls(fl)}">${money(fl)}</b></div>`); $('flat').disabled=!open.length; $('pos').textContent=p.blind?'Candle '+p.cur:dt(m.ts[p.cur])+' UTC'; price($('c1'),p.cur,tr,null,p.blind); tip(null,p.cur,p.blind);
    const sig=JSON.stringify(tr.map(t=>[t.id,t.open])); if(sig!==shown){ shown=sig; $('tl').innerHTML=tr.length?tr.slice().reverse().map(t=>`<div style="border-top:1px solid var(--edge);padding:8px 0"><div class="bar"><b class="${t[2]>0?'up':'dn'}">${t[2]>0?'BUY':'SELL'}</b><span class="dim">${px(t[3])}</span><span class="sp"></span><b class="${t.open?'dim':cls(t[8])}">${t.open?'open':money(t[8])}</b></div><textarea data-id="${t.id}" aria-label="Trade note" placeholder="Why did you take this trade?"></textarea></div>`).join(''):'<p class="note">No trades yet. Press BUY or SELL, then play the chart forward.</p>'; $('tl').querySelectorAll('textarea').forEach(a=>a.value=p.notes[a.dataset.id]||''); } };
  const order=d=>{ const c=p.cur; let atr=0; for(let i=c-13;i<=c;i++) atr+=Math.max(m.h[i]-m.l[i],Math.abs(m.h[i]-m.c[i-1]),Math.abs(m.l[i]-m.c[i-1]))/14; const e=m.c[c], bal=CAP+pracTrades().filter(t=>!t.open).reduce((a,t)=>a+t[8],0); p.trades=p.trades.filter(t=>t.i<=c); p.trades.push({id:'t'+Date.now()+p.trades.length,i:c,d,p:e,sl:e-d*p.sl*atr,tp:e+d*p.tp*atr,q:Math.min(bal*p.risk/100/(p.sl*atr),bal*5/e)}); draw(); toast(`${d>0?'Bought':'Sold'} at ${px(e)}`); };
  $('buy').onclick=()=>order(1); $('sell').onclick=()=>order(-1); $('flat').onclick=()=>{ pracTrades().forEach(t=>{ if(t.open) t.src.close=p.cur; }); draw(); };
  for(const k of ['risk','sl','tp']) $(k).onchange=e=>{ const v=Math.max(+e.target.min,Math.min(+e.target.max,+e.target.value||1)); p[k]=v; e.target.value=v; };
  $('tl').oninput=e=>{ p.notes[e.target.dataset.id]=e.target.value; }; $('blind').onclick=()=>{ p.blind=!p.blind; $('blind').className=p.blind?'on':''; $('blind').setAttribute('aria-pressed',p.blind); setup(); draw(); };
  $('rand').onclick=()=>{ stop(); p.trades=[]; p.cur=300+Math.floor(Math.random()*(m.c.length-1200)); S.right=null; draw(); toast('New random date. Trades cleared.'); };
  const set=v=>{ p.cur=Math.max(200,Math.min(m.c.length-1,v)); S.right=null; draw(); return p.cur<m.c.length-1; }; hook(()=>set(p.cur+1),()=>set(p.cur-1),draw); wire($('c1'),()=>p.cur,draw,()=>p.blind); draw();
};
let tick=null, last=0, acc=0, redraw=()=>{};
function hook(f,b,d){ tick=f; redraw=d; $('fwd').onclick=()=>{ stop(); f(); }; $('back').onclick=()=>{ stop(); b(); }; $('play').onclick=()=>S.play?stop():start(); $('spd').onchange=e=>S.speed=+e.target.value; $('fol').onclick=()=>{ S.right=null; d(); }; }
function start(){ if(S.play) return; S.play=true; $('play').textContent='❚❚ Pause'; last=performance.now(); acc=0; const f=t=>{ if(!S.play) return; acc+=Math.min(200,t-last)*S.speed/1000; last=t; const n=Math.min(8,Math.floor(acc)); acc-=Math.floor(acc); for(let i=0;i<n;i++) if(!tick()){ stop(); return; } raf=requestAnimationFrame(f); }; raf=requestAnimationFrame(f); }
function stop(){ S.play=false; cancelAnimationFrame(raf); if($('play')) $('play').textContent='▶ Play'; }

V.report=()=>{
  const m=M(), r=run(); kpis(r); if(!r.t.length) return empty();
  $('view').innerHTML=`<div class="grid"><div class="card s8"><h3>Account growth <small>gold = strategy, grey = buy and hold</small></h3><div class="h"><canvas id="a"></canvas></div></div><div class="card s4"><h3>Drawdown <small>drop from the highest point</small></h3><div class="h"><canvas id="b"></canvas></div></div>
  <div class="card s12"><h3>Monthly returns</h3><div class="heat" id="mon" style="grid-template-columns:repeat(auto-fit,minmax(74px,1fr))"></div></div>
  <div class="card s4"><h3>Profit and loss spread <small>number of trades</small></h3><div class="h"><canvas id="c"></canvas></div></div><div class="card s4"><h3>Best move vs worst move <small>per trade, in R</small></h3><div class="h"><canvas id="d"></canvas></div><p class="note">Green dots won, red dots lost. Red dots far right were winning before they lost.</p></div><div class="card s4"><h3>Buy vs sell trades</h3><div id="ls"></div></div>
  <div class="card s12 scroll"><h3>When it makes money <small>profit by weekday and entry hour, UTC</small></h3><div id="wk" class="heat" style="grid-template-columns:44px repeat(24,minmax(26px,1fr));min-width:760px"></div></div></div>`;
  const bh=m.c.map(c=>CAP*c/m.o[0]); let pk=CAP; const dd=Array.from(r.eq,v=>{ pk=Math.max(pk,v); return -(pk-v)/pk*100; });
  redraw=()=>{ lineChart($('a'),[{d:bh,c:C.dim,w:1},{d:r.eq,c:C.gold,fill:'rgba(201,166,107,.08)'}],usd); lineChart($('b'),[{d:dd,c:C.dn,fill:'rgba(224,101,122,.2)'}],v=>nf(v,1)+'%',{base:0});
    const p=r.t.map(t=>t[8]), lo=Math.min(...p), hi=Math.max(...p), N=16, z=(hi-lo)/N||1, cnt=Array(N).fill(0); p.forEach(v=>cnt[Math.min(N-1,Math.floor((v-lo)/z))]++); bars($('c'),cnt,{t:cnt.map((_,i)=>i%5?'':money(lo+i*z)),col:cnt.map((_,i)=>lo+(i+.5)*z>0)},v=>nf(v));
    const pts=r.t.map(t=>{ let f=0,a=0; const R=Math.abs(t[3]-t[5])||1; for(let j=t[0];j<=t[1];j++){ const u=(t[2]>0?m.h[j]-t[3]:t[3]-m.l[j])/R, w=(t[2]>0?t[3]-m.l[j]:m.h[j]-t[3])/R; f=Math.max(f,u); a=Math.max(a,w); } return [Math.min(f,3),Math.min(a,2),t[8]>0]; }); const [x,w,h]=canvas($('d')), y=axis(x,w,h,0,2,v=>nf(v,1)+'R',40,8,22); x.textAlign='center'; for(let i=0;i<=3;i++){ x.fillStyle=C.dim; x.fillText('+'+i+'R',8+i/3*(w-60),h-5); } pts.forEach(q=>{ x.fillStyle=q[2]?'rgba(43,181,106,.75)':'rgba(224,101,122,.75)'; x.beginPath(); x.arc(8+q[0]/3*(w-60),y(q[1]),3,0,7); x.fill(); }); };
  const mo={}; let prev=CAP; for(let i=0;i<m.ts.length;i++) mo[dt(m.ts[i]).slice(0,7)]=r.eq[i]; $('mon').innerHTML=Object.entries(mo).map(([k,v])=>{ const g=(v/prev-1)*100; prev=v; return `<div style="background:${heat(g/10)};border-radius:4px;padding:8px;text-align:center"><div class="dim">${k}</div><b>${pct(g)}</b></div>`; }).join('');
  $('ls').innerHTML='<table><tr><th></th><th>Buys</th><th>Sells</th></tr>'+(()=>{ const l=stats(m,r.t.filter(t=>t[2]>0),[]), s=stats(m,r.t.filter(t=>t[2]<0),[]); return [['Trades','n',v=>v],['Net profit','net',money],['Win rate','win',v=>nf(v,1)+'%'],['Profit factor','pf',pfTxt],['Average win','aw',money],['Average loss','al',money],['Fees paid','fees',v=>'$'+nf(v)]].map(z=>`<tr><td>${z[0]}</td><td>${z[2](l[z[1]])}</td><td>${z[2](s[z[1]])}</td></tr>`).join(''); })()+'</table>';
  const g=Array.from({length:7},()=>Array(24).fill(0)); r.t.forEach(t=>{ const d=new Date(m.ts[t[0]]*1000); g[d.getUTCDay()][d.getUTCHours()]+=t[8]; }); const mx=Math.max(1,...g.flat().map(Math.abs)); $('wk').innerHTML='<span></span>'+[...Array(24).keys()].map(i=>`<span>${i}</span>`).join('')+[1,2,3,4,5,6,0].filter(d=>g[d].some(Boolean)).map(d=>`<span>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d]}</span>`+g[d].map((v,i)=>`<div title="${i}:00 ${money(v)}" style="height:26px;border-radius:3px;background:${v?heat(v/mx):'#0d1511'}"></div>`).join('')).join(''); redraw();
};
const heat=v=>{ v=Math.max(-1,Math.min(1,v)); return v>=0?`rgba(31,157,85,${.15+.75*v})`:`rgba(192,74,94,${.15-.75*v})`; };
const empty=()=>{ redraw=()=>{}; $('view').innerHTML='<div class="card"><h3>No trades with these settings</h3><p class="note">This rule never triggered. Move the sliders on the left to loosen it.</p></div>'; };
const MET={net:['Net profit',money],pf:['Profit factor',pfTxt],win:['Win rate',v=>nf(v,1)+'%'],dd:['Max drawdown',v=>nf(v,1)+'%'],n:['Trades',v=>v]};
V.optimize=()=>{
  kpis(run()); const s=stOf(S.st), all=[]; for(let a=0;a<8;a++) for(let b=0;b<8;b++) all.push({a,b,r:run(S.mkt,key(S.st,a,b))}); const f=o=>{ const v=o.r[S.metric]; return v===Infinity?5:v; }, vs=all.map(f), mid=S.metric==='net'?0:S.metric==='pf'?1:vs.reduce((a,b)=>a+b)/64, mx=Math.max(...vs.map(v=>Math.abs(v-mid)))||1, sg=S.metric==='dd'?-1:1, prof=all.filter(o=>o.r.net>0).length;
  $('view').innerHTML=`<div class="grid"><div class="card s7"><div class="bar"><h3 style="margin:0">Settings heatmap <small>64 real tests, click any square to load it</small></h3><span class="sp"></span><select id="met" aria-label="Heatmap metric">${Object.entries(MET).map(z=>opt(z[0],S.metric,z[1][0])).join('')}</select></div><div class="scroll" style="margin-top:8px"><div class="heat" id="hm" style="grid-template-columns:52px repeat(8,minmax(56px,1fr));padding:3px"></div></div><p class="note">Across: ${s.b}. Down: ${s.a}. <b class="${prof>32?'up':'dn'}">${prof} of 64</b> settings made money. A lone green square among red ones is probably luck.</p></div>
  <div class="card s5"><h3>3D surface <small>drag to rotate</small></h3><div class="H"><canvas id="sf" style="cursor:grab" aria-label="3D settings surface"></canvas></div></div>
  <div class="card s12 scroll"><h3>Top 10 settings</h3><table><tr><th>${s.a}</th><th>${s.b}</th><th>Net profit</th><th>Drawdown</th><th>Profit factor</th><th>Win rate</th><th>Trades</th></tr>${all.slice().sort((x,y)=>y.r.net-x.r.net).slice(0,10).map(o=>`<tr class="go" data-a="${o.a}" data-b="${o.b}" tabindex="0"><td>${s.av[o.a]}</td><td>${s.bv[o.b]}</td><td class="${cls(o.r.net)}">${money(o.r.net)}</td><td>${nf(o.r.dd,1)}%</td><td>${pfTxt(o.r.pf)}</td><td>${nf(o.r.win,1)}%</td><td>${o.r.n}</td></tr>`).join('')}</table></div></div>`;
  $('hm').innerHTML='<span></span>'+s.bv.map(b=>`<span>${b}</span>`).join('')+s.av.map((v,a)=>`<span>${v}</span>`+s.bv.map((_,b)=>{ const o=all[a*8+b], z=f(o); return `<button data-a="${a}" data-b="${b}" class="${a===S.a&&b===S.b?'cur':''}" aria-label="${s.a} ${v}, ${s.b} ${s.bv[b]}, ${MET[S.metric][1](o.r[S.metric])}" style="background:${heat(sg*(z-mid)/mx)}">${S.metric==='net'?(z<0?'−':'+')+nf(Math.abs(z)/1000,1)+'k':MET[S.metric][1](o.r[S.metric])}</button>`; }).join('')).join('');
  $('met').onchange=e=>{ S.metric=e.target.value; show(); }; $('view').onclick=e=>{ const el=e.target.closest('[data-a]'); if(el&&S.tab==='optimize'){ S.a=+el.dataset.a; S.b=+el.dataset.b; reset(); setup(); show(); toast('Settings loaded'); } }; $('view').onkeydown=e=>{ if(e.key==='Enter'&&e.target.matches('tr[data-a]')) e.target.click(); };
  const lo=Math.min(...vs), hi=Math.max(...vs); redraw=()=>{ const [x,w,h]=canvas($('sf')), ca=Math.cos(S.rot), sa=Math.sin(S.rot), P=(a,b,v)=>{ const p=a/3.5-1,r=b/3.5-1, u=p*ca-r*sa, d=p*sa+r*ca; return [w/2+u*w*.31, h*.6+d*h*.17-((v-lo)/(hi-lo||1)-.4)*h*.5, d]; }; const quads=[]; for(let a=0;a<7;a++) for(let b=0;b<7;b++){ const c=[[a,b],[a+1,b],[a+1,b+1],[a,b+1]], v=c.map(i=>vs[i[0]*8+i[1]]), pt=c.map((i,k)=>P(i[0],i[1],v[k])); quads.push({pt,d:pt.reduce((s,p)=>s+p[2],0),v:v.reduce((s,q)=>s+q)/4}); } quads.sort((a,b)=>a.d-b.d).forEach(k=>{ const z=Math.max(-1,Math.min(1,sg*(k.v-mid)/mx)); x.fillStyle=z>=0?`rgb(${20+20*z},${70+120*z},${50+55*z})`:`rgb(${90-130*z},${50-30*z},${60-50*z})`; x.strokeStyle='#05080a'; x.beginPath(); k.pt.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fill(); x.stroke(); }); const p=P(S.a,S.b,vs[S.a*8+S.b]); x.fillStyle=C.gold; x.beginPath(); x.arc(p[0],p[1],5,0,7); x.fill(); x.textAlign='left'; x.fillText('● current settings',10,16); }; let g=null; $('sf').onpointerdown=e=>{ g=[e.clientX,S.rot]; e.target.setPointerCapture(e.pointerId); }; $('sf').onpointermove=e=>{ if(g){ S.rot=g[1]+(e.clientX-g[0])/120; redraw(); } }; $('sf').onpointerup=()=>g=null; redraw();
};
V.compare=()=>{
  kpis(run()); const ps=S.pins; if(!ps.length){ redraw=()=>{}; $('view').innerHTML='<div class="card"><h3>Nothing to compare yet</h3><p class="note">Pick a market and strategy on the left, then press “Add to Compare”. You can add up to 6.</p></div>'; return; }
  const rs=ps.map(p=>({p,r:run(p.mkt,p.k)})), nm=p=>{ const [s,a,b]=p.k.split('_').map(Number), t=stOf(s); return `${p.mkt} · ${t.name} ${t.av[a]}/${t.bv[b]}`; };
  const corr=(a,b)=>{ const A=new Map(byDay(a.r.eq,D.markets[a.p.mkt].ts).map(z=>[z.day,z.r])), pr=byDay(b.r.eq,D.markets[b.p.mkt].ts).filter(z=>A.has(z.day)).map(z=>[A.get(z.day),z.r]), n=pr.length, ma=pr.reduce((s,z)=>s+z[0],0)/n, mb=pr.reduce((s,z)=>s+z[1],0)/n; let c=0,u=0,v=0; pr.forEach(z=>{ c+=(z[0]-ma)*(z[1]-mb); u+=(z[0]-ma)**2; v+=(z[1]-mb)**2; }); return u&&v?c/Math.sqrt(u*v):0; };
  const best=(k,lo)=>rs.reduce((a,b)=>(lo?b.r[k]<a.r[k]:b.r[k]>a.r[k])?b:a); const B={net:best('net'),dd:best('dd',1),pf:best('pf'),win:best('win'),sh:best('sh')}, td=(z,k,t)=>`<td style="${B[k]===z?'color:var(--gold);font-weight:700':''}">${t}</td>`;
  $('view').innerHTML=`<div class="grid"><div class="card s12"><h3>Account growth, side by side <small>each uses its own market dates</small></h3><div class="H"><canvas id="a"></canvas></div></div><div class="card s7 scroll"><h3>Results <small>gold = best in column</small></h3><table><tr><th>Test</th><th>Net</th><th>Drawdown</th><th>Factor</th><th>Win rate</th><th>Sharpe</th><th></th></tr>${rs.map((z,i)=>`<tr><td><span style="color:${LINES[i]}">●</span> ${nm(z.p)}</td>${td(z,'net',money(z.r.net))}${td(z,'dd',nf(z.r.dd,1)+'%')}${td(z,'pf',pfTxt(z.r.pf))}${td(z,'win',nf(z.r.win,1)+'%')}${td(z,'sh',nf(z.r.sh,2))}<td><button data-x="${i}" aria-label="Remove ${nm(z.p)}">✕</button></td></tr>`).join('')}</table></div>
  <div class="card s5"><h3>Do they move together? <small>daily correlation</small></h3><div class="heat" style="grid-template-columns:repeat(${rs.length+1},1fr)"><span></span>${rs.map((_,i)=>`<span style="color:${LINES[i]}">●</span>`).join('')}${rs.map((a,i)=>`<span style="color:${LINES[i]}">●</span>`+rs.map(b=>{ const c=corr(a,b); return `<div style="background:rgba(201,166,107,${Math.abs(c)*.6});padding:8px 0;text-align:center;border-radius:3px">${nf(c,2)}</div>`; }).join('')).join('')}</div><p class="note">Near 0 means they win and lose at different times, which is good for a portfolio.</p></div></div>`;
  $('view').querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ ps.splice(+b.dataset.x,1); show(); }); redraw=()=>lineChart($('a'),rs.map((z,i)=>({d:z.r.eq,c:LINES[i]})),usd); redraw();
};
V.robust=()=>{
  const m=M(), r=run(); kpis(r); if(!r.t.length) return empty(); const mc=monte(r.t), wf=m.wf[S.st], s=stOf(S.st), srt=r.t.map(t=>t[8]).sort((a,b)=>b-a);
  $('view').innerHTML=`<div class="grid"><div class="card s7"><h3>Luck test <small>1,000 random reshuffles of your trades</small></h3><div class="H"><canvas id="a"></canvas></div><p class="note">Shaded area = 90% of outcomes. Gold = the middle outcome.</p></div><div class="card s5"><h3>What could happen</h3><table>${[['Chance of losing money',nf(mc.loss,1)+'%'],['Bad luck result (worst 5%)',money(q(mc.fin,.05)-CAP)],['Typical result',money(q(mc.fin,.5)-CAP)],['Good luck result (best 5%)',money(q(mc.fin,.95)-CAP)],['Typical drawdown',nf(q(mc.dds,.5),1)+'%'],['Bad luck drawdown (worst 5%)',nf(q(mc.dds,.95),1)+'%'],['Without the 3 best trades',money(r.net-srt.slice(0,3).reduce((a,b)=>a+b,0))],['Without the 10 best trades',money(r.net-srt.slice(0,10).reduce((a,b)=>a+b,0))]].map(z=>`<tr><td>${z[0]}</td><td><b>${z[1]}</b></td></tr>`).join('')}</table></div>
  <div class="card s7"><h3>Unseen data test <small>tune on the past, then trade the next period</small></h3><div class="h"><canvas id="b"></canvas></div><div class="scroll"><table><tr><th>Period</th><th>Best past settings</th><th>Past profit</th><th>Next-period profit</th><th>Trades</th></tr>${wf.map(f=>`<tr><td>${dt(f.testStartTs).slice(0,10)}</td><td>${s.a} ${f.bestParams.a}, ${s.b} ${f.bestParams.b}</td><td class="${cls(f.trainNetProfit)}">${money(f.trainNetProfit)}</td><td class="${cls(f.oosNetProfit)}">${money(f.oosNetProfit)}</td><td>${f.oosTrades}</td></tr>`).join('')}</table></div></div>
  <div class="card s5"><h3>Cost stress test</h3><label for="cost"><span>Trading costs</span><output id="cv"></output></label><input id="cost" type="range" min="0" max="5" step=".25" value="${S.cost}"><p class="big" id="cn" style="margin:12px 0 0"></p><p class="note" id="ct"></p><div class="h" style="height:150px"><canvas id="c"></canvas></div></div></div>`;
  const gross=r.net+r.fees, at=k=>gross-r.fees*k, cost=()=>{ const v=at(S.cost); $('cv').textContent=S.cost+'× normal'; $('cn').textContent=money(v); $('cn').className='big '+cls(v); $('ct').textContent=gross<=0?'This strategy loses even with zero costs.':`Breaks even at ${nf(gross/r.fees,1)}× normal costs.`; const vs=[0,.5,1,1.5,2,3,4,5]; bars($('c'),vs.map(at),{t:vs.map(v=>v+'×')},usd); };
  $('cost').oninput=e=>{ S.cost=+e.target.value; cost(); };
  redraw=()=>{ const [x,w,h]=canvas($('a')), P=mc.paths, n=P.length, lo=Math.min(...P.map(p=>q(p,.02))), hi=Math.max(...P.map(p=>q(p,.98))), y=axis(x,w,h,lo,hi,usd), X=i=>i/(n-1)*(w-58); for(const [a,b,c] of [[.05,.95,'rgba(43,181,106,.13)'],[.25,.75,'rgba(43,181,106,.22)']]){ x.fillStyle=c; x.beginPath(); P.forEach((p,i)=>x.lineTo(X(i),y(q(p,b)))); for(let i=n-1;i>=0;i--) x.lineTo(X(i),y(q(P[i],a))); x.fill(); } path(x,n,X,()=>y(CAP),C.dim,1,[3,3]); path(x,n,X,i=>y(q(P[i],.5)),C.gold,2); bars($('b'),wf.map(f=>f.oosNetProfit),{t:wf.map(f=>dt(f.testStartTs).slice(0,10))},usd); cost(); }; redraw();
};
function propSim(days,o,runs=2000){ const r=rng(11), L=5; let pass=0,day=0,tot=0,out=0; const dur=[], samp=[]; for(let s=0;s<runs;s++){ let e=1,k=0,res='time',tr=[1]; for(let d=0;d<o.limit;d++){ if(d%L===0) k=Math.floor(r()*days.length); const st=e, z=days[(k+d%L)%days.length].r*o.mult; e+=st*z; tr.push(e); if(st-e>=o.daily/100){ res='day'; break; } if(e<=1-o.total/100){ res='tot'; break; } if(e>=1+o.target/100&&d+1>=o.days){ res='pass'; dur.push(d+1); break; } } res==='pass'?pass++:res==='day'?day++:res==='tot'?tot++:out++; if(s<60) samp.push([tr,res]); } dur.sort((a,b)=>a-b); return {pass:pass/runs*100,day:day/runs*100,tot:tot/runs*100,out:out/runs*100,med:dur.length?q(dur,.5):null,samp}; }
V.prop=()=>{
  const m=M(), r=run(), o=S.prop; kpis(r); if(!r.t.length) return empty(); const days=byDay(r.eq,m.ts), F=[['target','Profit target %',1,50],['daily','Max daily loss %',1,20],['total','Max total loss %',1,50],['days','Minimum days',1,60],['limit','Day limit',5,250],['mult','Risk multiplier',.25,5]];
  $('view').innerHTML=`<div class="grid"><div class="card s12"><h3>Challenge rules <small>change them to match your prop firm</small></h3><div class="form">${F.map(f=>`<label>${f[1]}<input type="number" data-k="${f[0]}" min="${f[2]}" max="${f[3]}" step="${f[0]==='mult'?.25:1}" value="${o[f[0]]}"></label>`).join('')}</div></div><div class="card s4"><h3>Chance of passing</h3><div class="big" id="pp"></div><p class="note" id="pm"></p><table id="pt"></table></div><div class="card s8"><h3>60 simulated challenges <small>green passed, red failed, grey ran out of time</small></h3><div class="H"><canvas id="a"></canvas></div></div><div class="card s12"><h3>How much should you risk? <small>chance of passing at each risk level</small></h3><div class="h"><canvas id="b"></canvas></div><p class="note">Losses are checked at the end of each day, so firms that check during the day are stricter than this.</p></div></div>`;
  redraw=()=>{ const z=propSim(days,o); $('pp').textContent=nf(z.pass,1)+'%'; $('pp').className='big '+(z.pass>=50?'up':'dn'); $('pm').textContent=z.med?`Those that pass usually take ${z.med} trading days.`:'No simulated challenge passed.'; $('pt').innerHTML=[['Broke daily loss rule',z.day],['Broke total loss rule',z.tot],['Ran out of time',z.out]].map(v=>`<tr><td>${v[0]}</td><td>${nf(v[1],1)}%</td></tr>`).join('');
    const [x,w,h]=canvas($('a')), lo=1-o.total/100-.02, hi=1+o.target/100+.02, y=axis(x,w,h,lo,hi,v=>pct((v-1)*100)), X=i=>i/o.limit*(w-58); z.samp.forEach(([t,s])=>path(x,t.length,X,i=>y(Math.max(lo,Math.min(hi,t[i]))),s==='pass'?'rgba(43,181,106,.6)':s==='time'?'rgba(154,167,157,.35)':'rgba(224,101,122,.5)',1)); path(x,2,i=>i*(w-58),()=>y(1+o.target/100),C.up,2,[6,4]); path(x,2,i=>i*(w-58),()=>y(1-o.total/100),C.dn,2,[6,4]);
    const ms=[.25,.5,.75,1,1.5,2,3,4]; bars($('b'),ms.map(k=>propSim(days,{...o,mult:k},600).pass),{t:ms.map(k=>k+'× risk')},v=>nf(v)+'%'); };
  $('view').querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{ o[i.dataset.k]=Math.max(+i.min,Math.min(+i.max,+i.value||+i.min)); i.value=o[i.dataset.k]; redraw(); }); redraw();
};
// ---------- shell ----------
function reset(){ stop(); S.cur=M().c.length-1; S.right=null; S.sel=-1; }
function setup(){ const s=stOf(S.st), m=M(), bl=S.tab==='practice'&&S.prac.blind; $('mkt').innerHTML=bl?'<option>Hidden</option>':Object.keys(D.markets).map(k=>opt(k,S.mkt,k+' · 1 hour')).join(''); $('mkt').disabled=bl; $('strat').innerHTML=D.strats.map(t=>opt(t.id,S.st,t.name)).join(''); $('pan').textContent=s.a; $('pbn').textContent=s.b; $('pa').value=S.a; $('pb').value=S.b; $('pav').textContent=s.av[S.a]; $('pbv').textContent=s.bv[S.b];
  $('facts').innerHTML=bl?'Market and dates hidden.':`${dt(m.ts[0]).slice(0,10)} to ${dt(m.ts.at(-1)).slice(0,10)}<br>${nf(m.c.length)} candles · $100,000<br>1% risk per trade<br>Fee ${nf(m.fee*100,3)}% per side`;
  const pr=S.tab==='practice'; for(const k of ['strat','pa','pb','pin']) $(k).disabled=pr; if(pr){ $('score').innerHTML=''; return; } const c=checks(), n=c.filter(z=>z[0]).length; $('score').innerHTML=`<h3>Trust score <span style="float:right" class="${n>5?'up':n<4?'dn':''}">${n}/7</span></h3>`+c.map(z=>`<div class="chk"><i class="${z[0]?'up':'dn'}">${z[0]?'✓':'✕'}</i>${z[1]}</div>`).join(''); }
function show(){ stop(); $('view').onclick=$('view').onkeydown=null; $('tabs').innerHTML=TABS.map(t=>`<button role="tab" aria-selected="${t[0]===S.tab}" class="${t[0]===S.tab?'on':''}" data-t="${t[0]}">${t[1]}</button>`).join(''); V[S.tab](); }
$('tabs').onclick=e=>{ const t=e.target.dataset.t; if(t){ S.tab=t; S.right=null; setup(); show(); $('view').scrollTop=0; $('tabs').querySelector('.on').focus(); } };
const change=()=>{ reset(); setup(); show(); };
$('mkt').onchange=e=>{ S.mkt=e.target.value; S.prac.trades=[]; S.prac.cur=900; change(); }; $('strat').onchange=e=>{ S.st=+e.target.value; S.a=stOf(S.st).da; S.b=stOf(S.st).db; change(); }; $('pa').oninput=e=>{ S.a=+e.target.value; change(); }; $('pb').oninput=e=>{ S.b=+e.target.value; change(); };
$('pin').onclick=()=>{ const p={mkt:S.mkt,k:key()}; if(S.pins.some(z=>z.mkt===p.mkt&&z.k===p.k)) return toast('Already in Compare'); if(S.pins.length>5) return toast('Compare holds 6 tests. Remove one first.'); S.pins.push(p); toast('Added to Compare'); if(S.tab==='compare') show(); };
addEventListener('keydown',e=>{ if(!['visual','practice'].includes(S.tab)||/INPUT|SELECT|TEXTAREA|BUTTON/.test(e.target.tagName)) return; const k={' ':'play',ArrowRight:'fwd',ArrowLeft:'back'}[e.key]; if(k){ e.preventDefault(); $(k).click(); } });
addEventListener('resize',()=>redraw());
S.pins=D.strats.map(s=>({mkt:'GOLD',k:`${s.id}_${s.da}_${s.db}`})); setup(); show();
