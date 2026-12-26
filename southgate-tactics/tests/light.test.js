import test from 'node:test';
import assert from 'node:assert/strict';
import {createSouthHero,createSouthEnemy,equipSouthWeapon} from '../js/south-combat.js';
import {HERO_TEMPLATES,ENEMY_TEMPLATES} from '../js/data/units.js';
import {nftCanUseWeapon} from '../js/nft-loadout.js';
import {getAttackableTargetsFrom} from '../js/engine/grid.js';
import {canAttackAtDistance,calcCombatForecast,resolveCombat} from '../lib/combat.js';
import {victorySixths,partsFor} from '../lib/merit.js';
import {actor,plan} from '../js/render/duelMotion.js';
test('Bishop uses light or healing, never both',()=>{
 const b=createSouthHero('p',HERO_TEMPLATES.chaplain,{x:0,y:0},{classKey:'priest',tokenId:'7',level:21,promoted:true,hp:26,maxHp:26,weaponId:'wood-staff',weaponUses:35,pack:[{id:'light-book',uses:20,packIndex:0}]});
 const f=createSouthEnemy({id:'f',weaponId:'iron_sword',x:2,y:0,level:5},ENEMY_TEMPLATES.bandit_sword,5);
 assert.equal(canAttackAtDistance(b,1),false);
 assert.equal(nftCanUseWeapon('priest',false,'light-book'),false);
 assert.equal(nftCanUseWeapon('sword',true,'light-book'),false);
 assert.ok(nftCanUseWeapon('priest',true,'light-book'));
 equipSouthWeapon(b,'pack-0');
 assert.deepEqual([1,2,3].map(d=>canAttackAtDistance(b,d)),[true,true,false]);
 assert.equal(getAttackableTargetsFrom(b,0,0,[b,f]).length,1);
 f.stats.res=4;f.stats.def=90;
 assert.equal(calcCombatForecast(b,f,{},{},2).attacker.dmg,19);
 const result=resolveCombat(b,f,{},{},2,{rng:()=>0});
 assert.ok(result.finalState.attackerUses<20);
 assert.ok(result.events.every(ev=>ev.actorId===b.id));
 b.promoted=false;
 assert.equal(canAttackAtDistance(b,1),false);
});
test('Light animation and logistics',()=>{
 for(const crit of [true,false]){
 const m=plan({cls:'priest',home:210,dir:1},{home:610},{hit:true,crit});
 for(let i=0;i<=m.end;i+=16)assert.ok(Number.isFinite(actor(m,i).x));
 }
 assert.equal(victorySixths(5,6),108);assert.equal(victorySixths(1,2),12);
 assert.equal(victorySixths(9,7),0);assert.equal(victorySixths(0,1),0);
 assert.deepEqual(['wood-staff','silver-staff','light-book'].map(partsFor),[0,1,2]);
});
