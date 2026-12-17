import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {maps,spawn} from '../js/data/pvpMaps.js';
import {SOUTH_GATE_MAPS,parseMapGrid} from '../js/data/maps.js';
import {HERO_TEMPLATES,ENEMY_TEMPLATES,WEAPONS,CLASS_MOVE} from '../js/data/units.js';
import {getMoveCost,CODE_TO_TERRAIN,TERRAINS} from '../js/data/terrains.js';
import {choose} from '../js/pvp/defender.js';
import {newRoom,view,defaults,draft,game,command,tick,share,decode,validate,free,step,replay,resolve,rng} from '../js/pvp/rules.js';

const make=(cfg=defaults)=>game(cfg,{B:draft(cfg.size),R:draft(cfg.size)},0);
const wait=g=>step(g,g.turn,free(g,g.turn)[0],0,0);
test('9 campaigns: dimensions, tiles, initial slots, templates, equipment, waves and boss',()=>{
 assert.equal(SOUTH_GATE_MAPS.length,9);
 for(const m of SOUTH_GATE_MAPS){
   const {tiles,cols}=parseMapGrid(m);
   assert(m.grid.every(r=>r.length===cols&&[...r].every(c=>CODE_TO_TERRAIN[c])));
   const placements=[...m.playerSlots,...m.enemies];
   assert.equal(new Set(placements.map(u=>[u.x,u.y].join())).size,placements.length);
   assert(m.enemies.some(e=>ENEMY_TEMPLATES[e.template]?.isBoss));
   for(const p of [...placements,...(m.reinforcements||[]).flatMap(w=>w.units)]){
     const tile=tiles[p.y]?.[p.x];assert(tile,m.id);
     if(p.template){
       const h=ENEMY_TEMPLATES[p.template];assert(h,p.template);
       assert(getMoveCost(tile,CLASS_MOVE[h.classId].moveType),m.id);
       if(p.weaponId)assert(WEAPONS[p.weaponId],p.weaponId);
     }else for(const move of Object.values(CLASS_MOVE))assert(getMoveCost(tile,move.moveType));
   }
 }
});
test('all static paths plus generated unit poses exist',()=>{
 const check=f=>assert(existsSync(new URL('../'+f,import.meta.url)),f);
 const root=new URL('../js/',import.meta.url);
 for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.js'))){
   const s=readFileSync(new URL(file.replaceAll('\\','/'),root),'utf8');
   for(const [name] of s.matchAll(/assets\/[\w./-]+\.(?:webp|png|ogg)/g))check(name);
 }
 for(const hero of Object.values(HERO_TEMPLATES)){
   check(hero.portrait);hero.mapSprites.forEach(check);
   for(const side of ['l','r'])for(const pose of ['','-prep','-dash','-atk','-dodge','-crit','-crit1','-crit2','-crit3'])
     check('assets/units/heroes/stand-'+hero.battleSpriteClass+'-'+side+pose+'.webp');
 }
 for(const m of Object.values(maps))check(m.bg);
});
test('mirrored maps, valid spawns, single shared ballista reachable by all movement types',()=>{
 assert.deepEqual(Object.keys(maps),['3','4']);
 for(const map of Object.values(maps)){
   for(const r of map.grid){
     assert.equal(r.length,map.cols);assert.equal(r,[...r].reverse().join(''));assert([...r].every(k=>CODE_TO_TERRAIN[k]));
   }
   for(const s of ['B','R'])for(let n=0;n<10;n++){
     const start=spawn(s,n,map);assert.equal(start.x+spawn(s==='B'?'R':'B',n,map).x,map.cols-1);
     for(const {moveType} of Object.values(CLASS_MOVE)){
       const q=[start],seen=new Set();
       while(q.length){
         const {x,y}=q.shift(),key=x+','+y,t=map.tiles[y]?.[x];
         if(!t||seen.has(key)||!getMoveCost(t,moveType))continue;
         seen.add(key);q.push({x:x+1,y},{x:x-1,y},{x,y:y-1},{x,y:y+1});
       }
       assert(seen.has(start.x+','+start.y));
       for(const p of map.carts)assert(seen.has(p.x+','+p.y));
     }
   }
 }
});
test('both levels exactly equal and share codes validated',()=>{
 for(const map of [3,4])for(const level of [20,40]){
   const cfg={level,size:8,map},g=make(cfg);
   for(let i=0;i<8;i++){
     const b=g.units[i],r=g.units[i+8];
     assert.equal(b.hp,r.hp);assert.equal(b.displayPromoted,level===40);
     assert.deepEqual(b.stats,r.stats);
   }
   assert.deepEqual(decode(share(cfg,draft(8))),{cfg,team:draft(8)});
   for(const change of [{slot:1},{hero:'sylvie'},{weapon:'silver_bow'},{slot:7}]){
     const team=draft(8);Object.assign(team[0],change);assert.throws(()=>validate(team,cfg));
   }
 }
});
test('hidden rosters, version guard, timeout, concession and rematch',()=>{
 const r=newRoom(defaults),ready=s=>command(r,s,{type:'ready',team:draft(8),match:r.match},1000);
 ready('B');assert.equal(view(r,'R').own,null);assert(!JSON.stringify(view(r,'R')).includes('leo'));
 ready('R');assert.equal(r.game.turn,'B');
 assert(!tick(r,45999));assert(tick(r,46000));assert.equal(r.game.turn,'R');assert(r.game.log[0].timeout);
 assert.throws(()=>command(r,'R',{type:'move',version:2,match:1},46100));
 assert.throws(()=>step(r.game,'R',{id:'Rleo',x:7,y:3},46200,1));
 for(const s of ['B','R'])command(r,s,{type:s==='B'?'resign':'again',match:1},47000);
 assert.equal(r.game.winner,'R');
 command(r,'B',{type:'again',match:1},48000);assert(!r.game);
 ready('R');ready('B');assert.equal(r.game.turn,'R');assert.equal(r.game.log.length,0);
});
test('7v7 through 10v10 on rotation, no scores or round limit',()=>{
 for(const size of [4,6,11,8.5,'9'])assert.throws(()=>newRoom({...defaults,size}));
 for(const map of [0,1,2,5])assert.throws(()=>newRoom({...defaults,map}));
 const g=make();
 assert(!('score' in g));assert(!('points' in maps[3]));
 g.units[0].x=11;g.units[0].y=5;
 for(let i=0;i<16;i++){assert.equal(g.turn,i%2?'R':'B');wait(g)}
 assert.equal(g.round,2);assert.equal(g.turn,'R');
 g.units[8].hp=0;
 for(let i=0;i<15;i++)wait(g);
 assert.equal(g.round,3);assert.equal(g.turn,'B');
 while(g.round<12&&!g.winner)wait(g);
 assert(!g.winner);assert(g.log.every(e=>!('points' in e)));
 wait(g);g.units.slice(8).forEach(u=>u.hp=0);wait(g);
 assert.equal(g.winner,'B');assert.equal(g.reason,'rout');
});
test('stalemate only after five complete rounds without more damage or both teams exhausted',()=>{
 const g=make();g.lastDamageRound=1;
 for(let i=0;i<95;i++)wait(g);
 assert(!g.winner);wait(g);assert.equal(g.winner,'D');assert.equal(g.reason,'stalemate');
 const h=make();for(const u of h.units){u.weapon.uses=0;for(const k in u.stock)u.stock[k]=0}
 wait(h);assert(!h.winner);
 for(const c of h.carts)c.left=0;
 wait(h);assert.equal(h.reason,'spent');
});
test('both clients get identical seeded rolls including critical strikes and misses',()=>{
 const g=make(),map=maps[3],a=g.units[0],b=g.units[8];
 b.x=a.x+1;a.weapon={...WEAPONS.killer_sword,uses:10};
 const flags=new Set();
 for(let seed=0;seed<100;seed++){
   const result=resolve(map,a,b,seed);
   assert.deepEqual(result,resolve(map,structuredClone(a),structuredClone(b),seed));
   for(const e of result.events)flags.add(e.crit?'crit':e.hit?'hit':'miss');
 }
 assert.equal(flags.size,3);
});
test('AI vs AI across both formats and levels, complete deterministic replay after match',()=>{
 for(const map of [3,4])for(const size of [7,8,9,10])for(const level of [20,40]){
   const g=make({map,size,level}),rand=rng(41);
   while(!g.winner&&g.round<=50)step(g,g.turn,choose(g),0,Math.floor(rand()*2**32));
   assert(g.winner&&g.round<=50);
   assert(g.log.some(e=>e.events));
   for(const e of g.log)if(e.target)replay(g,e);
 }
});

