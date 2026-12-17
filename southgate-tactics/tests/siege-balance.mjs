import {game,step,draft,rng} from '../js/pvp/rules.js';
import {choose} from '../js/pvp/defender.js';
function noRiders(size){
  const bench=draft(10);
  const team=draft(size);
  for(const [rider,replacement,runner] of [[3,8,4],[7,9,0]]){
    if(!team[rider])continue;
    team[rider]={...bench[replacement],slot:runner};
    team[runner].slot=rider;
  }
  return team;
}
const pairs=Number(process.argv[2])||15;
for(const size of [7,8])for(const level of [20,40])for(const mirror of [true,false]){
 const stats={size,level,mirror,B:0,R:0,D:0,first:0,shotsB:0,shotsR:0,earlyB:0,earlyR:0,rounds:0};
 for(let i=0;i<pairs;i++)for(const first of ['B','R']){
   const rand=rng(11479+i);
   const g=game({map:3,level,size},{B:draft(size),R:mirror?draft(size):noRiders(size)},0,first);
   while(!g.winner&&g.round<=50)step(g,g.turn,choose(g),0,Math.floor(rand()*2**32));
   if(!g.winner)throw Error('Stalled match '+[size,level,i,first,mirror]);
   stats[g.winner]++;stats.first+=Number(g.winner===first);stats.rounds+=g.round;
   for(const e of g.log){
     if(e.cart)stats['shots'+e.side]++;
     if(e.claim&&e.round===1)stats['early'+e.side]++;
   }
 }
 console.log(JSON.stringify(stats));
}
