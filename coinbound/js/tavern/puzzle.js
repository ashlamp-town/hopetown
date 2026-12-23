import { Table } from './model.js';

// Slots are row-major. The editor uses the same world coordinates as play.
const COLUMNS=5, ROWS=6, SIZE=COLUMNS*ROWS;
const SLOT=[
  ['空格','Empty'],
  ['红币','Raider','bandit-sword','red',1,41],
  ['重甲','Armor','kingdom-armor','red',3,41],
  ['木桶','Keg','keg','keg',1,35],
  ['铁柱','Post','post','post',1,34]
];
const position=i=>({x:154+i%COLUMNS*103,y:156+Math.floor(i/COLUMNS)*100});
const blank='0'.repeat(SIZE);
const isGrid=s=>typeof s==='string'&&s.length===SIZE&&/^[0-4]+$/.test(s);
const valid=s=>isGrid(s)&&/[12]/.test(s);

export const puzzlePresets=[
  {name:['引火线','Spark'],cells:['00100','01210','00300','01310','00100','00000'].join('')},
  {name:['双生花','Twins'],cells:['02020','13131','00000','00400','00000','00000'].join('')},
  {name:['棱镜','Prism'],cells:['00010','01230','03040','04100','00040','14000'].join('')}
];

// Thirty base-five digits fit in fourteen base-32 characters. A final check
// digit catches typos. It carries no score or proof of a clear.
const LETTERS='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const LIMIT=5n**BigInt(SIZE);
// Reopening an imported table in the editor must not turn an untouched
// challenge into a creator playtest eligible for a local guild order.
const imports=new WeakSet();
export function encodePuzzle(layout){
  const cells=layout?.cells;
  if(!valid(cells))throw new TypeError('Invalid puzzle layout');
  let n=0n;
  for(const ch of cells)n=n*5n+BigInt(ch);
  let payload='';
  for(let i=0;i<14;i++){
    payload=LETTERS[Number(n%32n)]+payload;
    n/=32n;
  }
  let check=17;
  for(const ch of payload)check=(check*7+LETTERS.indexOf(ch))%32;
  payload+=LETTERS[check];
  return 'P1-'+payload.slice(0,5)+'-'+payload.slice(5,10)+'-'+payload.slice(10);
}

export function decodePuzzle(code){
  if(typeof code!=='string'||code.length>64)return null;
  const input=code.trim();
  if(!/^P1-[a-z0-9]{5}-[a-z0-9]{5}-[a-z0-9]{5}$/i.test(input))return null;
  const norm=input.toUpperCase();
  let n=0n;
  for(const ch of norm.slice(3).replaceAll('-','').slice(0,14)){
    const digit=LETTERS.indexOf(ch);
    if(digit<0)return null;
    n=n*32n+BigInt(digit);
  }
  if(n>=LIMIT)return null;
  const cells=n.toString(5).padStart(SIZE,'0');
  if(!valid(cells)||encodePuzzle({cells})!==norm)return null;
  const layout={cells};
  imports.add(layout);
  return layout;
}

export function puzzleTable(layout,emit){
  const m=new Table(encodePuzzle(layout),emit,'sword');
  m.puzzle=true;
  m.coins=[];
  m.pieces=[];
  for(let i=0;i<SIZE;i++){
    const k=Number(layout.cells[i]);
    if(!k)continue;
    const [,,name,side,hp,r]=SLOT[k];
    m.pieces.push({...position(i),name,side,hp,max:hp,r,boss:false});
  }
  m.ready(360);
  return m;
}

