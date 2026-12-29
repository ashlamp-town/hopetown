// One audio clock for the cut-in and the fast-map variant. Original Hope Town
// recordings; the attack, contact transient, body and ringing tail are separate.
const kits={
  sword:['sword',.89,1.03],thief:['dagger',1.17,1.19],fighter:['axe',.81,.73],
  archer:['arrow',1,1.04],armor:['lance',.73,.81],cavalier:['lance',1.06,.96],
  priest:['arrow',1,1.28]
};
const pool=new Map(), buses=new WeakMap();
const step=k=>k==='armor'?'step-armor':'step-infantry';
const level=(k,crit)=>crit?1:k==='thief'?.77:.91;
// The source clips have sustained pitched notes. A short prediction filter
// splits the scrape/transient from the note, retaining the original attack
// envelope. Process each decoded clip once, not in the animation loop.
function clean(ctx,buf,name){
 const ring=name==='crit-glint'||name==='sword-unsheathe'||name==='no-damage';
 const dry=ring?.41:name.includes('burst')?.74:name.includes('hit')?.22:.055;
 const out=ctx.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);
 for(let ch=0;ch<buf.numberOfChannels;ch++){
   const x=buf.getChannelData(ch),y=out.getChannelData(ch);
   const order=16,r=new Float64Array(order+1),a=new Float64Array(order+1);
   for(let k=0;k<=order;k++){
     for(let i=k;i<x.length;i++)r[k]+=x[i]*x[i-k];
   }
   let error=r[0]*1.000004;
   a[0]=1;
   for(let k=1;k<=order&&error>.000001;k++){
     let delta=r[k];
     for(let j=1;j<k;j++)delta+=a[j]*r[k-j];
     const coeff=Math.max(-.999,Math.min(.999,-delta/error)),prev=a.slice();
     for(let j=1;j<=k;j++)a[j]+=coeff*prev[k-j];
     error*=1-coeff*coeff;
   }
   let energy=0;
   for(let i=0;i<x.length;i++){
     let residual=x[i];
     for(let j=1;j<=order&&j<=i;j++)residual+=x[i-j]*a[j];
     y[i]=residual+.86*(i?y[i-1]:0);energy+=y[i]*y[i];
   }
   const scale=Math.min(48,Math.sqrt(r[0]/(energy+1e-7)));
   for(let i=0;i<x.length;i++)y[i]=Math.tanh(x[i]*dry+y[i]*scale*(1-dry)*1.57);
 }
 return out;
}
function bus(ctx){
 if(buses.has(ctx))return buses.get(ctx);
 const limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=8;
 limiter.attack.value=.002;limiter.release.value=.12;
 const volume=ctx.createGain();volume.gain.value=.82;
 limiter.connect(volume).connect(ctx.destination);
 // Early reflections, fed only from real samples.
 for(const [ms,amount] of [[.039,.167],[.079,.108],[.129,.057]]){
   const delay=ctx.createDelay(),wet=ctx.createGain(),cut=ctx.createBiquadFilter();
   delay.delayTime.value=ms;wet.gain.value=amount;cut.frequency.value=3250;
   limiter.connect(delay).connect(cut).connect(wet).connect(volume);
 }
 buses.set(ctx,limiter);return limiter;
}
export class DuelMix {
 constructor(manager,root='',muted=()=>manager.muted){
   this.manager=manager;this.base=root;this.muted=muted;
   this.active=new Set();this.bank=new Map();
 }
 url(name){
   return this.base+(name[0]==='@'?'../assets/v6/sfx/'+name.slice(1)+'.wav':'assets/audio/sfx/sfx-'+name+'.ogg');
 }
 warm(roster){
   const ctx=this.manager.ctx;
   if(!ctx)return;
   const names=new Set(['crit-glint','hit-heavy','no-damage','miss','ko-fall','sword-unsheathe','hit-normal','bow-shoot','@fighter-burst']);
   for(const cls of roster){
     const k=kits[cls]?cls:'sword',w=kits[k][0];
     names.add(step(k));names.add('hit-'+w);
     if(k==='archer'){names.add('bow-draw');names.add('bow-shoot')}
     if(k==='fighter')names.add('axe-spin');
     if(k==='cavalier'||k==='armor')names.add('lance-spin');
     if(k!=='priest'){
       for(const part of ['attack','hit','burst'])names.add('@'+k+'-'+part);
     }
   }
   const promises=[];
   for(const name of names){
     const url=this.url(name);
     if(!pool.has(url)){
       pool.set(url,fetch(url).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
        .then(raw=>ctx.decodeAudioData(raw)).then(b=>clean(ctx,b,name)).catch(()=>{pool.delete(url);return null}));
     }
     promises.push(pool.get(url).then(buf=>{if(buf)this.bank.set(name,buf)}));
   }
   return Promise.all(promises);
 }
 // Each tap is a time slice. A short fade avoids clicks at the edit points.
 play(name,vol,rate=1,pan=0,delay=0,start=0,span=1,cut=0){
   const ctx=this.manager.ctx,buf=this.bank.get(name);
   if(!buf||this.muted()||ctx.state!=='running'||buf.duration<=start)return;
   const at=ctx.currentTime+delay,length=Math.min(span,(buf.duration-start)/rate);
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buf;
   const swing=name.endsWith('-attack')||name==='miss'||name.endsWith('spin');
   if(swing){
     src.playbackRate.setValueAtTime(rate*1.18,at);
     src.playbackRate.exponentialRampToValueAtTime(rate*.53,at+Math.min(.23,length));
   }else src.playbackRate.value=rate;
   gain.gain.setValueAtTime(.0001,at);
   gain.gain.linearRampToValueAtTime(vol,at+.0015);
   gain.gain.setValueAtTime(vol,at+length*.61);
   gain.gain.exponentialRampToValueAtTime(.0001,at+length);
   let out=src;
   if(cut){
     const filter=ctx.createBiquadFilter();filter.type=cut<0?'highpass':'lowpass';
     filter.frequency.value=Math.abs(cut);filter.Q.value=.48;
     out=out.connect(filter);
   }
   out=out.connect(gain);
   if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;out=out.connect(p)}
   out.connect(bus(ctx));this.active.add(src);
   src.onended=()=>{out.disconnect();this.active.delete(src)};
   src.start(at,start);src.stop(at+length);
 }
 stop(){
   for(const s of this.active)s.stop();
   this.active.clear();
 }
 contact(k,pan,c,block,follow,target){
   const [w,,pitch]=kits[k]||kits.sword,v=pitch*(follow?1.078:1),gain=level(k,c);
   const tap=(id,volume,speed,delay,span,filter=0,side=pan)=>this.play(id,gain*volume,speed,side,delay,0,span,filter);
   if(target&&block){
     const shield=target==='armor';
     tap('hit-normal',.52,shield?.81:1.16,0,.09,3600);
     if(shield)tap('hit-heavy',.51,.89,.003,.19,750);
     tap('no-damage',.69,shield?.84:1.14,0,.32,-570);
     this.play('sword-unsheathe',.33,shield?.86:1.23,pan,.013,.032,shield?.41:.24,-790);
     return;
   }
   if(target&&!c){
     const iron=target==='armor',heavy=k==='fighter'||k==='armor';
     tap('hit-'+w,.71,v,0,heavy?.29:.17,6000);
     tap('@'+k+'-hit',.45,v*1.11,.004,.19,-1050);
     tap('hit-heavy',heavy?.69:.41,v*(heavy?1.1:1.42),.004,heavy?.24:.14,iron?940:620);
     if(iron)this.play('sword-unsheathe',.3,v,pan,.016,.04,.21,-920);
     return;
   }
   if(block){
     tap('hit-normal',.56,.88,.003,.17,3200);
     tap('bow-shoot',.47,.79,0,.13,-800);
     tap('no-damage',.46,.79,.003,.26,-590);
     tap('no-damage',.29,1.12,.014,.27,-850,-pan*.3);
     this.play('sword-unsheathe',.31,.84,pan,.027,.032,.32,5200);
     return;
   }
   if(k==='priest'){
     tap('crit-glint',.45,.91,0,.45);tap('hit-heavy',.57,.96,0,.4);return;
   }
   // A low, short body on the contact frame. The higher overtone arrives
   // separately. No doubled explosion for a blocked blow or a miss.
   tap('hit-'+w,.48,v*.93,0,.24,k==='archer'?4200:5600);
   tap('@'+k+'-hit',k==='archer'?.19:.36,v*1.2,.002,k==='archer'?.14:.27,-1360);
   tap('bow-shoot',.68,v*.57,.002,.16,5500);
   tap('bow-shoot',.39,v*.94,.014,.16,-920);
   tap('@fighter-burst',c?.7:.38,k==='thief'?1.5:1.13,0,.33,1350);
   tap('hit-heavy',c?.62:.45,v*1.24,.006,c?.48:.23,560);
   if(k!=='archer'){
     tap('no-damage',k==='armor'?.39:.26,v*.9,.008,.31,-970);
     this.play('sword-unsheathe',.26,v*.87,pan,.011,.039,.37,-500);
   }
   if(c){
     tap('@'+k+'-burst',.84,.76,.023,.65);
     tap('hit-'+w,.23,.71*v,.073,.29,2400,-pan);
     tap('@'+k+'-hit',.22,.81*v,.097,.36,3600,-pan*.6);
   }
 }
 tick(m,prev,t){
   if(m.e.broke)return;
   if(this.muted()){if(this.active.size)this.stop();return}
   const {k,c,shot,blink,wind,hit,release,back,end,dir,e,a}=m;
   const at=time=>prev<time&&t>=time,l=-dir*.32,r=dir*.39;
   const v=(kits[k]||kits.sword)[1]*(e.isFollowUp?1.06:1);
   if(c&&at(72)){
     if(k!=='archer'&&k!=='fighter')this.play('crit-glint',.135,k==='thief'?.85:.68,l,0,0,.23,-940);
     this.play('sword-unsheathe',.18,k==='fighter'?.51:k==='archer'?.84:.62,l,.016,.035,.34,4500);
     if(k==='fighter'&&!(m.flow&&m.melee))this.play('axe-spin',.12,1.04,l,.08,.014,.46,3100);
     if(k==='cavalier'&&!(m.flow&&m.melee)||k==='armor')this.play('lance-spin',.12,1.16,l,.07,.035,.39,3300);
   }
   if(at(wind*(c?.46:.28))){
     if(k==='archer')this.play('bow-draw',.12,1.26,l,0,.08,.17,-1550);
     if(k==='priest')this.play('crit-glint',.37,.79,l);
     if(c&&!shot)this.play('@'+k+'-attack',.27,v*.67,l,0,.018,.2,4100);
   }
   if(c&&k==='armor'&&at(wind*.79))this.play('step-armor',.56,.84,l,0,0,.19);
   if(!shot&&at(wind-32))this.play(step(k),.17,v,l,0,0,.14,900);
   if(at(shot?wind:Math.max(wind-32,hit-(k==='fighter'?210:115)))){
     if(k==='archer')this.play('bow-shoot',.48,a.cart?.73:1,l);
     if(k!=='priest')this.play('@'+k+'-attack',k==='archer'?.28:.59,v,l*.55,0,0,.35);
     if(blink||k==='cavalier')this.play('miss',.18,.68,0,0,0,.19,2400);
   }
   if(at(hit)){
     if(e.hit)this.contact(k,r,c,e.noDamage,e.isFollowUp,m.flow&&m.melee?m.b.cls:null);
     else this.play('miss',.32,.68,r,0,.045,.22,3000);
   }
   if(c&&k==='thief'&&!m.shadow&&at(release+45))this.play('hit-dagger',.37,1.21,r,0,0,.19);
   if(e.targetDefeated&&at(release+134))this.play('ko-fall',.45,.91,r);
   if(blink&&!m.shadow&&at(back))this.play('@'+k+'-attack',.27,1.38,0);
   if(!shot&&at(end-108))this.play(step(k),.095,.79,l,0,0,.16,730);
 }
}
