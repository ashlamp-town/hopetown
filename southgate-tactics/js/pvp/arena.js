import {getLang,setLang,toggleLang} from '../i18n.js?v=20261218a';
import {sound} from '../engine/audio.js?v=20261218a';
import {alive,normalizeAccount,SQUAD_SIZE} from './rules.js?v=20261218a';
import {RankedLink,readAccountSession,savedMatch,forgetMatch,fetchArenaStats} from './link.js?v=20261218a';
import {renderLobby,autoPickTen,syncLineupWithParty,healthyNfts,formatElapsed} from './lobby.js?v=20261218a';
import {$,L,sideName,shortAccount,escapeHtml,button as btn,on,show,dismiss,flash,help,page,soundLabel,speedLabel,modal} from './ui.js?v=20261218a';
import {fullPlayback,savePlayback} from '../render/playback.js?v=20261218a';
import {listenForGameParty,readSavedGameParty} from '../nft-roster.js?v=20261218a';
import * as board from './board.js?v=20261218a';

const LINEUP_CACHE_KEY='ht-ranked-10v10-lineup-v1';

let session=readAccountSession();
let nftParty=readSavedGameParty();
let weaponChoices={};
let lineup=[];
let lineupTouched=false;
let previewMap=4;
let serverStats=null;
let queueState=null;
let queueTickTimer=null;
let statsTimer=null;

let mode='lobby'; // 'lobby' | 'queuing' | 'match'
let link=null;
let me=null;
let state=null;
let chain=Promise.resolve();
let animating=false;
let pending=false;
let quick=!fullPlayback();

setLang(new URLSearchParams(location.search).get('lang'));
sound.setMuted(localStorage.getItem('ht-muted')==='1');
document.addEventListener('pointerdown',()=>{sound.unlock();sound.playBgm(mode==='match'?'battle':'town')},{once:true});
document.addEventListener('click',e=>{if(e.target.closest('button'))sound.uiSelect()});

const errors=()=>({
  invalid:L('请求无效，请检查阵容后重试','Invalid request. Check your squad and retry.'),
  account:L('未检测到有效的主游戏登录账户','No valid signed-in Hope Town account detected.'),
  in_match:L('该账户正在一场 10v10 对局中，无法重复匹配','This account is already in an active 10v10 match.'),
  squad_size:L('固定 10v10 排位必须恰好选择 10 名角色 NFT','Ranked 10v10 requires exactly 10 character NFTs.'),
  duplicate_nft:L('不能重复上阵同一个 NFT','Duplicate NFT detected in lineup.'),
  nft_downed:L('阵容中包含已倒下的 NFT，无法出战','Downed NFTs cannot enter Ranked.'),
  weapon:L('所选武器不可用或需要转职','Selected weapon is unavailable or requires promotion.'),
  full:L('服务器对局已满，请稍后再试','Arena server is full. Try again soon.'),
  missing:L('对局已失效或不存在','Match no longer exists.'),
  stale:L('棋局已更新，请重新选择','Position updated. Select again.'),
  offline:L('正在重连，计时继续…','Reconnecting. Clock running…'),
  turn:L('行动权已切换','Turn changed.'),
  desync:L('战报校验不一致，请刷新恢复','Replay mismatch. Reload to recover.'),
  network:L('无法连接排位匹配服务，请确认服务器已启动','Cannot reach ranked matchmaking server.')
});

function status(msg){
  $('status').textContent=msg?errors()[msg]||errors().network:'';
  if(msg==='missing'){
    $('status').insertAdjacentHTML('beforeend',btn('reset',L('返回排位大厅','Back to Lobby'),'plain'));
    on('reset',goLobby);
  }
}

function currentAccount(){
  session=readAccountSession()||session;
  return session?.address||null;
}

function loadCachedLineup(){
  try{
    const acct=currentAccount();
    const raw=sessionStorage.getItem(LINEUP_CACHE_KEY);
    if(!raw)return;
    const data=JSON.parse(raw);
    if(acct&&data.account&&data.account!==acct)return;
    if(data.weaponChoices&&typeof data.weaponChoices==='object')weaponChoices=data.weaponChoices;
    if(Array.isArray(data.lineup)){
      lineupTouched=true;
      lineup=syncLineupWithParty(data.lineup,nftParty,weaponChoices);
    }
  }catch{}
}

