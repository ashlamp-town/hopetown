import {openForecast,cycleGear} from './forecast.js?v=20261223s';
import {actionMenu,placeMenu,menuKey} from './actions.js?v=20261223s';
import {WEAPONS} from '../data/units.js?v=20261223s';
import {mainGameWeapon} from '../nft-loadout.js?v=20261223s';
import {getMoveCost} from '../data/terrains.js?v=20261223s';
import {targets,support,holder,inZone,addThreat} from './siege.js?v=20261223s';
import {MapRenderer} from '../render/mapRenderer.js?v=20261223s';
import {arenaLandscape} from '../render/playback.js?v=20261223s';
import {BattleScenePlayer} from '../render/battleScene.js?v=skill2';
import {getUnitAt,computeMoveAndAttackRange,reconstructPath,tileKey} from '../engine/grid.js?v=20261223s';
import {sound} from '../engine/audio.js?v=20261223s';
import {maps} from '../data/pvpMaps.js?v=20261223s';
import {pickText as txt} from '../i18n.js?v=20261223s';
import {calcAttackSpeed} from '../../lib/combat.js?v=20261223s';
import {other,free,alive,terrain,replay,equip} from './rules.js?v=arena6';
import {$,L,sideName,cls,shortAccount,escapeHtml,button as btn,on,dismiss,flash,modal,page} from './ui.js?v=arena6';