const styles=`
#puzzleDesk {
  --board-size:min(48vw,74dvh,850px);
  width:100%;max-width:none;height:100dvh;max-height:none;border:0;padding:0;margin:0;
  color:#ffedc9;background:radial-gradient(ellipse at 48% 45%,#46281780,#180d06de 72%);
  font:clamp(13px,min(1.27vw,2.05dvh),19px)/1.5 'Microsoft YaHei',sans-serif;
  overflow:auto;overscroll-behavior:contain;text-align:center;box-sizing:border-box
}
#puzzleDesk::backdrop{background:#1309019e;backdrop-filter:blur(10px)}
#puzzleDesk .pz-wrap{
  width:min(100%,1640px);min-height:100%;margin:auto;display:grid;align-content:center;align-items:center;
  grid-template-columns:minmax(0,1fr) var(--board-size) minmax(0,1fr);
  gap:clamp(12px,2vw,38px);padding:2dvh clamp(15px,2vw,38px);
  grid-template-areas:"info board box"
}
#puzzleDesk .pz-info{grid-area:info;min-width:0}
#puzzleDesk .pz-box{grid-area:box;min-width:0}
#puzzleDesk button{font:inherit;cursor:pointer;padding:.55em .75em;line-height:1.4}
#puzzleDesk .pz-back{background:none;box-shadow:none;border:none;color:#f2cd97}
#puzzleDesk .pz-meta{color:#dbad66;letter-spacing:.22em;font-size:.82em}
#puzzleDesk .pz-h1{font:700 2.25em/1.3 Georgia,KaiTi,serif;color:#ffdf92;margin:.16em 0}
#puzzleDesk .pz-copy{color:#dbc2a0;line-height:1.6;font-size:.92em;margin:.56em auto 1.25em;max-width:18em}
#puzzleDesk .pz-caption{display:flex;align-items:center;gap:.7em;font:700 1.1em/1.5 Georgia,SimSun,serif;color:#ffdf92}
#puzzleDesk .pz-caption:before,#puzzleDesk .pz-caption:after{content:"";height:1px;background:linear-gradient(90deg,transparent,#be8448);flex:1}
#puzzleDesk .pz-caption:after{transform:rotate(180deg)}
#puzzleDesk .pz-presets{display:grid;gap:.65em;margin:1em 0 0}
#puzzleDesk .pz-preset{display:flex;align-items:center;text-align:left;gap:1em;padding:.62em 1em;background:#241208db;color:#ffe3a5;border-color:#895933}
#puzzleDesk button[aria-pressed=true]{background:linear-gradient(130deg,#6a401a,#3d2111);border-color:#ffcb70;box-shadow:inset 0 0 0 2px #43210c,0 0 14px #edac3326}
#puzzleDesk .pz-preset b{font-size:1.08em;display:block}
#puzzleDesk .pz-desc{font-size:.82em;color:#d5b792}
#puzzleDesk .pz-map{width:2.65em;display:grid;gap:2px;grid-template-columns:repeat(5,1fr);flex:none}
#puzzleDesk .pz-map i{border-radius:50%;aspect-ratio:1;background:#533828}
#puzzleDesk .pz-map .k1{background:#fa7e59}
#puzzleDesk .pz-map .k2{background:#ed4121}
#puzzleDesk .pz-map .k3{background:#ffdb6a}
#puzzleDesk .pz-map .k4{background:#abbdc7}
#puzzleDesk .pz-board{grid-area:board;position:relative;width:var(--board-size);aspect-ratio:4/5;margin:auto;box-shadow:0 10px 42px #080300ba;border-radius:1.3%;isolation:isolate;user-select:none}
#puzzleDesk img{display:block;pointer-events:none;-webkit-user-drag:none}
#puzzleDesk .pz-felt{width:100%;height:100%;position:absolute;inset:0;border-radius:inherit;z-index:-1}
#puzzleDesk .pz-cell{
  position:absolute;transform:translate(-50%,-50%);width:13.85%;height:10.85%;
  background:#ffffff03;border:1px dashed #fff2ab40;padding:0;box-shadow:none;
  border-radius:13%;display:grid;place-items:center;touch-action:manipulation
}
#puzzleDesk .pz-cell:hover,#puzzleDesk .pz-cell:focus-visible{outline:2px solid #ffdf74;background:#d8b76226}
#puzzleDesk .pz-cell img{position:absolute;width:var(--diam);height:auto}
#puzzleDesk .pz-cell:empty:after{content:'+';font-size:1.25em;line-height:1;color:#d1e2c15e}
#puzzleDesk .pz-hp{position:absolute;bottom:-5%;left:50%;transform:translateX(-50%);display:grid;place-items:center;color:#ffedc5;background:#79190d;border:1px solid #f4c575;border-radius:50%;width:1.45em;height:1.45em;font:700 calc(var(--board-size)/35) Georgia,serif}
#puzzleDesk .pz-board-title{position:absolute;top:8.9%;left:50%;transform:translate(-50%,-50%);width:80%;font-size:calc(var(--board-size)/31);font-family:Georgia,KaiTi,serif;color:#ffdf90;font-weight:bold;text-shadow:0 2px 4px #031e11}
#puzzleDesk .pz-hero{position:absolute;left:50%;top:88%;width:14.82%;transform:translate(-50%,-50%);filter:drop-shadow(0 0 10px #ffa62096)}
#puzzleDesk .pz-line{position:absolute;width:80%;top:78%;left:10%;border-top:1px dashed #dcbb6f8f}
#puzzleDesk .pz-count{position:absolute;width:30%;top:86%;color:#ccdfc7;font-size:calc(var(--board-size)/38);font-weight:600}
#puzzleDesk .pz-panel{border:1px solid #b4844a;border-radius:7px;background:linear-gradient(135deg,#3d2013ee,#1e0d06f7);box-shadow:0 3px 16px #08040066,inset 0 0 0 4px #271204,inset 0 0 0 5px #7c5a39;padding:1.4em 1.1em;display:grid;gap:.86em}
#puzzleDesk .pz-brushes{display:grid;gap:.5em;grid-template-columns:1fr 1fr}
#puzzleDesk .pz-brush{display:grid;place-items:center;padding:.4em .2em;background:#201109;gap:.08em}
#puzzleDesk .pz-brush img{width:3.22em;max-width:100%;aspect-ratio:1;object-fit:contain}
#puzzleDesk .pz-brush:last-child{grid-column:1/-1;display:flex;justify-content:center;gap:.4em}
#puzzleDesk .pz-brush svg{width:1.38em;height:1.38em}
#puzzleDesk .pz-hint{font-size:.9em;color:#efcf9b;min-height:3em;text-align:left}
#puzzleDesk .pz-ribbon{display:flex;gap:.5em}
#puzzleDesk .pz-ribbon button{flex:1;font-size:.94em}
#puzzleDesk button:disabled{opacity:.45;cursor:default;filter:none}
#puzzleDesk .pz-launch{font-weight:bold;letter-spacing:.03em;color:#341806;background:linear-gradient(#ffe69a,#d89643);border-color:#ffe6a6;padding:.72em .5em;width:100%}
#puzzleDesk .pz-entry{display:grid;gap:.55em;padding-top:1.2em;margin-top:1.2em;border-top:1px solid #936b37}
#puzzleDesk .pz-code{border-radius:4px;border:1px solid #7c5636;min-width:0;width:100%;padding:.62em .4em;font:inherit;color:#ffe6b1;background:#160a06c7;text-align:center;user-select:text}
#puzzleDesk .pz-error{color:#ffad88;font-size:.86em}
#puzzleDesk .pz-error:empty{display:none}
#puzzleDesk .pz-mobile{display:none}
@media(max-width:820px) and (orientation:landscape){
 #puzzleDesk{--board-size:min(43vw,72dvh);font-size:12px}
 #puzzleDesk .pz-wrap{padding:9px;gap:9px}
 #puzzleDesk .pz-panel{padding:.85em;gap:.5em}
 #puzzleDesk .pz-info>.pz-meta,#puzzleDesk .pz-info>.pz-copy,#puzzleDesk .pz-caption,#puzzleDesk .pz-map{display:none}
 #puzzleDesk .pz-info .pz-h1{font-size:1.5em}
 #puzzleDesk .pz-preset{display:block;text-align:center;padding:.38em .2em}
 #puzzleDesk .pz-preset span{display:block}
}
@media(max-aspect-ratio:1/1),(max-width:620px){
 #puzzleDesk{--board-size:min(95vw,max(288px,calc((100dvh - 308px) * .8)));font-size:clamp(13px,3.7vw,17px)}
 #puzzleDesk .pz-wrap{grid-template-columns:1fr;grid-template-areas:"info" "board" "box";gap:9px;padding:12px 8px;max-width:650px;margin:auto}
 #puzzleDesk .pz-info{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:.4em}
 #puzzleDesk .pz-info>.pz-meta,#puzzleDesk .pz-info>.pz-copy,#puzzleDesk .pz-caption,#puzzleDesk .pz-map,#puzzleDesk .pz-desc{display:none}
 #puzzleDesk .pz-info .pz-h1{font-size:1.42em;margin:0}
 #puzzleDesk .pz-presets{grid-column:1/-1;display:flex;gap:.45em;margin:0}
 #puzzleDesk .pz-preset{flex:1;justify-content:center;text-align:center;padding:.49em .15em;font-size:.87em}
 #puzzleDesk .pz-mobile{display:block;font-size:.92em}
 #puzzleDesk .pz-entry{display:none;grid-column:1/-1;margin:0;padding:.35em 0 0;border:0;grid-template-columns:1fr auto}
 #puzzleDesk .pz-code{font-size:16px}
 #puzzleDesk .pz-error{grid-column:1/-1}
 #puzzleDesk .pz-entry.open{display:grid}
 #puzzleDesk .pz-panel{padding:.76em;gap:.44em;grid-template-columns:1fr 1fr;align-items:center}
 #puzzleDesk .pz-brushes{display:flex;grid-column:1/-1;gap:.3em}
 #puzzleDesk .pz-brush,#puzzleDesk .pz-brush:last-child{flex:1;display:flex;flex-direction:column;gap:0;padding:.24em .1em;font-size:.92em}
 #puzzleDesk .pz-brush img,#puzzleDesk .pz-brush svg{width:2.65em;height:2.65em;padding:0}
 #puzzleDesk .pz-brush svg{padding:.43em}
 #puzzleDesk .pz-hint{grid-column:1/-1;min-height:0;text-align:center;line-height:1.5}
 #puzzleDesk .pz-ribbon button{padding:.69em .15em}
}
`;

