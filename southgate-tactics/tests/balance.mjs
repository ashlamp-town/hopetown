// Reproducible bot mirror series. Deliberately no changes to live RNG.
import {game,draft,step,rng} from '../js/pvp/rules.js';
import {choose} from '../js/pvp/defender.js';
import {maps} from '../js/data/pvpMaps.js';
const rows=[];
const pairs=Math.min(100,Math.max(1,Number(process.argv[2])||15));
for(const [map,m] of Object.entries(maps))for(const level of [20,40])for(const size of [7,8,9,10]){
 const stats={field:m.name.zh,level,size,first:0,second:0,draw:0,rout:0,spent:0,stalemate:0,rounds:0};
 for(let i=0;i<pairs;i++)for(const first of ['B','R']){
   const rand=rng(9801+i),team=draft(size,i%2===1);
   const g=game({map:+map,level,size},{B:team,R:team},0,first);
   while(!g.winner&&g.round<=50)step(g,g.turn,choose(g),0,Math.floor(rand()*2**32));
   if(!g.winner)throw Error('Stalled match '+[size,level,i,first]);
   stats[g.winner==='D'?'draw':g.winner===first?'first':'second']++;
   stats[g.reason]++;stats.rounds+=g.round;
 }
 stats.rounds=Number((stats.rounds/(2*pairs)).toFixed(2));rows.push(stats);
}
console.log(JSON.stringify(rows,null,2));
