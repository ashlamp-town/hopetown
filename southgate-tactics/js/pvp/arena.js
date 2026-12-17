import {maps,nextMap,rotation} from '../data/pvpMaps.js?v=20261217a';
import {getLang,setLang,toggleLang,pickText as txt} from '../i18n.js?v=20261217a';
import {sound} from '../engine/audio.js?v=20261217a';
import {other,newRoom,view,command,tick,defaults,draft,share,alive,squadSizes} from './rules.js?v=20261217a';
import {Link,saved,forget,sealed,newCode} from './link.js?v=20261217a';
import {choose} from './defender.js?v=20261217a';
import {lobby,prepare,picks,records} from './lobby.js?v=20261217a';
import {$,L,sideName,button as btn,on,show,dismiss,flash,help,page,soundLabel,speedLabel,modal} from './ui.js?v=20261217a';
import {fullPlayback,savePlayback} from '../render/playback.js?v=20261217a';
import {listenForGameParty,readSavedGameParty} from '../nft-roster.js?v=20261217a';
import * as board from './board.js?v=20261217a';

const storedMap=Number(localStorage.getItem('ht-next-field'));
const options=new URLSearchParams(location.search);
const field=rotation.includes(storedMap)?storedMap:4;
const size=Number(options.get('size'));
let cfg={...defaults,map:field,size:squadSizes.includes(size)?size:defaults.size},mode='',room,link,me,state,team,defense,aiTimer;
let nftParty=readSavedGameParty();
let chain=Promise.resolve(),animating=false,pending=false,quick=!fullPlayback();
setLang(new URLSearchParams(location.search).get('lang'));
sound.setMuted(localStorage.getItem('ht-muted')==='1');
document.addEventListener('pointerdown',()=>{sound.unlock();sound.playBgm(state?.game?'battle':'town')},{once:true});
document.addEventListener('click',e=>{if(e.target.closest('button'))sound.uiSelect()});
const errors=()=>({
  invalid:L('请检查配置，或刷新恢复房间','Check selection or reload the room'),
  full:L('房间已满','Room full'),missing:L('未找到房间，请确认房间码或房主是否在线','Room unavailable. Check code or host.'),
  stale:L('棋局已更新，请重新选择','Position updated. Select again.'),
  offline:L('正在重连，计时继续…','Reconnecting. Clock running…'),
  turn:L('行动权已切换','Turn changed'),desync:L('战报校验不一致，请刷新恢复','Replay mismatch. Reload to recover.'),
  network:L('连接失败，请确认房主服务已启动','Connection failed. Check the host service.')
});
function status(msg){
  $('status').textContent=msg?errors()[msg]||errors().network:'';
  if(msg==='missing'||msg==='full'){
    $('status').insertAdjacentHTML('beforeend',btn('reset',L('返回大厅','Lobby'),'plain'));
    on('reset',home);
  }
}
window.addEventListener('pageshow',event=>{
  if(event.persisted){quick=!fullPlayback();board.speed(quick);nav()}
});
function nav(){
  document.documentElement.lang=getLang()==='zh'?'zh-CN':'en';
  const code=link?.info?.code;
  $('nav').innerHTML=`<button id="home" class="brand"><span>✦</span>${L('希望镇','Hope Town')} <small>${code||L('南门讨伐','South Gate')}</small></button>
    <div class="row">${!mode?btn('demo',L('演出鉴赏','Showcase')):''}${btn('help',L('规则','Rules'))+btn('speed',speedLabel(quick))+btn('mute',soundLabel())+btn('language',L('EN','中文'))}</div>`;
  on('home',()=>{
    if(!mode)location.href='index.html?lang='+getLang();
    else if(state?.game&&!state.game.winner)askResign();
    else home();
  });
  if(!mode)on('demo',()=>location.href='arena.html?demo=1&lang='+getLang());
  on('help',help);
  $('speed').setAttribute('aria-pressed',String(!quick));
  on('speed',()=>{quick=!quick;savePlayback(!quick);board.speed(quick);nav()});
  on('mute',()=>{sound.toggleMute();localStorage.setItem('ht-muted',sound.muted?'1':'0');nav()});
  on('language',()=>{
    if(animating||pending)return;
    toggleLang();history.replaceState(null,'','?lang='+getLang());nav();
    if(!mode)lobby(cfg,start,join,nftParty);
    else if(state?.game){mount();if(state.game.winner)result()}
    else if(state||mode==='save')prep();
  });
}
function home(){
  if(state?.game?.winner)cfg={...cfg,map:nextMap(state.cfg.map)};
  clearTimeout(aiTimer);board.stop();link?.close();forget();link=null;state=null;room=null;
  mode='';me=null;team=null;defense=null;pending=false;
  status('');dismiss();nav();lobby(cfg,start,join,nftParty);if(sound.unlocked)sound.playBgm('town');
}
function mount(){board.mount(state.game,mode==='hot'?null:me,submit,quick,askResign)}
function askResign(){
  if(animating||pending||state?.game?.winner)return;
  const side=mode==='hot'?state.game.turn:me;
  show(`<h2>${sideName(side)} · ${L('确认投降？','Resign this match?')}</h2><div class="pair">${btn('back',L('继续','Continue'))+btn('yes',L('投降','Resign'))}</div>`);
  on('back',dismiss);on('yes',()=>{dismiss();submit({type:'resign'})});
}
function review(){
  const game=state.game;
  const lines=game.log.map((ev,i)=>board.report(ev).replace('<li>',ev.target?
    '<li><button data-event="'+i+'">▶</button>':'<li><span class="pad"></span>')).join('');
  show('<h2>'+L('战局复盘','After action')+'<small>'+L('点 ▶ 重看交战','▶ Replay combat')+'</small></h2><ol class="history">'+lines+'</ol>'+btn('doneReview',L('返回结算','Results'),'gold'));
  on('doneReview',result);
  modal.querySelectorAll('[data-event]').forEach(el=>el.onclick=async()=>{
    dismiss();animating=true;
    try{await board.watch(game.log[+el.dataset.event])}
    finally{animating=false;if(state?.game?.winner)review()}
  });
}
function result(){
  const g=state.game;
  const upcoming=nextMap(g.cfg.map);
  localStorage.setItem('ht-next-field',upcoming);
  const why={stalemate:L('连续 5 轮无人受伤','Five rounds without damage'),rout:L('全歼对手','Rout'),resign:L('一方投降','Resignation'),spent:L('双方均无法攻击','Both teams out of attacks')}[g.reason];
  const victory=side=>side==='D'?L('平局','Draw'):sideName(side)+L('胜利',' wins');
  const againText=L('再来一局','Rematch');
  const win=victory(g.winner);
  const again=state.again[me];
  const hits=g.log.flatMap(e=>e.events||[]);
  const stat=(label,fn)=>'<div class="resultLine"><b class="B">'+fn('B')+'</b><small>'+label+'</small><b class="R">'+fn('R')+'</b></div>';
  const details=stat(L('存活','Survivors'),s=>alive(g,s).length)+
    stat(L('有效伤害','Damage'),s=>hits.filter(h=>h.actorId[0]===s).reduce((n,h)=>n+h.actualDamage,0))+
    stat(L('命中 / 必杀','Hits / Crits'),s=>hits.filter(h=>h.actorId[0]===s&&h.hit).length+' / '+hits.filter(h=>h.actorId[0]===s&&h.crit).length);
  show(`<div class="end"><div class="eyebrow">${why}　·　R${g.round}</div><h1 class="${g.winner}">${win}</h1>
    ${details}${g.log.length?btn('review',L('战局复盘','Review match'),'plain'):''}
    <h3 class="bonus">${L("获得功勋","Earn Merit")}</h3>
    <p id="upcoming">${L('下一局 · ','Next · ')+txt(maps[upcoming].name)}</p>
    <div class="pair">${btn('return',L('返回大厅','Lobby'))+btn('again',again?L('等待对方','Waiting'):againText,'gold',again)}</div>
    ${state.again[other(me)]?L('对方期待再战','Rival wants a rematch'):''}</div>`);
  on('review',review);on('return',home);on('again',()=>submit({type:'again'}));
}
modal.addEventListener('cancel',e=>{if($('again')||$('doneReview')){e.preventDefault();if($('doneReview'))result()}});
function prep(){
  const pendingTeam=sealed();
  const own=state?.own||(pendingTeam?.match===state?.match?pendingTeam?.team:null);
  if(!team)team=picks(cfg.size,own);
  prepare({cfg,side:me,team,code:link?.info?.code,saving:mode==='save',locked:!!own||pending,
    joined:state?.seated,enemyReady:state?.ready[other(me)],nftParty,exit:home,
    confirm:units=>{
      if(mode==='save'){const code=share(cfg,units);home();records(start,code)}
      else submit({type:'ready',team:units});
    }});
}
function pass(){
  page.className='handoff';
  page.innerHTML=`<div class="box"><h1 class="R">${L('请交给红方','Pass to Red')}</h1>
    <p>${L('蓝方阵容已封存，红方现在可以开始布阵。','Blue roster locked. Red can deploy privately.')}</p>
    ${btn('pass',L('开始红方整备','Deploy Red'),'gold')}</div>`;
  on('pass',prep);
}
function local(){
  receive(structuredClone(view(room,me)),0);
}
function receive(s,offset){
  chain=chain.then(async()=>{
    if(!mode)return;
    board.syncClock(offset);
    const old=state;
    state=s;cfg={...s.cfg};if(link)me=link.info.side;
    nav();
    if(!s.game){
      if(old?.match!==s.match){team=null;dismiss();board.stop()}
      if(mode==='hot'&&s.ready.B&&!s.ready.R&&me==='R')pass();
      else prep();
      return;
    }
    if(!old?.game||old.match!==s.match){
      dismiss();mount();if(sound.unlocked)sound.playBgm('battle');
    }else if(old.game.log.length!==s.game.log.length||old.game.winner!==s.game.winner){
      animating=true;
      try{await board.advance(s.game)}finally{animating=false}
    }
    if(s.game.winner){if(!animating)result()}
    else if(mode==='ai'&&s.game.turn==='R'){
      clearTimeout(aiTimer);
      aiTimer=setTimeout(()=>{if(state===s)submit(choose(s.game),'R')},quick?330:730);
    }
  }).catch(e=>{console.error(e);status(e.message);if(state?.game)mount()});
}
async function submit(action,side=mode==='hot'&&state.game?state.game.turn:me){
  if(pending||animating)return;
  const msg={...action,version:state.version,match:state.match};
  pending=true;
  if(action.type==='move')board.freeze();
  try{
    if(link){
      await link.send(msg);
    }else{
      command(room,side,msg);
      if(action.type==='ready'&&mode==='hot'&&side==='B'){me='R';team=null}
      if(action.type==='again'){
        command(room,other(side),msg);me='B';team=null;
        if(mode==='ai')command(room,'R',{type:'ready',match:room.match,team:defense});
      }
      local();
    }
  }catch(e){
    flash(errors()[e.message]||errors().network);
    if(state?.game)board.unfreeze();
    if(room)local();
  }finally{
    pending=false;
    if(action.type==='ready'&&link&&state&&!state.game)prep();
  }
}
async function connect(req){
  mode='live';
  if(req.type!=='resume')forget();
  page.className='handoff';
  page.innerHTML=`<div class="box"><h2>${L('正在连接房间…','Connecting…')}</h2>${btn('exit',L('取消','Cancel'))}</div>`;
  on('exit',home);
  const conn=link=new Link(receive,status);
  try{await conn.open(req)}
  catch(e){
    if(conn.closed)return;
    if(req.type==='resume'&&e.message!=='missing'){
      status('offline');setTimeout(()=>{if(!conn.closed)connect(req)},1800);return;
    }
    home();flash(errors()[e.message]||errors().network);
  }
}
function requireNftParty(){
  if(nftParty.length>0)return true;
  flash(L('需要至少 1 个希望镇主游戏已质押角色 NFT 才能参与演武对战','Stake at least 1 character NFT in Hope Town to enter PvP Arena.'));
  return false;
}
function join(code){if(!requireNftParty())return;connect({type:'join',code})}
function start(name,imported){
  if(!requireNftParty())return;
  if(name==='create'||name==='direct')return connect({type:'create',cfg,code:name==='direct'?newCode():undefined});
  mode=name;me=name==='save'?'R':'B';team=null;
  if(imported)cfg=imported.cfg;
  if(mode==='save')return prep();
  room=newRoom(cfg);room.seated=true;
  if(mode==='ai'){
    defense=imported?.team||draft(cfg.size,true);
    command(room,'R',{type:'ready',match:1,team:defense});
  }
  local();
}
setInterval(()=>{if(room&&tick(room,Date.now()))local()},220);
listenForGameParty(list=>{
  nftParty=Array.isArray(list)?list:[];
  if(!mode)lobby(cfg,start,join,nftParty);
  else if(state&&!state.game)prep();
});
nav();
const invite=new URLSearchParams(location.search).get('join');
if(invite&&/^(T[0-9]{5}|[0-9]{6})$/.test(invite)&&!saved()){
  history.replaceState(null,'','?lang='+getLang());
  if(nftParty.length>0)join(invite);
  else{home();requireNftParty()}
}else if(saved())connect({type:'resume'});
else home();
