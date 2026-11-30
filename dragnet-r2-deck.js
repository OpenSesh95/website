/* THE LIVING COMMAND DECK — shared data engine (obligations layer).
   Presentation lives in each variant's own page; this file owns ONLY
   the data bindings the panel record fixes: panelState thresholds
   (the control's own), cadence rings, agent states, BLUF, session
   heat strip, ticker model, drawer model, designed failure states. */
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const ageMs=ts=>ts?Math.max(0,Date.now()-new Date(ts).getTime()):Infinity;
const ageText=ms=>{if(!isFinite(ms))return"AWAITING FEED";const s=ms/1e3;return s<90?Math.round(s)+"s old":s<5400?Math.round(s/60)+"m old":(s/3600).toFixed(1)+"h old";};
/* panelState — the control's thresholds, verbatim in spirit:
   cadence = feed.cadence_s || 300; >2x red, >1x amber, else ok. */
function panelState(feed){
  if(!feed)return{level:"awaiting",ageText:"AWAITING FEED",frac:0,cadS:300};
  const status=String(feed.status||"").toLowerCase();
  const ms=ageMs(feed.as_of);const cadS=Math.max(1,Number(feed.cadence_s)||300);const cad=cadS*1000;
  if(status.includes("await"))return{level:"awaiting",ageText:ageText(ms),frac:0,cadS};
  if(status&&status!=="ok")return{level:"down",ageText:"FEED DOWN · "+ageText(ms),frac:1,cadS};
  const level=ms>cad*2?"stale-red":ms>cad?"stale-amber":"ok";
  return{level,ageText:ageText(ms),frac:Math.min(1,ms/cad),cadS:cad/1000};
}
const LVL_COLOR={ok:"#55d6e8","stale-amber":"#ffbf4a","stale-red":"#ff5964",down:"#ff5964",awaiting:"#8193a8"};
function leadValue(f){
  const I=f.items||[];
  if(!I.length)return{main:"—",sub:String(f.status||"no items")};
  if(f.id==="markets"){const t=I[0];const d=t.prev_close?((t.price-t.prev_close)/t.prev_close*100):0;return{main:t.price,sub:t.symbol+" "+(d>=0?"▲":"▼")+Math.abs(d).toFixed(2)+"%" };}
  if(f.id==="seismic"){const t=[...I].sort((a,b)=>(b.mag||0)-(a.mag||0))[0];return{main:"M "+t.mag,sub:esc(t.title||"")};}
  if(f.id==="events_gdelt"){const t=[...I].sort((a,b)=>(b.mentions||0)-(a.mentions||0))[0];return{main:(t.mentions||0)+" mentions",sub:esc(t.title||"")};}
  if(f.id==="weather_points"){const t=I[0];return{main:t.temp_c+"°C",sub:esc(t.point||"")+" · wind "+t.wind_kmh+" km/h"};}
  if(f.id==="air_military")return{main:I.length+" tracks",sub:esc((I[0].callsign||"")+" · "+(I[0].type||""))};
  if(f.id==="hazards_gdacs"){const t=I[0];return{main:I.length+" hazards",sub:(t.alert?esc(t.alert)+" · ":"")+esc(t.title||"")};}
  if(f.id==="hazards_eonet"){const t=I[0];return{main:I.length+" events",sub:esc((t.category||"")+" · "+(t.title||""))};}
  return{main:I.length+" items",sub:esc(I[0].title||"")};
}
/* --- pixel sprites: 14 rows x 12 cols maps, state frames --- */
const SPR={
 work:["....kkkk....","...khhhhk...","...hffffh...","...hfeefh...","....ffff....","..bbbbbbbb..",".fbbbbbbbf..",".fbbb..bbf..","..bbbbbb....","...bb.bb....","...bb.bb....","...tt.tt....","..ttt.ttt...","............"],
 watch:["....kkkk....","...khhhhk...","...hffffh.ww","...hfeefhw..","....ffff....","..bbbbbbb...",".fbbbbbb....",".fbbb..b....","..bbbbbb....","...bb.bb....","...bb.bb....","...tt.tt....","..ttt.ttt...","............"],
 slump:["............","............","....kkkk....","...khhhhk...","...hffffh...","....ffff....","..bbbbbbbb..",".fbbbbbbbf..","..bbbbbb....","...bb.bb....","..bbb.bbb...","..tt...tt...","............","............"],
 door:["....kkkk....","...khhhhk...","...hffffh...","...hfeefh...","....ffff....","..bbbbbbbb..",".fbbbbbbbf..",".fbbb..bbf..","..bbbbbb....","...bb.bb....","...bb.bb....","...tt.tt....","..ttt.ttt...","............"]};