function cutScene(game,ev){
  const scene=replay(game,ev);
  scene.landscape=arenaLandscape(maps[game.cfg.map],ev.tx,ev.ty);
  return scene;
}
const cut=new BattleScenePlayer($('battle-overlay'),$('battle-canvas'));
const delay=t=>new Promise(resolve=>setTimeout(resolve,t));
let g,map,canvas,renderer,frame,send,viewer,fast,busy=false,danger=false,zone,sel,range,pos,target,cursor,offset=0;
const byId=id=>g.units.find(u=>u.id===id);
const at=p=>getUnitAt(g.units,p.x,p.y);
const team=()=>viewer||g.turn;
const mine=()=>g&&!busy&&!g.winner&&team()===g.turn&&Date.now()+offset<g.deadline;
const coord=p=>String.fromCharCode(p.x+65)+(p.y+1);
const hitTargets=p=>targets(g,sel,p);
let trace=null,coverage,phase='',walk,submitted;
const cartName=()=>L('中央长弩','Ballista');
function siegeInfo(p){
  coverage=null;
  if(!g.carts.length)return;
  const cart=sel?support(g,sel,pos||sel):g.carts.find(c=>c.left&&p.x===c.x&&p.y===c.y);
  if(cart){
    coverage=new Set();
    for(let y=0;y<map.rows;y++)for(let x=0;x<map.cols;x++)if(inZone(cart,{x,y}))coverage.add(tileKey(x,y));
    if(sel&&phase==='aim')$('hint').textContent=cartName(cart.key)+L(' · 3–10 格，点敌人预览',' · Range 3–10, pick a foe');
  }else if(pos&&g.carts.some(c=>c.left&&c.x===pos.x&&c.y===pos.y)){
    $('hint').textContent=L('待机占住长弩 · 弓手可相邻接应','Wait to hold · Bring an archer alongside');
  }
}
const path=p=>reconstructPath(range.reachable,p.x,p.y);
const mark=u=>`<span class="${u.side}">${cls(u)}</span>`;
const triangle=m=>m>0?'▲':m<0?'▼':'';
export function report(e){
  const u=byId(e.id),v=byId(e.target);
  let line=mark(u)+' '+(e.timeout?L('超时','Time'):coord(e.path[0]))+(e.path.length>1?' → '+coord(e):v?'':' · '+L('待机','Wait'));
  if(e.equip){
    const eq=mainGameWeapon(e.equip)||WEAPONS[e.equip];
    if(eq)line+=' · '+L('换装 ','Equipped ')+txt(eq.name);
  }
  if(e.claim)line+=' · '+L('占领','Took ')+cartName(e.claim);
  if(e.cart)line+='<b class="bonus"> · '+cartName(e.cart.key)+' '+e.cart.left+'/3</b>';
  if(v){
    line+=' ⚔ '+mark(v)+' '+triangle(e.triangle);
    line+='<div>'+e.events.map(a=>{
      const bonus=a.side==='attacker'?e.effective:e.counterEffective;
      return mark(byId(a.actorId))+(bonus?L('克制',' ×3'):'')+(a.isFollowUp?L('追',' +'):'')+
        (a.crit?`<b class="bonus">${L('必杀',' CRIT')}</b>`:'')+
        (a.hit?' −'+a.actualDamage:L(' 闪避',' Miss'))+(a.targetHpAfter===0?' ↓':'');
    }).join(' · ')+'</div>';
  }
  return `<li><small>R${e.round}</small><div>${line}</div></li>`;
}
function bar(){
  const part=s=>{
    const acct=g.accounts?.[s]?` · ${escapeHtml(shortAccount(g.accounts[s]))}`:'';
    return `<div class="army ${s} ${g.turn===s?'now':''}"><div><b>${sideName(s)}${viewer===s?L('（我）',' (You)'):''}</b><small>${L('可动','Ready')} ${free(g,s).length} · ${L('超时','Idle')} ${g.skips?.[s]||0}/6</small></div><strong>${alive(g,s).length}<em>/10</em></strong></div>`;
  };
  $('armyBar').innerHTML=part('B')+`<div class="clock"><b>R${g.round}/30</b><span class="${g.turn}">${sideName(g.turn)} ${L('行动','to move')}</span><strong id="timer"></strong></div>`+part('R');
  $('cartPanel').innerHTML=txt(map.name)+' · '+L('剩余时间','Time left')+' <b id="whole-clock"></b>';
  if(g.carts.length)$('cartPanel').innerHTML+='<div class="carts">'+g.carts.map(c=>{
    const side=holder(g,c)?.side;
    return `<span class="${side||'bonus'}">${cartName(c.key)} L7 · ${side?sideName(side):L('中立','Free')}<br>${L('剩余 ','Shots ')}${c.left}/3　${!c.left?L('耗尽','Empty'):c.fired===g.round?L('已用','Spent'):L('可用','Ready')}</span>`;
  }).join('')+'</div>';
  $('log').innerHTML=g.log.slice().reverse().map(report).join('')||`<p>${L('10v10 真实 NFT 排位对战，全歼对手获胜。弓手站在 L7 或紧邻占住长弩的队友即可使用。','Ranked 10v10 real-NFT battle. Rout all 10 rivals to win. Archers can fire L7 on it or beside an ally holding it.')}</p>`;
  $('log').scrollTop=0;
  zone=new Set();
  for(const u of alive(g,other(team())))for(const k of addThreat(g,u,computeMoveAndAttackRange(u,map,g.units)).attackable)zone.add(k);
  $('danger').classList.toggle('active',danger);
  detail();
}
function detail(){
  if(!cursor)return;
  const p=pos||cursor,land=terrain(map,p);
  const u=pos&&phase!=='aim'?sel:at(cursor)||sel;
  $('land').innerHTML=`<b>${coord(p)} · ${txt(land.name)}</b>　${L('防','Def')} +${land.def}　${L('避','Avo')} ${land.avo>=0?'+':''}${land.avo}`;
  const cost=getMoveCost(land.id,sel?.moveType||u?.moveType||'infantry');
  if(sel||u||!cost)$('land').textContent+='　'+(cost?L('耗移 ','Cost ')+cost:L('不可通行','Blocked'));
  const wepLabel=u?(u.weapon?`${txt(u.weapon.name)} (${u.weapon.uses}/${u.weapon.maxUses})`:L('未装备武器','Unequipped')):'';
  $('intel').innerHTML=u?`<img class="${u.side}" src="${u.portrait}"><div>
  <b class="${u.side}">${sideName(u.side)} · ${cls(u)} ${u.acted?'✓':''}</b>
  <small style="display:block;color:#ffe28a">Lv.${u.level}${u.promoted?L(' ✦ 已转职',' ✦ Promoted'):''} · HP ${u.hp}/${u.maxHp}</small>
  <span>${wepLabel}</span>
  <br><small>${L('力','Str')} ${u.stats.str}　${L('攻速','AS')} ${calcAttackSpeed(u,u.weapon)}　${L('防','Def')} ${u.stats.def}　${L('移','Mov')} ${u.mov}</small></div>`:
  `<p>${L('指向棋子查看真实 NFT 属性，按 E 查看敌方威胁。','Inspect real NFT stats with the cursor. Press E for threats.')}</p>`;
  $('hint').textContent=busy?L('行军中…','Resolving…'):!mine()?L('等待对手行动','Rival to move'):
    pos?(phase==='aim'?L('选择红框目标 · X 返回','Choose a target · X Back'):L('选择行动 · X 返回','Choose action · X Back')):
    sel?cls(sel)+' · '+L('选择落点或敌人','Choose tile or foe'):L('选择未行动的棋子','Select a ready unit');
  siegeInfo(p);
  $('stay').disabled=!mine()||!sel||!!pos;
  $('cancel').disabled=!sel||busy;
  $('cycle').disabled=!mine();
}
function draw(ms){
  if(!canvas?.isConnected)return;
  const seconds=Math.max(0,Math.min(45,Math.ceil((g.deadline-Date.now()-offset)/1000)));
  const timer=$('timer');
  const total=Math.max(0,Math.ceil(((g.expiresAt||g.deadline)-Date.now()-offset)/1000));
  const overall=$('whole-clock'),label=Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
  if(overall&&overall.textContent!==label)overall.textContent=label;
  for(const el of [timer,$('duelClock')])if(el&&el.textContent!==seconds+'s'){el.textContent=seconds+'s';el.classList.toggle('low',seconds<=10)}
  const dest=pos||cursor;
  const bounds=canvas.parentElement.getBoundingClientRect();
  if(Math.floor(bounds.width)!==renderer.viewW||Math.floor(bounds.height)!==renderer.viewH){renderer.centerOnMap(map);placeMenu(renderer,pos)}
  animateStep(ms);
  renderer.render({map,carts:g.carts,round:g.round,coverage,trace,units:g.units,cursor,selectedUnit:sel,moveRange:pos?null:range?.reachable,
    attackRange:pos?null:range?.attackable,showDangerZone:danger,dangerZone:zone,
    previewPath:sel&&!pos&&dest?path(dest):[],targetSet:pos&&phase==='aim'?new Set(hitTargets(pos).map(v=>tileKey(v.x,v.y))):null},ms);
  frame=requestAnimationFrame(draw);
}
function hideActions(){
  if($('actions'))$('actions').hidden=true;
  phase='';
}
function clear(){
  hideActions();
  if(sel)renderer?.unitAnimOverrides.delete(sel.id);
  walk=null;sel=null;pos=null;range=null;target=null;coverage=null;
}
function animateStep(ms){
  if(!walk||!sel)return;
  const {route,start}=walk;
  const d=Math.max(0,(ms-start)/52);
  if(fast||d>=route.length-1){
    renderer.unitAnimOverrides.set(sel.id,pos);walk=null;return;
  }
  const a=route[Math.floor(d)],b=route[Math.floor(d)+1],f=d%1;
  renderer.unitAnimOverrides.set(sel.id,{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f});
}
function land(p){
  pos={x:p.x,y:p.y};cursor=pos;
  const route=path(pos);
  walk={route,start:performance.now()};
  if(route.length>1)sound.playStepForMoveType(sel.moveType);
  change('menu');
}
function change(mode){
  if(!mine()||!sel||!pos)return;
  phase=mode;cursor=pos;
  const foes=hitTargets(pos);
  actionMenu({u:sel,coord:coord(pos),count:foes.length,mode,change,commit,cancel,
    swap:key=>{sel=equip(sel,key);change('menu')},
    attack:()=>{
      if(!foes.length)return;
      hideActions();phase='aim';cursor=foes[0];detail();
    }});
  placeMenu(renderer,pos);detail();
}
function cancel(){
  if(target){target=null;dismiss();change('menu')}
  else if(phase==='aim'||phase==='bag')change('menu');
  else if(pos){
    select(byId(sel.id));
  }else clear();
  detail();sound.uiCancel();
}
function select(u){
  clear();sel=u;range=addThreat(g,u,computeMoveAndAttackRange(u,map,g.units));cursor={x:u.x,y:u.y};
  detail();sound.uiSelect();
}
function cycle(){
  if(!mine())return;
  const list=free(g,g.turn);
  if(!list.length)return;
  select(list[(list.indexOf(sel)+1)%list.length]);
}
function commit(v){
  if(!mine()||!sel)return;
  const {x,y}=pos||sel;
  const orig=byId(sel.id);
  submitted={id:sel.id,x,y};
  dismiss();
  send({
    type:'move',
    id:sel.id,
    x,
    y,
    target:v?.id,
    weaponKey:sel.nftActiveKey===orig.nftActiveKey?undefined:sel.nftActiveKey
  });
}
function predict(v){
  target=v;
  openForecast(g,sel,pos,v,coord,cartName,actor=>{
    if(!mine()||target!==v)return;
    sel=actor;
    commit(v);
  },cancel);
}
function click(p){
  if(!p)return;
  cursor={x:p.x,y:p.y};detail();
  if(!mine())return;
  const v=at(p);
  if(pos){
    if(phase==='aim'&&hitTargets(pos).includes(v))predict(v);
    else if(phase==='aim')flash(L('请选择红框内的目标','Choose a highlighted foe'));
    return;
  }
  if(v?.side===g.turn&&!v.acted&&v.id!==sel?.id)return select(v);
  if(!sel)return;
  if(v&&v.side!==g.turn){
    const choices=[...range.reachable.values()].filter(q=>q.canStop&&hitTargets(q).includes(v));
    choices.sort((a,b)=>a.cost-b.cost||terrain(map,b).avo-terrain(map,a).avo);
    if(choices.length)land(choices[0]);
    else flash(L('无法攻击，重新选择落点','Out of reach. Choose another tile.'));
  }else if(range.reachable.get(tileKey(p.x,p.y))?.canStop)land(p);
}
export function mount(state,me,submit,quick,quit){
  cancelAnimationFrame(frame);
  g=state;map=maps[g.cfg.map];viewer=me;send=submit;fast=quick;submitted=null;clear();busy=false;
  if(!fast)cut.preload(g.units);
  page.className='match';
  page.innerHTML=`<div id="armyBar"></div><div class="field"><div id="mapBox"><canvas id="board"></canvas><div id="ribbon"></div><div id="actions" hidden></div></div>
  <aside id="rail"><div id="cartPanel"></div><div id="intel"></div><div id="land"></div><b class="caption">${L('战报','Battle log')}</b><ol id="log"></ol></aside></div>
  <div class="commands"><span id="hint"></span>${btn('cycle',L('切人','Next')+' · Tab')+btn('danger',L('威胁','Threat')+' · E')+btn('cancel',L('撤回','Undo')+' · X')+btn('stay',L('原地行动','Stay here'),'gold')+btn('give',L('投降','Resign'),'plain')}</div>`;
  canvas=$('board');renderer=new MapRenderer(canvas);
  on('cycle',cycle);on('cancel',cancel);on('stay',()=>land(sel));on('give',quit);
  on('danger',()=>{danger=!danger;$('danger').classList.toggle('active',danger)});
  const tile=e=>renderer.screenToTile(e.clientX,e.clientY,map);
  canvas.onclick=e=>click(tile(e));
  canvas.onpointermove=e=>{
    const p=tile(e);
    if(!busy&&(!pos||phase==='aim')&&p&&(p.x!==cursor?.x||p.y!==cursor?.y)){cursor=p;detail()}
  };
  canvas.oncontextmenu=e=>{e.preventDefault();if(!busy)cancel()};
  canvas.onpointerleave=()=>{if(sel&&!pos){cursor=sel;detail()}};
  ready();renderer.centerOnMap(map);frame=requestAnimationFrame(draw);
}
function ready(){
  const u=free(g,g.turn)[0]||alive(g,g.turn)[0];
  cursor=u?{x:u.x,y:u.y}:map.carts[0];bar();
  if(!g.winner){
    const r=$('ribbon');r.className='';void r.offsetWidth;r.className=g.turn;
    r.textContent='R'+g.round+'   /   '+sideName(g.turn)+L('行动',' to move');sound.uiPhase(g.turn==='B');
  }
}
export async function watch(ev){
  const scene=cutScene(g,ev);
  await cut.play(scene);
}
export function speed(v){
  fast=v;
  if(v&&cut.running)cut.skip();
  if(!v&&g)cut.preload(g.units);
}
export function syncClock(n){offset=n}
export function unfreeze(){submitted=null;renderer.unitAnimOverrides.clear();busy=false;clear();detail()}
export function freeze(){busy=true;clear();if(submitted)renderer.unitAnimOverrides.set(submitted.id,submitted);detail()}
export function stop(){cancelAnimationFrame(frame);g=null}
window.addEventListener('resize',()=>{if(g&&canvas?.isConnected){renderer.centerOnMap(map);placeMenu(renderer,pos)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cut.running)cut.fastForward=true});

