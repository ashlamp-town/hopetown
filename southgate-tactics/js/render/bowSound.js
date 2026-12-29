// Recurve bow Foley. A few short, deterministic mono buffers per audio context.
// Source lifetimes, mute and skip are owned by the same DuelMix as melee.
const banks=new WeakMap();
const rate=32000, ms=rate/1000, tau=Math.PI*2;
const lengths={quiver:182,turn:239,nock:118,draw:286,tension:298,glint:226,
  loose:258,bolt:280,pass:193,guard:428,pierce:331,break:597,fall:260};

function sound(ctx,id){
  let bank=banks.get(ctx);
  if(!bank){bank=new Map();banks.set(ctx,bank)}
  if(bank.has(id))return bank.get(id);
  const buf=ctx.createBuffer(1,lengths[id]*ms,rate),x=buf.getChannelData(0);
  let seed=24619+id.charCodeAt(0);
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
  // Durations in ms. A fast attack, then a tapered decay to exact silence.
  function layer(start,len,attack,amp,fn){
    const a=Math.round(start*ms),n=Math.min(Math.round(len*ms),x.length-a);
    const k=Math.max(1,Math.round(attack*ms));
    for(let i=0;i<n;i++){
      const env=i<k?i/k:((n-i)/(n-k))**3;
      x[a+i]+=amp*env*fn(i,i/n);
    }
  }
  function ring(start,len,amp,pitch,end=pitch,attack=.7){
    let phase=0;
    layer(start,len,attack,amp,(_,u)=>{
      phase+=tau*(end+(pitch-end)*(1-u)**8)/rate;
      return Math.sin(phase);
    });
  }
  function rush(start,len,attack,amp,lo,hi){
    let l=0,h=0;
    const low=1-Math.exp(-tau*lo/rate),high=1-Math.exp(-tau*hi/rate);
    layer(start,len,attack,amp,()=>{
      const v=noise();
      h+=high*(v-h);l+=low*(v-l);
      return h-l;
    });
  }
  const crit=id==='bolt'||id==='break';
  switch(id){
    case 'quiver':
      rush(0,170,54,.36,1750,8890);
      rush(24,130,28,.46,370,1700);
      for(let i=0;i<3;i++)ring(i*29,45,.085,1030+123*i,830);
      break;
    case 'turn':
      rush(0,217,76,.77,180,1300);
      rush(27,178,47,.29,1600,6000);
      ring(20,178,.063,935,428,55);
      break;
    case 'nock':
      rush(0,28,.4,.77,1200,9200);
      ring(0,40,.29,1540,1300);ring(1,78,.20,728,610);
      ring(14,88,.12,2300);
      break;
    case 'draw':case 'tension':
      // Tiny, increasingly close creaks as the limbs load up.
      rush(0,274,170,.19,360,3250);
      for(let j=0;j<11;j++){
        const t=j*(29-j*.74),hz=365+j*17+noise()*34;
        ring(t,56,.04+.003*j,hz,hz*.88,3);
        rush(t,20,2,.12,1700,5200);
      }
      if(id==='tension')rush(43,246,177,.5,70,850);
      break;
    case 'glint':
      rush(0,220,90,.23,1800,9200);
      for(const [i,hz] of [1350,2025,2700,4080].entries())
        ring(5+i*14,212,.085-i*.012,hz,hz,3);
      break;
    case 'loose':case 'bolt':{
      // The initial snap excites a short damped string. High modes fade first.
      const wire=new Float32Array(crit?137:110);
      for(let i=0;i<wire.length;i++)wire[i]=noise();
      layer(0,239,.6,.49,i=>{
        const k=i%wire.length;
        return wire[k]=.979*(wire[k]*.56+wire[(k+1)%wire.length]*.44);
      });
      ring(0,196,.35,crit?383:446,crit?192:235);
      ring(0,103,.18,1170,702);
      rush(0,34,.7,.88,950,12300);
      rush(1,88,3,.75,200,1900);
      if(crit)ring(2,192,.36,245,79);
      break;
    }
    case 'pass':
      rush(0,188,30,.61,600,4800);
      ring(0,128,.105,1830,649,26);
      break;
    case 'guard':
      rush(0,46,.5,.95,1600,11800);
      ring(0,106,.28,920,715);
      for(const [i,hz] of [1322,1986,3107,4738].entries())
        ring(i*.4,425-i*61,.24-i*.04,hz);
      ring(35,147,.067,4350,2730);
      break;
    case 'pierce':case 'break':
      // Arrowhead crack, steel resonance, then shaft vibration and low body.
      rush(0,32,.35,1.25,840,12200);
      rush(2,112,4,.85,200,4500);
      ring(0,119,.24,1850,1430);ring(1,175,.15,3410);
      ring(2,crit?321:218,.82,261,crit?59:88);
      ring(17,245,.16,412,222);
      for(let i=0;i<6;i++)rush(i*8+4,22,2,.38,1850,7570);
      if(crit){
        rush(0,432,5,1.46,70,1320);rush(15,537,20,.70,120,2650);
        ring(7,454,.51,119,45);
        ring(21,413,.13,1247);ring(26,395,.09,2501);
      }
      break;
    case 'fall':
      rush(0,238,9,.96,100,1820);ring(1,178,.42,122,48);
      rush(52,148,3,.25,520,3600);
      break;
  }
  // Tame the snap without a compressor delay on the impact frame.
  let peak=.01;
  for(let i=0;i<x.length;i++){x[i]=Math.tanh(x[i]);peak=Math.max(peak,Math.abs(x[i]))}
  for(let i=0;i<x.length;i++)x[i]/=peak;
  bank.set(id,buf);
  return buf;
}