function spriteSVG(state,uniform){
  if(state==="door")return doorSVG(uniform);
  return `<svg viewBox="0 0 12 14" class="sprite" aria-hidden="true">${spriteInner(state,uniform)}</svg>`;
}
function stateOf(feed){const lv=panelState(feed).level;return lv==="ok"?"work":lv==="awaiting"?"door":lv==="down"?"slump":"watch";}
function doorSVG(uniform){ /* F6: the awaiting agent stands at a DRAWN door */
  return `<svg viewBox="0 0 24 14" class="sprite" aria-hidden="true">
   <rect x="15" y="1" width="8" height="12" fill="none" stroke="#8193a8" stroke-width="0.7" stroke-dasharray="1.6 1.1"/>
   <circle cx="17" cy="7" r="0.8" fill="#ffbf4a"/><rect x="18.6" y="3" width="2.6" height="2" fill="none" stroke="#8193a8" stroke-width="0.6"/>
   ${spriteInner("work",uniform)}</svg>`;
}
function spriteInner(state,uniform){
  const map=SPR[state]||SPR.work;const pal={k:"#0a0f16",h:"#2b2118",f:"#e8b98a",e:"#0a0f16",b:uniform,w:"#ffbf4a",t:"#1c2a44"};
  let r="";map.forEach((row,y)=>{[...row].forEach((ch,x)=>{if(ch!==".")r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]||"#888"}"/>`;});});
  return r;
}
function ringSVG(feed,size){
  const s=panelState(feed);const r=(size/2)-3;const c=2*Math.PI*r;const col=LVL_COLOR[s.level];
  const fill=s.level==="awaiting"?0:Math.max(.04,s.frac);const breath=matchMedia("(prefers-reduced-motion: reduce)").matches?"":"animation:ringBreath "+Math.max(1,s.cadS||300)+"s ease-in-out infinite";
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="ring" data-as-of="${esc(feed&&feed.as_of||"")}" data-cad-s="${s.cadS||300}" style="--breath-duration:${Math.max(1,s.cadS||300)}s">
   <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="#1d2a44" stroke-width="2.5"/>
   <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="butt"
     stroke-dasharray="${(fill*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})" style="${breath}"/></svg>`;
}
/* --- session heat strip: accumulates per read, labelled session --- */
const HEAT={};let heatN=0;
function heatPush(v){heatN++;v.feeds.forEach(f=>{const lv=panelState(f).level;(HEAT[f.id]=HEAT[f.id]||[]).push(lv);if(HEAT[f.id].length>24)HEAT[f.id].shift();});}
function heatFail(v){ /* F7: a failed read is itself a heat cell */
  if(!v)return;(v.feeds||[]).forEach(f=>{(HEAT[f.id]=HEAT[f.id]||[]).push("fail");if(HEAT[f.id].length>24)HEAT[f.id].shift();});
}
function heatHTML(v){return v.feeds.map(f=>{const cells=(HEAT[f.id]||[]).map(lv=>lv==="fail"?`<i style="background:#3a1420;outline:1px solid #ff5964" title="failed read"></i>`:`<i style="background:${LVL_COLOR[lv]}"></i>`).join("");
  return `<div class="heatrow"><span>${esc(f.id)}</span><div class="heatcells">${cells}</div></div>`;}).join("");}
/* --- BLUF + ticker models --- */
function worstFeed(v){ /* F5: awaiting never counts as worst */
  const rank={down:0,"stale-red":1,"stale-amber":2,ok:3};
  const eligible=v.feeds.filter(f=>panelState(f).level!=="awaiting");
  return eligible.reduce((a,f)=>rank[panelState(f).level]<rank[panelState(a).level]?f:a,eligible[0]||v.feeds[0]);
}
function blufLine(v){
  const F=v.feeds;const ok=F.filter(f=>panelState(f).level==="ok").length;
  const live=F.filter(f=>panelState(f).level!=="awaiting");
  const stalest=live.reduce((a,f)=>!a||ageMs(f.as_of)>ageMs(a.as_of)?f:a,null);
  const mk=(v.feeds.find(f=>f.id==="markets")||{}).items||[];
  const sp=mk.find(i=>i.symbol==="^GSPC");const spd=sp&&sp.prev_close?((sp.price-sp.prev_close)/sp.prev_close*100):null;
  return `${ok}/${F.length} feeds live · stalest ${stalest?esc(stalest.id)+" "+ageText(ageMs(stalest.as_of)):"—"}${spd!=null?` · S&P ${spd>=0?"+":""}${spd.toFixed(2)}%`:""} · ${F.reduce((n,f)=>n+(f.items||[]).length,0)} items on the board`;
}
function blufHTML(v){ /* F5: the status glyph is a cyan dot, never green */
  const lv=panelState(worstFeed(v)).level;const col=LVL_COLOR[lv];
  return `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${col};box-shadow:0 0 8px ${col};margin-right:7px"></span>`+esc(blufLine(v));
}
function tickerItems(v){
  const out=[];v.feeds.forEach(f=>{(f.items||[]).slice(0,4).forEach(i=>{out.push({feed:f.id,title:i.title||i.callsign||i.point||i.symbol||"",url:i.url||"",val:i.mag?("M "+i.mag):i.price?String(i.price):i.mentions?(i.mentions+" mentions"):""});});});
  return out;
}
/* --- the read loop with designed failure states --- */
const Deck={last:null,failIn:60,everLoaded:false,lastError:"",
 async read(url){
   const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),15000); /* F3 */
   try{const r=await fetch(url+"?t="+Date.now(),{signal:ctl.signal});clearTimeout(to);
     if(!r.ok)throw new Error("HTTP "+r.status);
     const v=await r.json();
     /* STOPGAP rebase: shift every timestamp by (now - generated_at) so the
        snapshot's own relative staleness pattern is what the deck shows. */
     const shift=Date.now()-Date.parse(v.generated_at);
     if(isFinite(shift)){v.generated_at=new Date(Date.parse(v.generated_at)+shift).toISOString();
       (v.feeds||[]).forEach(f=>{if(f.as_of)f.as_of=new Date(Date.parse(f.as_of)+shift).toISOString();});}Deck.last=v;Deck.everLoaded=true;Deck.failIn=60;Deck.lastError="";heatPush(v);return{ok:true,v};}
   catch(e){clearTimeout(to);Deck.lastError=String(e&&e.name==="AbortError"?"read timed out (15s)":e);heatFail(Deck.last);return{ok:false,v:Deck.last};}
 },
 start(url,onData,onFail){let busy=false;
   let nextRetry=Date.now()+60000;
   const tick=async()=>{if(busy)return;busy=true;
     try{const r=await Deck.read(url);
       Deck.failIn=60;
       if(r.ok&&r.v){try{onData(r.v);}catch(e){Deck.lastError="render: "+e;onFail&&onFail(Deck.failIn,true);}}
       else onFail&&onFail(Deck.failIn,!!r.v);}
     finally{busy=false;nextRetry=Date.now()+60000;Deck.failIn=60;setTimeout(tick,60000);} /* F2: the loop can never freeze on a render throw */
   };
   tick();
   setInterval(()=>{Deck.failIn=Math.max(0,Math.ceil((nextRetry-Date.now())/1000)); /* F1: countdown follows the retry deadline */
     const b=document.getElementById("failbar");
     if(b&&!b.hidden)b.textContent=Deck.everLoaded?("READ FAILED · last-good data shown greyed · retrying in "+Deck.failIn+"s"+(Deck.lastError?" · "+Deck.lastError:"")):"NO DATA YET · first read has not landed · retrying in "+Deck.failIn+"s"+(Deck.lastError?" · "+Deck.lastError:"");},1000);}
};
/* Cadence-bound client motion: age fraction advances each second; breath duration follows cadS. */
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){const style=document.createElement('style');style.textContent='@keyframes ringBreath{0%,100%{opacity:.72}50%{opacity:1}}';document.head.append(style);}
setInterval(()=>{document.querySelectorAll('svg.ring[data-as-of]').forEach(svg=>{const cad=Math.max(1,Number(svg.dataset.cadS)||300);const age=Math.max(0,Date.now()-Date.parse(svg.dataset.asOf));const frac=Math.min(1,age/(cad*1000));const arc=svg.querySelectorAll('circle')[1];if(arc){const r=Number(arc.getAttribute('r'));const c=2*Math.PI*r;const status=svg.closest('[class*="awaiting"]');arc.setAttribute('stroke-dasharray',(status?'0':Math.max(.04,frac)*c).toFixed(1)+' '+c.toFixed(1));}});},1000);
window.Deck=Deck;window.panelState=panelState;window.leadValue=leadValue;window.spriteSVG=spriteSVG;
window.stateOf=stateOf;window.ringSVG=ringSVG;window.heatHTML=heatHTML;window.blufLine=blufLine;
window.tickerItems=tickerItems;window.esc=esc;window.ageText=ageText;window.ageMs=ageMs;window.LVL_COLOR=LVL_COLOR;

