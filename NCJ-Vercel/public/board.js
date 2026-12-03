/* NCJ Training Planner — interactive pitch board (touch + mouse) */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let uid=Date.now()%100000;const nid=()=>'i'+(uid++).toString(36);

/* FA recommended youth pitch sizes (metres, length x width) */
const PITCHES=[
 {id:'5v5',label:'5v5 · U7–U8 · 37×27m',L:37,W:27,kind:'5v5'},
 {id:'7v7',label:'7v7 · U9–U10 · 55×37m',L:55,W:37,kind:'7v7'},
 {id:'9v9',label:'9v9 · U11–U12 · 73×46m',L:73,W:46,kind:'9v9'},
 {id:'11u14',label:'11v11 · U13–U14 · 82×50m',L:82,W:50,kind:'11v11'},
 {id:'11u16',label:'11v11 · U15–U16 · 91×55m',L:91,W:55,kind:'11v11'},
 {id:'11full',label:'11v11 · full size · 100×64m',L:100,W:64,kind:'11v11'},
 {id:'half11',label:'Half pitch · 11v11 · 50×64m',L:50,W:64,kind:'half'},
 {id:'half9',label:'Half pitch · 9v9 · 37×46m',L:37,W:46,kind:'half9'},
 {id:'futsal',label:'Indoor / futsal · 40×20m',L:40,W:20,kind:'futsal'},
 {id:'g40x30',label:'Grid · 40×30m',L:40,W:30,kind:'grid'},
 {id:'g30x20',label:'Grid · 30×20m',L:30,W:20,kind:'grid'},
 {id:'g20x20',label:'Grid · 20×20m',L:20,W:20,kind:'grid'},
 {id:'g20x15',label:'Grid · 20×15m',L:20,W:15,kind:'grid'},
 {id:'g15x15',label:'Grid · 15×15m',L:15,W:15,kind:'grid'},
 {id:'g12x12',label:'Grid · 12×12m',L:12,W:12,kind:'grid'},
 {id:'g10x10',label:'Grid · 10×10m',L:10,W:10,kind:'grid'}
];
const SURF={
 grass:{a:'#3f8a45',b:'#47954d',line:'#f4f6f0',out:'#2f6c36',label:'Grass'},
 g3:{a:'#2d7a4c',b:'#2f8050',line:'#f4f6f0',out:'#225f3b',label:'3G'},
 indoor:{a:'#3a6a50',b:'#3a6a50',line:'#f2d24b',out:'#2b2b2a',label:'Indoor hall'},
 board:{a:'#f6f4ee',b:'#f6f4ee',line:'#1d1d1b',out:'#e6e2d6',label:'Whiteboard'}
};
const COLORS=['#f5d33a','#ff8a1f','#e5483b','#2f7de1','#ffffff','#1d1d1b','#d9b750','#2bb673','#b05ee0'];
const TEAMS={a:{fill:'#d9b750',stroke:'#1d1d1b',text:'#141414',label:'NCJ (gold)'},b:{fill:'#ffffff',stroke:'#1d1d1b',text:'#141414',label:'Opposition (white)'},c:{fill:'#ff6b2c',stroke:'#1d1d1b',text:'#141414',label:'Bibs (orange)'},d:{fill:'#2f7de1',stroke:'#0e2c55',text:'#ffffff',label:'Bibs (blue)'}};
const getPitch=id=>PITCHES.find(p=>p.id===id)||PITCHES[10];
const goalW=k=>({'5v5':3.66,'7v7':4.88,'9v9':4.88,'11v11':7.32,half:7.32,half9:4.88,futsal:3})[k]||0;
const margin=p=>Math.max(2.2,p.L*.06);
const symK=p=>clamp(Math.max(p.L,p.W)/42,.55,2);

function pitchSVG(p,surf,grid){
 const S=SURF[surf]||SURF.grass,L=p.L,W=p.W,m=margin(p),lw=Math.max(.08,L/420)*1.6;let o='';
 o+=`<rect x="${-m}" y="${-m}" width="${L+2*m}" height="${W+2*m}" fill="${S.out}"/>`;
 const n=Math.max(6,Math.round(L/(p.kind==='grid'?2.5:5)));
 for(let i=0;i<n;i++)o+=`<rect x="${(L+2*m)/n*i-m}" y="${-m}" width="${(L+2*m)/n+.02}" height="${W+2*m}" fill="${i%2?S.a:S.b}"/>`;
 if(surf==='board')o+=`<rect x="${-m}" y="${-m}" width="${L+2*m}" height="${W+2*m}" fill="${S.a}"/>`;
 if(grid){let g='';for(let x=5;x<L;x+=5)g+=`M${x} 0V${W}`;for(let y=5;y<W;y+=5)g+=`M0 ${y}H${L}`;o+=`<path d="${g}" stroke="${S.line}" stroke-opacity=".16" stroke-width="${lw*.6}"/>`}
 const st=`fill="none" stroke="${S.line}" stroke-width="${lw}"`;
 o+=`<rect x="0" y="0" width="${L}" height="${W}" ${st}/>`;
 const cy=W/2,k=p.kind;
 if(k==='grid'){const r=.35;for(const [x,y] of [[0,0],[L,0],[0,W],[L,W]])o+=`<path d="M${x} ${y-r*1.3}L${x+r} ${y+r*.8}L${x-r} ${y+r*.8}Z" fill="#f5d33a" stroke="#1d1d1b" stroke-width=".05"/>`;return o}
 const half=k==='half'||k==='half9';
 if(!half){o+=`<line x1="${L/2}" y1="0" x2="${L/2}" y2="${W}" ${st}/>`;const cr={'5v5':4,'7v7':5.5,'9v9':7,'11v11':9.15,futsal:3}[k]||5;o+=`<circle cx="${L/2}" cy="${cy}" r="${cr}" ${st}/><circle cx="${L/2}" cy="${cy}" r="${lw*1.6}" fill="${S.line}"/>`}
 else{const cr=k==='half'?9.15:7;o+=`<path d="M${L} ${cy-cr}A${cr} ${cr} 0 0 0 ${L} ${cy+cr}" ${st}/>`}
 const PA={'5v5':null,'7v7':[9,16,null,8],'9v9':[13,32,[4,14],9],'11v11':[16.5,40.3,[5.5,18.3],11],half:[16.5,40.3,[5.5,18.3],11],half9:[13,32,[4,14],9],futsal:[6,15,null,6]}[k];
 const ends=half?[0]:[0,1];
 for(const e of ends){const x0=e?L:0,s=e?-1:1;
  if(PA){const [d,w,ga,spot]=PA;
   if(k==='futsal')o+=`<path d="M${x0} ${cy-w/2}A${d} ${d} 0 0 ${e?0:1} ${x0+s*d} ${cy-w/2+d}V${cy+w/2-d}A${d} ${d} 0 0 ${e?0:1} ${x0} ${cy+w/2}" ${st}/>`;
   else o+=`<rect x="${e?L-d:0}" y="${cy-w/2}" width="${d}" height="${w}" ${st}/>`;
   if(ga)o+=`<rect x="${e?L-ga[0]:0}" y="${cy-ga[1]/2}" width="${ga[0]}" height="${ga[1]}" ${st}/>`;
   o+=`<circle cx="${x0+s*spot}" cy="${cy}" r="${lw*1.6}" fill="${S.line}"/>`;
   if(k==='11v11'||k==='half'||k==='9v9'||k==='half9'){const r=k.startsWith('9')||k==='half9'?7:9.15;const a=Math.acos(d===13?0:(d-spot)/r);if(r>d-spot){const yy=Math.sqrt(r*r-(d-spot)**2);o+=`<path d="M${x0+s*d} ${cy-yy}A${r} ${r} 0 0 ${e?0:1} ${x0+s*d} ${cy+yy}" ${st}/>`}}
  }
  const gw=goalW(k),gd=Math.max(1,gw*.22);
  o+=`<rect x="${e?L:-gd}" y="${cy-gw/2}" width="${gd}" height="${gw}" fill="${S.line}" fill-opacity=".18" stroke="${S.line}" stroke-width="${lw}"/>`;
 }
 if(k==='11v11'||k==='9v9'){for(const [x,y,a] of [[0,0,0],[L,0,90],[L,W,180],[0,W,270]])o+=`<path d="M${x+Math.cos(a*Math.PI/180)} ${y+Math.sin(a*Math.PI/180)}A1 1 0 0 1 ${x+Math.cos((a+90)*Math.PI/180)} ${y+Math.sin((a+90)*Math.PI/180)}" ${st}/>`}
 return o;
}

