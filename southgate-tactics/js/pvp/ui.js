import {getLang,t} from '../i18n.js?v=20261223s';
import {sound} from '../engine/audio.js?v=20261223s';
import {bakeMapTerrainFrames} from '../render/pixelTiles.js?v=20261223s';
import {maps,spawn} from '../data/pvpMaps.js?v=20261223s';
import {HERO_TEMPLATES} from '../data/units.js?v=20261223s';
import {templateIdForClass} from '../nft-roster.js?v=20261223s';
import {CAPACITY} from './rules.js?v=20261223s';
import {drawCart} from '../render/cart.js?v=20261223s';

export const $=id=>document.getElementById(id);
export const L=(zh,en)=>getLang()==='zh'?zh:en;
export const sideName=s=>s==='B'?L('蓝方','Blue'):L('红方','Red');
export const cls=u=>{
  const base=t('class_'+(u.classId||u.classKey));
  return u.nftTokenId?`${base} #${u.nftTokenId}`:base;
};
export function escapeHtml(value){
  return String(value==null?'':value)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}
export function shortAccount(addr){
  if(!addr)return L('未登录','Not signed in');
  const s=String(addr).trim();
  if(s.length<=13)return s;
  return s.slice(0,6)+'…'+s.slice(-4);
}
export const button=(id,label,style='',disabled=false)=>`<button id="${id}" class="${style}" ${disabled?'disabled':''}>${label}</button>`;
export const on=(id,fn)=>{if($(id))$(id).onclick=fn};
export const modal=$('modal'),page=$('page');
export function show(html){
  modal.innerHTML=html;
  if(!modal.open)modal.showModal();
}
export function dismiss(){modal.close();modal.innerHTML=''}
let timer;
export function flash(text){
  $('flash').textContent=text;clearTimeout(timer);
  timer=setTimeout(()=>$('flash').textContent='',2800);
}
export function help(){
  show(`<h2>${L('10v10 排位规则','Ranked 10v10 Rules')}</h2>
  <p><b>${L('真实 NFT 战力 · 不设等级平衡','Real NFT Power · Unfair Ranked')}</b> · ${L('本模式固定 10v10，仅支持两名不同账户排位匹配，排到即刻开战。每名角色完整沿用你在希望镇已质押 NFT 的真实等级、属性、转职状态、装备武器与小背包，不拉平等级、不发放免费武器。','Fixed 10v10 ranked matchmaking between two different accounts. Battle begins the moment a match is found. Every unit fights with its real staked Hope Town NFT level, stats, promotion, equipped weapon, and small backpack—no level equalizing or free weapons.')}</p>
  <p>${L('选择棋子，点蓝格落位或原地行动。选攻击后点红框敌人，可在交战预览里直接切换该 NFT 小背包内的可用武器比较数值，确认交战才生效。','Choose a unit and destination, or Stay here. Attack a highlighted foe and compare weapons from that NFT’s own backpack before confirming.')}</p>
  <p><b>${L('双图全歼','Rout')}</b> · ${L('系统在霜钟堡与双桥河谷之间自动分配战场。全歼对手或对方投降即胜，每步 45 秒，超时由首名可用角色原地待机。第 30 回合结束仍未分胜负，或双方都无法攻击，双方判负。单局 45 分钟未决双方负。本人连续 6 次行动超时或断线满 120 秒判负。胜利个人 +150、公会 +200，失败个人 −45、公会 −40。每日与同一对手仅首场有效胜负计分。交战前退出，胜方不加分。','Matches rotate between Frostbell Keep and Twin Bridge Valley. Rout all 10 enemies or accept resignation. 45s per move; timeouts auto-wait. Both lose if neither can attack or round 30 ends undecided. 45 min undecided: both lose. 6 consecutive timeouts or 120s offline forfeit. Win +150 personal / +200 guild. Loss −45 / −40. First scoring match per pair daily. No winner points before first damage.')}</p>
  <p><b>${L('中央长弩 · L7','Ballista · L7')}</b> · ${L('每张图只有一架。任意棋子站上即可控制，离开或退场即失去控制。弓手在长弩上或与控制长弩的队友上下左右相邻时可用，范围 3–10 格。双方共用 3 发，每轮最多 1 发，换手不补充；普通射程内优先使用随身弓。','One shared ballista at L7 with 3 total shots (max 1 per round). An archer on L7 or orthogonal to an ally holding it can fire 3–10 tiles. Normal bow range takes priority.')}</p>
  <p>${L('剑克斧、斧克枪、枪克剑（威力 +1、命中 +15）。主游戏克制兵器威力 ×3。攻速差 ≥ 4 触发追击。必杀伤害 ×3，盗贼转职刺客必杀伤害 ×5。','Sword > Axe > Lance > Sword (+1 Mt, +15 Hit). Main-game slayer weapons triple Mt (×3). AS lead ≥ 4 doubles. Crits deal ×3, or ×5 for promoted Assassins.')}</p>
  <p>${L('方向 / WASD 移动 · Z / 回车确认 · X / Esc 取消 · Tab 切人 · E 威胁 · 空格待机','Arrows / WASD move · Z / Enter confirm · X / Esc back · Tab cycle · E threat · Space wait')}</p>
  ${button('closeHelp',L('明白了','Got it'),'gold')}`);
  on('closeHelp',dismiss);
}
const baked=new Map();
export function mini(canvas,index,team,side='B',capacity=CAPACITY){
  const map=maps[index];
  if(!map||!canvas)return;
  if(!baked.has(index))baked.set(index,bakeMapTerrainFrames(map)[0]);
  const c=canvas.getContext('2d');canvas.width=map.cols*40;canvas.height=map.rows*40;
  c.imageSmoothingEnabled=false;c.drawImage(baked.get(index),0,0,canvas.width,canvas.height);

  for(const p of map.carts||[])drawCart(c,p,40,null,false,true);
  if(!team)return;
  for(let i=0;i<capacity;i++){
    const p=spawn(side,i,map),x=p.x*40,y=p.y*40;
    c.fillStyle=side==='B'?'#153a79':'#7a1b2e';c.fillRect(x,y,40,40);
    c.strokeStyle='#ffe091';c.lineWidth=2;c.strokeRect(x,y,40,40);
    const u=team.find(item=>item.slot===i);
    const number=()=>{
      c.fillStyle='#111727';c.fillRect(x,y,i===9?25:15,18);
      c.font='bold 16px Arial';c.fillStyle='#ffedbc';c.fillText(String(i+1),x+3,y+15);
    };
    number();
    if(u){
      const classKey=u.nft?.classKey||u.classKey||u.classId;
      const tpl=HERO_TEMPLATES[templateIdForClass(classKey)];
      if(tpl?.mapSprites?.[0]){
        const img=new Image();
        img.onload=()=>{c.drawImage(img,x,y,39,39);number()};
        img.src=tpl.mapSprites[0];
      }
    }
  }
}
export const soundLabel=()=>sound.muted?L('声音关','Muted'):L('声音开','Sound on');
export const speedLabel=fast=>fast?L('快速演出','Quick'):L('完整演出','Full battle');
