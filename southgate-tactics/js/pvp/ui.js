import {getLang,pickText as txt,t} from '../i18n.js?v=20261217a';
import {sound} from '../engine/audio.js?v=20261217a';
import {bakeMapTerrainFrames} from '../render/pixelTiles.js?v=20261217a';
import {maps,spawn} from '../data/pvpMaps.js?v=20261217a';
import {templates as H} from './rules.js?v=20261217a';
import {drawCart} from '../render/cart.js?v=20261217a';

export const $=id=>document.getElementById(id);
export const L=(zh,en)=>getLang()==='zh'?zh:en;
export const sideName=s=>s==='B'?L('蓝方','Blue'):L('红方','Red');
export const cls=u=>u.templateId?.startsWith('kingdom_')&&u.name?txt(u.name):t('class_'+u.classId);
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
  timer=setTimeout(()=>$('flash').textContent='',2500);
}
export async function copy(text){
  try{await navigator.clipboard.writeText(text);flash(L('已复制','Copied'))}
  catch{
    const el=document.createElement('textarea');(modal.open?modal:document.body).append(el);
    el.value=text;el.select();const ok=document.execCommand('copy');el.remove();
    flash(ok?L('已复制','Copied'):L('请手动复制','Copy manually'));
  }
}
export function help(){
  show(`<h2>${L('演武规则','Arena rules')}</h2><p>${L('选择棋子，点蓝格落位或点原地行动。选攻击后点红框敌人，可直接点武器行或按上下键比较，确认交战才生效。背包可切换本职业武器，各自记录耐久。攻击或待机后换装生效，撤回落位可还原。','Choose a unit and a destination, or Stay here. Attack a highlighted enemy. Compare weapons by clicking a row or using ↑ ↓ before confirming. Each weapon has its own durability. Switching is free. Attack or wait to commit, or reposition to undo.')}</p>
  <p><b>${L('双图全歼','Rout')}</b> · ${L('全歼对手或对方投降即胜。双方行动完毕后交换先手。每步 45 秒，超时首名可用角色原地待机。双方都无法攻击，或首次造成伤害后连续 5 整轮无人受伤，判为平局。','Defeat all rivals or accept their resignation. Initiative switches each round. After 45 seconds the first ready unit waits. Draw if both teams run out of attacks or five full rounds pass without further damage after first blood.')}</p>
  <p><b>${L('霜钟堡','Frostbell Keep')}</b> · ${L('城门连接两侧营地，薄冰移动消耗 1，回避 −10。废塔不可穿越。','The gate connects both camps. Ice costs 1 move and reduces avoid by 10. Towers are impassable.')}</p>
  <p><b>${L('双桥河谷','Twin Bridge Valley')}</b> · ${L('北侧山道可绕过前桥，中央长弩在 L7，南侧浅滩消耗 2 点移动力，重甲消耗 3 点。','Bypass the front bridge on the northern ridge. The ballista is at L7. Crossing shallows costs 2 move, or 3 for armor.')}</p>
  <p><b>${L('中央长弩 · L7','Ballista · L7')}</b> · ${L('每张图只有一架。任意棋子站上即可控制，离开或退场即失去控制。弓手在长弩上或与控制长弩的队友上下左右相邻时可用。距离从 L7 起算，范围 3–10 格。双方共用 3 发，每轮最多 1 发，未命中也消耗，换手不补充。普通射程内优先用随身弓。长弩单次攻击，无追击、反击和必杀，不消耗随身弓。','One per map. A unit holds it until it leaves or falls. An archer on L7 or next to an ally holding it can fire 3–10 tiles from L7. Both teams share 3 shots, one per round. Misses count. Changing control does not reload it. Normal bow range takes priority. Single shot with no follow-up, counter, crit or bow wear.')}</p>
  <p>${L('剑克斧、斧克枪、枪克剑。优势方威力 +1、命中 +15。特效武器对指定职业威力翻倍。攻速差至少 4 触发追击，必杀伤害三倍。','Sword beats axe, axe beats lance, lance beats sword (+1 power, +15 hit). Effective weapons double might. A speed lead of 4 grants a follow-up. Crit damage is tripled.')}</p>
  <p>${L('方向 / WASD 移动 · Z / 回车确认 · X / Esc 取消 · Tab 切人 · E 威胁 · 空格待机','Arrows / WASD move · Z / Enter confirm · X / Esc back · Tab cycle · E threat · Space wait')}</p>${button('closeHelp',L('明白了','Got it'),'gold')}`);
  on('closeHelp',dismiss);
}
const baked=new Map();
export function mini(canvas,index,team,side,capacity=8){
  const map=maps[index];
  if(!baked.has(index))baked.set(index,bakeMapTerrainFrames(map)[0]);
  const c=canvas.getContext('2d');canvas.width=map.cols*40;canvas.height=map.rows*40;
  c.imageSmoothingEnabled=false;c.drawImage(baked.get(index),0,0,canvas.width,canvas.height);

  for(const p of map.carts||[])drawCart(c,p,40,null,false,true);
  if(!team)return;
  for(let i=0;i<capacity;i++){
    const p=spawn(side,i,map),x=p.x*40,y=p.y*40;
    c.fillStyle=side==='B'?'#153a79':'#7a1b2e';c.fillRect(x,y,40,40);
    c.strokeStyle='#ffe091';c.lineWidth=2;c.strokeRect(x,y,40,40);
    const u=team.find(u=>u.slot===i);
    const number=()=>{
      c.fillStyle='#111727';c.fillRect(x,y,i===9?25:15,18);
      c.font='bold 16px Arial';c.fillStyle='#ffedbc';c.fillText(String(i+1),x+3,y+15);
    };
    number();
    if(u){
      const img=new Image();img.onload=()=>{c.drawImage(img,x,y,39,39);number()};img.src=H[u.hero].mapSprites[0];
    }
  }
}
export const soundLabel=()=>sound.muted?L('声音关','Muted'):L('声音开','Sound on');
export const speedLabel=fast=>fast?L('快速演出','Quick'):L('完整演出','Full battle');