function arrowPath(it){
 const {x,y,x2,y2,t}=it;
 if(t==='dribble'){const dx=x2-x,dy=y2-y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,nx=-uy,ny=ux,amp=Math.min(.6,len*.08),seg=Math.max(4,Math.round(len/1.2));let d=`M${x} ${y}`;for(let i=1;i<=seg;i++){const tt=i/seg,px=x+dx*tt,py=y+dy*tt,s=i===seg?0:(i%2?amp:-amp);d+=` L${(px+nx*s).toFixed(2)} ${(py+ny*s).toFixed(2)}`}return d}
 if(it.curve){const mx=(x+x2)/2,my=(y+y2)/2,dx=x2-x,dy=y2-y;const cx=mx-dy*it.curve,cy=my+dx*it.curve;return `M${x} ${y}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${x2} ${y2}`}
 return `M${x} ${y}L${x2} ${y2}`;
}
function itemSVG(it,k,surf,selected,rot=0){
 const dark=surf==='board';const lineC=dark?'#1d1d1b':'#ffffff';let g='',T=`translate(${it.x} ${it.y}) rotate(${it.r||0})`;
 switch(it.t){
  case 'cone':g=`<g transform="${T} scale(${k})"><ellipse cx="0" cy=".32" rx=".55" ry=".2" fill="#0003"/><path d="M0 -.55L.46 .32H-.46Z" fill="${it.c||'#f5d33a'}" stroke="#1d1d1b" stroke-width=".06" stroke-linejoin="round"/><path d="M-.18 -.02H.18" stroke="#fff8" stroke-width=".08"/></g>`;break;
  case 'disc':g=`<g transform="${T} scale(${k})"><circle r=".4" fill="${it.c||'#ff8a1f'}" stroke="#1d1d1b" stroke-width=".05"/><circle r=".14" fill="#0004"/></g>`;break;
  case 'pole':g=`<g transform="${T} scale(${k})"><circle r=".22" fill="#0003" cx=".12" cy=".12"/><circle r=".2" fill="${it.c||'#e5483b'}" stroke="#1d1d1b" stroke-width=".05"/><path d="M0 0V-1.4" stroke="${it.c||'#e5483b'}" stroke-width=".12"/><path d="M0 -.4V-1.4" stroke="#fff" stroke-width=".12" stroke-dasharray=".2 .2"/></g>`;break;
  case 'ball':g=`<g transform="${T} scale(${k})"><circle r=".34" fill="#fff" stroke="#1d1d1b" stroke-width=".06"/><path d="M0 -.12L.11 -.04L.07 .1H-.07L-.11 -.04Z" fill="#1d1d1b"/></g>`;break;
  case 'minigoal':g=`<g transform="${T} scale(${k})"><rect x="-.5" y="-1" width=".7" height="2" fill="#ffffff22" stroke="#fff" stroke-width=".12"/><path d="M-.5 -1V1" stroke="#1d1d1b" stroke-width=".05"/><path d="M-.3 -1V1M-.1 -1V1M-.5 -.5H.2M-.5 0H.2M-.5 .5H.2" stroke="#fff8" stroke-width=".03"/></g>`;break;
  case 'goal':{const w=it.w||7.32;g=`<g transform="${T}"><rect x="-1.2" y="${-w/2}" width="1.2" height="${w}" fill="#ffffff26" stroke="#fff" stroke-width="${.14*k}"/><path d="M0 ${-w/2}V${w/2}" stroke="#fff" stroke-width="${.22*k}"/></g>`;break}
  case 'player':case 'gk':case 'coach':{const tm=it.t==='gk'?{fill:'#2bb673',stroke:'#0d3b25',text:'#fff'}:it.t==='coach'?{fill:'#141414',stroke:'#d9b750',text:'#d9b750'}:(TEAMS[it.team||'a']);const lab=it.t==='coach'?(it.n||'C'):it.t==='gk'?(it.n||'GK'):(it.n??'');g=`<g transform="translate(${it.x} ${it.y}) scale(${k})"><circle r=".9" cx=".14" cy=".16" fill="#0004"/><g transform="rotate(${it.r||0})"><path d="M.86 -.28L1.28 0L.86 .28Z" fill="${tm.stroke}"/></g><circle r=".82" fill="${tm.fill}" stroke="${tm.stroke}" stroke-width=".12"/>${(it.team==='b'&&it.t==='player')?'<path d="M-.3 -.75V.75M.3 -.75V.75" stroke="#1d1d1b" stroke-width=".16" opacity=".85"/>':''}${lab!==''?`<text transform="rotate(${rot})" y=".34" text-anchor="middle" font-family="'Mona Sans',Arial,sans-serif" font-weight="700" font-size="${String(lab).length>2?.62:.9}" fill="${tm.text}" ${(it.team==='b'&&it.t==='player')?'paint-order="stroke" stroke="#fff" stroke-width=".22"':''}>${esc(lab)}</text>`:''}</g>`;break}
  case 'mannequin':g=`<g transform="${T} scale(${k})"><rect x="-.55" y="-.22" width="1.1" height=".44" rx=".2" fill="#2f2f2d" stroke="#d9b750" stroke-width=".06"/><circle r=".22" fill="#555"/></g>`;break;
  case 'ladder':{let r='';for(let i=-1.6;i<=1.61;i+=.4)r+=`M${i.toFixed(2)} -.35V.35`;g=`<g transform="${T} scale(${k})"><rect x="-2" y="-.4" width="4" height=".8" fill="none" stroke="#f5d33a" stroke-width=".09"/><path d="${r}" stroke="#f5d33a" stroke-width=".09"/></g>`;break}
  case 'hurdle':g=`<g transform="${T} scale(${k})"><rect x="-.6" y="-.12" width="1.2" height=".24" rx=".08" fill="${it.c||'#ff8a1f'}" stroke="#1d1d1b" stroke-width=".05"/><circle cx="-.6" r=".12" fill="#1d1d1b"/><circle cx=".6" r=".12" fill="#1d1d1b"/></g>`;break;
  case 'ring':g=`<g transform="${T} scale(${k})"><circle r=".5" fill="none" stroke="${it.c||'#2f7de1'}" stroke-width=".14"/></g>`;break;
  case 'pass':case 'run':case 'dribble':case 'shot':{const c=it.c||(it.t==='shot'?'#e5483b':it.t==='run'?(dark?'#1d1d1b':'#f5d33a'):lineC);const w=(it.t==='shot'?.22:.15)*k;const dash=it.t==='run'?`stroke-dasharray="${.55*k} ${.38*k}"`:'';const ang=Math.atan2(it.y2-(it.curve?(it.y+it.y2)/2+(it.x2-it.x)*it.curve:it.y),it.x2-(it.curve?(it.x+it.x2)/2-(it.y2-it.y)*it.curve:it.x));const ah=.75*k,a1=ang+2.65,a2=ang-2.65;g=`<g><path d="${arrowPath(it)}" fill="none" stroke="#0005" stroke-width="${w*2.4}" stroke-linecap="round" opacity="0"/><path d="${arrowPath(it)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${dash}/><path d="M${it.x2} ${it.y2}L${(it.x2+Math.cos(a1)*ah).toFixed(2)} ${(it.y2+Math.sin(a1)*ah).toFixed(2)}L${(it.x2+Math.cos(a2)*ah).toFixed(2)} ${(it.y2+Math.sin(a2)*ah).toFixed(2)}Z" fill="${c}"/><path d="${arrowPath(it)}" fill="none" stroke="transparent" stroke-width="${1.6*k}"/></g>`;break}
  case 'zone':{const x=Math.min(it.x,it.x2),y=Math.min(it.y,it.y2),w=Math.abs(it.x2-it.x),h=Math.abs(it.y2-it.y);const c=it.c||'#f5d33a';g=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" fill-opacity=".22" stroke="${c}" stroke-width="${.1*k}" stroke-dasharray="${.5*k} ${.3*k}"/>`;break}
  case 'text':g=`<text transform="rotate(${rot} ${it.x} ${it.y})" x="${it.x}" y="${it.y}" text-anchor="middle" font-family="'Mona Sans',Arial,sans-serif" font-weight="700" font-size="${1.3*k*(it.s||1)}" fill="${it.c||lineC}" paint-order="stroke" stroke="${dark?'#fff':'#0009'}" stroke-width="${.3*k}">${esc(it.n||'Text')}</text>`;break;
 }
 return `<g data-id="${it.id}" class="pb-item${selected?' sel':''}">${g}</g>`;
}
function bbox(it,k){
 if('x2' in it&&it.x2!=null)return {x:Math.min(it.x,it.x2),y:Math.min(it.y,it.y2),w:Math.abs(it.x2-it.x),h:Math.abs(it.y2-it.y)};
 const r=({player:1.1,gk:1.1,coach:1.1,ladder:2.2,goal:(it.w||7.32)/2/k+.5,text:2})[it.t]||.8;return {x:it.x-r*k,y:it.y-r*k,w:2*r*k,h:2*r*k};
}
function viewBox(p,orient){const m=margin(p);return orient==='portrait'?`${-m} ${-m} ${p.W+2*m} ${p.L+2*m}`:`${-m} ${-m} ${p.L+2*m} ${p.W+2*m}`}
function baseT(p,orient){return orient==='portrait'?`translate(${p.W} 0) rotate(90)`:''}
function thumb(d){
 const p=getPitch(d.pitch),k=symK(p),items=(d.frames&&d.frames[0])||[],o=d.orient==='portrait'?'portrait':'landscape';
 return `<svg viewBox="${viewBox(p,o)}" preserveAspectRatio="xMidYMid meet" xmlns="${NS}"><g transform="${baseT(p,o)}">${pitchSVG(p,d.surface||'grass',false)}${items.map(it=>itemSVG(it,k,d.surface||'grass',false,o==='portrait'?-90:0)).join('')}</g></svg>`;
}

/* ---------- Board UI ---------- */
const TOOLS=[
 ['select','Move','<path d="M5 3l12 8-5 1.5L15 20l-2.6 1.2-3-7.4L5 17z" fill="currentColor"/>'],
 ['cone','Cone','<path d="M12 3l6 15H6z" fill="#f5d33a" stroke="#111" stroke-width="1.2"/><path d="M4 19h16" stroke="currentColor" stroke-width="2"/>'],
 ['disc','Marker disc','<ellipse cx="12" cy="13" rx="8" ry="5" fill="#ff8a1f" stroke="#111"/><ellipse cx="12" cy="12" rx="3" ry="2" fill="#0005"/>'],
 ['pole','Pole','<path d="M12 3v15" stroke="#e5483b" stroke-width="3"/><path d="M12 5v2M12 10v2M12 15v2" stroke="#fff" stroke-width="3"/><ellipse cx="12" cy="19" rx="4" ry="2" fill="currentColor"/>'],
 ['player','Player','<circle cx="12" cy="12" r="8" fill="#d9b750" stroke="#111" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="700" fill="#111">7</text>'],
 ['gk','Goalkeeper','<circle cx="12" cy="12" r="8" fill="#2bb673" stroke="#0d3b25" stroke-width="1.5"/><text x="12" y="15.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff">GK</text>'],
 ['coach','Coach','<circle cx="12" cy="12" r="8" fill="#141414" stroke="#d9b750" stroke-width="1.5"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="700" fill="#d9b750">C</text>'],
 ['ball','Ball','<circle cx="12" cy="12" r="7" fill="#fff" stroke="#111" stroke-width="1.4"/><path d="M12 8.5l3 2.2-1.1 3.5h-3.8L9 10.7z" fill="#111"/>'],
 ['minigoal','Mini goal','<path d="M4 7h16v10H4z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 7v10M12 7v10M16 7v10M4 12h16" stroke="currentColor" stroke-width=".8" opacity=".6"/>'],
 ['goal','Full goal','<path d="M2 8h20v9H2z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M5 8v9M9 8v9M13 8v9M17 8v9M2 12.5h20" stroke="currentColor" stroke-width=".7" opacity=".6"/>'],
 ['mannequin','Mannequin','<rect x="5" y="9" width="14" height="6" rx="3" fill="#333" stroke="#d9b750"/><circle cx="12" cy="12" r="2.5" fill="#777"/>'],
 ['ladder','Speed ladder','<rect x="2" y="9" width="20" height="6" fill="none" stroke="#f5d33a" stroke-width="1.6"/><path d="M6 9v6M10 9v6M14 9v6M18 9v6" stroke="#f5d33a" stroke-width="1.6"/>'],
 ['hurdle','Hurdle','<rect x="4" y="10.5" width="16" height="3" rx="1" fill="#ff8a1f" stroke="#111"/><circle cx="4" cy="12" r="1.8" fill="currentColor"/><circle cx="20" cy="12" r="1.8" fill="currentColor"/>'],
 ['ring','Agility ring','<circle cx="12" cy="12" r="7" fill="none" stroke="#2f7de1" stroke-width="2.6"/>'],
 ['pass','Pass','<path d="M3 18L18 6" stroke="currentColor" stroke-width="2.4"/><path d="M19 5l-1.5 6-4.5-4.5z" fill="currentColor"/>'],
 ['run','Run (no ball)','<path d="M3 18L18 6" stroke="#f5d33a" stroke-width="2.4" stroke-dasharray="3 2.5"/><path d="M19 5l-1.5 6-4.5-4.5z" fill="#f5d33a"/>'],
 ['dribble','Dribble','<path d="M3 18l3-1-1-3 3-1-1-3 3-1-1-3 3-1" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 5l-1.5 6-4.5-4.5z" fill="currentColor"/>'],
 ['shot','Shot','<path d="M3 18L18 6" stroke="#e5483b" stroke-width="3.2"/><path d="M20 4l-2 7-5-5z" fill="#e5483b"/>'],
 ['zone','Zone','<rect x="4" y="5" width="16" height="14" fill="#f5d33a44" stroke="#f5d33a" stroke-width="1.6" stroke-dasharray="3 2"/>'],
 ['text','Label','<path d="M5 6h14M12 6v13" stroke="currentColor" stroke-width="2.4"/>']
];
const PLACE=new Set(['cone','disc','pole','player','gk','coach','ball','minigoal','goal','mannequin','ladder','hurdle','ring','text']);
const LINE=new Set(['pass','run','dribble','shot']);

let PB=null;
function el(html){const t=document.createElement('template');t.innerHTML=html.trim();return t.content.firstElementChild}
function build(){
 if(document.getElementById('pb'))return;
 const root=el(`<div id="pb" class="pb hidden" role="dialog" aria-label="Training Planner pitch board">
 <div class="pb-top">
  <button class="pb-btn pb-back" data-a="close" aria-label="Close board">←<span> Back</span></button>
  <div class="pb-titlewrap"><span class="pb-kicker">Training Planner</span><input id="pbTitle" class="pb-title" aria-label="Drill name" maxlength="60"></div>
  <div class="pb-ctrls">
   <select id="pbPitch" aria-label="Pitch size">${PITCHES.map(p=>`<option value="${p.id}">${p.label}</option>`).join('')}</select>
   <select id="pbSurf" aria-label="Surface">${Object.entries(SURF).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join('')}</select>
   <button class="pb-btn" data-a="orient" aria-label="Rotate pitch" title="Rotate pitch">⟲<span> Rotate</span></button>
   <button class="pb-btn" data-a="grid" aria-pressed="false" title="5m grid">#<span> Grid</span></button>
   <button class="pb-btn" data-a="undo" title="Undo">↶</button><button class="pb-btn" data-a="redo" title="Redo">↷</button>
   <button class="pb-btn" data-a="notes" title="Drill details">✎<span> Details</span></button>
   <button class="pb-btn" data-a="png" title="Download image">⤓</button>
   <button class="pb-btn pb-save" data-a="save">Save drill</button>
  </div>
 </div>
 <aside class="pb-tools" id="pbTools">${TOOLS.map(([id,lab,ic])=>`<button class="pb-tool" data-tool="${id}" aria-label="${lab}" title="${lab}"><svg viewBox="0 0 24 24">${ic}</svg><span>${lab.split(' ')[0]}</span></button>`).join('')}
  <div class="pb-sw" id="pbSw">${COLORS.map(c=>`<button class="sw" data-col="${c}" style="--c:${c}" aria-label="Colour ${c}"></button>`).join('')}</div>
  <div class="pb-teams" id="pbTeams">${Object.entries(TEAMS).map(([k,v])=>`<button class="tm" data-team="${k}" style="--c:${v.fill}" title="${v.label}" aria-label="${v.label}"></button>`).join('')}</div>
 </aside>
 <div class="pb-stage" id="pbStage">
  <svg id="pbSvg" xmlns="${NS}" preserveAspectRatio="xMidYMid meet"><g id="pbZoom"><g id="pbBase"><g id="pbPitchG"></g><g id="pbItems"></g><g id="pbSelG"></g></g></g></svg>
  <div class="pb-ctx hidden" id="pbCtx"></div>
  <div class="pb-zoom"><button data-a="zin" aria-label="Zoom in">+</button><button data-a="zout" aria-label="Zoom out">−</button><button data-a="zfit" aria-label="Fit pitch">⤢</button></div>
  <div class="pb-hint" id="pbHint"></div>
 </div>
 <aside class="pb-notes hidden" id="pbNotes" data-lenis-prevent>
  <div class="pb-nhead"><strong>Drill details</strong><button class="pb-btn" data-a="notes">Done</button></div>
  <label>Folder<select id="pbFolder"></select></label>
  <div class="pb-2"><label>Minutes<input id="pbMins" type="number" min="1" max="90" inputmode="numeric"></label><label>Players<input id="pbPlayers" placeholder="6–12"></label></div>
  <div class="pb-2"><label>Age group<input id="pbAges" placeholder="U7–U10"></label><label>FA corner<select id="pbCorner"><option>Technical</option><option>Physical</option><option>Psychological</option><option>Social</option></select></label></div>
  <label>Description<textarea id="pbDesc" rows="4" placeholder="How the drill works"></textarea></label>
  <label>Coaching points <small>one per line</small><textarea id="pbPoints" rows="4"></textarea></label>
  <label>Progressions<textarea id="pbProg" rows="3" placeholder="Make it harder / easier"></textarea></label>
  <div class="pb-eq" id="pbEq"></div>
 </aside>
 <div class="pb-frames"><span class="pb-kicker">Steps</span><div class="pb-fl" id="pbFrames"></div><button class="pb-btn" data-a="addf">＋ Step</button><button class="pb-btn" data-a="delf">Remove step</button><button class="pb-btn pb-play" data-a="play">▶ Play</button></div>
 </div>`);
 document.body.appendChild(root);
 const $=id=>document.getElementById(id);
 PB={root,svg:$('pbSvg'),zoomG:$('pbZoom'),base:$('pbBase'),pitchG:$('pbPitchG'),itemsG:$('pbItems'),selG:$('pbSelG'),ctx:$('pbCtx'),hint:$('pbHint'),
  drill:null,frames:[[]],fi:0,tool:'select',color:'#f5d33a',team:'a',sel:null,undo:[],redo:[],z:1,tx:0,ty:0,ptrs:new Map(),drag:null,grid:false,onSave:null,folders:[],dirty:false,playing:false};
 root.addEventListener('click',onClick);
 $('pbPitch').onchange=e=>{snap();PB.drill.pitch=e.target.value;PB.z=1;PB.tx=PB.ty=0;renderAll();toast('Pitch: '+getPitch(PB.drill.pitch).label)};
 $('pbSurf').onchange=e=>{PB.drill.surface=e.target.value;renderAll()};
 $('pbTitle').oninput=e=>{PB.drill.name=e.target.value;PB.dirty=true};
 for(const id of ['pbMins','pbPlayers','pbAges','pbCorner','pbDesc','pbPoints','pbProg','pbFolder'])$(id).addEventListener('input',readNotes);
 const s=PB.svg;
 s.addEventListener('pointerdown',down);s.addEventListener('pointermove',move);s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up);s.addEventListener('lostpointercapture',up);
 s.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY<0?1.12:1/1.12)},{passive:false});
 addEventListener('resize',()=>{if(PB&&!PB.root.classList.contains('hidden'))placeCtx()});
 addEventListener('keydown',key);
}
function readNotes(){const d=PB.drill,$=id=>document.getElementById(id);d.mins=+$('pbMins').value||d.mins;d.players=$('pbPlayers').value;d.ages=$('pbAges').value;d.corner=$('pbCorner').value;d.desc=$('pbDesc').value;d.points=$('pbPoints').value.split('\n').map(x=>x.trim()).filter(Boolean);d.prog=$('pbProg').value;d.folder=$('pbFolder').value;PB.dirty=true}
function fillNotes(){const d=PB.drill,$=id=>document.getElementById(id);$('pbTitle').value=d.name||'';$('pbPitch').value=d.pitch;$('pbSurf').value=d.surface||'grass';$('pbMins').value=d.mins||10;$('pbPlayers').value=d.players||'';$('pbAges').value=d.ages||'';$('pbCorner').value=d.corner||'Technical';$('pbDesc').value=d.desc||'';$('pbPoints').value=(d.points||[]).join('\n');$('pbProg').value=d.prog||'';$('pbFolder').innerHTML=PB.folders.map(f=>`<option ${f===d.folder?'selected':''}>${esc(f)}</option>`).join('');}
function equipment(){const c={};for(const it of PB.frames[0]){const n={cone:'Cones',disc:'Marker discs',pole:'Poles',ball:'Balls',minigoal:'Mini goals',goal:'Goals',mannequin:'Mannequins',ladder:'Ladders',hurdle:'Hurdles',ring:'Rings'}[it.t];if(n)c[n]=(c[n]||0)+1;if(it.t==='player'&&it.team&&it.team!=='a'){c['Bibs']=(c['Bibs']||0)+1}}const pl=PB.frames[0].filter(i=>i.t==='player'||i.t==='gk').length;document.getElementById('pbEq').innerHTML=`<strong>Kit list (auto)</strong><p>${Object.entries(c).map(([k,v])=>`${v} × ${k}`).join(' · ')||'Place cones, balls and goals to build the kit list.'}</p><p class="mut">${pl} players on the board</p>`}
const items=()=>PB.frames[PB.fi];
function snap(){PB.undo.push(JSON.stringify(PB.frames));if(PB.undo.length>80)PB.undo.shift();PB.redo=[];PB.dirty=true}
function restore(str){PB.frames=JSON.parse(str);PB.fi=Math.min(PB.fi,PB.frames.length-1);PB.sel=null;renderAll()}
function renderAll(){const d=PB.drill,p=getPitch(d.pitch),o=d.orient||'landscape';PB.svg.setAttribute('viewBox',viewBox(p,o));PB.base.setAttribute('transform',baseT(p,o));PB.pitchG.innerHTML=pitchSVG(p,d.surface||'grass',PB.grid);applyZoom();renderItems();renderFrames();equipment();
 const gb=PB.root.querySelector('[data-a=grid]');gb.setAttribute('aria-pressed',PB.grid);}
