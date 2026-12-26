import {drawActionCel} from './duelCels.js?v=flow1';
import {drawSideCart} from './cart.js?v=20261223s';
import {pickText,t} from '../i18n.js?v=20261223s';
import {sound} from '../engine/audio.js?v=20261223s';
import {poses} from '../../assets/motion/poses.js?v=20261223s';
import {DuelMix} from './duelAudio.js?v=flow1';
import {plan,actor,reaction,ease} from './duelMotion.js?v=flow1';
import {atmosphere,ground,dust,windup,trails,impact,captions} from './duelFx.js?v=flow1';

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
  if(unit.still)return null;
  const cls=unit.battleSpriteClass||unit.classId;
  const key=unit.battleSpriteSrc?.split('/').pop().replace(/^stand-|-[lr]\.png$/g,'')||cls;
  return poses[key]?key:cls;
}
const motionSheet=(key,root)=>!poses[key]?Promise.resolve(null):load(root+'assets/motion/'+key+'.webp');
async function fighter(unit,stats,options){
  const cls=unit.battleSpriteClass||unit.classId,dir=unit.facing||(unit.faction==='player'?-1:1);
  const key=motionKey(unit),pack=poses[key];
  const img=await motionSheet(key,options.root);
  const fallback=img?null:await load(unit.battleSpriteSrc||options.root+'../assets/units/stand-'+cls+'-r.webp');
  const extra=unit.extraFrames?await Promise.all(unit.extraFrames.map(load)):null;
  const prefix=dir===1?'left':'right';
  return {unit,cls,stats,dir,staticArt:!!unit.still,extra,onHp:options.onHp,home:416-dir*202,cart:unit.weapon?.id==='arena_cart',hp:unit.hp,maxHp:unit.maxHp,img,fallback,...pack,
    bar:document.getElementById('bs-'+prefix+'-hp-bar'),num:document.getElementById('bs-'+prefix+'-hp-num')};
}
function drawUnit(g,f,p,Y,ghost=false,released=false,m=null,t=0){
  if(p.alpha<.01)return;
  const [sx,sy,w,h,ax]=f.frames?.[p.i]||[];
  g.save();g.globalAlpha=p.alpha;g.translate(Math.round(p.x),Math.round(Y+p.y));
  g.scale(f.dir,1);g.rotate(p.tilt);
  if(p.flash)g.filter='brightness(2.1) saturate(.69)';
  if(p.ghostTint)g.globalCompositeOperation='lighter';
  if(f.img){if(!drawActionCel(g,f,p,m,t))g.drawImage(f.img,sx,sy,w,h,-ax,-h,w,h);}
  else if(f.fallback)g.drawImage(f.extra?.[p.i]||f.fallback,-130,-258,260,260);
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
  if(a.extra&&t>0&&t<m.end-112)p.i=t<wind*.38?0:t<hit-55?1:t<release+144?c?3:2:1;
  const charge=ease(t/wind)*(1-ease((t-release)/303));
  const kick=e.hit&&h>=0?(1-ease(h/(c?310:172)))*(e.noDamage?.21:c?1:.47):0;
  const zoom=1+(c?.098:.036)*charge+.042*kick;
  const center=416+dir*charge*(-112+272*ease((t-wind)/(hit-wind)));
  const shake=kick*Math.sin(1.5+h*.133);
  g.save();g.imageSmoothingEnabled=false;
  g.translate(center+dir*shake*8,270+(m.heavy?8:4)*kick*Math.sin(h*.17));
  g.scale(zoom,zoom);g.translate(-center,-270);
  if(bg&&s.atlas)g.drawImage(bg,scene%2*836+2,Math.floor(scene/2)*470+2,832,466,0,0,832,468);
  else if(bg)g.drawImage(bg,0,0,832,468);
  else{g.fillStyle='#293244';g.fillRect(0,0,832,468)}
  atmosphere(g,scene,clock+t,seed,(c?.57:.12)*charge);
  windup(g,m,t,p,Y,seed);
  ground(g,b,q,Y,scene);ground(g,a,p,Y,scene);
  if(!m.shot&&!e.broke){
    dust(g,a.home,Y,(t-wind)/320,dir,seed,scene>1);
    dust(g,a.home,Y,(t-m.end+121)/241,-dir,seed,scene>1);
    if(c&&k==='armor')dust(g,a.home+dir*42,Y,(t-wind*.78)/279,dir,seed,scene>1);
  }
  if(e.hit)dust(g,b.home,Y,(t-release)/360,-dir,seed+8,scene>1);
  if(!e.broke&&!m.shot&&t>wind&&(t<hit+83||m.blink&&t<release+205)){
    for(let j=c?4:2;j>0;j--){
      const prev=actor(m,t-j*24);
      if(Math.abs(prev.x-p.x)<9)continue;
      prev.ghostTint=c;prev.alpha*=(c?.31:.15)/j;drawUnit(g,a,prev,Y,true,false,m,t-j*24);
    }
  }
  if(c&&h>=0&&h<34){g.fillStyle='#08081bd4';g.fillRect(0,0,832,468)}
  drawUnit(g,b,q,Y);
  drawUnit(g,a,p,Y,false,t>=wind,m,t);
  if(e.broke){ /* The event consumes a turn without swinging. */ }else if(k==='priest'){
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
  if(c&&h>=34&&h<87&&e.hit){
    g.fillStyle='rgba(255,244,210,'+.32*(1-(h-34)/53)+')';g.fillRect(0,0,832,468);
  }
  captions(g,m,t);
}
function tick(m,prev,t,mix){
  const {e,b,hit}=m;
  mix.tick(m,prev,t);
  if(e.hit&&t>=hit){
    const hp=Math.max(0,Math.round(e.targetHpBefore-e.actualDamage*ease((t-hit-24)/214)));
    if(hp!==b.hp){
      b.hp=hp;
      b.onHp?.(b.dir,hp,b.maxHp);
      if(b.num)b.num.textContent=hp+' / '+b.maxHp;
      if(b.bar)b.bar.style.width=(100*hp/b.maxHp)+'%';
    }
  }

}
export class BattleScenePlayer {
  static prepare(keys,root=''){
    load(root+atlas);
    for(const k of keys)motionSheet(k,root);
    new DuelMix(sound,root).warm(keys);
  }
  constructor(overlayEl,canvasEl,options={}){
    this.options={root:'',speed:1,...options};
    this.mix=new DuelMix(sound,this.options.root,options.muted);
    this.overlay=overlayEl;this.canvas=canvasEl;
    canvasEl.width=832;canvasEl.height=468;
    this.ctx=canvasEl.getContext('2d');
    this.running=false;this.fastForward=false;
    this.skip=()=>{if(this.running){this.fastForward=true;this.mix.stop();this.cancel?.()}};
    overlayEl.addEventListener('click',this.skip);
  }
  // Decode only the current roster. play() reuses these promises, even on a fast first attack.
  preload(units){
    load(this.options.root+atlas);
    this.mix.warm(units.map(u=>u.battleSpriteClass||u.classId));
    for(const key of new Set(units.map(motionKey)))motionSheet(key,this.options.root);
  }
  async play({attacker,defender,result,bgUrl,seed=43127,landscape=0}){
    if(this.running||document.hidden||!result.events.length)return;
    this.running=true;this.fastForward=false;
    const hidden=()=>{if(document.hidden)this.skip()};
    document.addEventListener('visibilitychange',hidden);
    try{
      const opt=this.options;
      const warmed=this.mix.warm([attacker,defender].map(u=>u.battleSpriteClass||u.classId));
      const [A,B,art]=await Promise.all([fighter(attacker,result.forecast.attacker,opt),fighter(defender,result.forecast.defender,opt),load(opt.root+atlas),
        Promise.race([warmed,new Promise(resolve=>setTimeout(resolve,155))])]);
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
          let last,prior=-lead-1,frame;
          this.cancel=()=>{cancelAnimationFrame(frame);done()};
          const draw=now=>{
            if(this.fastForward)return done();
            try{
              // Advance by actual refresh intervals. Keep the impact hold even
              // when a slower device has to skip an intermediate drawing.
              const delta=last==null?1:Math.max(0,Math.min(46,(now-last)*this.options.speed));
              last=now;
              const projected=Math.min(m.end,prior+delta);
              const t=prior<m.hit&&projected>=m.hit?m.hit:projected;
              tick(m,prior,t,this.mix);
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
      if(this.fastForward)this.mix.stop();
      this.running=false;this.cancel=null;
      if(!this.options.persistent)this.overlay.classList.add('hidden');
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
        wepEl.textContent=pickText(side.unit.weapon?.name);
        if(triHtml)wepEl.insertAdjacentHTML('beforeend',triHtml);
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
  // Compact map playback uses the same contact mixer and never alters combat data.
  async quick(renderer,attacker,target,event,onContact){
    if(document.hidden||!attacker||!target){onContact();return}
    const k=attacker.battleSpriteClass||attacker.classId;
    const ready=this.mix.warm([k]);
    if(ready)await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,70))]);
    const map=renderer.unitAnimOverrides,keepA=map.get(attacker.id),keepB=map.get(target.id);
    const dx=target.x-attacker.x,dy=target.y-attacker.y,len=Math.hypot(dx,dy)||1;
    const x=dx/len,y=dy/len,shot=k==='priest'||k==='archer';
    const impact=shot?104:115,hold=!event.hit?0:event.crit?84:40,total=impact+hold+139;
    const offset=(u,d,h)=>map.set(u.id,{x:u.x,y:u.y,offsetX:x*d,offsetY:y*d-h});
    const reset=(u,v)=>v?map.set(u.id,v):map.delete(u.id);
    if(k!=='priest')this.mix.play(k==='archer'?'bow-shoot':'@'+k+'-attack',.44,1.21,-x*.16);
    let hit=false;
    try{
      await new Promise((resolve,reject)=>{
        const start=performance.now();
        
        const draw=()=>{
          try{
            const t=document.hidden?total:Math.min(total,performance.now()-start);
            const reach=ease(t/impact)-ease((t-impact-hold)/139);
            offset(attacker,(shot?-5:17)*reach,shot?0:4*Math.sin(reach*Math.PI));
            if(!hit&&t>=impact){
              hit=true;onContact();
              if(!document.hidden){
                if(event.hit)this.mix.contact(k,x*.22,event.crit,event.noDamage,event.isFollowUp);
                else this.mix.play('miss',.31,.8,x*.22,0,.05,.19,2900);
              }
            }
            const recoil=Math.max(0,t-impact);
            offset(target,event.hit?Math.sin(recoil*.18)*6*(1-ease(recoil/133)):12*reach,0);
            if(t>=total)resolve();else setTimeout(draw,15);
          }catch(error){reject(error)}
        };
        draw();
      });
    }finally{reset(attacker,keepA);reset(target,keepB)}
  }
  async still({attacker,defender,result,landscape=0},valid){
    const opt=this.options;
    const [a,b,bg]=await Promise.all([fighter(attacker,{},opt),fighter(defender,{},opt),load(opt.root+atlas)]);
    if(this.running||!valid())return;
    const m=plan(a,b,result.events[0]);
    paint(this.ctx,{scene:landscape,Y:landscape===3?389:394,bg,atlas:true,clock:0,seed:43127},m,0);
  }
}
