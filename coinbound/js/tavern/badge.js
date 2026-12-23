import {Table,heroes,gear,rooms,W,H} from './model.js';

// A checkpoint is just the player's input history. Never assign saved fields to
// a Table or build markup from them. All scores, shop offers and physics are
// regenerated with the same fixed time step as play.
const active=phase=>['fly','march','clear'].includes(phase);
const check=ok=>{if(!ok)throw Error('bad_checkpoint')};
const ticks=n=>Number.isSafeInteger(n)&&n>=0&&n<=1600;
const outcomes={won:'cleared',lost:'defeat',retired:'retired'};
export const finishes={
 bronze:['青铜','Bronze'],iron:['精铁','Iron'],silver:['白银','Silver'],
 gold:['黄金','Gold'],black:['黑钢','Black steel']
};

export class RunLog {
 constructor(seed){
  this.seed=seed;
  this.actions=[];
  this.tail=0;
 }
 fire(m,x,y){
  const launch=m.phase==='ready';
  if(!m.fire(x,y))return false;
  if(launch){this.actions.push([[0,x,y]]);this.tail=0}
  else this.actions.at(-1).push([this.tail,x,y]);
  return true;
 }
 tick(m){
  if(active(m.phase))this.tail++;
  m.tick();
 }
 choose(m,key){
  if(!m.choose(key))return false;
  this.actions.push(key);this.tail=0;
  return true;
 }
 snapshot(){
  return {format:1,seed:this.seed,actions:structuredClone(this.actions),tail:this.tail};
 }
 restore(data,hero,table,emit){
  check(typeof hero==='string'&&Object.hasOwn(heroes,hero)&&Number.isInteger(table)&&table>0&&table<=rooms.length);
  const save=data??this.snapshot();
  check(save.format===1&&typeof save.seed==='string'&&/^[a-zA-Z0-9-]{1,16}$/.test(save.seed));
  check(Array.isArray(save.actions)&&save.actions.length<=300&&ticks(save.tail));
  this.actions=[];this.tail=0;this.seed=save.seed;
  const m=new Table(this.seed,undefined,hero);
  // Avoid unbounded replays of malformed saves.
  const advance=until=>{
   while(active(m.phase)&&this.tail<until&&this.tail<1600)this.tick(m);
   check(until===Infinity?!active(m.phase):this.tail===until);
  };
  for(const action of save.actions){
   advance(Infinity);
   if(typeof action==='string'){
    check((action==='sell'||action==='hold'||Object.hasOwn(gear,action))&&this.choose(m,action));
   }else{
    check(m.phase==='ready'&&Array.isArray(action)&&action.length>=1&&action.length<=3);
    for(const [i,input] of action.entries()){
     check(Array.isArray(input)&&input.length===3);
     const [at,x,y]=input;
     check(ticks(at)&&Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=W&&y>=0&&y<=H);
     if(i)advance(at);else check(at===0);
     check(this.fire(m,x,y));
    }
   }
  }
  advance(save.tail);
  check(m.wave+1===table);
  m.emit=emit??(()=>{});
  return m;
 }
}

export class BadgeRun {
 constructor(runId,headers,onStatus=()=>{}){
  this.runId=runId;
  this.headers=headers;
  this.onStatus=onStatus;
  this.pending=[];
  this.log=null;
  this.status='loading';
 }
 async request(body){
  const response=await fetch('/v1/tavern/run',{
   method:'POST',headers:{...this.headers,'Content-Type':'application/json'},
   body:JSON.stringify({runId:this.runId,...body}),signal:AbortSignal.timeout(6500),keepalive:true
  });
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'unavailable');
  return result;
 }
 async open(seed,emit){
  const data=await this.request({action:'resume'});
  if(data.badgeState==='consumed')throw Error('already_consumed');
  check(data.runId===this.runId&&data.badgeState==='locked'&&Number.isSafeInteger(data.revision));
  check(typeof data.hero==='string'&&typeof data.tier==='string'&&Object.hasOwn(heroes,data.hero)&&Object.hasOwn(finishes,data.tier));
  this.spec={hero:data.hero,tier:data.tier,mark:'sun'};
  this.revision=data.revision;
  this.log=new RunLog(seed);
  this.status='saved';
  return this.log.restore(data.checkpoint,data.hero,data.table,emit);
 }
 get stopped(){return ['failed','conflict','consumed'].includes(this.status)||this.ending}
 checkpoint(m){
  if(this.stopped)return;
  const job={action:'checkpoint',table:m.wave+1,checkpoint:this.log.snapshot()};
  // Replace only unsent saves of this same table. Preserve the ordering of
  // cross-table writes so the service can validate progress monotonically.
  if(this.pending.length>1&&this.pending.at(-1).table===job.table)this.pending.pop();
  this.pending.push(job);
  this.flush();
 }
 finish(m){
  if(this.stopped||!Object.hasOwn(outcomes,m.phase))return;
  this.ending=true;
  this.pending.push({action:'settle',outcome:outcomes[m.phase],table:m.wave+1});
  this.flush();
 }
 notify(status){
  this.status=status;
  this.onStatus(status);
 }
 async flush(){
  if(this.busy||!this.pending.length||this.status==='conflict')return;
  this.busy=true;
  this.notify(this.ending?'settling':'saving');
  try{
   while(this.pending.length){
    const job=this.pending[0];
    // Keep these identical if an acknowledgement went missing.
    job.revision??=this.revision;
    job.idempotencyKey??=crypto.randomUUID();
    const result=await this.request(job);
    if(job.action==='checkpoint'){
     if(result.revision!==job.revision+1)throw Error('stale_checkpoint');
     this.revision=result.revision;
    }else if(result.badgeState!=='consumed')throw Error('invalid_receipt');
    this.pending.shift();
   }
   this.notify(this.ending?'consumed':'saved');
  }catch(error){
   this.notify(['stale_checkpoint','already_consumed','run_not_active'].includes(error.message)?'conflict':'failed');
  }finally{this.busy=false}
 }
}