function saveCachedLineup(){
  try{
    sessionStorage.setItem(LINEUP_CACHE_KEY,JSON.stringify({
      account:currentAccount(),
      weaponChoices,
      lineup:lineup.map(x=>({tokenId:x.tokenId,slot:x.slot,weaponKey:x.weaponKey}))
    }));
  }catch{}
}

function refreshLineupFromParty(){
  if(lineupTouched){
    lineup=syncLineupWithParty(lineup,nftParty,weaponChoices);
  }else if(healthyNfts(nftParty).length>=SQUAD_SIZE){
    lineup=autoPickTen(nftParty,weaponChoices);
  }else{
    lineup=autoPickTen(nftParty,weaponChoices);
  }
  saveCachedLineup();
}

function stopTimers(){
  clearInterval(queueTickTimer);queueTickTimer=null;
  clearInterval(statsTimer);statsTimer=null;
}

function startLobbyStatsPolling(){
  clearInterval(statsTimer);
  const poll=async()=>{
    if(mode==='match')return;
    const s=await fetchArenaStats();
    serverStats=s;
    if(mode==='lobby'||mode==='queuing')drawLobby();
  };
  poll();
  statsTimer=setInterval(poll,6000);
}

function nav(){
  document.documentElement.lang=getLang()==='zh'?'zh-CN':'en';
  const sub=mode==='match'&&state?.matchId?`10v10 · ${state.matchId.slice(0,7)}`:L('返回南门','South Gate');
  $('nav').innerHTML=`<button id="home" class="brand"><span>✦</span>${L('希望镇','Hope Town')} <small>${escapeHtml(sub)}</small></button>
    <div class="row">${btn('help',L('规则','Rules'))+btn('speed',speedLabel(quick))+btn('mute',soundLabel())+btn('language',L('EN','中文'))}</div>`;
  on('home',()=>{
    if(mode==='lobby')location.href='index.html?lang='+getLang();
    else if(mode==='queuing')cancelMatchmaking();
    else if(state?.game&&!state.game.winner)askResign();
    else goLobby();
  });
  on('help',help);
  $('speed').setAttribute('aria-pressed',String(!quick));
  on('speed',()=>{quick=!quick;savePlayback(!quick);board.speed(quick);nav()});
  on('mute',()=>{sound.toggleMute();localStorage.setItem('ht-muted',sound.muted?'1':'0');nav()});
  on('language',()=>{
    if(animating||pending)return;
    toggleLang();history.replaceState(null,'','?lang='+getLang());nav();
    if(mode==='match'&&state?.game){mount();if(state.game.winner)result()}
    else drawLobby();
  });
}

function drawLobby(){
  renderLobby({
    account:currentAccount(),
    nftParty,
    lineup,
    weaponChoices,
    previewMap,
    serverStats,
    queueState,
    onSelectPreviewMap:id=>{previewMap=id;drawLobby()},
    onChangeLineup:next=>{
      lineupTouched=true;
      lineup=syncLineupWithParty(next,nftParty,weaponChoices);
      saveCachedLineup();
      drawLobby();
    },
    onChangeWeapon:(tokenId,key)=>{
      weaponChoices[tokenId]=key;
      lineup=lineup.map(x=>x.tokenId===tokenId?{...x,weaponKey:key}:x);
      saveCachedLineup();
      drawLobby();
    },
    onAutoFill:()=>{
      lineupTouched=true;
      lineup=autoPickTen(nftParty,weaponChoices);
      saveCachedLineup();
      drawLobby();
    },
    onClear:()=>{
      lineupTouched=true;
      lineup=[];
      saveCachedLineup();
      drawLobby();
    },
    onStartQueue:startMatchmaking,
    onCancelQueue:cancelMatchmaking
  });
}

function goLobby(){
  stopTimers();
  board.stop();
  link?.close();
  link=null;
  state=null;
  me=null;
  queueState=null;
  pending=false;
  mode='lobby';
  status('');
  dismiss();
  nav();
  drawLobby();
  startLobbyStatsPolling();
  if(sound.unlocked)sound.playBgm('town');
}