export async function advance(next){
  freeze();dismiss();
  const delta=next.log.slice(g.log.length);
  for(const e of delta){
    const u=byId(e.id),quick=fast||document.hidden||delta.length>1;
    const moved=submitted&&submitted.id===e.id&&submitted.x===e.x&&submitted.y===e.y;
    submitted=null;renderer.unitAnimOverrides.clear();
    if(quick||moved)renderer.unitAnimOverrides.set(e.id,{x:e.x,y:e.y});
    if(!quick&&!moved){
      for(const [i,p] of e.path.entries()){
        if(!i)continue;
        sound.playStepForMoveType(u.moveType);
        const prev=e.path[i-1];
        for(let k=1;k<=4;k++){
          renderer.unitAnimOverrides.set(u.id,{x:prev.x+(p.x-prev.x)*k/4,y:prev.y+(p.y-prev.y)*k/4});
          await delay(18);
        }
      }
    }

    if(e.target){
      const scene=cutScene(next,e);
      if(e.cart&&!document.hidden&&delta.length===1){
        trace={cart:e.cart,x:e.tx,y:e.ty,start:performance.now()};
        sound.playSfx('bowShoot',.65);
        await delay(585);trace=null;
      }
      if(!quick)await cut.play(scene);
      else for(const hit of scene.result.events){
        const v=next.units.find(v=>v.id===hit.targetId);
        const actor=next.units.find(u=>u.id===hit.actorId);
        const show=()=>renderer.spawnFloatText(v.x,v.y,hit.hit?(hit.crit?'★':'')+'−'+hit.actualDamage:L('闪避','Miss'),hit.crit?'#ffe166':'#fff');
        if(delta.length===1&&!document.hidden)await cut.quick(renderer,actor,v,hit,show);
        else show();
      }
    }
    renderer.unitAnimOverrides.clear();
  }
  g=next;busy=false;ready();
}
document.addEventListener('keydown',e=>{
  if(!g||g.winner||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(e.repeat&&['z','enter',' '].includes(k)){e.preventDefault();return}
  if(modal.open){
    if(target&&$('strike')){
      if(['escape','x'].includes(k)){e.preventDefault();cancel()}
      if(['arrowup','arrowleft','w','a','arrowdown','arrowright','s','d'].includes(k)){
        e.preventDefault();cycleGear(['arrowup','arrowleft','w','a'].includes(k)?-1:1);
      }
      if(k==='z'||(k==='enter'&&document.activeElement!==$('back'))){e.preventDefault();$('strike').click()}
    }
    return;
  }
  if(cut.running){if(['z','enter','escape','x'].includes(k))cut.fastForward=true;return}
  if(busy)return;
  const dir={a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
  if(phase&&phase!=='aim'&&menuKey(k)){e.preventDefault();return}
  if(phase==='aim'&&dir){
    const list=hitTargets(pos);
    const i=list.findIndex(v=>v.id===at(cursor)?.id);
    cursor=list[(i+(dir[0]+dir[1])+list.length)%list.length];detail();
  }else if(dir){
    cursor={x:Math.min(map.cols-1,Math.max(0,cursor.x+dir[0])),y:Math.min(map.rows-1,Math.max(0,cursor.y+dir[1]))};
    detail();sound.uiCursor();
  }else if(k==='e')$('danger').click();
  else if(k==='tab')cycle();
  else if(k==='escape'||k==='x')cancel();
  else if(k===' '&&!e.repeat&&sel&&!pos)land(sel);
  else if((k==='z'||k==='enter')&&!e.repeat)click(cursor);
  else return;
  e.preventDefault();
});
