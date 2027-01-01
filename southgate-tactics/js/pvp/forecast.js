import {pickText as txt} from '../i18n.js?v=20261230a';
import {$,L,button as btn,cls,on,show} from './ui.js?v=20270101music2';
import {compareGear} from './comparison.js?v=20261223s';

const blows=m=>m.canAttack?m.dmg+(m.double?' ×2':''):'—';
const percent=n=>n+'%';
const bonus=m=>m.effectiveBonus?'<i>'+L('克制 ×'+(m.weapon?.effectiveMult||2),'Eff ×'+(m.weapon?.effectiveMult||2))+'</i>':'';
function fighter(u,m){
  const hp=n=>Math.max(0,Math.min(100,100*n/u.maxHp))+'%';
  const mark=m.triangle.advantage;
  const wepName=m.weapon?txt(m.weapon.name):L('未装备','Unequipped');
  return `<section class="duel ${'side'+u.side}">
    <img src="${u.portrait}" alt="">
    <div class="duelTitle"><b class="${u.side}">${cls(u)} <small>Lv.${u.level}${u.promoted?' ✦':''}</small></b><span>${wepName}${mark>0?' ▲':mark<0?' ▼':''}${bonus(m)}</span></div>
    <div class="life"><div>HP ${u.hp} → <b>${m.projectedHp}</b></div>
      <div class="lifeBar"><span style="width:${hp(u.hp)}"></span><b style="width:${hp(m.projectedHp)}"></b></div>
    </div>
    <div class="duelStats">${m.canAttack?
      [[L('伤害','Dmg'),blows(m)],[L('命中','Hit'),percent(m.hit)],[L('必杀','Crit'),percent(m.crit)],[L('攻速','AS'),m.as]]
      .map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join(''):
      '<span>'+L('无法反击','No counter')+'</span>'}</div>
  </section>`;
}
function choice({w,forecast:f,empty,locked,cart}){
  const name=txt(w.name);
  const status=locked?L('需转职','Locked'):empty?L('耗尽','Empty'):L('超距','Range');
  const cells=f?[blows(f.attacker),percent(f.attacker.hit),percent(f.attacker.crit),blows(f.defender),w.uses+'/'+w.maxUses]:
    [status,'—','—','—',w.uses+'/'+w.maxUses];
  return `<button class="optionLine" data-gear="${w.key}" aria-pressed="false" ${f?'':'disabled'}>
    <span>${name}${f?bonus(f.attacker):''}${cart?'<i>'+L('长弩','Ballista')+'</i>':''}</span>${cells.map(x=>'<span>'+x+'</span>').join('')}
  </button>`;
}
export function openForecast(g,u,pos,v,coord,cartName,submit,cancel){
  const rows=compareGear(g,u,pos,v);
  let selected=rows.find(row=>row.w.key===u.nftActiveKey&&row.forecast)||rows.find(row=>row.forecast);
  if(!selected){cancel();return}
  const labels=L(['武器','伤害','命中','必杀','反击','耐久'],['Weapon','Dmg','Hit','Crit','Counter','Uses']);
  show(`<div id="duelSheet">
    <header><h2>${L('交战预览','Forecast')}</h2><span id="duelOrigin"></span><b id="duelClock">${$('timer').textContent}</b></header>
    <div id="duelCards" aria-live="polite"></div>
    <div class="chooser"><b>${L('切换该 NFT 武器','Switch NFT weapon')}</b><small>${L('点选或按 ↑ ↓ 切换','Click or use ↑ ↓')}</small></div>
    <div class="optionLine labels">${labels.map(x=>'<span>'+x+'</span>').join('')}</div>
    <div id="duelOptions">${rows.map(choice).join('')}</div>
    <small id="duelNote"></small>
    <div class="pair">${btn('back',L('撤回','Back'))+btn('strike',L('确认交战','Attack'),'gold')}</div>
  </div>`);
  const buttons=[...$('duelOptions').children];
  function choose(row,scroll){
    if(!row?.forecast)return;
    selected=row;
    const {cart,forecast:f}=row;
    $('duelOrigin').textContent=(cart?cartName(cart.key)+' '+cart.left+'/3 · ':'')+coord(cart||pos)+' → '+coord(v);
    $('duelCards').innerHTML=fighter(u,f.attacker)+fighter(v,f.defender);
    $('duelNote').textContent=cart?
      L('本次由长弩攻击。切换随身弓只影响之后的交战。','The ballista fires this shot. Your bow choice applies afterward.'):
      L('×2 表示追击。预计血量按全部命中、无必杀计算，先倒下的一方无法继续出手。','×2 means follow-up. HP assumes all hits, no crits. Defeated units stop fighting.');
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(row===rows[i])));
    if(scroll)buttons[rows.indexOf(row)].scrollIntoView({block:'nearest'});
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(rows[i],false));
  on('back',cancel);on('strike',()=>submit(selected.actor));
  choose(selected,true);
  $('strike').focus({preventScroll:true});
}

export function cycleGear(delta){
  const list=[...$('duelOptions').querySelectorAll('button:enabled')];
  if(!list.length)return;
  const i=list.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  const next=list[(i+delta+list.length)%list.length];
  next?.click();next?.scrollIntoView({block:'nearest'});
}