import {support,forShot,targets,inZone,holder} from '../js/pvp/siege.js';
import {computeMoveAndAttackRange,tileKey} from '../js/engine/grid.js';

test('L7 cannot be claimed on the first move even with cavalry in any slot, extra slots and bench roundtrip',()=>{
 for(const map of [3,4])for(const size of [7,8,9,10])for(const level of [20,40]){
   const cfg={size,level,map},g=make(cfg);
   for(const side of ['B','R']){
     const squad=g.units.filter(u=>u.side===side);
     assert.deepEqual(g.carts,[{x:11,y:6,key:'C',left:3,fired:0}]);
     for(const {x,y} of squad){
       const rider={...squad[3],x,y};
       const r=computeMoveAndAttackRange(rider,maps[map],[rider]);
       assert(!r.reachable.get(tileKey(11,6))?.canStop);
     }
   }
   const team=draft(size);
   if(size===10)team[9]={...team[0],slot:9};
   team[0]={...draft(10)[9],slot:0};
   if(size===7)team[2].slot=7;
   assert.deepEqual(decode(share(cfg,team)),{cfg,team});
   team[0].slot=size>8?10:8;assert.throws(()=>validate(team,cfg));
 }
});
test('cart ownership, range, normal overlap, ammunition, deterministic replay and rejected double use',()=>{
 const g=make({map:3,size:8,level:20});
 const [c]=g.carts,a=g.units[1],b=g.units[6],k=g.units[3],v=g.units[8];
 const place=(u,x,y)=>Object.assign(u,{x,y});
 place(a,10,6);place(b,11,7);place(v,16,6);
 assert(!support(g,a,a));assert.equal(support(g,a,c),c);
 place(k,11,6);assert.equal(holder(g,c),k);assert(!support(g,k,k));
 assert(!support(g,a,{x:10,y:7}));
 for(const d of [2,3,10,11])assert.equal(inZone(c,{x:11+Math.min(d,9),y:6+Math.max(0,d-9)}),d===3||d===10);
 assert(!forShot(g,a,a,{...v,x:8}));
 assert(targets(g,a,a).includes(v));
 const uses=a.weapon.uses;
 step(g,'B',{id:a.id,x:a.x,y:a.y,target:v.id},1,42);
 const e=g.log[0];assert.equal(e.events.length,1);assert(!e.events[0].crit);
 assert.equal(c.left,2);assert.equal(c.fired,1);assert.equal(a.weapon.uses,uses);
 assert.equal(replay(g,e).result.finalState.defenderHp,v.hp);
 wait(g);
 const before=structuredClone(g);
 assert.throws(()=>step(g,'B',{id:b.id,x:b.x,y:b.y,target:v.id},2,43));
 assert.deepEqual(g,before);
 g.round++;assert.equal(support(g,b,b),c);
 place(k,11,2);assert(!support(g,b,b));
 const foe=g.units[9];place(foe,11,6);
 assert.equal(support(g,foe,foe),c);assert.equal(c.left,2);assert(!support(g,b,b));
 c.left=0;assert(!support(g,foe,foe));
});

