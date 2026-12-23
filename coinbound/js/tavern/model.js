// Fixed time and arena coordinates keep the interactive game and its replays in sync.
export const DT=1/120, W=720,H=900, L=31,R=689,T=34,B=866, LINE=703, CAP=8;
export const rooms=[
 ['酒馆初战','First round'],['长桌伏兵','Long table'],['醉斧头领','The innkeeper'],
 ['黑市暗巷','Black market'],['走私码头','Smuggler quay'],['银面刺客','Silver mask'],
 ['监狱哨卡','Prison gate'],['重锁囚室','Iron cells'],['铁面狱长','The warden'],
 ['王厅夜宴','Royal banquet'],['禁卫骑阵','Royal cavalry'],['骑士统领','Lord marshal'],
 ['金库密道','Vault stairs'],['御前卫队','Royal guard'],['摄政王','The regent']
];
export const heroes={
 sword:['剑士','Swordsman','空中追击强化下一击，伤害 +2','Redirect for +2 on the next hit'],
 fighter:['战士','Fighter','重币砸中敌人，震伤周围敌人','Heavy impacts damage nearby foes'],
 cavalier:['骑士','Cavalier','长距离冲刺，按路程追加至多 4 点伤害','Long runs add up to 4 damage'],
 archer:['弓手','Archer','主币碰壁或撞桩，向最近敌人射箭','Banks shoot arrows at nearby foes'],
 thief:['盗贼','Thief','高速轻币，从背后击中敌人可窃金并增伤','Fast backstabs steal gold and deal extra damage'],
 armor:['重甲','Sentinel','每桌挡一次伤害，每弹首撞压制全军推进','Block one hit per table. First hit slows the march']
};
export const gear={
 split:['双铸','Twin die','发射时多弹出一枚小币','Launch a second, smaller coin'],
 dash:['回风','Second wind','每弹多一次空中追击','Redirect twice each shot'],
 burn:['火绒','Tinder','击破敌人时引燃相邻的敌人和木桶','Kills ignite adjacent foes and kegs'],
 wall:['磨锋','Hone','主币碰壁或撞桩后下次撞击伤害 +2','Main coin banks add +2 to the next hit'],
 pierce:['穿甲','Piercer','每次直接撞击多造成 1 伤害','Deal +1 on direct hits'],
 heal:['补给','Supplies','立刻修复 4 点城防','Repair 4 guard now'],
 spark:['雷石','Spark','每弹前 3 次碰壁或撞桩时电击一名敌人','Shock a foe on the first 3 banks'],
 splitter:['碎星','Splinter','每弹每击杀 3 人分裂一枚小币，至多两枚','Split off a coin every 3 kills, twice per shot'],
 rally:['军号','War horn','蓝币援军每次出手伤害 +2','Allies deal 2 extra damage'],
 risk:['险运','Wager','消耗 2 城防，随后击杀赏金增加 50%','Lose 2 guard for 50% higher bounties'],
 haste:['飞火','Flare','追击起点爆发，震伤附近敌人','Redirects blast nearby enemies'],
 oath:['铁誓','Iron oath','每桌多抵挡一次伤害，首领越线除外','Block an extra hit per table, except a boss breach'],
 frost:['寒铁','Frost','每桌前两弹减缓敌军推进','Slow the march on the first two shots'],
 echo:['回响','Echo','每 5 连击对血量最高的敌人追加 2 伤害','Every 5 hits deal 2 to the toughest foe'],
 comet:['烈酒','Firewater','木桶爆炸范围扩大，伤害 +2','Kegs have a larger blast and +2 damage'],
 salvage:['寻金','Prospector','拾取金币时收益翻倍，立即射出一支箭','Coin pickups pay double and fire an arrow'],
 blade:['断刃','Finisher','撞击后余 1 血的普通敌人直接斩杀','Finish regular foes left at 1 HP after impact'],
 lantern:['灯火','Beacon','每桌首次达到 12 连击时恢复 1 城防','Restore 1 guard at 12 hits, once per table']
};
export const friends={
 archer:['箭雨','Volley'],fighter:['震斧','Cleave'],armor:['守护','Guard'],cavalier:['突阵','Charge'],thief:['窃金','Plunder']
};
export const bossTips={
 2:['先消灭弓手，解除头领护盾','Defeat the archers to break the shield'],
 5:['碰壁或撞桩，本弹破盾','Bank off a wall or post to break the shield this shot'],
 8:['撞任一蓝币，永久打碎牢锁','Hit a blue ally to break the lock'],
 11:['空中追击，本弹破盾','Redirect in flight to break the shield this shot'],
 14:['碰壁、追击、五连击依次破盾','Bank, redirect and chain 5 hits in order']
};
const regentTips=[
 ['一阶段 · 碰壁或撞桩破盾','I · Bank off a wall or post'],
 ['二阶段 · 追击破盾','II · Redirect to break the shield'],
 ['三阶段 · 本弹达 5 连击破盾','III · Chain 5 hits this shot']
];
const layout=[
 ['1.2.1','.1*1.','..1..','1...1'],
 ['.2.2.','1*2*1','.2.2.','..2..','1...1'],
 ['2.B.2','.*.*.','2.2.2','.1.1.','..1..'],
 ['.23.2','.1*.3','.32.1','#..#.','.2..1'],
 ['21..3','2*.3*','31.12','..#..','12..2'],
 ['3.B.3','..3.*','3..23','.#.2.','3.2.2'],
 ['3...3','2.*.2','3.3.3','.#.#.','1.2.1'],
 ['22.32','*2.1*','33.32','..#..','1..21'],
 ['3.B.3','..3..','*...*','2#.#2','3.3.3'],
 ['2.321','3*..3','22.2*','..32.','2..32'],
 ['3.2.3','32..*','2*2.3','...#.','23..3'],
 ['3.B.3','*232*','2.3.2','3.*.3','.2.2.'],
 ['2.333','3.2*2','2.3.3','.#.2.','3.3*2'],
 ['33.33','23.3*','32.33','..#33','*2232'],
 ['3.B.3','*3.3*','33*33','23.32','..3..']
];
// For authored post lanes, leave the post column empty above the obstacle.
const pairs=[['archer','fighter'],['cavalier','thief'],['armor','archer'],['fighter','thief'],['armor','cavalier'],['archer','fighter']];
const troop=[
 ['bandit-sword','bandit-axe','bandit-cav'],
 ['assassin-blade','bandit-axe','bandit-sword'],
 ['kingdom-armor','kingdom-axe','bandit-cav'],
 ['kingdom-cav','kingdom-axe','kingdom-armor'],
 ['kingdom-armor','kingdom-cav','assassin-blade']
];
const bossNames=['bandit-axe','assassin-boss','kingdom-armor','kingdom-cav','regent-boss'];
const profiles={
 // radius, release speed, drag, redirect speed
 sword:[40,1420,595,1570],fighter:[45,1230,522,1400],cavalier:[39,1520,643,1650],
 archer:[35,1430,660,1520],thief:[33,1700,710,1840],armor:[46,1220,490,1360]
};
const len=(x,y)=>Math.hypot(x,y);
const distance=(a,b)=>len(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function randomStream(seed){
 let s=2166136261;
 for(const l of seed)s=Math.imul(s^l.charCodeAt(0),16777619);
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
}
export function day(){
 let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('');
}
export function normal(x,y){
 let n=len(x,y);return n<.001?[0,-1]:[x/n,y/n];
}
function bounce(v,p){
 let [nx,ny]=normal(v.x-p.x,v.y-p.y),dot=v.vx*nx+v.vy*ny;
 v.x=p.x+nx*(v.r+p.r+.02);v.y=p.y+ny*(v.r+p.r+.02);
 if(dot>=0)return false;
 v.vx-=2*dot*nx;v.vy-=2*dot*ny;return true;
}
function rail(v){
 let h=false;
 if(v.x<L+v.r||v.x>R-v.r){
  v.vx=(v.x<L+v.r?1:-1)*Math.abs(v.vx); v.x=clamp(v.x,L+v.r,R-v.r);h=true;
 }
 if(v.y<T+v.r||v.y>B-v.r){
  v.vy=(v.y<T+v.r?1:-1)*Math.abs(v.vy);v.y=clamp(v.y,T+v.r,B-v.r);h=true;
 }
 return h;
}
export class Table{
 constructor(seed,emit=()=>{},hero='sword'){
  this.hero=Object.hasOwn(heroes,hero)?hero:'sword';
  this.seed=String(seed);this.emit=emit;this.wave=0;this.gold=0;this.tax=0;this.hp=CAP;this.gear=[];
  this.kills=0;this.best=0;this.shots=0;this.escaped=0;this.cargo=0;this.turn=0;this.age=0;this.combo=0;
  this.setup();
 }
 get enemies(){return this.pieces.filter(p=>p.side==='red'&&p.hp>0)}
 get boss(){return this.pieces.find(p=>p.boss&&p.hp>0)}
 get bossHint(){
  const p=this.boss;
  if(!p)return null;
  if(!p.shield)return ['已破盾 · 集火首领','Shield down · hit the boss'];
  if(p.bossStage===3&&this.enemies.length===1)return ['独战 · 撞蓝币或五连击破盾','Solo · hit a blue ally or chain 5'];
  return p.bossStage?regentTips[p.bossStage-1]:bossTips[this.wave];
 }
 get ball(){return this.balls[0]}
 get canFire(){return this.phase==='ready'||(this.phase==='fly'&&this.dashes>0&&this.enemies.length>0)}
 has(g){return this.gear.includes(g)}
 event(type,p,extra={}){this.emit({type,x:p.x,y:p.y,combo:this.combo,...extra})}
 skill(p,label,fx=this.hero){
  if(this.skillLock&&fx!=='boss')return;
  this.event('skill',p,{fx,label});this.skillLock=.39;
 }
 setup(){
  const rand=randomStream(this.seed+'-board-'+this.wave),zone=Math.floor(this.wave/3),set=troop[zone];
  this.pieces=[];this.coins=[];this.turn=0;this.combo=0;this.roundEarned=0;this.lost=0;
  this.blocks=Number(this.has('oath'))+Number(this.hero==='armor');this.barrier=this.blocks>0;
  this.lit=false;this.skillLock=0;this.age=0;this.options=[];
  const flip=rand()<.5;
  // Small authored lane offsets change bank angles daily. Keep the tutorial
  // and every boss centered. Every column stays clear of both ally lanes.
  const jitter=randomStream(this.seed+'-banks-'+this.wave);
  const xs=Array.from({length:5},(_,i)=>!this.wave||i===2?0:Math.round((jitter()-.5)*(i===0||i===4?6:16)));
  const ys=layout[this.wave].map((_,j)=>!this.wave||!j?0:Math.round((jitter()-.5)*10));
  layout[this.wave].forEach((row,j)=>[...row].forEach((k,i)=>{
   const x=360+((i-2)*100+xs[i])*(flip?-1:1),y=127+j*107+ys[j];
   if(k==='.'){
    if(j>=1&&j<=3&&rand()<.52)this.coins.push({x,y,r:17,value:15});
    return;
   }
   if(k==='#'){this.pieces.push({x,y,name:'post',side:'post',r:32,hp:1,max:1});return}
   const boss=k==='B',hp=boss?[14,23,28,39,60][zone]:k==='*'?1:+k+[0,1,2,4,6][zone];
   const name=k==='*'?'keg':boss?bossNames[zone]:set[Math.floor(rand()*set.length)];
   const p={x,y,r:boss?52:k==='*'?35:41,side:k==='*'?'keg':'red',name,hp,max:hp,boss};
   if(boss){p.shield=true;if(zone===4)p.bossStage=1}
   this.pieces.push(p);
  }));
  const queue=this.enemies.filter(p=>!p.boss&&p.y<=365);
  const archers=[0,1,2,1,2,2,2,3,2,3,3,4,4,4,4][this.wave];
  for(let i=0;i<archers&&queue.length;i++){
   const p=queue.splice(Math.floor(rand()*queue.length),1)[0];
   p.clock=1+(i%3);p.name=['bandit-bow','assassin-bow','kingdom-bow','kingdom-bow','kingdom-bow'][zone];
  }
  const pair=pairs[this.wave%pairs.length];
  for(let j=0;j<2;j++)this.pieces.push({x:j?641:79,y:400+Math.round(rand()*160),name:pair[flip?1-j:j],side:'ally',r:35,hp:1});
  if(!this.wave)this.coins.push({x:360,y:533,r:17,value:15});
  this.coins.push({x:260,y:627,r:17,value:15},{x:460,y:627,r:17,value:15});
  this.ready(360);
 }
 ready(x){
  const launchY=Math.max(792,(this.boss?.y||0)+52+profiles[this.hero][0]+2);
  this.balls=[{x:clamp(x,90,630),y:launchY,vx:0,vy:0,r:profiles[this.hero][0],power:0,run:0}];
  this.phase='ready';this.dashes=1+Number(this.has('dash'));
  this.fury=false;this.slow=false;this.shotKills=0;this.sparks=0;this.queuedEcho=0;
  for(const p of this.pieces){
   p.used=p.spent||false;p.lock=0;p.chipped=false;
   if(p.boss&&[5,11].includes(this.wave))p.shield=true;
   if(p.bossStage===3)p.stageCombo=0;
  }
 }
 predict(x,y){
  const b={...this.ball},[vx,vy]=normal(x-b.x,y-b.y);b.vx=vx*5;b.vy=vy*5;
  const pts=[{x:b.x,y:b.y}];let mark=null;
  for(let i=0;i<194;i++){
   b.x+=b.vx;b.y+=b.vy;
   if(rail(b))pts.push({x:b.x,y:b.y});
   mark=this.pieces.find(p=>p.hp>0&&distance(b,p)<b.r+p.r);
   if(mark)break;
  }
  pts.push({x:b.x,y:b.y});return {pts,mark};
 }
 fire(x,y){
  if(!this.canFire||!Number.isFinite(x)||!Number.isFinite(y))return false;
  const b=this.ball,[nx,ny]=normal(x-b.x,y-b.y),dash=this.phase==='fly';
  if(!dash){
   this.combo=0;this.turn++;this.shots++;this.phase='fly';this.age=0;
   if(this.has('split')){
    this.balls.push({...b,r:25,vx:(nx*.94-ny*.34)*1240,vy:(ny*.94+nx*.34)*1240,small:true});
   }
  }else{
   this.dashes--;b.power=Math.max(this.hero==='sword'?2:1,b.power);this.age=Math.min(this.age,1.35);
   if(this.hero==='sword')this.skill(b,['拔刀','Quickdraw']);
   this.breakShield('dash');
   if(this.has('haste')){this.event('blast',b);this.burst(b,145,2)}
  }
  const speed=profiles[this.hero][dash?3:1]*(dash ? .90 : 1);
  b.vx=nx*speed;b.vy=ny*speed;
  this.event(dash?'dash':'launch',b);return true;
 }
 earn(p,value){
  if(value<=0)return;
  this.gold+=value;this.roundEarned+=value;this.event('coin',p,{value});
 }
 chain(p){
  this.combo++;this.best=Math.max(this.best,this.combo);
  if(this.combo%5===0){
   this.event('combo',p);this.fury=true;
   if(this.has('echo'))this.queuedEcho++;
  }
  if(this.combo>=5)this.breakShield('combo');
  if(this.combo>=12&&!this.lit&&this.has('lantern')){
   this.lit=true;this.hp=Math.min(CAP,this.hp+1);this.skill(p,['灯火 +1','Beacon +1'],'gear');
  }
 }
 breakShield(key){
  const p=this.boss;
  if(!p?.shield)return;
  const trigger=p.bossStage?['bank','dash','combo'][p.bossStage-1]:({2:'archers',5:'bank',8:'ally',11:'dash'})[this.wave];
  const soloAssist=p.bossStage===3&&key==='ally'&&this.enemies.length===1;
  if(trigger!==key&&!soloAssist)return;
  if(key==='combo'&&this.combo-(p.stageCombo||0)<5)return;
  if(key==='archers'&&this.enemies.some(a=>a.clock))return;
  p.shield=false;this.skill(p,['破盾','Shield broken'],'boss');
 }
 burst(p,r,dmg){
  // Every propagation depends on an actual kill. Dead pieces are marked
  // before resolving the next burst, so even a closed ring of kegs ends.
  for(const a of this.pieces)if(a!==p&&a.hp>0&&distance(a,p)<r)this.strike(a,dmg,p);
 }
 strike(p,dmg,from,fx){
  if(p.hp<=0||!['red','keg'].includes(p.side))return;
  const before=p.hp;
  if(p.boss&&from)dmg=1;
  if(p.shield){
   // An intact shield absorbs all secondary strikes. A direct hit can chip
   // it once per shot, and still builds the regent's combo breaker.
   const blocked=from||p.chipped;
   if(blocked){
    if(!from)this.chain(p);
    return;
   }
   p.chipped=true;dmg=1;
  }
  if(p.bossStage&&p.bossStage<3){
   // Each section of the regent's life bar must be broken separately.
   const floor=(3-p.bossStage)*p.max/3;
   if(p.hp-dmg<=floor){
    dmg=p.hp-floor;p.bossStage++;p.stageCombo=this.combo+1;p.shield=true;this.skill(p,regentTips[p.bossStage-1],'boss');
   }
  }
  p.hp=Math.max(0,p.hp-dmg);
  if(!p.hp&&p.clock)this.breakShield('archers');
  this.chain(p);
  if(from)this.event('bolt',p,{from:{x:from.x,y:from.y},fx});
  if(p.side==='keg'){
   this.event('blast',p);
   this.burst(p,this.has('comet')?225:164,this.has('comet')?5:3);
   return;
  }
  this.event(p.hp?'hit':'kill',p,{dmg:before-p.hp,boss:p.boss});
  if(!p.hp){
   this.kills++;this.shotKills++;
   this.earn(p,Math.round(((p.boss?150:18)+Math.min(30,this.combo*3))*(this.has('risk')?1.5:1)));
   if(p.boss){this.hp=Math.min(CAP,this.hp+2);this.skill(p,['首领奖励','Boss defeated'],'boss')}
   if(this.shotKills%3===0&&this.shotKills<=6&&this.has('splitter')){
    // Use the player's current velocity for a deterministic cross-cut.
    const b=this.ball,[nx,ny]=normal(b.vx,b.vy),sign=this.shotKills===3?1:-1;
    this.balls.push({x:b.x,y:b.y,r:23,vx:-ny*sign*1250,vy:nx*sign*1250,small:true,power:0,run:0});
    this.skill(b,['碎星','Splinter'],'gear');
   }
   if(this.has('burn'))this.burst(p,116,1);
  }
 }
 assist(p){
  if(p.used)return;
  p.used=true;if(['thief','armor'].includes(p.name))p.spent=true;
  this.chain(p);this.event('ally',p,{name:p.name});
  let all=this.enemies.sort((a,b)=>distance(p,a)-distance(p,b));
  if(p.name==='armor')this.hp=Math.min(CAP,this.hp+1);
  if(p.name==='thief')this.earn(p,36);
  if(p.name==='cavalier'&&all.length)all=all.filter(a=>Math.abs(a.y-all[0].y)<98);
  const count={archer:3,armor:1,fighter:2,thief:1,cavalier:6}[p.name];
  for(const a of all.slice(0,count))this.strike(a,(p.name==='fighter'?3:2)+(this.has('rally')?2:0),p);
 }
 bolt(b,dmg,fx='arrow'){ 
  const p=this.enemies.sort((a,c)=>distance(a,b)-distance(c,b))[0];
  if(p)this.strike(p,dmg,b,fx);
 }
 bank(b){
  if(b.cool>0)return;
  b.cool=.084;
  this.breakShield('bank');
  if(this.has('wall')&&!b.small)b.power=2;
  if(this.hero==='archer'&&!b.small){this.skill(b,['跳射','Bank shot']);this.bolt(b,1)}
  if(this.has('spark')&&this.sparks<3){this.sparks++;this.bolt(b,2,'spark')}
  this.event('wall',b);
 }
 impact(b,p){
  p.lock=.10;
  let dmg=2+Number(this.has('pierce'))+b.power+Number(this.fury);
  if(this.hero==='cavalier'&&!b.small){
   const boost=Math.min(4,Math.floor(b.run/185));
   if(boost)this.skill(p,['突阵 +'+boost,'Charge +'+boost]);
   dmg+=boost;
  }else if(this.hero==='thief'&&b.vy>0&&p.side==='red'){
   dmg+=3;
   if(!p.robbed){this.earn(p,25);p.robbed=true}
   this.skill(p,['背刺','Backstab']);
  }else if(this.hero==='armor'&&!this.slow){
   this.slow=true;this.skill(p,['压阵','Hold fast']);
  }
  if(b.small)dmg=Math.ceil(dmg/2);
  if(!p.boss&&p.hp===dmg+1&&this.has('blade'))dmg++;
  b.power=0;b.run=0;
  this.strike(p,dmg);
  if(this.hero==='fighter'&&p.side==='red'&&!b.small){
   this.skill(p,['震击','Shockwave']);
   this.burst(p,133,1);
  }
 }
 move(b){
  if(!b.vx&&!b.vy)return;
  b.cool=Math.max(0,(b.cool||0)-DT);
  b.x+=b.vx*DT;b.y+=b.vy*DT;b.run+=len(b.vx,b.vy)*DT;
  if(rail(b))this.bank(b);
  for(const c of this.coins)if(!c.used&&distance(b,c)<b.r+c.r){
   c.used=true;
   const salvage=this.has('salvage');
   this.earn(c,c.value*(salvage?2:1));
   if(salvage)this.bolt(c,2);
  }
  for(const p of this.pieces){
   if(!p.hp||distance(p,b)>=p.r+b.r)continue;
   if(p.side==='ally'){
    if(bounce(b,p)){
     this.breakShield('ally');
     if(!p.used){
      const f=1240/len(b.vx,b.vy);b.vx*=f;b.vy*=f;
      this.assist(p);
     }
    }
   }else if(p.side==='post'){
    if(bounce(b,p))this.bank(b);
   }else{
    if(!p.lock)this.impact(b,p);
    if(p.hp>0)bounce(b,p);
   }
  }
  rail(b);
  const v=len(b.vx,b.vy),k=Math.max(0,v-(profiles[this.hero][2]+v*.31)*DT)/v;
  b.vx*=k;b.vy*=k;
 }
 hurt(p,value,arrow=false){
  if(this.blocks>0&&!p.boss){
   this.blocks--;this.barrier=this.blocks>0;
   this.skill(p,['格挡','Block'],'armor');return;
  }
  this.hp=Math.max(0,this.hp-value);this.event('hurt',p,{value,arrow});
 }
 advance(){
  const fall=(81+Math.floor(this.wave/3)*7)*(this.slow ? .88 : 1)*(this.has('frost')&&this.turn<=2 ? .84 : 1);
  for(const p of this.pieces){
   if(!['red','keg'].includes(p.side)||p.hp<=0)continue;
   if(p.clock&&!--p.clock){
    this.hurt(p,1,true);p.clock=3;
   }
   p.start=p.y;p.end=p.y+fall;
  }
  this.phase='march';this.age=0;this.start={x:this.ball.x,y:this.ball.y};
 }
 finish(){
  if(this.puzzle){
   const won=!this.enemies.length;
   this.phase=won?'won':'lost';this.event(won?'win':'loss',this.ball);return;
  }
  if(!this.enemies.length){
   this.phase='clear';this.age=0;
   this.earn(this.ball,Math.max(0,5-this.turn)*25);
   this.event('win',this.ball);
   return;
  }
  this.advance();
 }
 next(){
  this.pieces=this.pieces.filter(p=>p.hp>0);
  if(this.hp<=0){this.phase='lost';this.event('loss',this.ball);return}
  if(!this.enemies.length){this.finish();return}
  this.ready(this.ball.x);
 }
 rewards(){
  this.cargo++;
  if(this.wave===rooms.length-1){this.sell();this.phase='won';return}
  const pool=Object.keys(gear).filter(g=>!this.has(g)&&(g!=='heal'||this.hp<CAP)&&(g!=='risk'||this.hp>2));
  const rand=randomStream(this.seed+'-gear-'+this.wave);
  this.options=[];
  while(pool.length&&this.options.length<3)this.options.push(pool.splice(Math.floor(rand()*pool.length),1)[0]);
  this.phase='shop';
 }
 get price(){return 80+20*this.wave}
 get gross(){return this.price*this.cargo}
 sell(){this.tax+=this.gross/10;this.gold+=this.gross*9/10;this.cargo=0}
 choose(key){
  if(this.phase!=='shop')return false;
  if(key==='sell')this.sell();
  else if(this.options.includes(key)){
   this.cargo--;
   if(key==='heal')this.hp=Math.min(CAP,this.hp+4);
   else{this.gear.push(key);if(key==='risk')this.hp-=2}
  }else if(key!=='hold')return false;
  this.wave++;this.setup();this.event('shop',this.ball);return true;
 }
 tick(){
  this.age+=DT;this.skillLock=Math.max(0,this.skillLock-DT);
  if(this.phase==='fly'){
   for(const p of this.pieces)if(p.lock)p.lock=Math.max(0,p.lock-DT);
   for(const b of this.balls)this.move(b);
   // Echo is resolved outside of strike() to avoid nested attacks on a
   // not-yet-resolved kill. It can only add one hit for each five.
   while(this.queuedEcho>0){
    this.queuedEcho--;
    const target=this.enemies.sort((a,b)=>b.hp-a.hp)[0];
    if(target)this.strike(target,2,this.ball);
   }
   if(!this.enemies.length||this.age>3.6||this.balls.every(b=>len(b.vx,b.vy)<125))this.finish();
  }else if(this.phase==='march'){
   const t=Math.min(1,this.age/.36),u=t*t*(3-2*t);
   this.ball.y=this.start.y+(792-this.start.y)*u;
   this.ball.x=this.start.x+(clamp(this.start.x,90,630)-this.start.x)*u;
   for(const p of this.pieces){
    if(!p.hp||!['red','keg'].includes(p.side))continue;
    p.y=p.start+(p.end-p.start)*u;
    if(p.y>=LINE){
     p.hp=0;
     if(p.side==='red'){
      this.escaped++;this.lost++;
      this.hurt(p,p.boss?this.hp:2);
      if(p.clock)this.breakShield('archers');
     }
    }
   }
   if(t===1)this.next();
  }else if(this.phase==='clear'&&this.age>.77)this.rewards();
 }
}