function renderItems(list){const d=PB.drill,p=getPitch(d.pitch),k=symK(p);const its=list||items();PB.itemsG.innerHTML=its.map(it=>itemSVG(it,k,d.surface||'grass',PB.sel===it.id,d.orient==='portrait'?-90:0)).join('');renderSel()}
function renderSel(){const it=items().find(i=>i.id===PB.sel);PB.selG.innerHTML='';if(!it){PB.ctx.classList.add('hidden');return}const p=getPitch(PB.drill.pitch),k=symK(p),b=bbox(it,k),pad=.5*k;
 let h=`<rect x="${b.x-pad}" y="${b.y-pad}" width="${b.w+2*pad}" height="${b.h+2*pad}" fill="none" stroke="#d9b750" stroke-width="${.09*k}" stroke-dasharray="${.35*k} ${.25*k}" rx="${.3*k}" pointer-events="none"/>`;
 if('x2' in it&&it.x2!=null){const r=.65*k;h+=`<circle data-h="a" cx="${it.x}" cy="${it.y}" r="${r}" fill="#d9b750" stroke="#111" stroke-width="${.08*k}"/><circle data-h="b" cx="${it.x2}" cy="${it.y2}" r="${r}" fill="#d9b750" stroke="#111" stroke-width="${.08*k}"/>`}
 PB.selG.innerHTML=h;placeCtx(it)}