const DOC_KEY='hope-tavern.puzzle.draft.1';
function draft(){
  try{
    const cells=localStorage.getItem(DOC_KEY);
    if(isGrid(cells))return cells;
  }catch{}
  return puzzlePresets[0].cells;
}
function keep(cells){
  try{localStorage.setItem(DOC_KEY,cells)}catch{}
}

// All sharing is owned by the victory screen. Drafts and an unverified playtest
// never expose a share button. Official boards and imports have no author claim.
export function openEditor({lang=0,paint,initial,onPlay,onClose}){
  if(document.getElementById('puzzleDesk'))return;
  const en=Number(lang===1);
  const t=(zh,english)=>en?english:zh;
  const descriptions=[
    t('从中路贯穿，引爆双桶。','Pierce the center. Chain the kegs.'),
    t('一左一右，留好追击。','Two flanks. Save the redirect.'),
    t('借铁柱折射，穿过窄门。','Thread a bank shot past the posts.')
  ];
  const tips=[
    t('点棋子移除，也可以右键擦除。','Tap pieces to erase or use right-click.'),
    t('红币 1 血。点格子摆放，再点一次移除。','1 HP. Tap a slot to place, again to erase.'),
    t('重甲 3 血。用追击或木桶破甲。','3 HP. Redirect or blast to break armor.'),
    t('木桶爆炸对周围八格造成 3 伤害。','Deals 3 damage to all adjacent slots.'),
    t('铁柱永久固定。利用它改变弹射方向。','A fixed post redirects the coin.')
  ];
  const pic=SLOT.map((s,i)=>i?paint.chips[s[2]].toDataURL():'');
  const coin=i=>`<img alt="" draggable="false" src="${pic[i]}">`;
  const presets=puzzlePresets.map(({name,cells},i)=>`
    <button class="pz-preset" data-pattern="${i}">
     <span class="pz-map" aria-hidden="true">${[...cells].map(k=>`<i class="k${k}"></i>`).join('')}</span>
     <span><b>${name[en]}</b><span class="pz-desc">${descriptions[i]}</span></span>
    </button>`).join('');
  const tools=[1,2,3,4,0].map(i=>`
    <button class="pz-brush" data-tool="${i}" title="${tips[i]}">
     ${i?coin(i):'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 15 12-12 6 6-12 12H7zM8 10l6 6M11 21h10"/></svg>'}
     ${i?SLOT[i][en]:t('擦除','Erase')}
    </button>`).join('');
  const slots=Array.from({length:SIZE},(_,i)=>{
    const {x,y}=position(i);
    return `<button type="button" class="pz-cell" data-slot="${i}" style="left:${x/7.2}%;top:${y/9}%"></button>`;
  }).join('');
  const dialog=document.createElement('dialog');
  dialog.id='puzzleDesk';
  dialog.setAttribute('aria-labelledby','pz-title');
  dialog.innerHTML=`
   <style>${styles}</style>
   <div class="pz-wrap">
    <div class="pz-info">
     <button type="button" class="pz-back">‹　${t('返回','Back')}</button>
     <div class="pz-meta">${t('弹金酒馆　✦　制桌工坊','COINBOUND  ✦  WORKSHOP')}</div>
     <div class="pz-h1" id="pz-title">${t('一弹残局','One shot')}</div>
     <div class="pz-copy">${t('剑士只有一次发射和一次追击。亲手清空全部红币，你的残局就能分享给好友。','One launch, one redirect. Clear every red coin to share your table.')}</div>
     <button class="pz-mobile" aria-controls="pz-entry" aria-expanded="false">${t('输码','Code')}</button>
     <div class="pz-caption">${t('精选残局','Tavern tables')}</div>
     <div class="pz-presets">${presets}</div>
     <form class="pz-entry" id="pz-entry">
      <input name="code" class="pz-code" maxlength="64" spellcheck="false" autocomplete="off" autocapitalize="characters" aria-label="${t('残局挑战码','Puzzle code')}" placeholder="${t('粘贴 P1 残局码','Paste P1 puzzle code')}">
      <button type="submit">${t('挑战好友','Play code')}</button>
      <div class="pz-error" role="alert"></div>
     </form>
    </div>
    <div class="pz-board">
     <img class="pz-felt" alt="" src="${paint.imgs.felt.src}">
     <div class="pz-board-title"></div>
     ${slots}
     <div class="pz-line"></div>
     <div class="pz-count" style="left:8%"></div>
     <div class="pz-count" style="right:8%">${t('追击 ×1','1 redirect')}</div>
     <img class="pz-hero" alt="${t('剑士','Swordsman')}" src="${paint.icon('sword')}">
    </div>
    <div class="pz-box">
     <div class="pz-panel">
      <div class="pz-caption">${t('摆盘工具','Build a table')}</div>
      <div class="pz-brushes">${tools}</div>
      <div class="pz-hint" aria-live="polite"></div>
      <div class="pz-ribbon">
       <button type="button" class="pz-undo">${t('撤回','Undo')}</button>
       <button type="button" class="pz-clear">${t('清空','Clear')}</button>
      </div>
      <button type="button" class="pz-launch"></button>
     </div>
    </div>
   </div>`;
  const q=sel=>dialog.querySelector(sel);
  const cellsEls=[...dialog.querySelectorAll('[data-slot]')];
  const patternEls=[...dialog.querySelectorAll('[data-pattern]')];
  const brushEls=[...dialog.querySelectorAll('[data-tool]')];
  const undo=q('.pz-undo'),clear=q('.pz-clear'),launch=q('.pz-launch');
  const entry=q('.pz-entry'),code=q('.pz-code'),error=q('.pz-error');
  let cells=isGrid(initial?.cells)?initial.cells:draft(),tool=1;
  const history=[];
  const presetIndex=()=>puzzlePresets.findIndex(p=>p.cells===cells);
  const imported=()=>imports.has(initial)&&initial.cells===cells;
  function render(){
    const current=presetIndex(),count=[...cells].filter(k=>k==='1'||k==='2').length;
    patternEls.forEach((b,i)=>b.setAttribute('aria-pressed',String(current===i)));
    brushEls.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tool)===tool)));
    cellsEls.forEach((b,i)=>{
      if(b.dataset.value===cells[i])return;
      const k=Number(cells[i]);
      const [, , ,side,hp,r]=SLOT[k];
      b.dataset.value=cells[i];
      b.setAttribute('aria-label',`${i%COLUMNS+1}, ${1+Math.floor(i/COLUMNS)} · ${SLOT[k][en]}`);
      if(k)b.style.setProperty('--diam',(r*8/3)+'%');
      b.innerHTML=k?coin(k)+(side==='red'?`<span class="pz-hp">${hp}</span>`:''):'';
    });
    q('.pz-count').textContent=t('敌人 ×','Foes ×')+count;
    q('.pz-board-title').textContent='✦　'+(current!==-1?puzzlePresets[current].name[en]:imported()?t('好友残局','Imported table'):t('我的残局','My table'))+'　✦';
    q('.pz-hint').textContent=!count&&tool!==1&&tool!==2?t('摆上至少一枚红币或重甲才能试打。','Add at least one enemy to play.'):tips[tool];
    launch.disabled=!count;
    launch.textContent=current===-1&&!imported()?t('试打我的残局','Test my table'):t('一弹破局','Play puzzle');
    undo.disabled=!history.length;
    clear.disabled=cells===blank;
  }
  function change(next){
    if(next===cells)return;
    if(history.length>=70)history.shift();
    history.push(cells);
    cells=next;
    if(!imported())keep(cells);
    render();
  }
  function place(i,k){
    change(cells.slice(0,i)+(Number(cells[i])===k?'0':String(k))+cells.slice(i+1));
  }
  function exit(layout,author=false){
    dialog.close();
    dialog.remove();
    if(layout)onPlay(layout,author);
    else onClose();
  }
  q('.pz-back').onclick=()=>exit();
  dialog.oncancel=e=>{e.preventDefault();exit()};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.target===code)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undo.click();return}
    if(!e.target.matches('[data-slot]'))return;
    const index=Number(e.target.dataset.slot);
    if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();place(index,0);return}
    const step={ArrowUp:-COLUMNS,ArrowDown:COLUMNS,ArrowRight:1,ArrowLeft:-1}[e.key];
    if(step){e.preventDefault();cellsEls[index+step]?.focus()}
  };
  cellsEls.forEach((b,i)=>{
    b.onclick=()=>place(i,tool);
    b.oncontextmenu=e=>{e.preventDefault();place(i,0)};
  });
  brushEls.forEach(b=>b.onclick=()=>{tool=Number(b.dataset.tool);render()});
  patternEls.forEach((b,i)=>b.onclick=()=>change(puzzlePresets[i].cells));
  clear.onclick=()=>change(blank);
  undo.onclick=()=>{
    if(!history.length)return;
    cells=history.pop();
    if(!imported())keep(cells);
    render();
  };
  launch.onclick=()=>{
    if(!valid(cells))return;
    if(imported())exit(initial,false);
    else exit({cells},presetIndex()<0);
  };
  q('.pz-mobile').onclick=e=>{
    const open=entry.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded',String(open));
    if(open)code.focus();
  };
  code.oninput=()=>{error.textContent=''};
  entry.onsubmit=e=>{
    e.preventDefault();
    const layout=decodePuzzle(code.value);
    if(!layout){error.textContent=t('请检查以 P1- 开头的完整残局码。','Check the full code starting with P1-.');code.select();return}
    exit(layout,false);
  };
  render();
  document.body.append(dialog);
  dialog.showModal();
}

