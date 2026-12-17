import {getLang,pickText as txt} from '../i18n.js?v=20261217a';
import {WEAPONS as W,computeClassStatsAtLevel} from '../data/units.js?v=20261217a';
import {maps,rotation} from '../data/pvpMaps.js?v=20261217a';
import {weapons,share,decode,draft,templates as H,capacity,roster,squadSizes} from './rules.js?v=20261217a';
import {$,L,sideName,cls,button as btn,on,show,dismiss,flash,copy,page,mini} from './ui.js?v=20261217a';

const storage='hope-arena-defense-v1';
function nftTagForClass(nftParty,classId){
  const match=(nftParty||[]).find(n=>n.classKey===classId);
  return match?`<span class="nft-id-badge">#${match.tokenId}</span>`:'';
}
export function lobby(cfg,start,join,nftParty=[]){
  const hasNft=Array.isArray(nftParty)&&nftParty.length>0;
  const nftTokens=hasNft?nftParty.slice(0,6).map(n=>'#'+n.tokenId).join(' · ')+(nftParty.length>6?' …':''):'';
  const nftBanner=hasNft
    ?`<div class="nft-arena-bar">✦ ${L(`已沿用主游戏 ${nftParty.length} 个已质押角色 NFT（${nftTokens}） · 演武对战采用同级公平对战，不消耗主游戏武器耐久`,`Using ${nftParty.length} staked Hope Town NFTs (${nftTokens}) · Fair equal-level arena, no main-game durability loss.`)}</div>`
    :`<div class="nft-arena-bar warn">⚠ ${L('未检测到主游戏已质押角色 NFT：请从希望镇主游戏进入南门战旗后再开启演武对战（此处不单独连接钱包）。','No staked Hope Town character NFTs detected. Enter Tactics from Hope Town with at least 1 staked NFT to play PvP.')}</div>`;
  page.className='lobby';
  page.innerHTML=`<div class="hero">
   <img class="duelist left" src="assets/units/heroes/stand-sword-r-crit2.webp">
   <img class="duelist right" src="assets/units/heroes/stand-cavalier-l-atk.webp">
   <div><span class="eyebrow">H O P E　 T O W N</span><h1>${L('演武对战','PvP Arena')}</h1>
   <p>${L('单棋交替　·　全歼获胜　·　每步 45 秒','One move at a time　·　Rout the enemy　·　45s per move')}</p></div></div>
   ${nftBanner}
   <div class="layout">
    <section class="box settings"><h2>${L("双图全歼","Rout")}</h2>
    <div class="pair fields">${rotation.map(id=>`<button id="field${id}" aria-pressed="${id===cfg.map}"><canvas id="mini${id}"></canvas><b>${txt(maps[id].name)}</b><small>${id===cfg.map?L('首局','First'):L('下局','Next')}</small></button>`).join('')}</div>
    <p class="fieldTip">${L("中央 L7 只有一架长弩。双方共用 3 发，每轮限用 1 发。","One ballista at L7. Three shots shared by both sides, one per round.")}</p>
    ${[['level',L('统一等级','Level'),[20,40],x=>'Lv.'+x+(x===20?L(' 未转职',' Base'):L(' 完全体',' Elite'))],['size',L('出战人数','Squad'),squadSizes,x=>x+' v '+x]].map(([k,title,values,label])=>`<div class="setting ${k}"><b>${title}</b>${values.map(v=>btn(k+v,label(v),cfg[k]===v?'active':'')).join('')}</div>`).join('')}
    </section>
    <section class="box play"><h2>${L('双人房间','Live match')}</h2>
    <div class="pair">${btn('create',L('创建房间','Host room'),'gold',!hasNft) + btn('direct',L('双标签直连','Tab link'),'',!hasNft)}</div>
    <div class="join"><input id="roomInput" maxlength="6" autocomplete="off" placeholder="${L('输入 6 位房间码','6-character code')}" ${hasNft?'':'disabled'}>${btn('join',L('加入','Join'),'',!hasNft)}</div>
    <small>${L('数字码用于本机或局域网，T 码用于同一浏览器。','Numeric codes for LAN. T codes for tabs in one browser.')}</small>
    <div class="pair modes">${btn('hot',L('同屏双人','Hotseat'),'',!hasNft)+btn('ai',L('挑战擂主','Face the AI'),'',!hasNft)}</div>
    <div class="pair">${btn('save',L('布置防守阵','Set defense'),'plain',!hasNft)+btn('import',L('本地擂台 / 导入','Saved / Import'),'plain',!hasNft)}</div>
   </section></div>`;
  for(const id of rotation){
    mini($('mini'+id),id);
    on('field'+id,()=>{cfg.map=id;lobby(cfg,start,join,nftParty)});
  }
  for(const [k,values] of [['level',[20,40]],['size',squadSizes]])for(const v of values)
    on(k+v,()=>{cfg[k]=v;lobby(cfg,start,join,nftParty)});
  for(const name of ['create','direct','hot','ai','save'])on(name,()=>start(name));
  on('join',()=>{
    const code=$('roomInput').value.trim().toUpperCase();
    if(!/^(T\d{5}|\d{6})$/.test(code))return flash(L('请检查房间码','Check the code'));
    join(code);
  });
  $('roomInput').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
  on('import',()=>records(start));
}
export function records(start,code=''){
  let list=[];
  try{list=JSON.parse(localStorage.getItem(storage)||'[]').filter(x=>{try{return !!decode(x)}catch{return false}})}catch{}
  if(code){list=[code,...list.filter(x=>x!==code)].slice(0,8);localStorage.setItem(storage,JSON.stringify(list))}
  show(`<h2>${code?L('防守阵已保存','Defense saved'):L('本地擂台','Defenses')}</h2>
    <p>${L('分享码包含战场、等级、武器和站位。挑战时由红方自动防守。','Share the map, level, gear and positions. AI controls red.')}</p>
    <textarea id="share" placeholder="${L('粘贴 HT1- 分享码','Paste HT1- code')}"></textarea>
    <div class="pair">${btn('copy',L('复制分享码','Copy code'))+btn('challenge',L('发起挑战','Challenge'),'gold')}</div>
    ${list.map((x,i)=>{const {cfg,team}=decode(x);return `<button class="record" id="record${i}"><span>${team.map(u=>`<img src="${H[u.hero].portrait}">`).join('')}</span>${txt(maps[cfg.map].name)} · Lv.${cfg.level} · ${cfg.size}v${cfg.size}</button>`}).join('')}
    ${btn('back',L('关闭','Close'),'plain')}`);
  $('share').value=code||list[0]||'';
  list.forEach((x,i)=>on('record'+i,()=>{$('share').value=x;$('share').select()}));
  on('back',dismiss);on('copy',()=>copy($('share').value));
  on('challenge',()=>{
    let d;
    try{d=decode($('share').value.trim())}catch{return flash(L('无效分享码','Invalid code'))}
    dismiss();start('ai',d);
  });
}
export function prepare({cfg,side,team,code,locked,joined,enemyReady,saving,nftParty=[],confirm,exit}){
  page.className=cfg.size>=7?'roster large':'roster';
  const redraw=()=>prepare({cfg,side,team,code,locked,joined,enemyReady,saving,nftParty,confirm,exit});
  const full=cfg.size===team.length;
  const used=team.filter(x=>x.active);
  const action=saving?L('保存并分享','Save & share'):L('锁定阵容','Lock squad');
  page.innerHTML=`<div class="head"><div><span class="eyebrow">${txt(maps[cfg.map].name)}　/　Lv.${cfg.level}　/　${cfg.size} v ${cfg.size}</span>
  <h1 class="${side}">${saving?L('防守布阵','Set defense'):sideName(side)+' · '+L('战前整备','Deployment')}</h1></div>
  ${code?'<div class="row">'+(!joined?btn('openGuest',L('打开对手页','Open rival tab')):'')+btn('roomCode',L('房间码　','Room　')+code+'　⧉','code')+'</div>':''}</div>
  <div class="layout prep"><section class="box"><h2>${L('出战阵容','Roster')} <small>${used.length} / ${cfg.size}</small></h2>
    <div class="picks">${team.map(({hero,active,slot,weapon},i)=>{
      const h=H[hero],w=W[weapon],a=computeClassStatsAtLevel(h.classId,cfg.level);
      return `<div class="pick ${active?'':'bench'}">
        <button class="face" id="pick${i}" ${locked||full?'disabled':''}><img src="${h.portrait}"><span>${active?'✓':'+'}</span></button>
        <div><b>${cls(h)}</b> ${nftTagForClass(nftParty,h.classId)} <small>HP ${a.maxHp} · ${L('速','Spd')} ${a.stats.spd}</small>
        <div class="row"><select id="weapon${i}" ${locked?'disabled':''}>${weapons(hero).map(id=>`<option value="${id}" ${id===weapon?'selected':''}>${txt(W[id].name)}</option>`).join('')}</select>
        <select id="slot${i}" ${!active||locked?'disabled':''}>${Array.from({length:capacity(cfg.size)},(_,n)=>n).map(n=>`<option value="${n}" ${slot===n?'selected':''}>${active?'#'+(n+1):'—'}</option>`).join('')}</select></div>
        <small>${L('威','Mt')} ${w.mt} · ${L('命','Hit')} ${w.hit} · ${L('必','Crit')} ${w.crit}% · ${L('重','Wt')} ${w.wt}</small>
        ${w.effectiveVs?`<small class="bonus">${L('克制 ','vs ')+cls({classId:w.effectiveVs[0]})} ×2</small>`:''}</div></div>`;
    }).join('')}</div>
    <p class="muted">${full?L("全员出战。选编号互换站位，选武器调整初始装备。","Full squad. Swap numbered positions and select starting gear."):L('点头像切换出战，选择编号交换站位。这里选择初始武器，落位后可在背包换装。','Toggle portraits and swap numbered slots. Pick initial gear here. Switch via Bag after moving.')}</p></section>
    <section class="box preview"><h2>${L('部署预览','Formation')} <small>${txt(maps[cfg.map].name)}</small></h2>
    <canvas id="formation"></canvas>
    <div class="coach">${L("长弩在正中央 L7。弓手可直接站上去，也可以紧邻占住长弩的队友。","The ballista is at L7. Place an archer on it or beside the ally holding it.")}</div>
    <p>${code?(!joined?L('等待对方加入','Waiting for player'):enemyReady?L('对方已锁定','Rival ready'):L('对方整备中 · 阵容保密','Rival drafting · hidden')):L('全歼对方即可获胜','Defeat all rivals to win')}</p>
    <div class="row">${btn('exit',L('离开','Leave'),'plain')+btn('lock',locked?L('已锁定 · 等待对方','Locked · Waiting'):action,'gold',locked||used.length!==cfg.size)}</div>
    </section></div>`;
  mini($('formation'),cfg.map,used,side,capacity(cfg.size));
  team.forEach((u,i)=>{
    on('pick'+i,()=>{
      if(!u.active&&used.length>=cfg.size&&cfg.size===9){
        flash(L("先点一名出战角色替换，再点候补头像。","Bench a unit first, then choose the reserve."));return;
      }
      if(!u.active&&used.length>=cfg.size)return flash(L('先点一名出战角色让其休整','Bench a unit first'));
      if(!u.active&&u.slot>=capacity(cfg.size)){
        const idle=team.find(x=>!x.active&&x.slot<capacity(cfg.size));
        if(!idle)return;
        [idle.slot,u.slot]=[u.slot,idle.slot];
      }
      u.active=!u.active;redraw();
    });
    $('weapon'+i).onchange=e=>{u.weapon=e.target.value;redraw()};
    $('slot'+i).onchange=e=>{
      const n=+e.target.value;
      team.find(t=>t.slot===n).slot=u.slot;u.slot=n;redraw();
    };
  });
  on('openGuest',()=>window.open('arena.html?lang='+getLang()+'&join='+code,'_blank','noopener'));
  on('roomCode',()=>copy(code));on('exit',exit);on('lock',()=>confirm(used));
}
export function picks(size,chosen){
  const team=chosen||draft(size);
  const unused=roster(size).map((_,i)=>i).filter(s=>!team.some(u=>u.slot===s));
  return draft(roster(size).length).map(u=>{
    const found=team.find(a=>a.hero===u.hero);
    return found?{...found,active:true}:{...u,slot:unused.shift(),active:false};
  });
}