function placeCtx(it){it=it||items().find(i=>i.id===PB.sel);if(!it){PB.ctx.classList.add('hidden');return}
 const lines=LINE.has(it.t),pl=['player','gk','coach'].includes(it.t),col=['cone','disc','pole','hurdle','ring','zone','text'].includes(it.t)||lines,rot=['player','goal','minigoal','ladder','hurdle','mannequin','cone','pole'].includes(it.t);
 PB.ctx.innerHTML=`${rot?'<button data-a="rl" aria-label="Rotate left">⟲</button><button data-a="rr" aria-label="Rotate right">⟳</button>':''}${pl||it.t==='text'?`<input id="pbLab" value="${esc(it.n??'')}" aria-label="Label" maxlength="${it.t==='text'?40:3}" placeholder="${it.t==='text'?'Label':'#'}">`:''}${it.t==='player'?'<button data-a="team" aria-label="Change team">Team</button>':''}${col?'<button data-a="col" aria-label="Change colour">Colour</button>':''}${lines?'<button data-a="ltype" aria-label="Change line type">Type</button><button data-a="curve" aria-label="Curve line">Curve</button>':''}${it.t==='text'?'<button data-a="tsize">Size</button>':''}<button data-a="dup" aria-label="Duplicate">Copy</button><button data-a="del" class="danger" aria-label="Delete">Delete</button>`;
 PB.ctx.classList.remove('hidden');
 const lab=document.getElementById('pbLab');if(lab){lab.oninput=()=>{const x=items().find(i=>i.id===PB.sel);if(x){x.n=lab.value;renderItemsOnly()}};lab.onfocus=()=>snap()}
 const g=PB.itemsG.querySelector(`[data-id="${it.id}"]`);if(!g)return;const r=g.getBoundingClientRect(),st=document.getElementById('pbStage').getBoundingClientRect();const cw=PB.ctx.offsetWidth||260;let x=r.left+r.width/2-st.left-cw/2,y=r.top-st.top-56;if(y<8)y=r.bottom-st.top+12;x=clamp(x,8,st.width-cw-8);PB.ctx.style.transform=`translate(${x}px,${y}px)`}
