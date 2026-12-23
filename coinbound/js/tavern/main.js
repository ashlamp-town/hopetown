import {Table,rooms,gear,heroes,bossTips,CAP,DT,W,H,day} from './model.js';
import {BadgeRun,finishes} from './badge.js';
import {Painter,preload} from './art.js';
import {TavernAudio} from './sound.js';
import {Highlight,clip,supported} from './highlight.js';
import {puzzleTable,openEditor,encodePuzzle,decodePuzzle} from './puzzle.js';
import {readBook,balances,commission,settle} from './ledger.js';

const $=id=>document.getElementById(id),c=$('table'),audio=new TavernAudio();
const tr=(zh,en)=>lang?en:zh;
const text=(id,s)=>{$(id).textContent=s};
const assist=(id,s)=>{$(id).title=s;$(id).setAttribute('aria-label',s)};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function get(k){try{return localStorage.getItem('tavern2.'+k)}catch{return null}}
function put(k,v){try{localStorage.setItem('tavern2.'+k,v);return true}catch{return false}}
let lang=Number(get('lang')==='1'),mute=get('mute')==='1',m,paint,aim,drag,drawer='',lastHud='',bank=0;
let last=performance.now(),angle=-Math.PI/2,focusBefore,recording,reel,toastTimer;
const q=new URLSearchParams(location.search);
let seed=/^[A-Za-z0-9-]{1,16}$/.test(q.get('seed')||'')?q.get('seed'):day();
let target=Math.max(0,Math.min(999999,parseInt(q.get('target'),10)||0));
const ids=Object.keys(heroes),icons={};
let hero=ids.find(k=>k===q.get('hero'))||ids.find(k=>k===get('hero'))||'sword';
let terminalAge=0;
// Capture the same local identity for the loadout and for this run's receipt.
const EMBEDDED=(()=>{try{return window.parent&&window.parent!==window}catch{return true}})();
const player=(()=>{try{return sessionStorage.getItem('hope.forge.player')||'p1'}catch{return 'p1'}})();
const headers={'X-Player':player};
// Main-game copy: badge runs need /v1/tavern/run, which the main server does not host yet.
// Always play free practice here; a ?run= link never contacts the badge service.
const run=null;
const syncMessage=()=>({
 loading:tr('正在恢复','Restoring'),saving:tr('保存中…','Saving…'),saved:tr('进度已保存','Saved'),
 failed:tr('同步中断','Not saved'),conflict:tr('进度已变更','Updated elsewhere'),
 settling:tr('正在核销徽章…','Settling…'),consumed:tr('已核销 1 枚徽章','1 badge used')
})[run.status];
function syncStatus(status){
 if(!run)return;
 $('room').dataset.sync=status;
 text('saveNotice',syncMessage());
 if($('runReceipt'))text('runReceipt',syncMessage());
 if($('runHome'))$('runHome').hidden=!['consumed','saved'].includes(status);
 if(status==='failed'||status==='conflict'){
  if(drawer==='movie')recording?.abort();
  panel('syncError');
 }else if(drawer==='syncError'){
  if(status==='saved')panel(m.phase==='shop'?'shop':'pause');
  else if(status==='consumed')panel(m.phase);
 }
}
function homeLink(ended=false){
 return '<a id="runHome" '+(['consumed','saved'].includes(run.status)?'':'hidden')+' href="/#bag">'+
  (ended?tr('查看徽章背包  ›','View badges  ›'):tr('保留本局，返回背包  ›','Leave and resume later  ›'))+'</a>';
}
const receipts=new WeakMap();
let equipped={};
async function loadCoins(){
 // Main-game copy: no forge service (/api/state) here; practice needs no coins.
 if(EMBEDDED)return {};
 try{
  const response=await fetch('/api/state',{headers,cache:'no-store',signal:AbortSignal.timeout(4500)});
  if(!response.ok)return {};
  const state=await response.json();
  return Object.fromEntries(ids.flatMap(id=>{
   const token=state.equipped?.[id];
   return token?.hero===id&&Number.isSafeInteger(token.id)?[[id,token]]:[];
  }));
 }catch{return {}}
}
function chronicle(table){
 if(run)return;
 const coinId=equipped[table.hero]?.id;
 if(table.puzzle||!Number.isSafeInteger(coinId)||!['won','lost','retired'].includes(table.phase))return;
 let request=receipts.get(table);
 if(!request){
  // A replay or a language change can reopen a result. Only one request per run.
  const payload={type:'record',key:crypto.randomUUID(),coinId,best:table.best,kills:table.kills,won:table.phase==='won'};
  request=fetch('/api/order',{
   method:'POST',headers:{...headers,'Content-Type':'application/json'},
   body:JSON.stringify(payload),keepalive:true
  }).then(async r=>r.ok&&(await r.json()).ok!==false).catch(()=>false);
  receipts.set(table,request);
 }
 const status=$('historyStatus');
 request.then(ok=>{
  if(status?.isConnected)status.textContent='#'+String(coinId).padStart(5,'0')+' · '+(ok?tr('战绩已刻录','Run recorded'):tr('战绩未写入','Run not saved'));
 });
}

