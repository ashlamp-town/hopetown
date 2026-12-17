import {targets as legalTargets,addThreat,forShot,gap as dist,holder} from './siege.js?v=20261217a';
import {maps} from '../data/pvpMaps.js?v=20261217a';
import {computeMoveAndAttackRange,manhattan,tileKey,DIRS} from '../engine/grid.js?v=20261217a';
import {getMoveCost} from '../data/terrains.js?v=20261217a';
import {alive,free,terrain,preview,other,loadout} from './rules.js?v=20261217a';

// Rank whole activations, not the first available soldier. No access to future rolls.
const distance=(a,b)=>manhattan(a.x,a.y,b.x,b.y);
function threat(m,v){
  if(!m.canAttack)return 0;
  const h=m.hit/100;
  const expected=(h<.5?2*h*h:1-2*(1-h)**2)*m.dmg*m.hitsCount*(1+m.crit*.02);
  return Math.min(expected,v.hp)*42/v.maxHp+(expected>=v.hp?37:0);
}
export function choose(g){
  const side=g.turn,foe=other(side),map=maps[g.cfg.map];
  const enemies=alive(g,foe),allies=alive(g,side);
  const incoming=enemies.filter(v=>!v.acted).map(v=>addThreat(g,v,computeMoveAndAttackRange(v,map,g.units)));
  // Find a route around the river, including in the last-unit endgame.
  const costs=new Map();
  function routes(type){
    if(costs.has(type))return costs.get(type);
    const steps=new Map(),queue=enemies.slice();
    for(const v of enemies)steps.set(tileKey(v.x,v.y),0);
    for(const p of queue){
      const cost=steps.get(tileKey(p.x,p.y))+(getMoveCost(map.tiles[p.y][p.x],type)??1);
      for(const {dx,dy} of DIRS){
        const x=p.x+dx,y=p.y+dy,t=map.tiles[y]?.[x],key=tileKey(x,y);
        if(!t||!getMoveCost(t,type)||cost>=(steps.get(key)??Infinity))continue;
        steps.set(key,cost);queue.push({x,y});
      }
    }
    costs.set(type,steps);return steps;
  }
  const urgent=g.round>=5||enemies.length<=2;
  const singleRider=allies.filter(a=>a.classId==='cavalier').length===1;
  const bows=allies.filter(a=>a.classId==='archer');
  let best=-Infinity,move;
  for(const u of free(g,side)){
    const steps=routes(u.moveType);
    const options=loadout(u).filter(w=>w.uses>0).map(weapon=>({...u,weapon}));
    if(!options.length)options.push(u);
    const {reachable}=computeMoveAndAttackRange(u,map,g.units);
    for(const p of reachable.values()){
      if(!p.canStop)continue;
      const tile=terrain(map,p);
      const gap=steps.get(tileKey(p.x,p.y))??Math.min(...enemies.map(v=>dist(p,v)));
      const aid=allies.filter(v=>v!==u&&distance(p,v)<=2).length;
      const attacks=incoming.filter(r=>r.attackable.has(tileKey(p.x,p.y)));
      let base=-gap*(urgent?11:4)+tile.def*1.6+tile.avo*.13+aid*1.6-
        (urgent?0:attacks.length)*(u.hp<u.maxHp*.45?9:4);
      // With one rider, keep infantry in reach of the central crossing.
      if(!map.winter&&g.round===1&&Math.abs(u.y-6)<=1&&singleRider&&!['archer','cavalier'].includes(u.classId)){
        const nearBank=side==='B'?6:map.cols-7;
        const crossing=Math.abs(p.x-nearBank)+Math.min(Math.abs(p.y-5),Math.abs(p.y-7)+1);
        base+=Math.max(0,24-6*crossing);
      }
      if(map.winter&&g.round===1&&Math.abs(u.y-6)<=1&&u.classId!=='archer'){
        const gate=side==='B'?9:map.cols-10;
        base+=Math.max(0,25-5*(Math.abs(p.x-gate)+Math.abs(p.y-6)));
      }
      const targets=legalTargets(g,options[0],p);
      for(const c of g.carts||[]){
        if(!c.left||urgent)continue;
        const guard=holder(g,c),d=dist(p,c);
        const canCrew=bows.some(a=>a.id!==u.id&&dist(a,c)<7);
        if(d===0&&bows.length){
          base+=u.classId==='archer'?57:canCrew?65:26;
          if(u.classId==='cavalier'&&g.round===1)base+=33;
        }else if(u.classId==='archer'&&(!guard||guard.side===side)){
          if(d===1&&guard?.side===side)base+=43;
          else if(d<=4)base+=34-5*d;
        }
      }
      if(base>best){
        best=base;move={type:'move',id:u.id,x:p.x,y:p.y};
        if(!u.weapon.uses&&options[0].weapon.uses)move.weaponId=options[0].weapon.id;
      }
      for(const v of targets){
        for(const actor of options){
          let score=base+(actor.weapon.id===u.weapon.id ? .01 : 0);
          const f=preview(g,actor,p,v);
          if(!f.attacker.hit||!f.attacker.dmg)continue;
          if(forShot(g,actor,p,v))score+=12;
          if(g.carts?.some(c=>c.left&&dist(c,v)===0))score+=30;
          const kill=f.attacker.dmg>=v.hp&&f.attacker.hit>=65;
          score+=threat(f.attacker,v)*1.45-(kill ? 0.1 : 0.86)*threat(f.defender,u);
          if(f.attacker.dmg>0)score+=urgent?58:17;
          if(!v.acted)score+=5;
          if(score>best){
            best=score;move={type:'move',id:u.id,x:p.x,y:p.y,target:v.id};
            if(actor.weapon.id!==u.weapon.id)move.weaponId=actor.weapon.id;
          }
        }
      }
    }
  }
  return move;
}
