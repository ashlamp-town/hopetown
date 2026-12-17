// Independent local demonstration, never writes to room or campaign state.
import {BattleScenePlayer} from '../render/battleScene.js?v=20261217a';
import {sound} from '../engine/audio.js?v=20261217a';
import {setLang,getLang,pickText} from '../i18n.js?v=20261217a';
import {draft,game,equip,weapons,roster} from './rules.js?v=20261217a';
import {operator} from './siege.js?v=20261217a';
import {resolveCombat} from '../../lib/combat.js?v=20261217a';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
setLang(query.get('lang'));
const zh=getLang()==='zh',L=(a,b)=>zh?a:b;
document.documentElement.lang=zh?'zh-CN':'en';
document.title=L('希望镇 · 演出鉴赏','Hope Town · Showcase');
const duel=new BattleScenePlayer($('battle-overlay'),$('battle-canvas'));
sound.setMuted(localStorage.getItem('ht-muted')==='1');
const {units}=game({map:3,size:10,level:20},{B:draft(10),R:draft(10)},0);
const titles=L(['剑士','弓手','重甲','骑士','盗贼','战士'],['Sword','Archer','Guard','Knight','Thief','Fighter']);
const places=L(['晴川石桥','秋林古道','霜钟暮城','极光冰湖'],['Highbridge','Amber Road','Frostbell','Aurora Lake']);
const style=document.createElement('style');
style.textContent=`
 #gallery{width:min(1030px,100%);margin:4vh auto 0;padding-bottom:25px}
 #gallery h1{font:700 clamp(24px,4vw,40px) Georgia,"Microsoft YaHei",serif;color:#ffe6ae;letter-spacing:.08em;margin:0 0 9px}
 #gallery p{color:#bccde0;line-height:1.6;margin:0 0 22px}
 #gallery h2{font-size:14px;color:#f5d9a1;margin:21px 0 10px;letter-spacing:.08em}
 #scenes,#actors{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
 #actors{grid-template-columns:repeat(5,minmax(0,1fr))}
 #gallery button{border-radius:4px;border:1px solid #49546a;background:#152238;color:#dce7f9;padding:9px;cursor:pointer;font-weight:700}
 #gallery button[aria-pressed=true],#gallery button:hover{border-color:#ffda83;box-shadow:inset 0 0 0 1px #ffda83;color:#ffdc8e;background-color:#27354d}
 #gallery #scenes button{background-size:200% 200%;aspect-ratio:1.76;display:flex;align-items:end;justify-content:center;padding:0;overflow:hidden}
 #scenes span{background:linear-gradient(transparent,#020b1df5);padding:30px 5px 10px;width:100%;text-shadow:0 1px 4px black}
 #actors button{display:flex;align-items:center;gap:10px;text-align:left}
 #actors img{height:49px;width:49px;object-fit:cover;border-radius:3px;background:#0c192e}
 #examples{display:flex;gap:9px;flex-wrap:wrap;margin:24px 0 0}
 #examples button{flex:auto;min-height:46px}
 #gallery #crit{background:linear-gradient(#ffdf9a,#dc9c44);color:#261605;border-color:#f6cd75}
 @media(max-width:760px){#actors{grid-template-columns:repeat(3,minmax(0,1fr))}#scenes{grid-template-columns:repeat(2,minmax(0,1fr))}#actors button{flex-direction:column;font-size:12px;gap:4px}#gallery{margin-top:10px}}
`;
document.head.append(style);
$('nav').innerHTML=`<button id="arena">‹ ${L('返回演武','Arena')}</button><div class="row"><button id="mute"></button><button id="lang">${L('EN','中文')}</button></div>`;
$('arena').onclick=()=>location.href='arena.html?lang='+getLang();
$('lang').onclick=()=>location.href='arena.html?demo=1&lang='+L('en','zh');
const mute=()=>{$('mute').textContent=sound.muted?L('开启声音','Sound on'):L('静音','Mute')};
$('mute').onclick=()=>{sound.toggleMute();mute()};mute();
const examples={normal:L('普通攻击','Attack'),crit:L('必杀','Critical'),evade:L('闪避','Dodge'),block:L('格挡','Block'),chain:L('反击与追击','Exchange'),cart:L('中央长弩','Ballista'),all:L('六职业连播','Play all six')};
$('page').innerHTML=`<section id="gallery"><h1>${L('演出鉴赏','Battle showcase')}</h1>
 <p>${L('选一处战场和一名出战者，点击下方动作播放。演示使用指定结果，点击画面或按 Esc 结束。','Choose a setting and fighter, then play a staged exchange. Click or press Esc to stop.')}</p>
 <div id="scenes">${places.map((v,i)=>`<button style="background-image:url(assets/ui/duel-landscapes.png);background-position:${i%2*100}% ${i>1?100:0}%"><span>${v}</span></button>`).join('')}</div>
 <h2>${L('出战者','Fighter')}</h2><div id="actors">${units.slice(0,10).map((u,i)=>`<button><img src="${u.portrait}" alt="">${titles[i]||pickText(u.name)}</button>`).join('')}</div>
 <div id="examples">${Object.entries(examples).map(([k,v])=>`<button id="${k}">${v}</button>`).join('')}</div></section>`;
let actor=0,scene=0;
function choices(id,select){
 const list=Array.from($(id).children);
 list.forEach((button,i)=>button.onclick=()=>{
   list.forEach(b=>b.setAttribute('aria-pressed',b===button));
   select(i);
 });
 list[0].click();
}
choices('actors',i=>actor=i);choices('scenes',i=>scene=i);
function example(i,mode,landscape){
 const cart=mode==='cart',critical=mode==='crit',chain=mode==='chain';
 if(cart)i=units[i].classId==='archer'?i:1;
 let a=units[i],b=units[10+[5,8,3,0,7,2,9,4,3,0][i]];
 if(critical)a=equip(a,weapons(roster()[i]).find(w=>w.startsWith('killer_'))||a.weapon.id);
 if(cart)a=operator(a,{x:11,y:6});
 const distance=cart?6:a.classId==='archer'?2:1;
 if(chain)b=units[distance===2?16:15];
 // Restrict presentation-only overrides to a fresh copy of the sample actors.
 a={...a,traitBonus:{...a.traitBonus,critBonus:critical?100:-100}};
 b={...b,traitBonus:{...b.traitBonus,critBonus:-100}};
 if(chain){
   a.stats={...a.stats,spd:28,def:12};
   b.stats={...b.stats,spd:8,def:10};
   a.hp=a.maxHp=b.hp=b.maxHp=56;
 }
 const result=resolveCombat(a,b,{},{},distance,{rng:()=>0});
 if(!chain){
   const e=result.events[0],hit=mode!=='evade',noDamage=mode==='block';
   const dmg=hit&&!noDamage?Math.max(1,e.damage):0;
   Object.assign(e,{hit,crit:critical,noDamage,damage:dmg,actualDamage:Math.min(b.hp,dmg),targetHpAfter:Math.max(0,b.hp-dmg),targetDefeated:dmg>=b.hp});
   result.events=[e];
   if(noDamage)result.forecast.attacker.dmg=0;
 }
 return {attacker:a,defender:b,result,landscape,seed:7129+37*i};
}
for(const mode of Object.keys(examples))$(mode).onclick=async()=>{
 if(duel.running)return;
 sound.unlock();
 if(mode!=='all')return duel.play(example(actor,mode,scene));
 for(let i=0;i<6;i++){
   await duel.play(example(i,'crit',(i+scene)%4));
   if(duel.fastForward||document.hidden)break;
 }
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')duel.skip()});
