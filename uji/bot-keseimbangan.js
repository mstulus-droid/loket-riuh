// Bot penguji keseimbangan Loket Riuh. Jalankan dari PowerShell:
// python "$env:USERPROFILE\.claude\skills\periksa-tampilan\scripts\periksa.py" index.html --lebar 390 --gerak --aksi "tunggu:800; skrip:uji\bot-keseimbangan.js"
// Mengembalikan JSON per gaya (naive, plain, good, slow): hari kalah, sebab, dan ringkasan tiap hari.
const RUNS=5, MAXDAY=40, STYLES=(window.LR_STYLES||['naive','human','slow','good']); let RES=true;
function cellsByDoor(){ const out=[]; for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++) if(!grid[y][x]){ const p={x:OX+(x+.5)*TS,y:OY+(y+.5)*TS}; out.push({x,y,d:Math.hypot(p.x-door.x,p.y-door.y)}); } return out.sort((a,b)=>a.d-b.d); }
function build(type,far){ if(!toolOpen(type)||kas-costOf(type)<(RES?wageDue()*.8:0)||kas<costOf(type)) return false; const cs=cellsByDoor(); if(!cs.length) return false; const c=far?cs[Math.min(cs.length-1,2)]:cs[0]; tool=type; place(c); return true; }
const cnt=t=>stations.filter(s=>s.type===t).length;
function act(style){
  for(const s of stations) if(s.type==='atm'&&s.stock<=0) refill(s);
  if(style==='naive'){ if(!cnt('teller')) build('teller'); if(!cnt('cs')) build('cs'); return; }
  if(style==='human'){ // pemain biasa: satu tindakan tiap 12 detik, tanpa peningkatan dan perluasan
    const none={}; for(const c of custs) if(c.state==='wait'&&c.reason==='none') none[c.need]=1;
    for(const k in none){ const t=WHO[k]; if(toolOpen(t)&&!cnt(t)&&build(t,true)) return; }
    if(stat.fraud>0&&!cnt('satpam')&&build('satpam')) return;
    let worst=null,wa=0; for(const t of ['teller','cs','analis','prior','atm']){ const ss=stations.filter(s=>s.type===t); if(!ss.length) continue; const avg=ss.reduce((a,s)=>a+s.queue.length,0)/ss.length; if(avg>wa){wa=avg;worst=t;} }
    if(worst&&wa>=3) build(worst,true); return; }
  const none={}; let full=0; for(const c of custs) if(c.state==='wait'){ if(c.reason==='none') none[c.need]=1; else full++; }
  for(const k in none){ const t=WHO[k]; if(toolOpen(t)&&!cnt(t)) build(t,true); }
  if(day>=2&&cnt('satpam')<1+Math.floor(day/4)) build('satpam');
  // beban per jenis
  for(const t of ['teller','cs','analis','prior','atm']){ const ss=stations.filter(s=>s.type===t); if(!ss.length) continue;
    const avg=ss.reduce((a,s)=>a+s.queue.length,0)/ss.length;
    if(avg>=3) build(t,true); }
  if(full>=3&&cnt('kursi')<3&&kas>300) build('kursi');
  if(style!=='good_noup'){ const ss=stations.filter(s=>canUp(s)&&s.type!=='satpam').sort((a,b)=>b.queue.length-a.queue.length); const free=cellsByDoor().length; if(ss[0]&&(free<4||ss[0].queue.length>=3)&&kas-upCost(ss[0])>wageDue()+300) upgrade(ss[0]); }
}
const PREF=['latih','ac','cctv','komite','tamasha','efisien','cit','asuransi','kredit','modal','citra'];
function choose(){ if(rep<40){ const i=offer.indexOf('citra'); if(i>=0) return i; } let best=0,bi=99; offer.forEach((k,i)=>{ const r=PREF.indexOf(k); if(r<bi){bi=r;best=i;} }); return best; }
const res={};
for(const style of STYLES){
  res[style]=[];
  for(let r=0;r<RUNS;r++){
    startGame(); speed=1; let steps=0, why=null; const days=[]; let atk=0;
    while(steps<200000){
      if(between){ days.push({d:day,kas:Math.round(kas),rep:Math.round(rep),inc:dstat.inc,wage:dstat.wage,loss:dstat.fraud+dstat.npl*NPL_LOSS,ang:dstat.angry,sv:dstat.served,st:stations.length,lv:stations.reduce((a,s)=>a+s.lv-1,0),loans:loans.length}); if(day>=MAXDAY) break; if(style==='good'||style==='slow'){ while(ext<EXT_COST.length&&kas>EXT_COST[ext]+wageDue()*2) expand(); } pickPerk(style==='human'?0:choose()); }
      if(over){ why=$('overT').textContent; break; }
      update(.1); steps++; atk++;
      if(atk>=(style==='human'?120:style==='slow'?80:30)){ atk=0; act(style==='plain'?'good_noup':style); }
    }
    res[style].push({day,why,served,kasEnd:Math.round(kas),turned:stat.turned,ext,fraud:stat.fraud,days:days.map(x=>`${x.d}:k${x.kas}/r${x.rep}/i${x.inc}/w${x.wage}/l${x.loss}/a${x.ang}/sv${x.sv}/s${x.st}+${x.lv}/L${x.loans}`).join(' ')});
  }
}
running=false; over=true;
return JSON.stringify(res,null,1);