function play(mix,id,level,pan,to=pan){
  const ctx=mix.manager.ctx,buf=sound(ctx,id);
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buf;gain.gain.value=level;
  const stereo=ctx.createStereoPanner?.();
  const now=ctx.currentTime;
  src.connect(gain);
  if(stereo){
    stereo.pan.setValueAtTime(pan,now);
    if(pan!==to)stereo.pan.linearRampToValueAtTime(to,now+.084);
    gain.connect(stereo).connect(ctx.destination);
  }else gain.connect(ctx.destination);
  src.onended=()=>{mix.active.delete(src);src.disconnect();gain.disconnect();stereo?.disconnect()};
  mix.active.add(src);
  src.start(now);
}

export function tickBowSound(mix,m,prev,t){
  if(!m.bow||m.e.broke)return false;
  const ctx=mix.manager.ctx;
  if(!ctx)return false;
  if(mix.muted()||ctx.state!=='running'){
    if(mix.active.size)mix.stop();
    return true;
  }
  const {dir,c,e,wind,hit,release}=m;
  const at=when=>prev<when&&t>=when,frame=f=>at(f*1000/60);
  const from=-dir*.42,to=dir*.44;
  if(frame(c?13:9))play(mix,'quiver',.20,from);
  if(c&&frame(28))play(mix,'turn',.33,from,0);
  if(frame(c?42:22))play(mix,'nock',.24,from);
  if(frame(c?50:26))play(mix,c?'tension':'draw',.17,from);
  if(c&&frame(64))play(mix,'glint',.28,from);
  if(at(wind)){
    play(mix,c?'bolt':'loose',c?.58:.46,from);
    play(mix,'pass',c?.23:.14,from,to);
  }
  if(at(hit)){
    if(!e.hit)play(mix,'pass',.36,to,dir*.94);
    else if(e.noDamage)play(mix,'guard',.53,to);
    else play(mix,c?'break':'pierce',c?.86:.67,to);
  }
  if(e.hit&&!e.noDamage&&e.targetDefeated&&at(release+134))play(mix,'fall',.34,to);
  return true;
}