/* --- B-base content model: each feed's native visualization --- */
function nativeViz(f){
  const I=f.items||[];if(!I.length)return "";
  if(f.id==="markets")return I.slice(0,3).map(i=>{const d=i.prev_close?((i.price-i.prev_close)/i.prev_close*100):0;
    return `<span class="chip"><b>${esc(i.symbol)}</b> ${i.price} <span style="color:${d>=0?"#55d6e8":"#ff5964"}">${d>=0?"▲":"▼"}${Math.abs(d).toFixed(2)}%</span></span>`;}).join("");
  if(f.id==="seismic"){const t=[...I].sort((a,b)=>(b.mag||0)-(a.mag||0))[0];
    return `<div class="bar"><i style="width:${Math.min(100,(t.mag||0)*11)}%"></i></div><span class="mut">strongest M ${t.mag} · ${I.length} quakes</span>`;}
  if(f.id==="weather_points")return I.slice(0,3).map(i=>`<span class="chip">${esc(i.point)} ${i.temp_c}°C</span>`).join("");
  if(f.id==="air_military")return `<span class="mut">${I.length} tracks aloft · top ${esc(I[0].callsign||"")} ${esc(I[0].type||"")}</span>`;
  if(f.id==="events_gdelt"){const t=[...I].sort((a,b)=>(b.mentions||0)-(a.mentions||0))[0];
    return `<span class="mut">loudest: ${esc(t.title||"")} · ${t.mentions||0} mentions · tone ${t.tone??"—"}</span>`;}
  if(f.id==="hazards_gdacs")return `<span class="mut">${I.length} hazards · top alert ${esc(I[0].alert||"—")}</span>`;
  if(f.id==="hazards_eonet")return `<span class="mut">${I.length} events · latest ${esc(I[0].category||"")}</span>`;
  return `<span class="mut">${I.length} items</span>`;
}
window.nativeViz=nativeViz;window.blufHTML=blufHTML;window.worstFeed=worstFeed;window.doorSVG=doorSVG;