function renderItemsOnly(){const d=PB.drill,p=getPitch(d.pitch),k=symK(p);PB.itemsG.innerHTML=items().map(it=>itemSVG(it,k,d.surface||'grass',PB.sel===it.id,d.orient==='portrait'?-90:0)).join('')}
function renderFrames(){document.getElementById('pbFrames').innerHTML=PB.frames.map((f,i)=>`<button class="pb-fr${i===PB.fi?' on':''}" data-f="${i}">${i+1}</button>`).join('')}
function applyZoom(){const d=PB.drill,p=getPitch(d.pitch),o=d.orient||'landscape',m=margin(p),w=(o==='portrait'?p.W:p.L)+2*m,h=(o==='portrait'?p.L:p.W)+2*m,cx=w/2-m,cy=h/2-m;PB.zoomG.setAttribute('transform',`translate(${cx} ${cy}) scale(${PB.z}) translate(${-cx+PB.tx} ${-cy+PB.ty})`)}
function zoomBy(f){PB.z=clamp(PB.z*f,1,4);if(PB.z===1){PB.tx=PB.ty=0}applyZoom();placeCtx()}
function local(e){const pt=PB.svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=PB.base.getScreenCTM();return pt.matrixTransform(m.inverse())}
function svgUnits(e){const pt=PB.svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(PB.svg.getScreenCTM().inverse())}
function boundsClamp(it){const p=getPitch(PB.drill.pitch),m=margin(p)*.9;const f=(v,max)=>clamp(v,-m,max+m);it.x=f(it.x,p.L);it.y=f(it.y,p.W);if(it.x2!=null){it.x2=f(it.x2,p.L);it.y2=f(it.y2,p.W)}}
function nextNum(team){const used=items().filter(i=>i.t==='player'&&(i.team||'a')===team).map(i=>+i.n||0);let n=1;while(used.includes(n))n++;return String(n)}
function newItem(t,pt){const p=getPitch(PB.drill.pitch);const it={id:nid(),t,x:+pt.x.toFixed(2),y:+pt.y.toFixed(2),r:0};
 if(['cone','disc','pole','hurdle','ring','zone'].includes(t))it.c=t==='cone'||t==='zone'?PB.color:(PB.color==='#f5d33a'?undefined:PB.color);
 if(t==='player'){it.team=PB.team;it.n=nextNum(PB.team)}
 if(t==='goal'){it.w=goalW(p.kind)||(p.L>=60?7.32:4.88);it.r=pt.x>p.L/2?180:0}
 if(t==='minigoal')it.r=pt.x>p.L/2?180:0;
 if(t==='player'||t==='gk')it.r=(PB.team==='b'?180:0);
 if(t==='text')it.n='Label';
 return it}