import {loadout,equip} from '../js/pvp/rules.js';
test('class weapon bags, isolated stock, stale and illegal equipment commands',()=>{
 const g=make(),u=g.units[0];
 for(const p of g.units){
   assert.equal(p.items.length,0);
   const bag=loadout(p);
   for(const tier of ['铁','铜','钢','银','必杀'])assert(bag.some(w=>w.name.zh.includes(tier)),p.id+' '+tier);
   for(const w of bag){
     assert.equal(equip(p,w.id).weapon.uses,w.maxUses);
     assert.equal(w.type,p.weapon.type);
   }
 }
 const cmd={id:u.id,x:u.x,y:u.y};
 u.stock.iron_sword=0;
 const start=structuredClone(g);
 for(const extra of [{weaponId:'iron_sword'},{weaponId:'arena_cart'},{weaponId:'silver_bow'},{weaponId:'killer_sword',target:'fake'},{item:'salve'}]){
    assert.throws(()=>step(g,'B',{...cmd,...extra},0,21));assert.deepEqual(g,start);
 }
 step(g,'B',{...cmd,weaponId:'copper_sword'},0,31);
 assert.equal(u.weapon.id,'copper_sword');assert.equal(g.turn,'R');assert.equal(g.units[8].weapon.id,'silver_sword');
 assert.equal(g.log[0].equip,'copper_sword');
});
test('switch before attacking, keep counter wear, replay each snapshot after later swaps',()=>{
 const g=make(),u=g.units[0],v=g.units[8];
 v.x=u.x+1;v.y=u.y;
 const action={id:u.id,x:u.x,y:u.y,target:v.id,weaponId:'iron_sword'};
 step(g,'B',action,0,11);
 const first=g.log[0];
 assert.deepEqual(first.gear,['iron_sword','silver_sword']);
 assert.equal(u.stock.iron_sword,u.weapon.uses);
 assert.equal(v.stock.silver_sword,v.weapon.uses);
 const wear=u.weapon.uses;
 assert.equal(u.stock.silver_sword,WEAPONS.silver_sword.maxUses);
 const before=replay(g,first);
 u.weapon=equip(u,'killer_sword').weapon;v.weapon=equip(v,'copper_sword').weapon;
 const copy=JSON.parse(JSON.stringify(g));
 const after=replay(copy,first);
 assert.deepEqual(after.result.events,before.result.events);
 assert.equal(after.attacker.weapon.id,'iron_sword');assert.equal(after.defender.weapon.id,'silver_sword');
 assert.equal(equip(copy.units[0],'iron_sword').weapon.uses,wear);
});
test('the valley stays traversable with both main bridges blocked',()=>{
 const map=maps[3];assert.equal(map.rows,13);assert.equal(map.cols,23);
 assert.equal(map.tiles[6][11],'road');
 for(const {moveType} of Object.values(CLASS_MOVE)){
   const seen=new Set(),queue=[spawn('B',0,map)];
   for(const {x,y} of queue){
     const tile=map.tiles[y]?.[x],k=tileKey(x,y);
     if(!tile||seen.has(k)||!getMoveCost(tile,moveType)||([3,9].includes(y)&&tile==='bridge'))continue;
     seen.add(k);queue.push({x:x+1,y},{x:x-1,y},{x,y:y-1},{x,y:y+1});
   }
   assert(seen.has('19,6'));assert(seen.has('7,1'));assert(seen.has('7,11'));
 }
});

