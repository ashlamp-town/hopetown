import {$,L,cls,on} from './ui.js?v=20270101music2';
import {t,pickText} from '../i18n.js?v=20261230a';
import {calcAttackSpeed} from '../../lib/combat.js?v=20261223s';
import {loadout} from './rules.js?v=20261230a';

const icons={
 attack:'M4 20 9 15M4 12l8 8M8 12 17 3l4 0 0 4-9 9M4 18l2 2',
 bag:'M7 7V5q0-2 2-2h6q2 0 2 2v2M4 7h16l1 12-2 2H5l-2-2zM4 10l7 4h2l7-4M12 13v3',
 wait:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 6v6l4 2',
 undo:'M10 5 4 11l6 6M4 11h10q6 0 6 7'
};
const icon=k=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const row=(id,label,note,disabled=false,symbol=id)=>`<button id="${id}" ${disabled?'disabled':''}>${icon(symbol)}<span>${label}</span><small>${note}</small></button>`;
export function placeMenu(renderer,p){
  const el=$('actions');
  if(!el||el.hidden||!p)return;
  const {x,y}=renderer.tileToScreen(p.x,p.y),w=el.offsetWidth,h=el.offsetHeight;
  const pad=renderer.camera.zoom*31+6;
  const clamp=(v,max)=>Math.max(4,Math.min(v,max-5));
  el.style.left=clamp(x+pad+w<renderer.viewW?x+pad:x-pad-w,renderer.viewW-w)+'px';
  el.style.top=clamp(y-h*.45,renderer.viewH-h)+'px';
}
export function actionMenu({u,coord,count,mode,attack,change,commit,cancel,swap}){
  const el=$('actions');
  el.hidden=false;
  const bag=mode==='bag';
  const gear=loadout(u);
  el.classList.toggle('gear',bag);
  let html=`<header><b class="${u.side}">${bag?L('小背包 · 武器','Backpack · Weapons'):cls(u)}</b><small>${coord}　HP ${u.hp}/${u.maxHp}</small></header>`;
  if(bag){
    if(!gear.length){
      html+=`<p>${L('该 NFT 未携带可用武器','This NFT carries no weapons')}</p>`;
    }else{
      html+=`<div class="gearRow">${L('<span>武器</span><span>威力</span><span>命中</span><span>必杀</span><span>攻速</span><span>耐久</span>','<span>Weapon</span><span>Mt</span><span>Hit</span><span>Crit</span><span>AS</span><span>Uses</span>')}</div>`;
      for(const w of gear){
        const selected=w.key===u.nftActiveKey;
        const canPick=w.usable&&w.uses>0;
        const mult=w.effectiveMult||2;
        const bonus=w.effectiveVs?'<small>'+L('克制 ','vs ')+cls({classId:w.effectiveVs[0]})+' ×'+mult+'</small>':'';
        const lockNote=!w.usable?'<small>'+L('需转职','Promoted only')+'</small>':'';
        html+=`<button class="gearRow ${selected?'equipped':''}" id="gear-${w.key}" aria-pressed="${selected}" ${canPick?'':'disabled'}>
          <span>${selected?'✓ ':''}${pickText(w.name)}${bonus}${lockNote}</span><span>${w.mt}</span><span>${w.hit}</span><span class="${w.crit>=30?'bonus':''}">${w.crit}%</span><span>${calcAttackSpeed(u,w)}</span><span>${w.uses}/${w.maxUses}</span></button>`;
      }
      html+=`<p>${L('仅限该 NFT 自带武器与小背包 · 换装不消耗行动','NFT equipped & small backpack only · Free swap')}</p>`;
    }
  }else{
    const curWeapon=u.weapon?pickText(u.weapon.name):L('未装备','None');
    html+=row('attack',t('actAttack'),count?count+L(' 个目标',' in range'):L('无目标','No target'),!count)
      +row('bag',L('背包','Bag'),curWeapon,!gear.length)
      +row('wait',t('actWait'),L('空格','Space'));
  }
  html+=row('undo',bag?L('返回','Back'):L('重选位置','Reposition'),'X');
  el.innerHTML=html;
  on('attack',attack);on('bag',()=>change('bag'));on('wait',()=>commit());on('undo',cancel);
  for(const w of gear)on('gear-'+w.key,()=>swap(w.key));
  (el.querySelector('.equipped:enabled')||el.querySelector('button:enabled'))?.focus({preventScroll:true});
}
export function menuKey(k){
  const buttons=[...$('actions').querySelectorAll('button:enabled')];
  if(!buttons.length)return false;
  const i=buttons.indexOf(document.activeElement);
  if(['arrowup','arrowleft','w','a','arrowdown','arrowright','s','d'].includes(k)){
    const d=['arrowup','arrowleft','w','a'].includes(k)?-1:1;
    buttons[(Math.max(0,i)+d+buttons.length)%buttons.length].focus({preventScroll:true});
  }else if(k==='z'||k==='enter')buttons[Math.max(i,0)]?.click();
  else if(k===' ')$('wait')?.click();
  else return false;
  return true;
}
