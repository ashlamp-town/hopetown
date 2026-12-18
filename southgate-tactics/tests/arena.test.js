import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {maps,spawn} from '../js/data/pvpMaps.js?v=20261218a';
import {SOUTH_GATE_MAPS,parseMapGrid} from '../js/data/maps.js?v=20261218a';
import {HERO_TEMPLATES,ENEMY_TEMPLATES,WEAPONS,CLASS_MOVE} from '../js/data/units.js?v=20261218a';
import {getMoveCost,CODE_TO_TERRAIN} from '../js/data/terrains.js?v=20261218a';
import {
  SQUAD_SIZE,
  validateTeam,
  createRankedGame,
  free,
  step,
  replay,
  resolve,
  loadout,
  equip,
  tickMatch
} from '../js/pvp/rules.js?v=20261218a';
import {RankedMatchmaker} from '../js/pvp/matchmaker.js?v=20261218a';
import {createArenaServer} from '../server.mjs';
import {support,forShot,targets,inZone,holder} from '../js/pvp/siege.js?v=20261218a';
import {compareGear} from '../js/pvp/comparison.js?v=20261218a';
import {computeMoveAndAttackRange,tileKey} from '../js/engine/grid.js?v=20261218a';
import {arenaLandscape,campaignLandscape} from '../js/render/playback.js?v=20261218a';
import {poses} from '../assets/motion/poses.js?v=20261218a';
import {actor,plan,reaction} from '../js/render/duelMotion.js?v=20261218a';

const ACCT_A='0x1111111111111111111111111111111111111111';
const ACCT_B='0x2222222222222222222222222222222222222222';

const DEFAULT_CLASSES=['sword','archer','armor','cavalier','thief','fighter','archer','cavalier','armor','fighter'];
const DEFAULT_WEAPONS={
  sword:'silver_sword',
  archer:'silver_bow',
  armor:'silver_lance',
  cavalier:'silver_lance',
  thief:'silver_sword',
  fighter:'silver_axe'
};
const PACK_ALT={
  sword:[{id:'iron_sword',uses:30,packIndex:0},{id:'killer_sword',uses:18,packIndex:1},{id:'slayer_armor',uses:15,packIndex:2}],
  archer:[{id:'iron_bow',uses:28,packIndex:0},{id:'killer_bow',uses:16,packIndex:1}],
  armor:[{id:'iron_lance',uses:32,packIndex:0},{id:'slayer_armor_lance',uses:14,packIndex:1}],
  cavalier:[{id:'steel_lance',uses:24,packIndex:0},{id:'slayer_axe',uses:16,packIndex:1}],
  thief:[{id:'iron_sword',uses:25,packIndex:0},{id:'killer_sword',uses:18,packIndex:1}],
  fighter:[{id:'iron_axe',uses:30,packIndex:0},{id:'slayer_sword',uses:16,packIndex:1}]
};

function makeNftTeam(baseTokenId=100,opts={}){
  const level=opts.level??28;
  const promoted=opts.promoted??true;
  const maxHp=opts.maxHp??44;
  const hp=opts.hp??maxHp;
  const str=opts.str??18;
  const skill=opts.skill??18;
  const spd=opts.spd??18;
  const luck=opts.luck??12;
  const def=opts.def??12;
  const classes=opts.classes||DEFAULT_CLASSES;
  return Array.from({length:SQUAD_SIZE},(_,slot)=>{
    const classKey=classes[slot%classes.length];
    return {
      slot,
      weaponKey:opts.unequipped?null:'equipped',
      nft:{
        tokenId:String(baseTokenId+slot),
        classKey,
        level,
        promoted,
        maxHp,
        hp,
        str,
        skill,
        spd,
        luck,
        def,
        weaponId:opts.unequipped?null:(opts.weaponId||DEFAULT_WEAPONS[classKey]),
        weaponUses:opts.weaponUses??20,
        pack:opts.unequipped?[]:(opts.pack??PACK_ALT[classKey])
      }
    };
  });
}

const makeGame=(mapId=3,teamB=makeNftTeam(100),teamR=makeNftTeam(200),first='B')=>
  createRankedGame({mapId,accounts:{B:ACCT_A,R:ACCT_B},teams:{B:teamB,R:teamR},now:1000,first});

