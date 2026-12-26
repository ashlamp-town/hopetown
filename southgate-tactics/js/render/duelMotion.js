// Timings in ms. Position, sprite cels and effects all sample the same clock.
export const sat=x=>Math.max(0,Math.min(1,x));
export const ease=x=>(x=sat(x),x*x*(3-2*x));
const pick=(seq,t)=>seq[Math.min(seq.length-1,Math.floor(sat(t)*seq.length))];
const profiles={
 priest:[[0],[0],[0],[0],[0],[0],145],
 // load, rush, strike, settle, critical pose, critical contact, impact hold
 sword:[[0,2,9,10],[11,12,6],[1,5],[5,2,0],[2,3,3,7,8,9,10],[4,5],143],
 archer:[[0,1,2,3],[3],[4,5],[5,1,0],[6,7,8,9,10,11,11],[4,5],128],
 armor:[[0,2,3],[3,3,2],[1,5],[5,2,0],[6,6,7,8,9,10,11],[4,5],195],
 cavalier:[[0,2,3],[3,3,3],[1,5],[5,2,0],[6,7,7,8,9,10,11],[4,5],161],
 thief:[[0,2,3],[3],[1,5],[5,3,2,0],[6,7,8,9,10,11],[4,5],126],
 fighter:[[0,2,3,4],[4,9,10],[1,5],[5,6,2,0],[12,13,14,15,16,17,17],[11,5],218]
};
function sheet(f,crit){
 const [load,dash,normal,rest,prep,fin]=profiles[f.cls],bow=f.cls==='archer';
 if(f.kind===2)return [[0,1,6,7,7],bow?[7]:[2,3,4,5,7],bow?[8,9]:[9,10],[10,1,0]];
 if(f.kind===1)return [[0,1,bow?2:1],[bow?2:1],bow?[3,3]:[2,3],[3,1,0]];
 return [crit?prep:load,dash,crit?fin:normal,rest];
}
export function plan(a,b,e){
 const k=a.cls,c=e.crit,shot=k==='archer'||k==='priest',blink=c&&(k==='sword'||k==='thief');
 const heavy=k==='fighter'||k==='armor';
 const wind=(c?570:shot?300:heavy?240:188)*(e.isFollowUp&&!c?.78:1);
 const flight=shot?(a.cart?128:160):blink?136:k==='cavalier'?247:k==='thief'?154:205;
 const hit=wind+flight,hold=!e.hit?0:e.noDamage?60:c?profiles[k][6]:heavy?92:68;
 const release=hit+hold,back=release+(c?225:145),end=back+(c?357:286);
 const [prep,rush,strike,recover]=sheet(a,c);
 const frame=a.frames?.[strike[0]]||[0,0,160,0,60];
 const reach=a.kind===2?91:Math.min(162,Math.max(74,frame[2]-frame[4]-18));
 const dir=a.dir,contact=b.home-dir*reach;
 return {a,b,e,k,c,shot,blink,heavy,wind,hit,hold,release,back,end,prep,rush,strike,recover,dir,contact};
}
export function actor(m,t){
 const {a,b,e,k,c,shot,blink,wind,hit,release,back,end,prep,rush,strike,recover,dir,contact}=m;
 const p=sat(t/wind),d=sat((t-wind)/(hit-wind)),s=sat((t-release)/(back-release)),r=sat((t-back)/(end-back));
 const leap=k==='cavalier'?19:k==='fighter'&&c?48:k==='thief'?14:6;
 let x=a.home,y=0,alpha=1,i=0,tilt=0;
 if(t<0)return {x,y,i,alpha,tilt};
 if(a.cart){
   // The bow stays lowered while the mounted shot recoils.
   x-=dir*10*Math.sin(Math.PI*d);
   tilt=.09*Math.sin(Math.PI*p)-.056*Math.sin(Math.PI*d);
   return {x,y,i,alpha,tilt};
 }
 if(shot){
   i=t<wind?pick(prep,p):t<back?pick(strike,s):pick(recover,r);
   x-=dir*8*Math.sin(Math.PI*d);
   tilt=-.044*Math.sin(Math.PI*d);
 }else{
   const lean=c?22:12,from=a.home-dir*lean;
   if(t<wind){
     i=pick(prep,p);
     x-=dir*lean*ease(p);
     tilt=-.035*Math.sin(p*Math.PI);
   }else if(t<hit){
     i=d>.82?(a.kind===2?8:strike[0]):pick(rush,d/.82);
     x=from+(contact-from)*(d*d*(2-d));
     y=-leap*Math.sin(Math.PI*d);
     if(blink)alpha=1-ease(d*4)+ease((d-.76)*4);
   }else{
     const drive=(c?25:14)*ease(s*2);
     x=contact+dir*drive;
     i=pick(strike,s);
     if(blink){
       // Disappear into the cut, emerge behind the other unit, then reset.
       x+=(b.home+dir*98-contact-dir*drive)*ease(s*2.2);
       alpha=1-Math.sin(Math.PI*sat(s*2.2));
       i=s<.51?strike[0]:rush.at(-1);
       y=-12*Math.sin(Math.PI*s);
     }
     if(t>=back){
       x+=(a.home-x)*ease(r);
       y=-(k==='armor'?5:18)*Math.sin(Math.PI*r);
       i=pick(recover,r);
       if(blink){
         alpha=1-ease(r*4)+ease((r-.53)*2.5);
         if(r>.53)x=a.home+dir*28*(1-ease((r-.53)/.47));
       }
     }
   }
 }
 return {x,y,i,alpha,tilt};
}
export function reaction(m,t){
 const {b,e,c,dir,hit,release,end}=m,h=t-hit;
 let i=0,alpha=1,x=b.home,y=0,tilt=0;
 if(!e.hit){
   const u=sat((h+143)/372),v=Math.sin(Math.PI*u);
   x+=dir*66*v;y=-22*v;tilt=-.14*v;
   if(v>.36)i=b.kind===2?5:b.kind===1?1:b.cls==='thief'?3:2;
 }else if(h>=0){
   const u=sat((t-release)/(end-release)),v=ease(u*3)*(e.targetDefeated?1:1-ease((u-.34)/.66));
   const power=e.noDamage?.19:c?1.35:1;
   x+=dir*power*(42*v+Math.sin(h*.22)*5*(1-sat(h/225)));
   y=-power*13*Math.sin(Math.PI*sat(u*2));
   tilt=-power*(.14*v+.06*(1-u));
   if(u<.65||e.targetDefeated)i=b.kind===2?11:b.kind===1?1:b.cls==='armor'?2:0;
   if(e.targetDefeated){alpha=1-ease((u-.35)/.59);tilt-=u*u*.68;y+=u*u*47}
 }
 return {x,y,i,alpha,tilt,flash:e.hit&&h>=0&&h<(c?61:38)};
}
