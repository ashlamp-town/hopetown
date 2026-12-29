// Millisecond timeline. Cel changes are keyed to foot plants and blade contact,
// independently of interpolation for centre of mass and camera tracking.
export const sat=x=>Math.max(0,Math.min(1,x));
export const ease=x=>(x=sat(x),x*x*(3-2*x));
const mix=(x,y,p)=>x+(y-x)*p, bell=p=>Math.sin(Math.PI*sat(p));
const out=p=>1-(1-sat(p))**3;
function frame(keys,u){
  for(let i=keys.length-2;i>=0;i-=2)if(u>=keys[i])return keys[i+1];
  return keys[1];
}
// Entries alternate normalized time and sprite index. The long holds are
// deliberate: a full draw, a salute, a taunt, then a much faster delivery.
const moves={
 sword:{
   tempo:[222,622,174,118,78,155,159,335], height:146,
   wind:[0,0,.19,9,.46,10,.76,11], flourish:[0,0,.07,2,.18,8,.25,7,.33,3,.56,7,.65,8,.73,9,.82,10,.91,11],
   dash:[0,12,.24,6,.63,4,.89,1], hit:1, fin:4,
   through:[0,1,.45,5], return:[0,5,.31,10,.54,9,.77,2,.91,0]
 },
 thief:{
   tempo:[202,535,158,126,67,140,148,309],height:124,
   wind:[0,0,.14,2,.36,9,.58,10,.79,11],flourish:[0,0,.1,6,.24,7,.42,8,.55,9,.66,10,.76,11,.86,3],
   dash:[0,3,.22,11,.45,10,.67,4,.91,1],hit:1,fin:4,
   through:[0,1,.38,4,.69,5],return:[0,5,.21,3,.48,11,.62,10,.76,9,.87,2,.96,0]
 },
 archer:{
   tempo:[356,718,112,98,74,144,177,245],height:162,
   wind:[0,0,.14,1,.36,2,.58,3],flourish:[0,0,.08,6,.18,7,.29,8,.42,9,.51,1,.61,10,.74,11],
   dash:[0,4,.53,5],hit:5,fin:5,through:[0,5],return:[0,5,.34,9,.72,0]
 },
 armor:{
   tempo:[280,676,218,198,106,202,196,388],height:136,
   wind:[0,0,.1,6,.22,7,.36,8,.53,9,.69,10,.85,11],
   flourish:[0,0,.08,6,.31,7,.42,8,.52,9,.6,10,.67,11,.76,3,.91,2],
   dash:[0,3,.29,11,.49,10,.69,2,.87,1],hit:1,fin:4,
   through:[0,1,.51,2,.79,3],return:[0,3,.23,11,.38,10,.5,9,.62,8,.73,7,.85,6,.95,0]
 },
 cavalier:{
   tempo:[244,610,254,205,85,174,181,364],height:133,
   wind:[0,0,.16,2,.4,8,.6,9,.77,10,.91,11],
   flourish:[0,0,.12,6,.36,7,.49,8,.61,9,.72,10,.85,11],
   dash:[0,3,.23,11,.43,10,.56,11,.72,3,.82,4],hit:4,fin:4,
   through:[0,4,.38,11,.67,10],return:[0,10,.16,9,.33,1,.52,5,.69,2,.86,7,.94,0]
 },
 fighter:{
   tempo:[308,742,252,246,115,230,220,406],height:100,
   wind:[0,0,.14,7,.3,8,.49,10,.66,4,.86,9],
   flourish:[0,0,.08,12,.24,13,.36,14,.46,15,.57,16,.64,17,.77,4,.88,9],
   dash:[0,9,.24,4,.47,17,.62,10,.76,8,.9,1],hit:1,fin:11,
   through:[0,1,.21,11,.39,5,.83,1],return:[0,1,.23,7,.52,1,.74,0]
 },
 priest:{
   tempo:[360,640,151,150,70,147,200,225],height:146,
   wind:[0,0],flourish:[0,0],dash:[0,0],hit:0,fin:0,through:[0,0],return:[0,0]
 }
};
function cels(a,k,c){
 const p=moves[k],bow=k==='archer';
 if(a.cart||a.staticArt)return moves.priest;
 if(a.kind===2)return {wind:bow?[0,1,.19,6,.54,7]:[0,0,.14,1,.42,6,.73,7],
   dash:bow?[0,8]:[0,2,.21,3,.42,4,.57,5,.72,7,.84,8],
   hit:bow?8:9,through:bow?[0,8,.6,9]:[0,9,.48,10],return:bow?[0,10,.67,0]:[0,10,.25,5,.47,4,.62,3,.75,2,.88,1,.96,0]};
 if(a.kind===1)return {wind:[0,0,.24,1,...(bow?[.54,2]:[])],dash:[0,bow?3:1],hit:bow?3:2,
   through:[0,bow?3:2,.55,3],return:[0,3,.31,1,.78,0]};
 return {...p,wind:c?p.flourish:p.wind,hit:c?p.fin:p.hit};
}
export function plan(a,b,e){
 const k=moves[a.cls]?a.cls:'sword',c=!!(e.hit&&e.crit&&!e.noDamage),shot=k==='archer'||k==='priest'||!!a.cart;
 const blink=c&&(k==='sword'||k==='thief'),heavy=k==='fighter'||k==='armor',dir=a.dir;
 const [normal,crit,rush,fast,light,hard,linger,reset]=moves[k].tempo;
 const cells=cels(a,k,c),wind=Math.round((c?crit:normal)*(e.isFollowUp&&!c?.79:1));
 const flight=a.cart?111:c?fast:rush,hit=wind+flight,hold=!e.hit?0:e.noDamage?63:c?hard:light;
 const release=hit+hold,back=release+(blink?288:linger+(c?58:0)),end=back+reset+(c?64:0);
 const f=a.frames?.[cells.hit],reach=f?Math.max(70,Math.min(169,f[2]-f[4]-(k==='fighter'?31:14))):98;
 const height=a.cart?78:k==='archer'&&!a.kind&&!c?163:a.kind===2?(k==='fighter'?62:shot?153:k==='sword'?153:125):a.kind===1?138:moves[k].height;
 return {a,b,e,k,c,shot,blink,heavy,wind,hit,hold,release,back,end,cells,dir,contact:b.home-dir*reach,height};
}
export function actor(m,t){
 const {a,b,k,c,shot,blink,wind,hit,release,back,end,cells,dir,contact}=m;
 let x=a.home,y=0,i=0,alpha=1,tilt=0;
 const p=sat(t/wind),d=sat((t-wind)/(hit-wind)),s=sat((t-release)/(back-release)),r=sat((t-back)/(end-back));
 if(m.e.broke||t<=0||t>=end)return {x,y,i,alpha,tilt};
 const draw=(c?16:9)*(k==='armor'?1.15:1),from=x-dir*draw;
 const stride=k==='cavalier',axe=k==='fighter',iron=k==='armor';
 const drive=c?23:14;
 if(t<wind){
   i=frame(cells.wind,p);
   if(!shot){
     x+=dir*((c?7:3)*bell(p*1.7)-draw*ease((p-.28)/.72));
     if(c&&iron)x+=dir*16*bell((p-.65)/.28);
     tilt=.024*bell(p)-.026*bell((p-.62)/.38);
   }else if(k==='priest'){y=-9*ease(p);tilt=-.04*ease(p)}
   else tilt=-.024*ease(p);
 }else if(shot){
   i=t<hit?frame(cells.dash,d):t<back?cells.hit:frame(cells.return,r);
   const snap=out(d*2.5)*(1-ease((d+s+r*.3)/2.3));
   x-=dir*(a.cart?5:10)*snap;
   tilt=-(k==='priest'?.04:.024)*(1-ease(s))-.032*snap;
   if(k==='priest')y=-9*(1-ease(s));
 }else if(t<hit){
   i=frame(cells.dash,d);
   const u=blink?ease(d):axe?1-(1-d)**1.65:d*d*(2.75-1.75*d);
   x=mix(from,contact,u);
   const arc=axe?(c?66:27):stride?(c?33:21):iron?4:k==='thief'?12:8;
   y=-arc*bell(d);if(stride)y+=10*bell(d*2)-14*ease(d);
   if(blink)alpha=1-ease(d/.32)+ease((d-.69)/.31);
   tilt=(axe?-.079:iron?.018:.034)*bell(d);
 }else if(t<=release){
   x=contact;i=cells.hit;if(stride)y=-14;
 }else if(blink){
   // Two crossings. The second is visual recovery, never a second damage roll.
   const other=b.home+dir*97,knife=k==='thief',u=sat(s/.47);
   x=mix(contact,other,ease(u))+dir*8*ease((s-.47)/.53);
   y=-(knife?39:12)*bell(u);
   alpha=1-ease(u*2)+ease((u-.56)/.44);
   i=s<.29?cells.hit:a.kind?frame(cells.through,s):knife?(s<.54?5:3):5;
   if(t>=back){
     x=mix(other+dir*8,a.home,ease(r/.68));
     y=-(knife?33:10)*bell(r/.68);
     alpha=1-ease(r/.23)+ease((r-.43)/.27);
     i=knife&&!a.kind&&r<.38?3:frame(cells.return,r);
   }
 }else if(t<back){
   i=s<.28?cells.hit:frame(cells.through,s);
   x=contact+dir*drive*out(s*1.75);
   if(stride)y=-14*(1-ease(s/.38));
   tilt=(axe?.052:iron?.025:.012)*bell(s);
 }else{
   i=frame(cells.return,r);
   const leave=sat((r-.07)/.78),u=ease(leave);
   x=mix(contact+dir*drive,a.home,u)-dir*5*bell((r-.79)/.21);
   y=iron?-11*bell(2*leave)-9*bell(2*leave-1):-(stride?42:axe?24:34)*bell(leave);
   tilt=-.048*bell(leave);
 }
 return {x,y,i,alpha:sat(alpha),tilt};
}
// Read an incoming attack before the blow. Reverse the same key drawings
// to return the defender to the exact starting posture for a counter.
const guards={
 armor:[0,0,.1,6,.23,7,.36,8,.49,9,.66,10,.85,11],
 sword:[0,0,.37,9,.75,10],thief:[0,0,.3,2,.7,9],fighter:[0,0,.55,7],
 cavalier:[0,0,.25,2,.51,8,.84,9],archer:[0,0,.4,9,.74,6]
};
export function reaction(m,t){
 const {b,e,c,k,dir,hit,release,end}=m,h=t-hit;
 let i=0,alpha=1,x=b.home,y=0,tilt=0;
 const brace=b.kind===2?11:b.kind===1?1:b.staticArt?0:({armor:3,thief:3,cavalier:2,sword:9,fighter:0,archer:6})[b.cls]||0;
 if(e.broke)return {i,x,y,alpha,tilt};
 if(!e.hit){
   // Clear the actual point of contact, then push off and land before the riposte.
   const u=sat((h+161)/402),v=bell(u);
   x+=dir*79*v;y=-33*v;tilt=-.153*v;
   if(v>.31)i=b.kind===2?5:brace;
 }else if(h>=0){
   const u=sat((t-release)/(end-release)),v=out(u*3.2)*(e.targetDefeated?1:1-ease((u-.29)/.65));
   const power=e.noDamage?.25:c?1.28:1;
   const kick=1-ease(h/(c?242:148)),stagger=1-ease((u-.24)/.62);
   x+=dir*power*(40*v+Math.sin(h*.207)*5*kick);
   y=-power*(k==='fighter'?28:14)*bell(u*1.96);
   tilt=-power*(.135*v+.07*stagger);
   if((u<.55||e.targetDefeated)&&(!e.noDamage||b.kind!==2))i=brace;
   if(e.targetDefeated){alpha=1-ease((u-.35)/.59);tilt-=u*u*.71;y+=u*u*53}
 }
 if(!b.staticArt&&!b.cart&&!b.kind&&guards[b.cls]){
   const u=sat((h+Math.min(hit,315))/Math.min(hit,315));
   const regain=sat((t-release)/(end-release));
   if(h<0&&(e.hit||h<-135)){
     const load=ease(u);
     i=frame(guards[b.cls],(e.noDamage?1:.8)*u);
     x+=dir*load*4;tilt=-.019*load;
   }else if(e.hit&&!e.targetDefeated&&regain>.54){
     i=frame(guards[b.cls],.93*(1-ease((regain-.54)/.41)));
   }
 }
 let flash=e.hit&&h>=0&&h<(c?58:35);
 if(m.flow&&b.meleeArt&&b.cls==='armor'){
   if(!e.hit){
     const shift=ease((h+169)/166)*(1-ease((h-142)/220));
     x=b.home+dir*(m.shot?14:76)*shift;
     y=0;tilt=-.027*shift;
   }else if(e.noDamage){
     const press=ease((h+14)/54)*(1-ease((h-65)/176));
     x=b.home+dir*8*press;
     y=0;tilt=-.044*press;flash=false;
   }else if(!e.targetDefeated){
     x=b.home+(x-b.home)*(c?.81:.55);y*=.2;tilt*=.6;
   }
 }
 if(m.flow&&m.melee&&c&&k==='thief'){
   for(const [f,d] of [[58,1],[76,-1]]){
     const age=t*.06-f;
     if(age<0||age>=5)continue;
     const tap=1-ease(age/5);
     x+=dir*d*tap*(b.cls==='armor'?8:14);
     tilt-=d*.045*tap;
   }
 }
 return {x,y,i,alpha,tilt,flash};
}