function hit(e){const t=e.target.closest&&e.target.closest('[data-id],[data-h]');return t}
function down(e){
 if(PB.playing)return;e.preventDefault();PB.svg.setPointerCapture(e.pointerId);PB.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PB.ptrs.size===2){const [a,b]=[...PB.ptrs.values()];if(PB.drag&&PB.drag.moved&&PB.drag.kind!=='pan'){}else{PB.drag={kind:'pinch',d0:Math.hypot(a.x-b.x,a.y-b.y),z0:PB.z,mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},tx0:PB.tx,ty0:PB.ty}}return}
 const pt=local(e),h=hit(e);
 if(h&&h.dataset.h){const it=items().find(i=>i.id===PB.sel);if(it){snap();PB.drag={kind:'handle',h:h.dataset.h,it,moved:true}}return}
 const id=h&&h.dataset.id;
 if(PB.tool==='select'){
  if(id){const it=items().find(i=>i.id===id);PB.sel=id;snap();PB.drag={kind:'move',it,start:pt,o:{x:it.x,y:it.y,x2:it.x2,y2:it.y2},moved:false};renderItemsOnly();renderSel();return}
  PB.sel=null;renderItemsOnly();renderSel();if(PB.z>1){const u=svgUnits(e);PB.drag={kind:'pan',u0:u,tx0:PB.tx,ty0:PB.ty}}return}
 if(LINE.has(PB.tool)||PB.tool==='zone'){snap();const it={id:nid(),t:PB.tool,x:+pt.x.toFixed(2),y:+pt.y.toFixed(2),x2:+pt.x.toFixed(2),y2:+pt.y.toFixed(2)};if(PB.tool==='zone')it.c=PB.color;items().push(it);PB.sel=it.id;PB.drag={kind:'draw',it};renderItems();return}
 if(PLACE.has(PB.tool)){snap();const it=newItem(PB.tool,pt);boundsClamp(it);items().push(it);PB.sel=it.id;PB.drag={kind:'move',it,start:pt,o:{x:it.x,y:it.y},moved:false};renderItems();if(navigator.vibrate)try{navigator.vibrate(6)}catch(_){}}
}
function move(e){
 if(!PB.ptrs.has(e.pointerId))return;PB.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const D=PB.drag;if(!D)return;
 if(D.kind==='pinch'&&PB.ptrs.size>=2){const [a,b]=[...PB.ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);PB.z=clamp(D.z0*d/D.d0,1,4);const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};const sc=PB.svg.getScreenCTM().a;PB.tx=D.tx0+(mid.x-D.mid.x)/sc/PB.z;PB.ty=D.ty0+(mid.y-D.mid.y)/sc/PB.z;if(PB.z===1){PB.tx=PB.ty=0}applyZoom();return}
 if(D.kind==='pan'){const u=svgUnits(e);PB.tx=D.tx0+(u.x-D.u0.x)/PB.z;PB.ty=D.ty0+(u.y-D.u0.y)/PB.z;applyZoom();return}
 const pt=local(e);
 if(D.kind==='move'){const dx=pt.x-D.start.x,dy=pt.y-D.start.y;if(!D.moved&&Math.hypot(dx,dy)<.15)return;D.moved=true;const it=D.it;it.x=+(D.o.x+dx).toFixed(2);it.y=+(D.o.y+dy).toFixed(2);if(it.x2!=null){it.x2=+(D.o.x2+dx).toFixed(2);it.y2=+(D.o.y2+dy).toFixed(2)}boundsClamp(it);renderItemsOnly();renderSel();return}
 if(D.kind==='draw'||D.kind==='handle'){const it=D.it;if(D.kind==='handle'&&D.h==='a'){it.x=+pt.x.toFixed(2);it.y=+pt.y.toFixed(2)}else{it.x2=+pt.x.toFixed(2);it.y2=+pt.y.toFixed(2)}boundsClamp(it);renderItemsOnly();renderSel()}
}
function up(e){
 PB.ptrs.delete(e.pointerId);const D=PB.drag;if(!D)return;if(PB.ptrs.size>0&&D.kind==='pinch')return;
 if(D.kind==='draw'){const it=D.it,len=Math.hypot(it.x2-it.x,it.y2-it.y);if(len<.6){PB.frames[PB.fi]=items().filter(i=>i!==it);PB.undo.pop();PB.sel=null}renderItems()}
 if(D.kind==='move'&&!D.moved&&PB.tool==='select'){PB.undo.pop()}
 PB.drag=null;equipment();
}
function key(e){if(!PB||PB.root.classList.contains('hidden'))return;if(e.target.matches('input,textarea,select'))return;
 if((e.key==='Delete'||e.key==='Backspace')&&PB.sel){e.preventDefault();act('del')}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();act(e.shiftKey?'redo':'undo')}
 if(e.key==='Escape'){PB.sel=null;setTool('select');renderItemsOnly();renderSel()}
 const it=items().find(i=>i.id===PB.sel);if(it&&e.key.startsWith('Arrow')){e.preventDefault();const s=e.shiftKey?1:.25,dx={ArrowLeft:-s,ArrowRight:s}[e.key]||0,dy={ArrowUp:-s,ArrowDown:s}[e.key]||0;it.x+=dx;it.y+=dy;if(it.x2!=null){it.x2+=dx;it.y2+=dy}renderItemsOnly();renderSel()}}