let adventure,layout,author=false,paidOrder=false,branded='',returnTo='pause',lastLayout;
const book=readBook(get('book'),decodePuzzle);
const saveBook=()=>put('book',JSON.stringify(book));
function toast(msg){
 clearTimeout(toastTimer);text('toast',msg);$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,1450);
}
function localize(){
 document.documentElement.lang=lang?'en':'zh-CN';
 document.body.classList.toggle('en',!!lang);document.title=tr('弹金酒馆 · 十五桌远征','Coinbound Tavern · The Long Road');
 for(const [id,v] of Object.entries({
  title:tr('弹金酒馆','Coinbound Tavern'),brand:run?tr('希望镇 · 徽章远征','BADGE RUN'):tr('希望镇 · 免费练习','FREE PRACTICE'),sub:tr('十 五 桌 远 征','THE LONG ROAD'),
  lang:tr('EN','中'),guard:tr('城防','Guard'),foesLabel:tr('敌人','Foes'),streakLabel:tr('最高连击','Best chain'),crateLabel:tr('货箱','Crates')
 }))text(id,v);
 text('orders',tr('公会委托','Guild jobs'));
 assist('forgeLink',tr('返回希望镇','Back to Hope Town'));
 $('forgeLink').querySelector('span').textContent=tr('返回主城','Town');
 assist('audio',mute?tr('打开声音','Sound on'):tr('关闭声音','Mute'));
 assist('help',tr('怎么玩','How to play'));assist('pause',tr('暂停与设置','Pause & settings'));
 assist('table',tr('点红币发射，飞行中再点一次追击','Aim at red coins. Tap again to redirect.'));
 assist('lineup',run?tr('徽章英雄','Badge hero'):tr('第一弹前选择职业','Pick your hero before the first shot'));
 $('room').dataset.mode=run?'badge':'practice';
 {
  const bp=$('badgePanel');
  bp.innerHTML='<b>'+tr('徽章正式局','Badge run')+'</b><span>'+tr('暂未开放','Not open yet')+'</span>';
  bp.dataset.closed='1';
  bp.setAttribute('aria-disabled','true');
 }
 if(run){
  text('saveNotice',syncMessage());
  text('badgeRule',tr('一枚徽章可打十五桌，结算时消耗。','One badge covers all 15 tables.'));
 }
 $('room').dataset.muted=mute?'yes':'no';
 audio.setMuted(mute);lastHud='';
 if(paint)roster();
}
function roster(){
 $('lineup').innerHTML=ids.map(k=>`<button data-struck="${equipped[k]?1:0}" data-hero="${k}" aria-label="${heroes[k][lang]}" title="${heroes[k][lang+2]}"><img alt="" src="${icons[k]}"><span>${lang&&k==='sword'?'Blade':lang&&k==='cavalier'?'Rider':heroes[k][lang]}</span></button>`).join('');
}
function events(e){
 paint.event(e,lang);
 if(reduced){paint.shake=0;paint.flare=0}
 const sound=({blast:'kill',ally:'bumper',skill:'bumper'})[e.type]||e.type;
 if(sound!=='bolt')audio.play(sound,e.combo,e.x/360-1);
 if(e.type==='coin'&&!reduced)$('gold').animate([{color:'#ffffea',transform:'scale(1.2)'},{transform:'scale(1)'}],{duration:230});
}
function start(table,record){
 closeSheet();paint.clean();$('toast').hidden=true;
 reel=record|| (supported()?new Highlight():null);m=table;terminalAge=0;angle=-Math.PI/2;bank=0;lastHud='';aim=null;
 hud();paint.draw(m,null,lang,0);
}
function reset(){
 layout=null;author=false;paidOrder=false;branded='';adventure=null;
 start(new Table(seed,events,hero));
}
function playPuzzle(spec,isAuthor,brand=''){
 if(!m.puzzle)adventure={model:m,film:reel};
 layout=spec;lastLayout=spec;author=isAuthor;paidOrder=false;branded=brand;
 start(puzzleTable(spec,events));
}
function exitPuzzle(){
 if(!adventure){reset();return}
 layout=null;author=false;paidOrder=false;branded='';
 const {model,film}=adventure;adventure=null;start(model,film);
}
function editor(edit=lastLayout){
 const previous=drawer;
 closeSheet();drawer='editor';$('room').inert=true;
 openEditor({lang,paint,initial:edit,
  onPlay:(spec,own)=>{$('room').inert=false;playPuzzle(spec,own)},
  onClose:()=>{
   $('room').inert=false;closeSheet();
   if(previous&&previous!=='editor')panel(previous);
  }
 });
}
function activeName(){
 if(m.puzzle)return branded|| (author?book.draft?.name:'')||tr(author?'制桌试打':'一弹清台',author?'Playtest':'One shot');
 return rooms[m.wave][lang];
}
function hud(){
 const phase=m.phase,foes=m.enemies.length,fly=phase==='fly',ready=phase==='ready',p=m.puzzle;
 const sig=[phase,m.wave,m.turn,m.gold,m.hp,foes,m.dashes,m.best,m.cargo,m.combo,m.hero,m.barrier,!!drag,m.bossHint?.[0]].join('/');
 if(sig===lastHud)return;lastHud=sig;
 c.dataset.phase=phase;c.dataset.shots=m.shots;c.dataset.dashes=m.dashes;c.dataset.wave=m.wave+1;
 $('room').dataset.aim=fly&&m.dashes?'chase':'idle';
 $('room').dataset.puzzle=p?'yes':'no';
 $('room').dataset.region=Math.floor(m.wave/3);
 text('stage',(window.innerHeight>=window.innerWidth?(run?tr('徽章 · ','Run · '):tr('练习 · ','Free · ')):'')+(p?tr('一弹残局','PUZZLE'):tr('第 '+(m.wave+1)+' 桌 / '+rooms.length,'TABLE '+(m.wave+1)+' / '+rooms.length)));
 text('name',activeName());
 $('steps').innerHTML=p?'':rooms.map((r,i)=>`<i class="${i<m.wave?'done':i===m.wave?'now':''}"></i>`).join('');
 text('hp',(m.barrier?'✧  ':'')+m.hp+' / '+CAP);text('gold',m.gold);text('left',foes);text('best','×'+m.best);text('cargo',m.cargo);
 $('bars').innerHTML=Array.from({length:CAP},(_,i)=>`<i class="${i<m.hp?'on':''}"></i>`).join('');
 $('bag').innerHTML=m.gear.map(g=>`<span title="${gear[g][lang+2]}">${gear[g][lang]}</span>`).join('');
 const threat=m.enemies.filter(v=>v.clock===1).length;
 const mission=p?tr('只发射一次。弹射中可以变向，清光红币就赢。','One launch, one redirect. Eliminate all red coins.'):
 m.bossHint?.[lang]||(threat?tr(threat+' 名弓手即将放箭，先打红靶！',threat+' archers about to fire. Strike first!'):
 m.wave===0?tr('击碎木桶引爆红币。撞到蓝币，队友会出手。','Blast kegs near foes. Hit blue allies for help.'):
 bossTips[m.wave]?.[lang]||tr('阻止红币越线。每过三桌可带货撤离。','Guard the line. Extract every third table.'));
 text('mission',mission);
 text('challenge',p?tr('回到远征','Adventure'):target?tr('挑战 '+target+' 金','Beat '+target):tr('同桌挑战','Daily run'));
 $('workshop').querySelector('span').textContent=p?tr('编辑残局','Editor'):tr('一弹残局','Puzzles');
 const choice=heroes[m.hero],lock=!!run||p||m.shots>0;
 $('roster').classList.toggle('locked',!!lock);
 for(const el of $('lineup').children){
  const selected=el.dataset.hero===m.hero;
  el.dataset.on=selected?'1':'0';el.disabled=!!lock;el.setAttribute('aria-pressed',String(selected));
 }
 const badge=equipped[m.hero];
 const serial=run?'<span class="coin-number">'+finishes[run.spec.tier][lang]+tr('徽章',' badge')+'</span>　':badge?'<span class="coin-number">#'+String(badge.id).padStart(5,'0')+'</span>　':'';
 $('ability').innerHTML=(lock?`<b>${choice[lang]}</b>　`:'')+serial+choice[lang+2];
 const tip=drag?tr('松手发射！','Release to strike!'):ready?p?tr('只用一弹清台','Clear in one shot'):m.shots===0?tr('点红币，弹出'+choice[0],'Tap a red coin to strike'):tr('瞄准下一击','Line up your shot'):fly&&m.dashes?tr('再点一次，空中追击！','Tap again to redirect!'):phase==='march'?tr('敌军推进','Enemies advance'):phase==='clear'?tr('清场！','Table cleared!'):tr('弹射中','Ricocheting');
 const phone=window.innerWidth<=window.innerHeight;
 const note=drag?tr('移出桌面取消','Drag off the table to cancel'):fly&&m.dashes?tr('按住慢放  ·  剩 '+m.dashes+' 次','Hold for slow motion  ·  '+m.dashes+' left'):ready?
 (!m.shots?tr('按住瞄准  ·  飞行中再点可追击','Hold to aim  ·  Tap again to redirect'):(phone&&m.bossHint?.[lang])||(phone&&threat?mission:tr('飞行时再点可转向  ·  追击 ×'+m.dashes,'Redirect mid-flight  ×'+m.dashes))):tr('本弹 '+m.combo+' 连击',m.combo+' hits this shot');
 text('tip',tip);text('note',note);
}
$('lineup').onclick=e=>{
 const id=e.target.closest('button')?.dataset.hero;
 if(run||!id||drawer||m.shots||m.puzzle||!ids.includes(id))return;
 audio.unlock();audio.play('select');hero=id;put('hero',id);reset();
};
function ptr(e){
 let rect=c.getBoundingClientRect();
 return {x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height,manual:true};
}
function cancel(){
 if(drag&&c.hasPointerCapture(drag.id))c.releasePointerCapture(drag.id);
 aim=null;drag=null;
}
function shot(a){
 if(!m.canFire||drawer)return;
 audio.unlock();
 if(a&&a.x>=0&&a.x<=W&&a.y>=0&&a.y<=H){
  if(Math.hypot(m.ball.x-a.x,m.ball.y-a.y)<14)a={x:m.ball.x,y:m.ball.y-100};
  reel?.input(m,a);
  if(run){if(run.log.fire(m,a.x,a.y))run.checkpoint(m)}
  else m.fire(a.x,a.y);
  hud();
 }
 aim=null;
}
c.addEventListener('pointerdown',e=>{
 if(!m?.canFire||drag||drawer||e.button!==0)return;
 document.activeElement?.blur?.();
 e.preventDefault();audio.unlock();c.setPointerCapture(e.pointerId);drag={id:e.pointerId};aim=ptr(e);
});
c.addEventListener('pointermove',e=>{
 if(!m?.canFire||drawer)return;
 if(drag?.id===e.pointerId||(!drag&&e.pointerType==='mouse'&&m.phase==='ready'))aim=ptr(e);
});
c.addEventListener('pointerleave',()=>{if(!drag)aim=null});
c.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){const a=ptr(e);cancel();shot(a)}});
for(const event of ['lostpointercapture','pointercancel'])c.addEventListener(event,e=>{if(drag?.id===e.pointerId)cancel()});
c.addEventListener('contextmenu',e=>e.preventDefault());
const btn=(key,str,primary=false)=>`<button data-act="${key}" class="${primary?'primary':''}">${str}</button>`;
const row=(...items)=>`<div class="row">${items.join('')}</div>`;
const symbols={
 split:'M16 7a7 7 0 1 0 1 8M7 15a7 7 0 1 0 1-8M7 12h3m4 0h3',
 wall:'M3 3v18M7 3 20 12 7 21M15 5l5 7-5 7',
 dash:'M3 4l9 8-9 8M12 4l9 8-9 8',
 pierce:'M4 20 19 5M8 20l-4-4M10 18l-4-4 9-10 6-1-1 6z',
 burn:'M12 2C7 11 19 7 14 15Q8 15 7 8C-6 24 29 28 18 8L16 10Q16 5 12 2Z',
 heal:'M4 4l8-2 8 2v10l-8 8-8-8zM8 11h8m-4-4v8'
};