function buildPayloadTeam(){
  return lineup.map(({slot,weaponKey,nft})=>({
    slot,
    weaponKey,
    nft:{
      tokenId:nft.tokenId,
      classKey:nft.classKey,
      level:nft.level,
      promoted:!!nft.promoted,
      maxHp:nft.maxHp,
      hp:nft.hp,
      str:nft.str,
      skill:nft.skill,
      spd:nft.spd,
      luck:nft.luck,
      def:nft.def,
      weaponId:nft.weaponId,
      weaponUses:nft.weaponUses,
      equippedRowId:nft.equippedRowId,
      pack:nft.pack||[]
    }
  }));
}

async function startMatchmaking(){
  const acct=currentAccount();
  if(!acct){flash(errors().account);return}
  if(lineup.length!==SQUAD_SIZE){flash(errors().squad_size);return}
  if(mode==='queuing')return;

  dismiss();
  board.stop();
  link?.close();
  state=null;
  me=null;
  pending=false;
  mode='queuing';
  queueState={searching:true,startedAt:Date.now(),queueSize:1};
  status('');
  nav();
  drawLobby();

  clearInterval(queueTickTimer);
  queueTickTimer=setInterval(()=>{
    const el=$('queueElapsed');
    if(el&&queueState?.startedAt)el.textContent=formatElapsed(Date.now()-queueState.startedAt);
  },500);

  const conn=link=new RankedLink(receive,status);
  try{
    await conn.queue({
      account:acct,
      team:buildPayloadTeam(),
      authToken:session?.token||null,
      onQueued:p=>{
        if(conn.closed||mode!=='queuing')return;
        if(p.status==='cancelled'||p.status==='replaced'||p.status==='expired'){
          if(p.status==='expired')flash(L('排位队列已超时，请重新匹配','Queue timed out. Please queue again.'));
          goLobby();
          return;
        }
        queueState={searching:true,startedAt:queueState?.startedAt||Date.now(),queueSize:p.queueSize||1};
        drawLobby();
      },
      onMatched:()=>{
        clearInterval(queueTickTimer);queueTickTimer=null;
        clearInterval(statsTimer);statsTimer=null;
        queueState=null;
        mode='match';
      }
    });
  }catch(e){
    if(conn.closed)return;
    goLobby();
    flash(e.message==='hungry'?L('队伍里有角色饿了，不能参加排位。请先回饭堂吃饭。','A character in your team is hungry and cannot join ranked. Feed it at the Canteen first.'):(errors()[e.message]||errors().network));
  }
}

async function cancelMatchmaking(){
  if(mode!=='queuing')return;
  const conn=link;
  const cancelled=conn?await conn.cancelQueue():true;
  if(cancelled!==false)goLobby();
}

function mount(){
  board.mount(state.game,me,submit,quick,askResign);
}

function askResign(){
  if(animating||pending||state?.game?.winner)return;
  show(`<h2>${sideName(me)} · ${L('确认投降？','Resign this match?')}</h2><div class="pair">${btn('back',L('继续','Continue'))+btn('yes',L('投降','Resign'))}</div>`);
  on('back',dismiss);
  on('yes',()=>{dismiss();submit({type:'resign'})});
}