const wait=g=>step(g,g.turn,free(g,g.turn)[0],1000,0);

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
  const exists=f=>assert(existsSync(new URL('../'+f,import.meta.url)),f);
  const root=new URL('../js/',import.meta.url);
  for(const file of readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.js'))){
    const s=readFileSync(new URL(file.replaceAll('\\','/'),root),'utf8');
    for(const [name] of s.matchAll(/assets\/[\w./-]+\.(?:webp|png|ogg)/g))exists(name);
  }
  for(const hero of Object.values(HERO_TEMPLATES)){
    exists(hero.portrait);hero.mapSprites.forEach(exists);
    for(const side of ['l','r'])for(const pose of ['','-prep','-dash','-atk','-dodge','-crit','-crit1','-crit2','-crit3'])
      exists('assets/units/heroes/stand-'+hero.battleSpriteClass+'-'+side+pose+'.webp');
  }
  for(const m of Object.values(maps))exists(m.bg);
});

test('mirrored maps, valid 10v10 spawns, single shared ballista reachable by all movement types',()=>{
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

test('unfair real-NFT 10v10 stats: no level equalizing, duplicate classes allowed, strict validation',()=>{
  const whale=makeNftTeam(500,{level:40,promoted:true,maxHp:58,hp:55,str:27,skill:26,spd:28,luck:20,def:21,classes:Array(10).fill('sword')});
  const rookie=makeNftTeam(900,{level:4,promoted:false,maxHp:22,hp:20,str:7,skill:8,spd:9,luck:5,def:5,weaponId:'iron_sword',pack:[]});
  const g=makeGame(4,whale,rookie,'B');
  assert.equal(g.units.length,20);
  assert.equal(new Set(g.units.map(u=>u.id)).size,20);
  assert.equal(new Set(g.units.map(u=>tileKey(u.x,u.y))).size,20);

  const b0=g.units[0],r0=g.units[10];
  assert.equal(b0.level,40);assert.equal(b0.promoted,true);assert.equal(b0.promotionBakedIn,true);
  assert.equal(b0.maxHp,58);assert.equal(b0.hp,55);assert.equal(b0.stats.str,27);assert.equal(b0.stats.def,21);
  assert.equal(r0.level,4);assert.equal(r0.promoted,false);assert.equal(r0.hp,20);assert.equal(r0.stats.str,7);

  // Strict 10v10 validation rules
  assert.throws(()=>validateTeam(whale.slice(0,9)),/squad_size/);
  assert.throws(()=>validateTeam([...whale,whale[0]]),/squad_size/);
  const dupToken=structuredClone(whale);dupToken[1].nft.tokenId=dupToken[0].nft.tokenId;
  assert.throws(()=>validateTeam(dupToken),/duplicate_nft/);
  const dupSlot=structuredClone(whale);dupSlot[1].slot=0;
  assert.throws(()=>validateTeam(dupSlot),/slot/);
  const downed=structuredClone(whale);downed[3].nft.hp=0;
  assert.throws(()=>validateTeam(downed),/nft_downed/);
  const unpromoKiller=makeNftTeam(700,{level:15,promoted:false});
  unpromoKiller[0].weaponKey='pack-1'; // killer_sword requires promotion
  assert.throws(()=>validateTeam(unpromoKiller),/weapon/);
  // Same account cannot play itself
  assert.throws(()=>createRankedGame({mapId:3,accounts:{B:ACCT_A,R:ACCT_A.toUpperCase()},teams:{B:whale,R:rookie}}),/account/);
});

test('main-game combat rules in Ranked 10v10: 5x Assassin crit and 3x Slayer weapon multiplier',()=>{
  const teamB=makeNftTeam(100,{level:35,promoted:true,str:20,skill:40,spd:25,luck:15,def:12});
  const teamR=makeNftTeam(200,{level:20,promoted:false,maxHp:90,hp:90,str:10,skill:10,spd:10,luck:0,def:10});
  const g=makeGame(3,teamB,teamR,'B');
  // Unit 4 is promoted thief (Assassin) -> 5x crit!
  const assassin=g.units[4],target=g.units[10];
  assassin.weapon.crit=100; // guarantee crit on hit
  assassin.weapon.hit=100;
  Object.assign(target,{x:assassin.x+1,y:assassin.y});
  const res=resolve(maps[3],assassin,target,7);
  const firstHit=res.events[0];
  assert.equal(firstHit.hit,true);
  assert.equal(firstHit.crit,true);
  assert.equal(firstHit.damage,res.forecast.attacker.dmg*5);

  // Unit 0 sword equips slayer_armor (pack-2) vs Unit 12 armor -> 3x Mt!
  const sword=equip(g.units[0],'pack-2');
  const armor=g.units[12];
  assert.equal(sword.weapon.id,'slayer_armor');
  assert.equal(sword.weapon.effectiveMult,3);
  Object.assign(armor,{x:sword.x+1,y:sword.y});
  const fc=resolve(maps[3],sword,armor,12).forecast;
  assert.equal(fc.attacker.effectiveBonus,true);
  // Base Mt 8 * 3 = 24, Str 20, Lance vs Sword triangle -1, Def 10 (assuming plain def 0)
  const expectedDmg=Math.max(0,sword.stats.str+sword.weapon.mt*3+fc.attacker.triangle.mtMod-(armor.stats.def));
  // Compare on identical plain tiles (3,4) and (4,4) in Twin Bridge Valley
  Object.assign(sword,{x:3,y:4});Object.assign(armor,{x:4,y:4});
  const fcPlain=resolve(maps[3],sword,armor,12).forecast;
  assert.equal(fcPlain.attacker.dmg,expectedDmg);
});

test('real NFT backpack swapping, counter HP commit, durability sync, and deterministic replay',()=>{
  const g=makeGame(3);
  const u=g.units[0],v=g.units[10];
  assert.equal(u.items.length,0);
  // Loadout comes strictly from this NFT's own equipped + pack (4 entries: silver + iron + killer + slayer_armor)
  const bag=loadout(u);
  assert.equal(bag.length,4);
  assert.deepEqual(bag.map(w=>w.key),['equipped','pack-0','pack-1','pack-2']);

  // Illegal swaps rejected without mutating state
  const before=structuredClone(g);
  for(const bad of [{weaponKey:'pack-9'},{weaponKey:'iron_sword'},{item:'salve'}]){
    assert.throws(()=>step(g,'B',{id:u.id,x:u.x,y:u.y,...bad},1000,11));
    assert.deepEqual(g,before);
  }

  // Place adjacent, swap to pack-0 (iron_sword) and attack
  Object.assign(v,{x:u.x+1,y:u.y});
  const origSilverUses=u.weapon.uses;
  step(g,'B',{id:u.id,x:u.x,y:u.y,target:v.id,weaponKey:'pack-0'},1000,11);
  const ev=g.log[0];
  assert.equal(ev.equip,'iron_sword');
  assert.deepEqual(ev.gear,['iron_sword','silver_sword']);
  assert.equal(u.nftActiveKey,'pack-0');
  assert.equal(u.weapon.id,'iron_sword');
  assert.equal(u.nftLoadout.find(e=>e.key==='equipped').uses,origSilverUses);
  assert.equal(u.nftLoadout.find(e=>e.key==='pack-0').uses,u.weapon.uses);
  assert.equal(v.nftLoadout.find(e=>e.key==='equipped').uses,v.weapon.uses);

  // Verify counter-attack damage committed to u.hp and replay matches after later swaps + JSON roundtrip
  const repBefore=replay(g,ev);
  assert.equal(u.hp,repBefore.result.finalState.attackerHp);
  assert.equal(v.hp,repBefore.result.finalState.defenderHp);
  const copy=JSON.parse(JSON.stringify(g));
  const repAfter=replay(copy,ev);
  assert.deepEqual(repAfter.result.events,repBefore.result.events);
  assert.equal(repAfter.attacker.weapon.id,'iron_sword');
  assert.equal(repAfter.defender.weapon.id,'silver_sword');
});

test('unequipped NFTs and ballista previews work without crashing',()=>{
  const teamB=makeNftTeam(100,{unequipped:true});
  const teamR=makeNftTeam(200,{unequipped:true});
  const g=makeGame(3,teamB,teamR,'B');
  const archer=g.units[1],foe=g.units[10];
  assert.equal(archer.weapon,null);
  assert.equal(foe.weapon,null);
  // Unequipped archer standing on L7 ballista can preview and fire ballista!
  Object.assign(archer,{x:11,y:6});
  Object.assign(foe,{x:16,y:6});
  const rows=compareGear(g,archer,archer,foe);
  assert.equal(rows.length,1);
  assert.equal(rows[0].cart.key,'C');
  step(g,'B',{id:archer.id,x:11,y:6,target:foe.id},1000,42);
  assert.equal(g.carts[0].left,2);
  assert.equal(replay(g,g.log[0]).result.finalState.defenderHp,foe.hp);
});

test('L7 cannot be claimed on move 1, shared ammo & round limit, stalemate and spent-weapons draw',()=>{
  for(const mapId of [3,4]){
    const g=makeGame(mapId);
    assert.deepEqual(g.carts,[{x:11,y:6,key:'C',left:3,fired:0}]);
    for(const side of ['B','R']){
      const sideUnits=g.units.filter(u=>u.side===side);
      const cav=sideUnits.find(u=>u.classId==='cavalier');
      for(const {x,y} of sideUnits){
        const rider={...cav,x,y};
        const r=computeMoveAndAttackRange(rider,maps[mapId],[rider]);
        assert(!r.reachable.get(tileKey(11,6))?.canStop);
      }
    }
  }
  // Ballista ownership, range, and 1-per-round enforcement
  const g=makeGame(3);
  const [c]=g.carts,a=g.units[1],b=g.units[6],k=g.units[3],v=g.units[10];
  Object.assign(a,{x:10,y:6});Object.assign(b,{x:11,y:7});Object.assign(k,{x:11,y:6});Object.assign(v,{x:16,y:6});
  assert.equal(holder(g,c),k);
  assert.equal(support(g,a,a),c);
  assert(!support(g,a,{x:10,y:7}));
  for(const d of [2,3,10,11])assert.equal(inZone(c,{x:11+Math.min(d,9),y:6+Math.max(0,d-9)}),d===3||d===10);
  assert(!forShot(g,a,a,{...v,x:8}));
  assert(targets(g,a,a).includes(v));
  const uses=a.weapon.uses;
  step(g,'B',{id:a.id,x:10,y:6,target:v.id},1000,42);
  assert.equal(c.left,2);assert.equal(c.fired,1);assert.equal(a.weapon.uses,uses);
  wait(g);
  assert.throws(()=>step(g,'B',{id:b.id,x:11,y:7,target:v.id},1000,43));

  // Stalemate after 5 full quiet rounds (20 activations per round in 10v10!)
  const s=makeGame(3);s.lastDamageRound=1;
  for(let i=0;i<119;i++)wait(s);
  assert(!s.winner);
  wait(s);assert.equal(s.winner,'D');assert.equal(s.reason,'stalemate');

  // Exhausted weapons draw
  const h=makeGame(3,makeNftTeam(100,{unequipped:true}),makeNftTeam(200,{unequipped:true}));
  wait(h);assert(!h.winner); // archers can still use ballista
  h.carts[0].left=0;
  wait(h);assert.equal(h.winner,'D');assert.equal(h.reason,'spent');
});

test('RankedMatchmaker: 2 different accounts match instantly into 10v10, same account cannot self-match',()=>{
  let tok=0;
  const mm=new RankedMatchmaker({tokenFn:()=>String(++tok).padEnd(32,'a'),seedFn:()=>99});
  const teamA=makeNftTeam(100,{level:38,promoted:true});
  const teamB=makeNftTeam(200,{level:12,promoted:false});

  // Account A enters queue
  const q1=mm.enqueue({account:ACCT_A,team:teamA},1000);
  assert.equal(q1.status,'queued');
  assert.equal(mm.stats().queued,1);

  // Same account queuing again replaces its ticket and NEVER matches itself
  const q2=mm.enqueue({account:ACCT_A.toUpperCase(),team:teamA},1100);
  assert.equal(q2.status,'queued');
  assert.notEqual(q2.ticket,q1.ticket);
  assert.equal(mm.stats().queued,1);
  assert.equal(mm.stats().activeMatches,0);

  // Account B enters queue -> IMMEDIATE 10v10 match start!
  const matchedB=mm.enqueue({account:ACCT_B,team:teamB},1200);
  assert.equal(matchedB.status,'matched');
  assert.equal(matchedB.side,'R');
  assert.equal(matchedB.state.game.units.length,20);
  assert.equal(matchedB.state.accounts.B,ACCT_A);
  assert.equal(matchedB.state.accounts.R,ACCT_B);
  assert.equal(mm.stats().queued,0);
  assert.equal(mm.stats().activeMatches,1);

  // Account A polls its ticket -> immediately receives the match (no missed-match race!)
  const matchedA=mm.checkQueue(q2.ticket,1250);
  assert.equal(matchedA.status,'matched');
  assert.equal(matchedA.matchId,matchedB.matchId);
  assert.equal(matchedA.side,'B');

  // Neither account can queue again while active match is running
  assert.throws(()=>mm.enqueue({account:ACCT_A,team:teamA},1300),/in_match/);
  assert.throws(()=>mm.enqueue({account:ACCT_B,team:teamB},1300),/in_match/);

  // Timeout check (45s)
  const rec=mm.matches.get(matchedA.matchId);
  assert(!tickMatch(rec,1200+44999));
  assert(tickMatch(rec,1200+45000));
  assert.equal(rec.game.log[0].timeout,true);

  // Resign frees both accounts to queue again
  const ended=mm.resign(matchedA.matchId,matchedA.key,50000);
  assert.equal(ended.state.game.winner,'R');
  assert.equal(ended.state.game.reason,'resign');
  assert.equal(mm.stats().activeMatches,0);

  const qNext=mm.enqueue({account:ACCT_A,team:teamA},51000);
  assert.equal(qNext.status,'queued');
  assert.equal(mm.cancelQueue(qNext.ticket,51500).status,'cancelled');
  assert.equal(mm.stats().queued,0);
});

test('HTTP /arena-api end-to-end 2-account Ranked 10v10 matchmaking and move sync',async t=>{
  const {server}=createArenaServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const port=server.address().port;
  const api=async body=>{
    const res=await fetch(`http://127.0.0.1:${port}/arena-api`,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body)
    });
    return {status:res.status,data:await res.json()};
  };

  const teamA=makeNftTeam(100,{level:30,promoted:true});
  const teamB=makeNftTeam(200,{level:10,promoted:false});

  const s0=await api({type:'stats'});
  assert.equal(s0.status,200);
  assert.deepEqual({q:s0.data.queued,m:s0.data.activeMatches},{q:0,m:0});

  const qa=await api({type:'queue',account:ACCT_A,team:teamA});
  assert.equal(qa.status,200);
  assert.equal(qa.data.status,'queued');

  // Same account cannot self-match over HTTP
  const qa2=await api({type:'queue',account:ACCT_A,team:teamA});
  assert.equal(qa2.data.status,'queued');

  // Second account triggers immediate match
  const qb=await api({type:'queue',account:ACCT_B,team:teamB});
  assert.equal(qb.status,200);
  assert.equal(qb.data.status,'matched');
  assert.equal(qb.data.state.game.units.length,20);

  const pa=await api({type:'poll_queue',ticket:qa2.data.ticket});
  assert.equal(pa.status,200);
  assert.equal(pa.data.status,'matched');
  assert.equal(pa.data.matchId,qb.data.matchId);

  // First mover submits a legal wait move
  const g=pa.data.state.game;
  const mover=g.turn==='B'?pa.data:qb.data;
  const waiter=g.turn==='B'?qb.data:pa.data;
  const unit=free(g,g.turn)[0];
  const mv=await api({type:'move',matchId:mover.matchId,key:mover.key,version:mover.state.version,id:unit.id,x:unit.x,y:unit.y});
  assert.equal(mv.status,200);
  assert.equal(mv.data.state.version,2);

  // Opponent syncs and sees version 2 immediately
  const sy=await api({type:'sync',matchId:waiter.matchId,key:waiter.key,version:1});
  assert.equal(sy.status,200);
  assert.equal(sy.data.state.version,2);

  // Resign concludes cleanly
  const fin=await api({type:'resign',matchId:mover.matchId,key:mover.key});
  assert.equal(fin.status,200);
  assert(fin.data.state.game.winner);
});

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