import {compareGear} from '../js/pvp/comparison.js';
test('weapon previews use the selected tile, reflect counter and follow-up changes and do not commit',()=>{
 const g=make(),a=g.units[0],v=g.units[8],dest={x:4,y:6};
 Object.assign(v,{x:5,y:6});
 a.stock.copper_sword=0;
 const before=structuredClone(g);
 const options=compareGear(g,a,dest,v);
 assert.deepEqual(g,before);
 assert(options.find(o=>o.w.id==='copper_sword').empty);
 assert(!options.find(o=>o.w.id==='copper_sword').actor);
 const possible=options.filter(o=>o.actor);
 assert(new Set(possible.map(o=>o.forecast.defender.hit)).size>1);
 for(const {w,forecast:f} of possible){
   const copy=structuredClone(g);
   step(copy,'B',{...dest,id:a.id,target:v.id,weaponId:w.id},10,555);
   const {attacker,result}=replay(copy,copy.log[0]);
   assert.equal(attacker.weapon.id,w.id);
   assert.deepEqual(f,result.forecast);
 }
 assert.deepEqual(g,before);
});
test('cart preview is independent of the personal bow, including the last shot',()=>{
 const g=make(),u=g.units[1],v=g.units[8],guard=g.units[3];
 Object.assign(guard,{x:11,y:6});Object.assign(u,{x:10,y:6});Object.assign(v,{x:16,y:6});
 g.carts[0].left=1;
 const opts=compareGear(g,u,u,v);
 assert(opts.every(o=>o.cart?.key==='C'&&o.forecast.attacker.weapon.id==='arena_cart'&&!o.forecast.defender.canCounter));
 assert.equal(g.carts[0].left,1);
 const w=opts.find(o=>o.w.id==='killer_bow');
 step(g,'B',{x:u.x,y:u.y,id:u.id,target:v.id,weaponId:w.w.id},0,111);
 assert.equal(g.carts[0].left,0);assert.equal(u.weapon.id,w.w.id);
 assert.equal(u.weapon.uses,u.weapon.maxUses);assert.deepEqual(w.forecast,replay(g,g.log[0]).result.forecast);
});