function review(){
  const game=state.game;
  const lines=game.log.map((ev,i)=>board.report(ev).replace('<li>',ev.target
    ?'<li><button data-event="'+i+'">▶</button>'
    :'<li><span class="pad"></span>')).join('');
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
  const why={
    stalemate:L('连续 5 轮无人受伤','Five rounds without damage'),
    rout:L('全歼对手','Rout'),
    resign:L('一方投降','Resignation'),
    spent:L('双方均无法攻击','Both teams out of attacks')
  }[g.reason];
  const victory=side=>side==='D'?L('平局','Draw'):(side===me?L('排位胜利','Victory'):L('排位落败','Defeat'))+' · '+sideName(side);
  const hits=g.log.flatMap(e=>e.events||[]);
  const stat=(label,fn)=>'<div class="resultLine"><b class="B">'+fn('B')+'</b><small>'+label+'</small><b class="R">'+fn('R')+'</b></div>';
  const details=
    stat(L('账户','Account'),s=>escapeHtml(shortAccount(g.accounts?.[s])))+
    stat(L('存活','Survivors'),s=>alive(g,s).length+'/10')+
    stat(L('有效伤害','Damage'),s=>hits.filter(h=>h.actorId[0]===s).reduce((n,h)=>n+h.actualDamage,0))+
    stat(L('命中 / 必杀','Hits / Crits'),s=>hits.filter(h=>h.actorId[0]===s&&h.hit).length+' / '+hits.filter(h=>h.actorId[0]===s&&h.crit).length);

  show(`<div class="end">
    <div class="eyebrow">10v10 ${L('排位结算','Ranked Results')} · ${why} · R${g.round}</div>
    <h1 class="${g.winner}">${victory(g.winner)}</h1>
    ${details}
    ${g.log.length?btn('review',L('战局复盘','Review match'),'plain'):''}
    <h3 class="bonus">${L('获得功勋','Earn Merit')}</h3>
    <div class="pair">${btn('return',L('返回排位大厅','Ranked Lobby'))+btn('requeue',L('再排一局 10v10','Queue Again'),'gold',lineup.length!==SQUAD_SIZE)}</div>
  </div>`);
  on('review',review);
  on('return',goLobby);
  on('requeue',()=>{forgetMatch();startMatchmaking()});
}

modal.addEventListener('cancel',e=>{
  if($('requeue')||$('doneReview')){
    e.preventDefault();
    if($('doneReview'))result();
  }
});

function receive(s,offset){
  chain=chain.then(async()=>{
    board.syncClock(offset);
    const old=state;
    state=s;
    me=s.side||link?.info?.side||me;
    mode='match';
    clearInterval(queueTickTimer);queueTickTimer=null;
    clearInterval(statsTimer);statsTimer=null;
    queueState=null;
    nav();
    if(!old?.game||old.matchId!==s.matchId){
      dismiss();
      mount();
      if(sound.unlocked)sound.playBgm('battle');
    }else if(old.game.log.length!==s.game.log.length||old.game.winner!==s.game.winner){
      animating=true;
      try{await board.advance(s.game)}finally{animating=false}
    }
    if(s.game.winner&&!animating){
      forgetMatch();
      result();
    }
  }).catch(e=>{
    console.error(e);
    status(e.message);
    if(state?.game)mount();
  });
}

async function submit(action){
  if(pending||animating||!link||!state)return;
  const msg={...action,version:state.version};
  pending=true;
  if(action.type==='move')board.freeze();
  try{
    await link.send(msg);
  }catch(e){
    flash(errors()[e.message]||errors().network);
    if(state?.game)board.unfreeze();
  }finally{
    pending=false;
  }
}

async function resumeExistingMatch(){
  mode='match';
  page.className='handoff';
  page.innerHTML=`<div class="box"><h2>${L('正在恢复 10v10 排位对局…','Reconnecting to 10v10 Match…')}</h2>${btn('exit',L('返回大厅','Lobby'))}</div>`;
  on('exit',()=>{forgetMatch();goLobby()});
  const conn=link=new RankedLink(receive,status);
  try{
    await conn.resume(session?.token||null);
  }catch(e){
    if(conn.closed)return;
    if(e.message!=='missing'){
      status('offline');
      setTimeout(()=>{if(!conn.closed)resumeExistingMatch()},1800);
      return;
    }
    forgetMatch();
    goLobby();
  }
}

window.addEventListener('pageshow',event=>{
  if(event.persisted){quick=!fullPlayback();board.speed(quick);nav()}
});

window.addEventListener('message',event=>{
  const data=event?.data;
  if(data&&data.type==='hopetown-party'){
    const acct=normalizeAccount(data.account||data.address);
    if(acct)session={address:acct,token:session?.token||null};
  }
});

listenForGameParty(list=>{
  nftParty=Array.isArray(list)?list:[];
  refreshLineupFromParty();
  if(mode==='lobby')drawLobby();
});

loadCachedLineup();
refreshLineupFromParty();
nav();
if(savedMatch())resumeExistingMatch();
else goLobby();