function setTool(t){PB.tool=t;PB.root.querySelectorAll('.pb-tool').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));PB.svg.dataset.tool=t;
 const hints={select:'Drag anything to move it. Tap to select. Pinch or use + to zoom.',cone:'Tap the pitch to drop cones. Pick a colour below.',player:'Tap to add players. Numbers go up automatically. Pick a team below.',pass:'Drag from the passer to the receiver.',run:'Drag to draw a run without the ball.',dribble:'Drag to draw a dribble.',shot:'Drag towards goal.',zone:'Drag to mark out an area.'};PB.hint.textContent=hints[t]||'Tap the pitch to place. Switch to Move to drag things around.';
 PB.root.querySelector('#pbTeams').classList.toggle('show',t==='player');PB.root.querySelector('#pbSw').classList.toggle('show',['cone','disc','pole','hurdle','ring','zone'].includes(t))}
function act(a,btn){const it=items().find(i=>i.id===PB.sel);
 switch(a){
 case 'close':if(PB.dirty&&!PB.root.dataset.confirm){PB.root.dataset.confirm='1';toast('Unsaved changes. Tap Back again to leave without saving.');setTimeout(()=>delete PB.root.dataset.confirm,3500);return}close();break;
 case 'orient':PB.drill.orient=PB.drill.orient==='portrait'?'landscape':'portrait';PB.z=1;PB.tx=PB.ty=0;renderAll();break;
 case 'grid':PB.grid=!PB.grid;renderAll();break;
 case 'undo':if(PB.undo.length){PB.redo.push(JSON.stringify(PB.frames));restore(PB.undo.pop())}break;
 case 'redo':if(PB.redo.length){PB.undo.push(JSON.stringify(PB.frames));restore(PB.redo.pop())}break;
 case 'notes':document.getElementById('pbNotes').classList.toggle('hidden');PB.root.classList.toggle('notes-open');break;
 case 'save':save();break;
 case 'png':png();break;
 case 'zin':zoomBy(1.25);break;case 'zout':zoomBy(1/1.25);break;case 'zfit':PB.z=1;PB.tx=PB.ty=0;applyZoom();placeCtx();break;
 case 'addf':snap();PB.frames.splice(PB.fi+1,0,JSON.parse(JSON.stringify(items())));PB.fi++;PB.sel=null;renderAll();toast('Step '+(PB.fi+1)+' added. Move players to show what happens next.');break;
 case 'delf':if(PB.frames.length>1){snap();PB.frames.splice(PB.fi,1);PB.fi=Math.max(0,PB.fi-1);renderAll()}break;
 case 'play':play();break;
 case 'rl':case 'rr':if(it){snap();it.r=((it.r||0)+(a==='rl'?-15:15)+360)%360;renderItemsOnly();renderSel()}break;
 case 'team':if(it){snap();const ks=Object.keys(TEAMS);it.team=ks[(ks.indexOf(it.team||'a')+1)%ks.length];it.r=it.team==='b'?180:it.r;renderItemsOnly();renderSel()}break;
 case 'col':if(it){snap();const cur=it.c||COLORS[0];it.c=COLORS[(COLORS.indexOf(cur)+1)%COLORS.length];renderItemsOnly();renderSel()}break;
 case 'ltype':if(it){snap();const L=['pass','run','dribble','shot'];it.t=L[(L.indexOf(it.t)+1)%4];delete it.c;renderItemsOnly();renderSel()}break;
 case 'curve':if(it){snap();it.curve=it.curve?(it.curve>0?-.3:0):.3;if(!it.curve)delete it.curve;renderItemsOnly();renderSel()}break;
 case 'tsize':if(it){snap();it.s=((it.s||1)>=2?.7:(it.s||1)+.3);renderItemsOnly();renderSel()}break;
 case 'dup':if(it){snap();const c=JSON.parse(JSON.stringify(it));c.id=nid();const k=symK(getPitch(PB.drill.pitch));c.x+=1.4*k;c.y+=1.4*k;if(c.x2!=null){c.x2+=1.4*k;c.y2+=1.4*k}if(c.t==='player')c.n=nextNum(c.team||'a');boundsClamp(c);items().push(c);PB.sel=c.id;renderItems()}break;
 case 'del':if(it){snap();PB.frames[PB.fi]=items().filter(i=>i.id!==it.id);PB.sel=null;renderItems();equipment()}break;
 }}