test('rotate only with two votes, preserve finished game, restart with fresh carts and alternate initiative',()=>{
 for(const map of [3,4])for(const size of [7,8,9,10]){
   const r=newRoom({...defaults,map,size});
   const send=(side,type)=>command(r,side,{type,match:r.match,...(type==='ready'?{team:draft(size)}:{})},1000);
   for(const id of [map,7-map,map]){
     send('B','ready');send('R','ready');
     const old=r.game;
     assert.equal(old.cfg.map,id);
     assert.equal(old.turn,id===map?'B':'R');
     assert.deepEqual(old.carts.map(c=>[c.x,c.y,c.left]),maps[id].carts.map(c=>[c.x,c.y,3]));
     old.carts[0].left=0;
     send('R','resign');send('B','again');
     assert.equal(r.cfg.map,id);assert.equal(r.game,old);
     send('R','again');
     assert.equal(r.cfg.map,7-id);assert(!r.game);assert.equal(old.cfg.map,id);
   }
 }
});

test('Large teams: all maps, every slot, both skill levels and both AI rosters',()=>{
 for(const size of [9,10])for(const level of [20,40])for(const map of [3,4]){
   const cfg={map,size,level};
   for(const attack of ['B','R']){
     const B=draft(size),R=draft(size,true);
     if(size===9)B[8]={...draft(10)[9]};
     for(const team of [B,R])assert.deepEqual(decode(share(cfg,team)),{cfg,team});
     const g=game(cfg,{B,R},0,attack);
     assert.equal(new Set(g.units.map(u=>u.id)).size,2*size);
     assert.equal(new Set(g.units.map(u=>tileKey(u.x,u.y))).size,2*size);
     for(const u of g.units){
       const terrain=maps[map].tiles[u.y]?.[u.x];
       assert(terrain);
       for(const {moveType} of Object.values(CLASS_MOVE))assert(getMoveCost(terrain,moveType));
       assert(!g.carts.some(c=>c.x===u.x&&c.y===u.y));
       assert(u.weapon.uses>0);
     }
     for(let i=0;i<2*size;i++)wait(g);
     assert.equal(g.round,2);assert.equal(g.turn,attack==='B'?'R':'B');
     assert.equal(free(g,'B').length,size);
     assert.equal(free(g,'R').length,size);
   }
 }
});

import {arenaLandscape,campaignLandscape} from '../js/render/playback.js';
test('Live combat and log replay can select all four scenes from legal tiles',()=>{
  const scenes=new Set();
  for(const field of Object.values(maps)){
    field.tiles.forEach((row,y)=>row.forEach((type,x)=>{
      if(['road','plain','forest','ice','snow','bridge'].includes(type))scenes.add(arenaLandscape(field,x,y));
    }));
  }
  assert.deepEqual([...scenes].sort(),[0,1,2,3]);
  for(const map of SOUTH_GATE_MAPS){
    assert.equal(campaignLandscape(map,{id:'forest'}),1);
    assert.equal(campaignLandscape(map,{id:'gate'}),2);
    assert.equal(campaignLandscape(map,{id:'bridge'}),0);
    assert([0,1,2].includes(campaignLandscape(map,{id:'plain'})));
  }
});
import {poses} from '../assets/motion/poses.js';
import {actor,plan,reaction} from '../js/render/duelMotion.js';

test('Duel sequences resolve every cel, hold contact, and reset for the next exchange',()=>{
  const seen=new Set();
  for(const u of [...Object.values(HERO_TEMPLATES),...Object.values(ENEMY_TEMPLATES)]){
    const key=u.battleSpriteSrc?.split('/').pop().replace(/^stand-|-[lr]\.png$/g,'')||u.battleSpriteClass;
    if(seen.has(key))continue;
    seen.add(key);
    assert(poses[key]&&existsSync('assets/motion/'+key+'.webp'),key);
    const f={...poses[key],cls:u.battleSpriteClass};
    for(const dir of [-1,1]){
      const a={...f,dir,home:416-dir*202},b={...f,dir:-dir,home:416+dir*202};
      for(const e of [{hit:true},{hit:false},{hit:true,crit:true},{hit:true,noDamage:true},{hit:true,targetDefeated:true}]){
        const m=plan(a,b,e);
        for(let t=-120;t<m.end;t+=12){
          for(const p of [actor(m,t),reaction(m,t)]){
            assert(f.frames[p.i],key+' pose '+p.i);
            assert([p.x,p.y,p.tilt,p.alpha].every(Number.isFinite));
            assert(p.alpha>=0&&p.alpha<=1);
          }
        }
        assert.deepEqual(actor(m,m.hit),actor(m,m.release),key+' hitstop');
        assert.equal(actor(m,m.end).x,a.home);
        assert.equal(actor(m,m.end).i,0);
        assert.equal(reaction(m,m.end).alpha,e.targetDefeated?0:1);
      }
    }
  }
  assert.equal(seen.size,Object.keys(poses).length);
});

