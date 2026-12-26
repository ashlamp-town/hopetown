import {pickText as txt} from '../i18n.js?v=20261223s';
import {HERO_TEMPLATES} from '../data/units.js?v=20261223s';
import {maps,rotation} from '../data/pvpMaps.js?v=20261223s';
import {templateIdForClass} from '../nft-roster.js?v=20261223s';
import {
  buildLoadout,
  groupRosterByClass,
  isNftDowned,
  mainGameWeapon,
  nftCanUseWeapon
} from '../nft-loadout.js?v=20261223s';
import {CAPACITY,SQUAD_SIZE} from './rules.js?v=arena6';
import {$,L,cls,escapeHtml,shortAccount,button as btn,on,flash,page,mini} from './ui.js?v=arena6';

function defaultWeaponKey(nft,preferred){
  const list=buildLoadout(nft).map(e=>({
    ...e,
    usable:e.source==='equipped'||nftCanUseWeapon(nft.classKey,!!nft.promoted,e.id)
  }));
  if(preferred&&list.some(e=>e.key===preferred&&e.usable))return preferred;
  const eq=list.find(e=>e.source==='equipped');
  return eq?eq.key:null;
}

export function healthyNfts(nftParty){
  // Hungry characters cannot fight (server also rejects them).
  return (nftParty||[]).filter(n=>n&&!isNftDowned(n)&&n.hungry!==true&&!n.arenaUsed);
}

export function autoPickTen(nftParty,weaponChoices={}){
  const ranked=[...healthyNfts(nftParty)].sort((a,b)=>{
    const p=(b.promoted?1:0)-(a.promoted?1:0);
    if(p)return p;
    const lv=(b.level||1)-(a.level||1);
    if(lv)return lv;
    return (b.maxHp||0)-(a.maxHp||0);
  });
  return ranked.slice(0,SQUAD_SIZE).map((nft,slot)=>({
    tokenId:nft.tokenId,
    slot,
    weaponKey:defaultWeaponKey(nft,weaponChoices[nft.tokenId]),
    nft
  }));
}

export function syncLineupWithParty(lineup,nftParty,weaponChoices={}){
  const byToken=new Map(healthyNfts(nftParty).map(n=>[n.tokenId,n]));
  const kept=[];
  const usedSlots=new Set();
  for(const item of (lineup||[])){
    const nft=byToken.get(item.tokenId);
    if(!nft)continue;
    if(kept.some(k=>k.tokenId===nft.tokenId))continue;
    const slot=Number.isInteger(item.slot)&&item.slot>=0&&item.slot<CAPACITY&&!usedSlots.has(item.slot)
      ?item.slot
      :Array.from({length:CAPACITY},(_,i)=>i).find(i=>!usedSlots.has(i));
    if(slot===undefined)break;
    usedSlots.add(slot);
    kept.push({
      tokenId:nft.tokenId,
      slot,
      weaponKey:defaultWeaponKey(nft,weaponChoices[nft.tokenId]??item.weaponKey),
      nft
    });
  }
  return kept;
}

function weaponText(id){
  const w=mainGameWeapon(id);
  return w?txt(w.name):L('未装备武器','Unequipped');
}

export function formatElapsed(ms){
  const total=Math.max(0,Math.floor(ms/1000));
  const m=String(Math.floor(total/60)).padStart(2,'0');
  const s=String(total%60).padStart(2,'0');
  return m+':'+s;
}