function onClick(e){const b=e.target.closest('button');if(!b||!PB.root.contains(b))return;
 if(b.dataset.tool){setTool(b.dataset.tool);return}
 if(b.dataset.col){PB.color=b.dataset.col;PB.root.querySelectorAll('.sw').forEach(x=>x.classList.toggle('on',x===b));const it=items().find(i=>i.id===PB.sel);if(it&&['cone','disc','pole','hurdle','ring','zone','text','pass','run','dribble','shot'].includes(it.t)){snap();it.c=PB.color;renderItemsOnly()}return}
 if(b.dataset.team){PB.team=b.dataset.team;PB.root.querySelectorAll('.tm').forEach(x=>x.classList.toggle('on',x===b));return}
 if(b.dataset.f!=null){PB.fi=+b.dataset.f;PB.sel=null;renderAll();return}
 if(b.dataset.a)act(b.dataset.a,b)}
function play(){if(PB.frames.length<2){toast('Add a second step, move the players, then press Play.');return}if(PB.playing)return;PB.playing=true;PB.sel=null;PB.ctx.classList.add('hidden');const btn=PB.root.querySelector('.pb-play');btn.textContent='■ Playing';
 let f=0;const dur=1100;const stepTo=()=>{if(f>=PB.frames.length-1){PB.playing=false;btn.textContent='▶ Play';PB.fi=PB.frames.length-1;renderAll();return}
  const A=PB.frames[f],B=PB.frames[f+1],t0=performance.now();PB.fi=f;renderFrames();
  const tick=now=>{const t=clamp((now-t0)/dur,0,1),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;const mid=B.map(b=>{const a=A.find(x=>x.id===b.id);if(!a)return t>.5?b:null;const o={...b};for(const k of ['x','y','x2','y2'])if(b[k]!=null&&a[k]!=null)o[k]=a[k]+(b[k]-a[k])*e;if(b.r!=null&&a.r!=null)o.r=a.r+(b.r-a.r)*e;return o}).filter(Boolean);renderItems(mid);if(t<1)requestAnimationFrame(tick);else{f++;setTimeout(stepTo,350)}};requestAnimationFrame(tick)};stepTo()}
function save(){readNotes();const d=PB.drill;if(!d.name||!d.name.trim()){toast('Give the drill a name first.');document.getElementById('pbTitle').focus();return}d.frames=PB.frames;d.updated=Date.now();PB.dirty=false;if(PB.onSave)PB.onSave(JSON.parse(JSON.stringify(d)));toast('Saved to the drill library · '+(d.folder||'My drills'))}
function png(){try{const d=PB.drill,p=getPitch(d.pitch),o=d.orient||'landscape',m=margin(p),w=(o==='portrait'?p.W:p.L)+2*m,h=(o==='portrait'?p.L:p.W)+2*m,sc=1600/w;const src=thumb({...d,frames:[items()]}).replace('<svg ',`<svg width="${Math.round(w*sc)}" height="${Math.round(h*sc)}" `);const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(w*sc);c.height=Math.round(h*sc);c.getContext('2d').drawImage(img,0,0);c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=(d.name||'drill').replace(/[^\w-]+/g,'-').toLowerCase()+'.png';document.body.appendChild(a);a.click();a.remove();toast('Image downloaded')})};img.onerror=()=>toast('Could not create the image here.');img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src)}catch(err){toast('Download is not available in this preview.')}}
let tt;function toast(m){let t=document.getElementById('pbToast');if(!t){t=el('<div id="pbToast" class="pb-toast" role="status"></div>');document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function open(drill,opts={}){build();PB.drill=JSON.parse(JSON.stringify(drill||{id:'d'+Date.now().toString(36),name:'',folder:'My drills',pitch:'g30x20',surface:'grass',orient:'landscape',mins:10,players:'',ages:'',corner:'Technical',desc:'',points:[],frames:[[]]}));
 if(!PB.drill.frames||!PB.drill.frames.length)PB.drill.frames=[[]];PB.frames=PB.drill.frames;PB.fi=0;PB.sel=null;PB.undo=[];PB.redo=[];PB.z=1;PB.tx=PB.ty=0;PB.dirty=false;PB.onSave=opts.onSave||null;PB.folders=opts.folders||['My drills'];
 for(const f of PB.frames)for(const it of f)if(it.id)uid=Math.max(uid,(parseInt(String(it.id).slice(1),36)||0)+1);
 fillNotes();PB.root.classList.remove('hidden');document.documentElement.classList.add('pb-lock');setTool(drill&&drill.frames&&drill.frames[0].length?'select':'cone');renderAll();
 const sw=PB.root.querySelector(`.sw[data-col="${PB.color}"]`);if(sw)sw.classList.add('on');PB.root.querySelector(`.tm[data-team="${PB.team}"]`).classList.add('on');
 if(opts.notes){document.getElementById('pbNotes').classList.remove('hidden');PB.root.classList.add('notes-open')}
 try{if(opts.fullscreen&&PB.root.requestFullscreen&&matchMedia('(pointer:coarse)').matches)PB.root.requestFullscreen().catch(()=>{})}catch(_){}}
function close(){PB.root.classList.add('hidden');document.documentElement.classList.remove('pb-lock');try{if(document.fullscreenElement)document.exitFullscreen()}catch(_){}if(PB.onClose)PB.onClose()}
window.NCJBoard={open,close,thumb,PITCHES,getPitch,toast,setOnClose:f=>{build();PB.onClose=f}};
})();
