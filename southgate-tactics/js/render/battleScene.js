import {drawSideCart} from './cart.js?v=20261223s';
import {pickText,t} from '../i18n.js?v=light1';
import {sound} from '../engine/audio.js?v=20261223s';
import {poses} from '../../assets/motion/poses.js?v=20261223s';
import {plan,actor,reaction,ease} from './duelMotion.js?v=light1';
import {atmosphere,ground,dust,trails,impact,captions} from './duelFx.js?v=light1';

const images=new Map();
function load(src){
  if(!src)return Promise.resolve(null);
  if(!images.has(src)){
    const img=new Image();
    img.src=src;
    images.set(src,img.decode().then(()=>img).catch(()=>{images.delete(src);return null}));
  }
  return images.get(src);
}
const atlas='../assets/ui/duel-landscapes.webp';
function motionKey(unit){
  const cls=unit.battleSpriteClass||unit.classId;
  const key=unit.battleSpriteSrc?.split('/').pop().replace(/^stand-|-[lr]\.png$/g,'')||cls;
  return poses[key]?key:cls;
}
const motionSheet=key=>key==='priest'?Promise.resolve(null):load('assets/motion/'+key+'.webp');
async function fighter(unit,stats){
  const cls=unit.battleSpriteClass||unit.classId,dir=unit.faction==='player'?-1:1;
  const key=motionKey(unit),pack=poses[key];
  const img=await motionSheet(key);
  const fallback=img?null:await load(unit.battleSpriteSrc||'../assets/units/stand-'+cls+'-r.webp');
  const prefix=dir===1?'left':'right';
  return {unit,cls,stats,dir,home:416-dir*202,cart:unit.weapon?.id==='arena_cart',hp:unit.hp,maxHp:unit.maxHp,img,fallback,...pack,
    bar:document.getElementById('bs-'+prefix+'-hp-bar'),num:document.getElementById('bs-'+prefix+'-hp-num')};
}
function drawUnit(g,f,p,Y,ghost=false,released=false){
  if(p.alpha<.01)return;
  const [sx,sy,w,h,ax]=f.frames?.[p.i]||[];
  g.save();g.globalAlpha=p.alpha;g.translate(Math.round(p.x),Math.round(Y+p.y));
  g.scale(f.dir,1);g.rotate(p.tilt);
  if(p.flash)g.filter='brightness(2.1) saturate(.69)';
  if(!p.flash&&f.unit.side==='R')g.filter='hue-rotate(-17deg) saturate(1.11)';
  if(f.img)g.drawImage(f.img,sx,sy,w,h,-ax,-h,w,h);
  else if(f.fallback)g.drawImage(f.fallback,-130,-258,260,260);
  g.restore();
  if(f.cart&&!ghost){
    g.save();g.globalAlpha=p.alpha;
    drawSideCart(g,f.home+f.dir*68,Y,f.dir,f.unit.side,released);
    g.restore();
  }
}
function paint(g,s,m,t){
  const {e,k,c,a,b,hit,release,wind,dir}=m;
  const {scene,Y,seed,bg,clock}=s,h=t-hit;
  const p=actor(m,t),q=reaction(m,t);
  const charge=ease(t/wind)*(1-ease((t-release)/315));
  const kick=e.hit&&h>=0?(1-ease(h/(c?310:172)))*(e.noDamage?.21:c?1:.47):0;
  const zoom=1+(c?.093:.043)*charge+.046*kick;
  const center=416+dir*136*ease((t-wind)/(hit-wind));
  const shake=kick*Math.sin(1.5+h*.133);
  g.save();g.imageSmoothingEnabled=false;
  g.translate(center+dir*shake*8,270+(m.heavy?8:4)*kick*Math.sin(h*.17));
  g.scale(zoom,zoom);g.translate(-center,-270);
  if(bg&&s.atlas)g.drawImage(bg,scene%2*836+2,Math.floor(scene/2)*470+2,832,466,0,0,832,468);
  else if(bg)g.drawImage(bg,0,0,832,468);
  else{g.fillStyle='#293244';g.fillRect(0,0,832,468)}
  atmosphere(g,scene,clock+t,seed,(c?.51:.1)*charge);
  ground(g,b,q,Y,scene);ground(g,a,p,Y,scene);
  if(!m.shot){
    dust(g,a.home,Y,(t-wind)/320,dir,seed,scene>1);
    dust(g,a.home,Y,(t-m.back-86)/265,-dir,seed,scene>1);
  }
  if(e.hit)dust(g,b.home,Y,(t-release)/360,-dir,seed+8,scene>1);
  if(!m.shot&&t>wind&&t<release+197){
    for(let j=c?4:2;j>0;j--){
      const prev=actor(m,t-j*24);
      if(Math.abs(prev.x-p.x)<9)continue;
      prev.alpha=(c?.34:.22)/j;drawUnit(g,a,prev,Y,true);
    }
  }
  drawUnit(g,b,q,Y);
  drawUnit(g,a,p,Y,false,t>=wind);
  if(k==='priest'){
    const d=Math.min(1,Math.max(0,(t-wind)/(hit-wind)));
    const x=a.home+dir*62,y=Y-146,tx=b.home+(e.hit?0:dir*104);
    g.save(); g.globalAlpha=charge;g.globalCompositeOperation='lighter';
    g.strokeStyle='#ffce57';g.fillStyle='#fff8b4';g.shadowColor='#ffd05a';g.shadowBlur=15;
    g.translate(x,y);g.rotate(t*.004*dir);
    for(let j=0;j<8;j++){g.rotate(Math.PI/4);g.fillRect(20,0,11,2)}
    g.beginPath();g.arc(0,0,24,0,Math.PI*2);g.stroke();g.rotate(-t*.004*dir);
    if(t>=wind){
      const l=(tx-x)*d;
      g.lineWidth=c?12:5;g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();
      g.fillRect(l-3,-29,6,58);g.fillRect(l-17,-8,34,5);
    }
    g.restore();
  }else trails(g,m,t,p,Y,seed);
  impact(g,m,t,Y,seed);
  g.restore();
  if(c&&h>=0&&h<66&&e.hit){
    g.fillStyle='rgba(255,244,210,'+.42*(1-h/66)+')';g.fillRect(0,0,832,468);
  }
  captions(g,m,t);
}
function tick(m,prev,t){
  const {e,a,b,c,shot,wind,hit,release}=m;
  const at=n=>prev<n&&t>=n;
  if(c&&at(0))sound.playSfx('critGlint',.57);
  if(shot&&at(31))sound.playSfx(m.k==='priest'?'critGlint':'bowDraw',.48);
  if(!shot&&at(wind))sound.playStepForMoveType(a.unit.moveType);
  if(at(shot?wind:hit-93))sound.playSwingForWeapon(e.weaponType);
  if(at(hit)){
    if(e.hit){
      sound.playHitForWeapon(e.weaponType,c,e.noDamage);
      if(!e.noDamage&&(m.heavy||a.cart||c))sound.playSfx('hitHeavy',c?.43:.29);
    }else sound.playSfx('miss',.58);
  }
  if(e.hit&&t>=hit){
    const hp=Math.round(e.targetHpBefore-e.actualDamage*ease((t-hit-38)/232));
    if(hp!==b.hp){
      b.hp=hp;
      b.num.textContent=hp+' / '+b.maxHp;
      b.bar.style.width=(100*hp/b.maxHp)+'%';
    }
  }
  if(e.targetDefeated&&at(release+156))sound.playSfx('koFall',.58);
}
export class BattleScenePlayer {
  constructor(overlayEl,canvasEl){
    this.overlay=overlayEl;this.canvas=canvasEl;
    canvasEl.width=832;canvasEl.height=468;
    this.ctx=canvasEl.getContext('2d');
    this.running=false;this.fastForward=false;
    this.skip=()=>{if(this.running)this.fastForward=true};
    overlayEl.addEventListener('click',this.skip);
  }
  // Decode only the current roster. play() reuses these promises, even on a fast first attack.
  preload(units){
    load(atlas);
    for(const key of new Set(units.map(motionKey)))motionSheet(key);
  }
  async play({attacker,defender,result,bgUrl,seed=43127,landscape=0}){
    if(this.running||document.hidden||!result.events.length)return;
    this.running=true;this.fastForward=false;
    const hidden=()=>{if(document.hidden){this.skip();this.cancel?.()}};
    document.addEventListener('visibilitychange',hidden);
    try{
      const [A,B,art]=await Promise.all([fighter(attacker,result.forecast.attacker),fighter(defender,result.forecast.defender),load(atlas)]);
      const state={left:A.dir===1?A:B,right:A.dir===1?B:A,scene:landscape,Y:landscape===3?389:394,
        bg:art||await load(bgUrl),atlas:!!art,clock:0,seed};
      if(this.fastForward)return;
      this.overlay.dataset.landscape=String(landscape);
      this._updateDomHud(state);
      this.overlay.classList.remove('hidden');
      for(const ev of result.events){
        if(this.fastForward)break;
        const m=ev.side==='attacker'?plan(A,B,ev):plan(B,A,ev);
        const lead=state.clock?56:158;
        this.overlay.dataset.acting=m.dir===1?'left':'right';
        await new Promise((done,fail)=>{
          let start,prior=-lead-1,frame;
          this.cancel=()=>{cancelAnimationFrame(frame);done()};
          const draw=now=>{
            if(this.fastForward)return done();
            try{
              start??=now;
              const time=Math.min(m.end,now-start-lead);
              // Always present contact even when a device misses a refresh.
              const t=prior<m.hit&&time>=m.hit?m.hit:time;
              tick(m,prior,t);
              paint(this.ctx,state,m,t);
              prior=t;
              if(t>=m.end)done();else frame=requestAnimationFrame(draw);
            }catch(error){fail(error)}
          };
          frame=requestAnimationFrame(draw);
        });
        this.cancel=null;
        state.clock+=m.end+56;
      }
    }finally{
      document.removeEventListener('visibilitychange',hidden);
      this.running=false;this.cancel=null;this.overlay.classList.add('hidden');
    }
  }
  _updateDomHud(state) {
    const setSide = (prefix, side) => {
      const nameEl = document.getElementById(`bs-${prefix}-name`);
      const wepEl = document.getElementById(`bs-${prefix}-weapon`);
      const statsEl = document.getElementById(`bs-${prefix}-stats`);
      const hpNumEl = document.getElementById(`bs-${prefix}-hp-num`);
      const hpBarEl = document.getElementById(`bs-${prefix}-hp-bar`);

      if (nameEl && (!side.unit.side || nameEl.dataset.unit !== side.unit.id || !nameEl.textContent.includes(pickText(side.unit.name)))) {
        nameEl.dataset.unit=side.unit.side ? side.unit.id : "";
        nameEl.textContent = pickText(side.unit.name);
        if(side.unit.portrait){
          const face=document.createElement('img');
          face.src=side.unit.portrait;face.className='cutFace '+side.unit.side;
          nameEl.prepend(face);
        }
      }
      if (wepEl) {
        const tri = side.stats.triangle?.advantage || 0;
        const triHtml = tri > 0
          ? '<span class="tri-up">▲</span>'
          : tri < 0
            ? '<span class="tri-down">▼</span>'
            : '';
        wepEl.innerHTML = `${pickText(side.unit.weapon?.name)} ${triHtml}`;
      }
      if (statsEl) {
        if (!side.stats.canAttack) {
          statsEl.innerHTML = `<span>${t('hitLabel')} --</span><span>${t('dmgLabel')} --</span><span>${t('critLabel')} --</span>`;
        } else {
          statsEl.innerHTML = `
            <span>${t('hitLabel')} <b>${side.stats.hit}</b></span>
            <span>${t('dmgLabel')} <b>${side.stats.dmg}</b></span>
            <span>${t('critLabel')} <b>${side.stats.crit}</b></span>
          `;
        }
      }
      if (hpNumEl) hpNumEl.textContent = `${side.hp} / ${side.maxHp}`;
      if (hpBarEl) {
        const pct = Math.max(0, Math.min(100, (side.hp / side.maxHp) * 100));
        hpBarEl.style.width = `${pct}%`;
      }
    };

    setSide('left', state.left);
    setSide('right', state.right);
  }
}