Object.assign(symbols,{
 blade:'M3 21l7-7m-6-1 7 7m0-9 4-6 6-2-2 6-6 4m-2-5 5 6',
 lantern:'M6 7h12l-1 12H7zM4 7h16M8 7V5a4 4 0 0 1 8 0v2M5 21h14M12 10l2 4-2 2-2-2z',
 spark:'M13 2 4 14h7l-1 8 10-13h-8Z',
 splitter:'M12 23V11L4 3m0 7V3h7M12 11l8-8v7M13 3h7',
 rally:'M3 22V3q5-3 9 0t9 0v11q-5 3-9 0t-9 0',
 risk:'M12 2 22 20H2ZM12 8v6m0 2v2',
 haste:'M3 12h16M12 4l8 8-8 8M6 8l4 4-4 4',
 oath:'M3 5l9-3 9 3v8l-9 9-9-9ZM7 12l3 3 7-7',
 frost:'M12 1v22M2 6l20 12M2 18 22 6M9 4l3 3 3-3M9 20l3-3 3 3',
 echo:'M4 9a4 4 0 1 0 0 6m3-9q10 6 0 12m5-15q14 9 0 18',
 comet:'M3 13 16 2m-5 18 11-12M4 19a5 5 0 1 1 7-7 5 5 0 0 1-7 7Zm7-9 9-7',
 salvage:'M4 18c-4-4 0-8 4-11h8c4 3 8 7 4 11-3 4-13 4-16 0ZM8 7 6 2h12l-2 5M10 14h4'
});
const pairs={split:['spark','pierce','splitter','burn'],spark:['wall','split','splitter'],dash:['haste','oath'],haste:['dash'],burn:['splitter','echo','split'],splitter:['burn','spark','echo'],wall:['spark','split'],echo:['splitter','rally','burn'],risk:['heal','oath','frost'],heal:['risk'],oath:['risk'],pierce:['split','splitter']};
function deal(g){
 const pair=m.gear.find(id=>pairs[g]?.includes(id));
 const note=pair?`<em>${tr('搭配 ','Pair with ')}${gear[pair][lang]}</em>`:'';
 return `<button class="deal ${pair?'combo':''}" data-act="${g}"><svg viewBox="0 0 24 24"><path d="${symbols[g]||symbols.heal}"/></svg><span><b>${gear[g][lang]}${note}</b><i>${gear[g][lang+2]}</i></span></button>`;
}
function closeSheet(){
 drawer='';$('veil').hidden=true;$('room').inert=false;cancel();focusBefore?.blur?.();last=performance.now();bank=0;
}
const line=items=>`<div class="ledgerLine">${items.map(([name,v])=>`<span>${name}<b>${v}</b></span>`).join('')}</div>`;
const stats=()=>line([[tr('发射','Shots'),m.shots],[tr('击败','Kills'),m.kills],[tr('最高连击','Best chain'),'×'+m.best]]);
function ordersView(){
 const bal=balances(book),o=book.draft;
 let body=`<p class="fine">${tr('你在本机轮流扮演公会与制桌人。委托使用独立的模拟金，和冒险得分无关。','Play both roles on this device. Demo funds are separate from adventure points.')}</p>`+
 line([[tr('公会余额','Guild'),bal.guild],[tr('制桌人','Creator'),bal.creator],[tr('运营','Operator'),bal.ops]]);
 if(o){
  body+=`<div class="ticket"><b>${o.name}　·　${o.price}</b><p>${tr('制作原创残局，亲自一弹清台后交付。验收后制桌人收 '+o.price*.9+'，运营收 '+o.price/10+'。','Build a new puzzle and clear it in one shot. Creator gets '+o.price*.9+', operator gets '+o.price/10+'.')}</p></div>`+
   row(btn('void',tr('取消委托','Cancel job')),btn('build',tr('去制桌','Build'),true));
 }else if(bal.guild>=100){
  body+=`<div class="ticket">
    <label>${tr('公会冠名','Guild')}<input id="issuer" value="${tr('南门商会','Southgate')}" maxlength="16"></label>
    <label>${tr('委托报酬','Commission')}<input id="fee" value="${Math.min(500,bal.guild)}" type="number" min="100" step="10" max="${bal.guild}"></label>
    <output id="quote"></output>
    <p>${tr('创作前不扣费。通过试打的原创桌可交付一次，冠名会出现在本机擂台与回放里。','Payment on delivery only. Each original table is eligible once. Local replays show your guild.')}</p>
    </div>`+btn('issue',tr('建立模拟委托','Create demo job'),true);
 }else body+=`<p>${tr('本轮公会预算盘完了。','Demo budget exhausted.')}</p>`;
 if(book.delivered.length)body+=`<div class="records">${book.delivered.map((d,i)=>btn('job-'+i,'▷　'+d.name+'　·　'+d.price+'　'+tr('已交付','Delivered'))).reverse().join('')}</div>`;
 return body+btn('return',tr('返回','Back'));
}
function quote(){
 let v=Number($('fee').value);
 text('quote',v>=100&&v<=balances(book).guild&&v%10===0?
 tr('制桌人 90% ＋'+v*.9+'　运营 10% ＋'+v/10,'Creator 90% +'+v*.9+'  ·  Operator 10% +'+v/10):
 tr('至少 100，以 10 递增，且不能超过公会余额。','At least 100, in steps of 10, within your budget.'));
}
function panel(mode,savePause=true){
 if(run&&mode==='pause'&&savePause&&!drawer&&['fly','march','clear'].includes(m.phase))run.checkpoint(m);
 cancel();
 if(!drawer)focusBefore=document.activeElement;
 drawer=mode;
 let title='',kicker=tr('希望镇  ·  弹金酒馆','HOPE TOWN  ·  TAVERN'),body='';
 const back=btn('back',tr('回到桌边','Resume'),true),again=btn('replay',tr('再来一局','Play again'),true);
 const share=btn('copy',tr('复制挑战码','Copy code'));
 if(mode==='syncError'){
  const conflict=run.status==='conflict';
  title=conflict?tr('这局进度已更新','Progress changed'):tr('未能确认进度','Sync interrupted');
  body='<p>'+ (conflict?
   tr('另一窗口已保存或结算。本页已暂停，请重新载入。','Another tab saved or finished this run. Reload to continue.'):
   tr('本局已暂停。请保持页面打开，恢复连接后重试。','Play paused. Keep this page open and retry when connected.'))+'</p>'+
   (conflict?btn('reload',tr('读取最新进度','Reload progress'),true):btn('retrySync',tr('重试同步','Retry sync'),true))+
   '<a id="forgeReturn" href="/#bag">'+tr('返回徽章背包','View badges')+'</a>';
 }else if(mode==='abandon'){
  title=tr('确认放弃远征？','Abandon the run?');
  body='<p>'+tr('结束本局，未卖出的货箱会丢失。结算将消耗一枚徽章，无法恢复。','End the run and forfeit unsold crates. This uses one badge and cannot be undone.')+'</p>'+
   row(btn('pause',tr('先不放弃','Cancel'),true),btn('forfeit',tr('放弃并消耗徽章','Use badge and quit')));
 }else if(mode==='shop'){
  const gate=(m.wave+1)%3===0;
  kicker=tr('第 '+(m.wave+1)+' 桌清场  ·  +'+m.roundEarned+' 金','Cleared '+(m.wave+1)+'  ·  +'+m.roundEarned+' gold');
  title=gate?tr('首领已倒，商队整备','Boss defeated'):tr('战利品到手','Spoils of battle');
  body=`<p>${tr('现有 '+m.cargo+' 箱。用一箱换一件装备，或处置整批货。',m.cargo+' crates. Trade one for gear or handle all.')}</p>`+m.options.map(deal).join('')+
  row(btn('sell',tr('全卖 ＋'+m.gross*.9+' 金','Sell all +'+m.gross*.9)),btn('hold',tr('继续押运','Carry forward')))+
  `<p class="fine">${tr('每箱 '+m.price+' 金，下桌 '+(m.price+20)+' 金。卖价已扣 10% 模拟服务费，失守会丢失在途货物。',m.price+' per crate, '+(m.price+20)+' next table. Net of 10% simulated fee. Lose unsold crates on defeat.')}</p>`;
  if(run)body+=homeLink();
  if(gate)body+=btn('exit',tr('带货撤离  ·  结算 '+(m.gold+m.gross*.9)+' 金','Extract  ·  Bank '+(m.gold+m.gross*.9)+' gold'),true);
 }else if(mode==='exit'){
  title=tr('现在收队？','Leave the table?');
  body=`<p>${tr('结清所有货箱，结束本次远征。只有打通全部十五桌才能刷新通关纪录。','Sell every crate and end the run. Only full clears set a record.')}</p>`+
  (run?'<p class="fine">'+tr('撤离将消耗一枚徽章。','Extracting uses one badge.')+'</p>':'')+
  row(btn('shop',tr('继续远征','Stay')),btn('retire',tr('确认撤离','Extract'),true));
 }else if(m.puzzle&&['won','lost'].includes(mode)){
  const ok=mode==='won';
  kicker=(branded|| (author?book.draft?.name:''))||tr('一弹残局','ONE-SHOT PUZZLE');
  title=ok?tr('一弹清台！','One shot clear!'):tr('还剩 '+m.enemies.length+' 枚红币','Remaining foes · '+m.enemies.length);
  body=stats();
  if(ok){
   if(author&&book.draft&&!book.delivered.some(d=>d.code===encodePuzzle(layout)))body+=btn('accept',tr('交付给'+book.draft.name+' · '+book.draft.price+' 模拟金','Deliver to '+book.draft.name+' · '+book.draft.price+' demo'),true);
   else if(paidOrder)body+=`<p class="banner">${tr('已交付，模拟分账完成。','Delivered and settled locally.')}</p>`;
   else if(author&&book.draft)body+=`<p>${tr('这张桌已交付过，修改布局后再试。','This table was already delivered. Change the layout.')}</p>`;
   body+=share;
  }else body+=`<p>${tr('飞行中按住慢放，再次松手可以改向。','Hold mid-flight to slow time and release to redirect.')}</p>`;
  body+=row(btn('retry',tr('再试一弹','Retry'),!ok),btn('edit',tr('改一改','Edit')))+btn('exitPuzzle',tr('返回远征','Back to adventure'));
 }else if(run&&['won','lost','retired'].includes(mode)){
  const at=(m.wave+1);
  kicker=tr('徽章远征  ·  第 '+at+' 桌','BADGE RUN  ·  TABLE '+at);
  title=mode==='won'?tr('十五桌全胜','All tables cleared'):mode==='lost'?tr('城防失守','Defeated'):tr('远征结束','Expedition over');
  body=stats()+'<p>'+tr('本局得分 '+m.gold+' 金，局内金币仅计分。',m.gold+' gold scored. Run gold counts as points only.')+'</p>'+
   '<p class="banner" id="runReceipt" role="status">'+syncMessage()+'</p>'+homeLink(true)+
   '<a id="forgeReturn" href="#" data-town-exit>'+tr('回到铁匠铺  ›','Return to forge  ›')+'</a>';
 }else if(['won','lost','retired'].includes(mode)){
  const win=mode==='won',retired=mode==='retired',prev=Number(get('high.'+seed))||0;
  if(win&&m.gold>prev)put('high.'+seed,m.gold);
  kicker=win?tr('十五桌全胜  ·  '+heroes[hero][0],'All clear  ·  '+heroes[hero][1]):retired?tr('商队平安归来','Safe extraction'):tr('第 '+(m.wave+1)+' 桌失守','Fell at table '+(m.wave+1));
  title=tr(m.gold+' 金',m.gold+' GOLD');
  body=stats()+`<p>${win||retired?tr('货物已全部卖出。','All crates sold.'):tr('损失 '+m.cargo+' 箱。优先击破即将放箭的红靶。',m.cargo+' crates lost. Prioritize archers marked 1.')} ${tr('本局模拟服务费 '+m.tax+' 金。','Simulated fees '+m.tax+'.')}</p>
  <p>${target?tr('好友挑战 '+target+' 金  ·  '+(win&&m.gold>target?'已超越':'未超越'),'Friend '+target+'  ·  '+(win&&m.gold>target?'Beaten':'Not beaten')):tr('本机本桌通关最高 '+(win?Math.max(prev,m.gold):prev)+' 金','Local clear record '+(win?Math.max(prev,m.gold):prev))}</p>`+
  row(again,btn('shuffle',tr('换张桌子','New seed')))+share;
  if(equipped[m.hero])body+='<p id="historyStatus" class="fine"></p>';
  body+='<a id="forgeReturn" href="#" data-town-exit>'+tr('返回希望镇  ›','Back to Hope Town  ›')+'</a>';
 }else if(mode==='help'){
  title=tr('弹射与押运','How to play');
  body=`<div class="help">
  <p><b>${tr('发射','Launch')}</b>　${run?tr('本局使用徽章指定的英雄。','This run uses your badge hero. '):tr('第一弹前点头像选择英雄。','Choose a hero before launch. ')}${tr('朝目标按住看弹道，松手发射。飞行时再按住慢放，松手变向追击。','Hold to aim, release to fire. Hold again in flight for a slow-motion redirect.')}</p>
  <p><b>${tr('连击','Chains')}</b>　${tr('红币下方是血量。击破后贯穿。五连击后本弹增伤，撞木桶引爆，撞蓝币召唤队友。','Pierce defeated red coins. Five hits boost damage. Kegs explode. Blue coins assist.')}</p>
  <p><b>${tr('守线','Guard')}</b>　${tr('靶心数字是放箭倒计时。中箭扣 1 城防，敌人越线扣 2，首领越线直接失守。','Crosshairs count down to a shot costing 1 guard. Breaches cost 2. A boss breach ends the run.')}</p>
  <p><b>${tr('押运','Cargo')}</b>　${tr('十五桌比金币。每三桌可以撤离。货箱可换装备或卖出，越晚卖越贵。局内金币只计分。','Clear 15 tables. Extract after a boss, trade for gear or carry crates to sell later. Run gold is score only.')}</p>
  <p><b>${run?tr('徽章','Badge'):tr('残局','Puzzles')}</b>　${run?tr('每枚徽章可打完整十五桌。通关、战败或主动放弃时消耗一枚。暂停后可以保留进度离开。','Your badge covers all 15 tables. Win, defeat or quitting uses one badge. Pause to leave and resume later.'):tr('自制一桌，亲自一弹打通后分享。暂停里可体验模拟公会委托。','Clear your creation before sharing. Try demo guild jobs from Pause.')}</p></div>`+back;
 }else if(mode==='orders'){
  title=tr('公会委托簿','Guild commissions');kicker=tr('本地模拟  ·  不接钱包','LOCAL SIMULATION');body=ordersView();
 }else if(mode==='pause'){
  title=tr('稍歇片刻','Paused');
  body=`<p>${m.puzzle?activeName():tr('第 '+(m.wave+1)+' 桌  ·  '+m.gold+' 金  ·  '+m.cargo+' 箱','Table '+(m.wave+1)+'  ·  '+m.gold+' gold  ·  '+m.cargo+' crates')}</p><p class="fine">${m.gear.map(g=>gear[g][lang]+' · '+gear[g][lang+2]).join('<br>')}</p>`+
  back+row(btn('language',tr('English','中文')),btn('mute',mute?tr('开启音效','Sound on'):tr('关闭音效','Sound off')))+
  (run?'<p class="fine" id="runReceipt" role="status">'+syncMessage()+'</p>'+homeLink()+
   btn('abandon',tr('放弃本局…','Abandon run…')):row(m.puzzle?btn('exitPuzzle',tr('回到远征','Adventure')):btn('challenge',tr('同桌挑战','Challenge')),btn('orders',tr('公会委托','Guild jobs')))+
  row(btn('edit',tr('一弹残局','Puzzles')),m.puzzle?btn('retry',tr('再来一弹','Retry')):btn('restart',tr('重新开局','Restart'))));
 }else if(mode==='restart'){
  title=tr('放弃本局？','Abandon this run?');body=row(back,again);
 }else if(mode==='challenge'){
  title=tr('同桌挑战','Same table challenge');
  body=`<p>${tr('每天一张新桌。把挑战码发给好友，比十五桌通关成绩。','A new daily run. Compare full clears on the same tables.')}</p>
  <input aria-label="${tr('挑战码','Challenge code')}" id="code" maxlength="48" value="${code()}"><p id="msg">${tr('本机记录。也可粘贴朋友的一弹残局码。','Local scores. Puzzle codes work here too.')}</p>`+share+row(back,btn('load',tr('按此码开新局','Start new run')));
 }
 if(['shop','won','lost','retired'].includes(mode)&&(!m.puzzle||mode==='won')&&reel?.best?.combo>=2){
  body+=`<button class="film" data-act="film">▷　${tr('保存本局最佳一弹  ·  '+reel.best.combo+' 连击','Save highlight  ·  '+reel.best.combo+' hits')}</button>`;
 }
 $('sheet').classList.remove('movie');
 $('sheet').innerHTML=`<small class="rule">${kicker}</small><h2 id="headline">${title}</h2>${body}<div id="receipt" hidden></div>`;
 $('room').inert=true;$('veil').hidden=false;$('veil').scrollTop=0;$('sheet').querySelector('button,a:not([hidden])')?.focus({preventScroll:true});
 if($('fee')){$('fee').oninput=quote;quote()}
 if($('historyStatus'))chronicle(m);
}
function code(){return m.puzzle?(m.phase==='won'?encodePuzzle(layout):''):'HT2-'+seed+'-'+(m.phase==='won'?m.gold:Number(get('high.'+seed))||target||0)}
async function copy(){
 const v=code(),receipt=$('receipt');receipt.hidden=false;
 try{await navigator.clipboard.writeText(v);receipt.textContent=tr('已复制  ','Copied  ')+v}
 catch{receipt.innerHTML=`<input readonly value="${v}">`;receipt.firstChild.select()}
}
function toggle(){mute=!mute;put('mute',Number(mute));localize();if(!mute){audio.unlock();audio.play('select')}}
function language(){lang=1-lang;put('lang',lang);localize();hud()}
async function saveClip(){
 const previous=drawer;drawer='movie';recording=new AbortController();
 const sheet=$('sheet'),restore=()=>{recording?.abort();recording=null;panel(previous)};
 sheet.classList.add('movie');
 sheet.innerHTML=`<canvas id="screen" width="720" height="1120"></canvas><p id="status">${tr('正在生成视频，请保持页面在前台…','Rendering clip. Keep this tab open…')}</p><button id="done">${tr('取消','Cancel')}</button>`;
 const signal=recording.signal;
 $('done').onclick=restore;$('done').focus();
 try{
  const blob=await clip({record:reel.best,equipped,imgs:paint.imgs,screen:$('screen'),lang,brand:branded||(m.puzzle&&author?book.draft?.name:''),tag:code(),audio,signal});
  if(signal.aborted)return;
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);
  link.download='HopeTown-'+seed+'-'+reel.best.combo+'-hits.'+(blob.type.includes('mp4')?'mp4':'webm');
  link.textContent=tr('下载视频','Download video');$('status').replaceChildren(link);link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),180000);
 }catch(e){
  if(signal.aborted)return;
  text('status',tr('当前浏览器无法导出，请尝试新版 Edge。','Clip export failed. Try Edge.'));
  console.error(e);
 }
 text('done',tr('返回','Back'));
}
function action(key){
 if(run){
  if(key==='reload')return location.reload();
  if(key==='retrySync')return run.flush();
  if(key==='abandon'||key==='pause')return panel(key);
  if(key==='forfeit'&&drawer==='abandon'){
   m.phase='retired';hud();run.finish(m);panel('retired');return;
  }
  if(!['back','mute','language','film','shop','exit','retire','sell','hold'].includes(key)&&!Object.hasOwn(gear,key))return;
 }
 if(key==='film'){saveClip();return}
 if(key==='copy')return copy();
 if(key==='language'){language();panel(drawer);return}
 if(key==='mute'){toggle();panel(drawer);return}
 if(key==='orders'){returnTo=drawer;panel('orders');return}
 if(key==='issue'){
  if(!commission(book,$('issuer').value,Number($('fee').value))){
   text('quote',tr('请输入有效公会名和金额，名称限 16 字。','Check name (up to 16 letters) and amount.'));return;
  }
  saveBook();panel('orders');return;
 }
 if(key==='void'){book.draft=null;saveBook();panel('orders');return}
 if(key==='accept'&&m.puzzle&&author&&m.phase==='won'){
  const name=book.draft?.name;
  if(settle(book,code(),true)){branded=name;paidOrder=true;saveBook();lastHud='';hud();panel('won')}
  return;
 }
 if(key.startsWith('job-')){
  let job=book.delivered[Number(key.slice(4))];if(job)playPuzzle(decodePuzzle(job.code),false,job.name);return;
 }
 if(key==='return'){if(returnTo)panel(returnTo);else closeSheet();return}
 if(key==='edit'||key==='build'){editor();return}
 if(key==='exitPuzzle'){exitPuzzle();return}
 if(key==='retry'){playPuzzle(layout,author,branded);return}
 if(key==='exit'||key==='shop'){panel(key);return}
 if(key==='retire'&&m.phase==='shop'&&(m.wave+1)%3===0){
  m.sell();m.phase='retired';hud();run?.finish(m);panel('retired');return;
 }
 if(key==='load'){
  const input=$('code').value.trim(),puzzle=decodePuzzle(input);
  if(puzzle){playPuzzle(puzzle,false);return}
  let a=input.match(/^HT2-([A-Za-z0-9-]{1,16})-(\d{1,6})$/);
  if(!a){text('msg',tr('请粘贴新版 HT2 挑战码或 P1 残局码。','Enter an HT2 or P1 code.'));return}
  seed=a[1];target=Number(a[2]);reset();return;
 }
 if(key==='shuffle'){seed=Math.random().toString(36).slice(2,10);target=0;reset();return}
 if(key==='replay'){reset();return}
 if(key==='back'){closeSheet();return}
 if(drawer==='shop'&&(run?run.log.choose(m,key):m.choose(key))){
  run?.checkpoint(m);
  paint.clean();closeSheet();angle=-Math.PI/2;hud();
  if(m.bossHint)toast(tr('首领迎战  ·  ','Boss  ·  ')+rooms[m.wave][lang]);
  else if(gear[key])toast(gear[key][lang]+'  ✦');
  else if(m.wave%3===0)toast(rooms[m.wave][lang]);return;
 }
 if(['challenge','restart'].includes(key))panel(key);
}
$('sheet').onclick=e=>{const el=e.target.closest('button');if(el?.dataset.act){audio.unlock();if(el.dataset.act!=='film')audio.play('select');action(el.dataset.act)}};
for(const k of ['pause','help','challenge','audio','lang','orders','workshop'])$(k).onclick=()=>{
 if(run&&['challenge','orders','workshop'].includes(k))return;
 if(!m||drawer||['won','lost','shop','retired'].includes(m.phase))return;
 audio.unlock();if(k==='audio')toggle();else if(k==='lang')language();else if(k==='workshop')editor();
 else if(k==='challenge'&&m.puzzle)exitPuzzle();else if(k==='orders')action('orders');else panel(k);
};
window.addEventListener('keydown',e=>{
 if(!m||drawer==='editor')return;
 if(e.key==='Escape'){
  if(!drawer&&['won','lost','retired','shop'].includes(m.phase))return;
  if(drawer==='movie')$('done').click();else if(drawer==='orders')action('return');else if(drawer==='exit')panel('shop');else if(drawer==='abandon')panel('pause');else if(drag)cancel();else if(!drawer)panel('pause');else if(['help','pause','challenge','restart'].includes(drawer))closeSheet();return;
 }
 if(drawer){
  if(e.key==='Tab'){
   const f=[...$('sheet').querySelectorAll('button,input,a:not([hidden])')],i=f.indexOf(document.activeElement);
   e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
  }return;
 }
 if(!m.canFire||drag)return;
 if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)){
  if(['A','BUTTON'].includes(document.activeElement?.tagName)&&[' ','Enter'].includes(e.key))return;
  e.preventDefault();
  const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;angle+=d*.052;
  aim={x:m.ball.x+Math.cos(angle)*110,y:m.ball.y+Math.sin(angle)*110,manual:true};
  if(!d&&!e.repeat)shot({x:m.ball.x+Math.cos(angle)*15,y:m.ball.y+Math.sin(angle)*15});
 }
});
document.addEventListener('click',event=>{
 const a=event.target&&event.target.closest?event.target.closest('[data-town-exit]'):null;
 if(a)backToTown(event);
});
function backToTown(event){
 if(event)event.preventDefault();
 if(EMBEDDED){try{window.parent.postMessage({type:'hopetown-tavern-exit'},location.origin);return}catch{}}
}
$('forgeLink').addEventListener('click',event=>{
 backToTown(event);
 if(event.defaultPrevented)return;
 if(run&&m&&(run.busy||['fly','march','clear'].includes(m.phase))){
  event.preventDefault();
  if(!drawer)panel('pause');
 }
});
window.addEventListener('pageshow',event=>{
 if(event.persisted&&run)location.reload();
});
window.addEventListener('resize',()=>{lastHud=''});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&m&&!drawer&&m.phase==='fly')panel('pause');
 last=performance.now();
});
function frame(now){
 let dt=Math.min(.075,Math.max(0,(now-last)*.001));last=now;
 if(!drawer){
  const was=m.phase;
  bank+=paint.stop?0:dt*(drag&&m.phase==='fly' ? .085 : 1);
  while(bank>=DT){
   bank-=DT;if(run)run.log.tick(m);else m.tick();reel?.step(m);
   if(paint.stop){bank=0;break}
  }
  if(run&&was!==m.phase){
   if(['ready','shop','lost','won'].includes(m.phase))run.checkpoint(m);
   if(['won','lost'].includes(m.phase))run.finish(m);
  }
  if(drag&&!m.canFire)cancel();
  hud();
  const guide=aim||(!m.shots&&m.phase==='ready'?{x:360,y:220}:null);
  paint.draw(m,guide,lang,dt);
  if(['shop','lost','won'].includes(m.phase)){
   terminalAge+=dt;
   if(terminalAge>(m.puzzle ? .96 : m.phase==='lost' ? .36 : 0))panel(m.phase);
  }else terminalAge=0;
 }
 requestAnimationFrame(frame);
}
localize();
Promise.all([preload(),run?run.open(day(),events):loadCoins()]).then(([imgs,struck])=>{
 if(run){
  hero=run.spec.hero;seed=run.log.seed;target=0;
  equipped={[hero]:run.spec};
 }else equipped=struck;
 paint=new Painter(c,imgs,equipped);
 for(const k of ids)icons[k]=paint.icon(k);
 roster();$('loading').hidden=true;
 if(run){
  start(struck);syncStatus(run.status);
  if(m.phase==='shop')panel('shop');
  else if(m.phase==='won'||m.phase==='lost'){run.finish(m);panel(m.phase)}
  else if(m.phase!=='ready')panel('pause',false);
  else if(m.shots)toast(tr('已恢复上次进度','Progress restored'));
 }else{
  reset();
  const initial=decodePuzzle(q.get('puzzle')||'');
  if(initial)playPuzzle(initial,false);
 }
 requestAnimationFrame(frame);
}).catch(error=>{
 const used=error.message==='already_consumed';
 const message=used?tr('徽章已经核销，本局已结束。','Badge used. This run is complete.'):
  run?tr('未能恢复徽章局，请检查连接和当前角色。','Check your connection and player to resume.'):
      tr('未能载入桌面资源，请重新打开。','Table could not load. Please reopen.');
 const link=document.createElement('a');link.href='#';link.setAttribute('data-town-exit','');link.textContent=tr('返回希望镇','Back to Hope Town');
 $('loading').hidden=false;$('loading').replaceChildren(message,link);
 if(!used){
  const retry=document.createElement('button');retry.textContent=tr('重新读取','Retry');
  retry.onclick=()=>location.reload();$('loading').append(retry);
 }
});