export function renderLobby({
  account,
  nftParty=[],
  lineup=[],
  weaponChoices={},
  previewMap=4,
  serverStats=null,
  queueState=null,
  onSelectPreviewMap,
  onChangeLineup,
  onChangeWeapon,
  onAutoFill,
  onClear,
  onStartQueue,
  onCancelQueue
}){
  const healthy=healthyNfts(nftParty);
  const searching=!!queueState?.searching;
  const locked=searching;
  const selectedByToken=new Map(lineup.map(x=>[x.tokenId,x]));
  const canQueue=!!account&&lineup.length===SQUAD_SIZE&&!searching;

  const statsPill=serverStats
    ?`<span class="ranked-pill ok">${L(`排队中 ${serverStats.queued} · 进行中 ${serverStats.activeMatches} 场`,`Queued ${serverStats.queued} · Live ${serverStats.activeMatches}`)}</span>`
    :`<span class="ranked-pill warn">${L('排位服务离线','Queue server offline')}</span>`;

  let statusBar='';
  if(!account){
    statusBar=`<div class="nft-arena-bar warn">⚠ ${L('可预览布阵。正式匹配需登录主城并有 10 名今日尚未出战的已质押角色。','No signed-in Hope Town account detected. Sign in and stake at least 10 character NFTs in Hope Town before entering Ranked 10v10.')}</div>`;
  }else if(healthy.length<SQUAD_SIZE){
    statusBar=`<div class="nft-arena-bar warn">⚠ ${L(`当前账户 ${shortAccount(account)} 共有 ${healthy.length} / 10 名可用已质押角色 NFT。固定 10v10 排位需至少 10 名可用角色方能开始匹配。`,`Account ${shortAccount(account)} has ${healthy.length} / 10 healthy staked NFTs. Ranked 10v10 requires at least 10 healthy character NFTs.`)}</div>`;
  }else{
    statusBar=`<div class="nft-arena-bar">✦ ${L(`当前账户 ${shortAccount(account)} · 可用已质押角色 NFT ${healthy.length} 名 · 真实 NFT 等级、属性、转职与小背包武器直接参战，不设任何等级平衡，两名不同账户排到即刻开战。`,`Account ${shortAccount(account)} · ${healthy.length} healthy staked NFTs · Real NFT levels, stats, promotions & backpacks fight directly with zero level equalizing. Two different accounts battle immediately upon matching.`)}</div>`;
  }

  const cols=groupRosterByClass(nftParty);
  const avgLv=lineup.length?(lineup.reduce((s,x)=>s+(x.nft.level||1),0)/lineup.length).toFixed(1):'—';
  const promoCount=lineup.filter(x=>x.nft.promoted).length;
  const totalHp=lineup.reduce((s,x)=>s+(x.nft.hp??x.nft.maxHp??0),0);

  page.className='lobby ranked-lobby';
  page.innerHTML=`
    <div class="hero">
      <img class="duelist left" src="../assets/units/stand-sword-r-crit2.webp" alt="">
      <img class="duelist right" src="../assets/units/stand-cavalier-l-atk.webp" alt="">
      <div>
        <span class="eyebrow">H O P E　 T O W N　 ·　 R A N K E D　 1 0 V 1 0</span>
        <h1>${L('10v10 排位对战','Ranked 10v10 PvP')}</h1>
        <p>${L('真实等级 · 30 回合 · 45 分钟 · 连续 6 次超时判负','Actual stats · 30 rounds · 45 min · 6 consecutive timeouts forfeit')}</p>
      </div>
    </div>

    <div class="ranked-meta-strip">
      <span>${L('账户','Account')}: <b>${escapeHtml(shortAccount(account))}</b></span>
      <span>${L('可用 NFT','Healthy NFTs')}: <b>${healthy.length}</b> / ${SQUAD_SIZE}</span>
      <span>${L('赛制','Format')}: <b>${L('固定 10v10 · 真实属性','Fixed 10v10 · Real Stats')}</b></span>
      ${statsPill}
    </div>
    ${statusBar}

    <div class="layout ranked-layout">
      <section class="box roster-panel">
        <div class="roster-head">
          <h2>${L('真实 NFT 出战编组','Real NFT Squad')} <small>${lineup.length} / ${SQUAD_SIZE}</small></h2>
          <div class="row">
            ${btn('autoFill',L('自动选满 10 人','Auto-fill 10'),'',locked||healthy.length===0)}
            ${btn('clearSquad',L('清空','Clear'),'plain',locked||lineup.length===0)}
          </div>
        </div>
        ${nftParty.length===0
          ?`<div class="empty-roster">${L('暂无已质押角色 NFT。请回到希望镇主游戏质押至少 10 名角色后再来参与 10v10 排位。','No staked character NFTs found. Return to Hope Town and stake at least 10 characters to queue for Ranked 10v10.')}</div>`
          :`<div class="ranked-class-grid">${cols.map(col=>{
              const pickedInCol=col.nfts.filter(n=>selectedByToken.has(n.tokenId)).length;
              return `<div class="ranked-class-col">
                <div class="ranked-col-head"><b>${cls({classId:col.classKey})}</b><small>${pickedInCol}/${col.nfts.length}</small></div>
                <div class="ranked-col-list">${col.nfts.length===0
                  ?`<div class="ranked-col-empty">${L('无','None')}</div>`
                  :col.nfts.map(nft=>{
                    const tpl=HERO_TEMPLATES[templateIdForClass(nft.classKey)];
                    const downed=isNftDowned(nft)||nft.arenaUsed||nft.hungry;
                    const picked=selectedByToken.get(nft.tokenId);
                    const entries=buildLoadout(nft).map(e=>({
                      ...e,
                      usable:e.source==='equipped'||nftCanUseWeapon(nft.classKey,!!nft.promoted,e.id)
                    }));
                    const activeKey=defaultWeaponKey(nft,weaponChoices[nft.tokenId]??picked?.weaponKey);
                    const curHp=nft.hp!=null?Math.max(0,nft.hp):(nft.maxHp??0);
                    const maxHp=nft.maxHp??curHp;
                    const lv=nft.level!=null?nft.level:1;
                    return `<div class="ranked-nft-card ${picked?'selected':''} ${downed?'downed':''}">
                      <button type="button" class="ranked-nft-toggle" data-token="${escapeHtml(nft.tokenId)}" ${locked||(downed&&!picked)?'disabled':''}>
                        <img src="${tpl?.portrait||''}" alt="">
                        <div class="ranked-nft-info">
                          <div class="ranked-nft-top">
                            <b>#${escapeHtml(nft.tokenId)}</b>
                            <span class="lv-tag">Lv.${lv}</span>
                            ${nft.promoted?`<span class="promo-pill">✦ ${L('转职','Promo')}</span>`:''}
                            ${downed?`<span class="down-pill">${nft.arenaUsed?L('今日已战','Used today'):nft.hungry?L('饥饿','Hungry'):L('已倒下','Downed')}</span>`:''}
                            ${picked?`<span class="slot-pill">#${picked.slot+1}</span>`:''}
                          </div>
                          <div class="ranked-nft-stats">HP ${curHp}/${maxHp} · ${L('力','Str')}${nft.str??0} ${L('技','Skl')}${nft.skill??0} ${L('速','Spd')}${nft.spd??0} ${L('防','Def')}${nft.def??0}</div>
                        </div>
                      </button>
                      <div class="ranked-nft-controls">
                        ${entries.length>0
                          ?`<select data-weapon="${escapeHtml(nft.tokenId)}" ${locked||downed?'disabled':''}>${entries.map(e=>{
                              const src=e.source==='equipped'?L('随身','Eq'):L('背包','Pack');
                              const lockTxt=e.usable?'':` (${L('需转职','Promo')})`;
                              return `<option value="${escapeHtml(e.key)}" ${e.key===activeKey?'selected':''} ${e.usable?'':'disabled'}>[${src}] ${escapeHtml(weaponText(e.id))} ${e.uses}/${e.maxUses}${lockTxt}</option>`;
                            }).join('')}</select>`
                          :`<span class="unequipped-tag">${L('未装备武器','Unequipped')}</span>`}
                        ${picked
                          ?`<select data-slot="${escapeHtml(nft.tokenId)}" ${locked?'disabled':''}>${Array.from({length:CAPACITY},(_,n)=>n).map(n=>`<option value="${n}" ${picked.slot===n?'selected':''}>#${n+1}</option>`).join('')}</select>`
                          :''}
                      </div>
                    </div>`;
                  }).join('')}</div>
              </div>`;
            }).join('')}</div>`}
      </section>

      <section class="box preview ranked-queue-box">
        <h2>${L('10v10 阵位预览','10v10 Formation')} <small>${L('系统随机战场','Auto-assigned map')}</small></h2>
        <div class="pair preview-tabs">${rotation.map(id=>`<button type="button" id="prevMap${id}" class="${id===previewMap?'active':''}" ${locked?'':''}>${txt(maps[id].name)}</button>`).join('')}</div>
        <canvas id="formation"></canvas>
        <div class="squad-summary">
          <span>${L('出战','Squad')} <b>${lineup.length}/10</b></span>
          <span>${L('均级','Avg Lv')} <b>${avgLv}</b></span>
          <span>${L('转职','Promoted')} <b>${promoCount}</b></span>
          <span>${L('总 HP','Total HP')} <b>${totalHp}</b></span>
        </div>
        <div class="coach">${L('排位自动分配霜钟堡或双桥河谷；中央 L7 单架长弩双方共用 3 发（每轮限 1 发）。','Ranked matches rotate Frostbell Keep and Twin Bridge Valley; central L7 ballista has 3 shared shots (1 per round).')}</div>
        ${searching
          ?`<div class="queue-searching">
              <div class="queue-pulse"></div>
              <div>
                <b>${L('正在排位匹配对手…','Searching for Ranked Opponent…')}</b>
                <p>${L('等待计时','Elapsed')}: <strong id="queueElapsed">${formatElapsed(Date.now()-(queueState.startedAt||Date.now()))}</strong> · ${L(`当前队列 ${queueState.queueSize||1} 人`,`Queue ${queueState.queueSize||1}`)}</p>
                <small>${L('两名不同账户排到后将立刻进入 10v10 战场','Battle begins the moment another account matches')}</small>
              </div>
            </div>
            ${btn('cancelQueue',L('取消匹配','Cancel Queue'),'plain')}`
          :`${btn('startQueue',L('开始 10v10 排位匹配','Start Ranked 10v10 Match'),'gold',!canQueue)}
            <p class="queue-hint">${!account
              ?L('需要主游戏已登录账户才能参与排位匹配。','Sign in through Hope Town to queue for Ranked.')
              :lineup.length<SQUAD_SIZE
                ?L(`还差 ${SQUAD_SIZE-lineup.length} 名未倒下的角色 NFT 即可开始 10v10 匹配（同职业可重复上阵）。`,`Select ${SQUAD_SIZE-lineup.length} more healthy NFT(s) to queue (duplicate classes allowed).`)
                :L('已就绪：点击后进入 10v10 排位队列，与另一名不同账户排到即开战。','Ready: click to enter Ranked 10v10 queue. Matches only against a different account.')}</p>`}
      </section>
    </div>`;

  mini($('formation'),previewMap,lineup,'B',CAPACITY);

  for(const id of rotation){
    on('prevMap'+id,()=>onSelectPreviewMap(id));
  }
  on('autoFill',onAutoFill);
  on('clearSquad',onClear);
  on('startQueue',onStartQueue);
  on('cancelQueue',onCancelQueue);

  page.querySelectorAll('[data-token]').forEach(el=>{
    el.onclick=()=>{
      if(locked)return;
      const tokenId=el.dataset.token;
      const existing=selectedByToken.get(tokenId);
      if(existing){
        onChangeLineup(lineup.filter(x=>x.tokenId!==tokenId));
        return;
      }
      if(lineup.length>=SQUAD_SIZE){
        flash(L('已满 10 人，请先取消一名已选角色','Squad is full (10/10). Deselect one first.'));
        return;
      }
      const nft=healthy.find(n=>n.tokenId===tokenId);
      if(!nft)return;
      const used=new Set(lineup.map(x=>x.slot));
      const freeSlot=Array.from({length:CAPACITY},(_,i)=>i).find(i=>!used.has(i));
      onChangeLineup([...lineup,{tokenId:nft.tokenId,slot:freeSlot,weaponKey:defaultWeaponKey(nft,weaponChoices[nft.tokenId]),nft}]);
    };
  });

  page.querySelectorAll('[data-weapon]').forEach(sel=>{
    sel.onchange=()=>{
      const tokenId=sel.dataset.token||sel.dataset.weapon;
      onChangeWeapon(tokenId,sel.value);
    };
  });

  page.querySelectorAll('[data-slot]').forEach(sel=>{
    sel.onchange=()=>{
      if(locked)return;
      const tokenId=sel.dataset.slot;
      const targetSlot=+sel.value;
      const next=lineup.map(x=>({...x}));
      const cur=next.find(x=>x.tokenId===tokenId);
      if(!cur||cur.slot===targetSlot)return;
      const swapWith=next.find(x=>x.slot===targetSlot);
      if(swapWith)swapWith.slot=cur.slot;
      cur.slot=targetSlot;
      onChangeLineup(next);
    };
  });
}
