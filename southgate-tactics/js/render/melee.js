import {cels} from './meleeFrames.js?v=cast1';
import {shadowSeq,shadowPose} from './shadow.js?v=skill2';
import {drawFlourish} from './flourish.js?v=skill2';
import {ease,sat} from './duelMotion.js?v=20261230a';
// Each action has a drawing track and a world-space foot track. Distances always
// increase towards the victim, including during a red-side replay.
const ms=n=>n*1000/60;
const normal={
 thief:{beats:[18,32,5,52,80,118],poses:[0,0,5,1,11,2,16,3,19,4,22,5,24,3,26,4,28,6,30,7,32,8,38,7,41,9,45,10,51,2,54,23,61,10,65,2,69,1,74,11,78,0],
  path:[[0,0],[14,-14],[19,12,3],[22,55,9],[25,116],[28,176],[30,228,3],[32,276,34],[37,276,34],[41,298],[48,294],[52,271,4],[56,170,44],[59,73,32],[62,8],[67,-8],[76,0]]},
 fighter:{beats:[21,44,7,72,100,144],poses:[0,0,7,1,13,2,19,3,22,4,26,5,31,6,36,7,41,17,44,8,52,9,61,10,67,11,71,2,74,23,82,2,86,10,91,11,96,0],
  path:[[0,0],[16,-16],[21,6],[26,86,14],[30,161],[36,207],[40,235,10],[44,264],[51,264],[54,271],[67,259],[72,232],[76,163,29],[82,41],[87,7],[95,0]]},
 armor:{beats:[25,46,7,73,105,123],poses:[0,0,7,1,13,11,20,2,25,3,28,4,32,5,35,4,39,6,43,7,46,9,54,8,58,7,64,10,68,6,73,5,77,4,82,3,86,2,92,11,97,1,101,0],
  path:[[0,0],[18,-9],[25,4],[30,51,4],[33,91],[36,145,3],[40,179],[43,201],[46,225],[53,225],[59,213],[69,188],[75,149,6],[80,93],[84,44,5],[88,6],[100,0]]},
 cavalier:{beats:[19,34,5,57,86,121],poses:[0,0,6,1,13,2,19,3,21,4,24,5,26,3,28,4,30,6,32,7,34,8,40,9,46,10,52,6,56,2,59,23,66,6,71,10,76,11,81,1,84,0],
  path:[[0,0],[16,-16],[20,8,5],[23,54,16],[26,99,4],[29,151,12],[31,181],[34,226],[39,226],[43,240],[50,221],[57,198],[62,102,35],[67,11],[71,-5],[82,0]]}
};
const critical={
 thief:{beats:[49,78,10,99,119,120],
  poses:[0,0,6,1,10,12,15,13,21,14,29,12,35,6,41,15,49,3,51,4,54,8,58,18,61,9,65,10,68,15,70,4,72,18,74,8,77,19,89,10,96,2,102,1,109,11,114,0],
  path:[[0,0],[14,-5],[36,-10],[45,-20],[49,0],[52,89,7,.75],[55,220,35,.09],[58,378,41,.25],[61,500,0,1],[65,507],[69,493,3,.77],[73,286,42,.13],[75,118,24,.41],[78,12],[88,12],[93,7],[106,0]]},
 fighter:{beats:[51,80,14,116,150,93],
  poses:[0,0,9,1,13,12,18,13,25,14,32,6,39,15,48,3,52,4,55,5,58,7,61,16,66,17,74,7,77,8,79,18,80,19,96,9,104,10,110,11,115,2,119,23,129,2,132,10,138,11,144,0],
  path:[[0,0],[17,-9],[42,-25],[51,0],[55,51,8],[58,99,2],[64,144,70],[69,177,99],[72,202,96],[76,235,58],[80,265],[94,265],[100,273],[111,258],[116,222],[122,131,51],[128,40,19],[130,18],[136,-5],[144,0]]},
 armor:{beats:[54,77,12,111,145,119],
  poses:[0,0,7,1,13,12,19,13,30,14,36,15,41,16,46,17,51,2,55,3,58,4,62,5,65,4,69,18,73,6,75,7,77,19,90,9,96,8,100,7,106,10,111,6,114,5,119,4,124,3,128,2,132,11,137,1,142,0],
  path:[[0,0],[22,-6],[36,-14],[43,3,12],[46,14],[51,14],[54,23],[59,60,6],[63,93],[67,148,6],[70,173],[74,186],[77,223],[89,223],[92,227],[102,207],[111,184],[117,137,5],[122,87],[126,35,5],[129,6],[140,0]]},
 cavalier:{beats:[49,67,9,98,132,120],
  poses:[0,0,7,1,11,12,16,13,21,14,26,12,30,15,38,1,42,16,49,3,51,4,54,5,56,3,58,17,62,4,64,7,67,18,77,19,83,9,90,10,96,6,100,23,110,6,114,2,118,10,122,11,126,1,130,0],
  path:[[0,0],[25,-5],[43,-17],[49,-8],[53,41,12],[56,70,3],[60,124,21],[63,159,14],[67,222,14],[76,222,14],[79,241],[88,232],[97,207],[104,110,49],[108,37,22],[111,8],[115,-8],[128,0]]}
};
export function meleeKey(u){
 const k=u.battleSpriteClass||u.classId;
 if(!Object.hasOwn(normal,k)||u.still||u.extraFrames||u.weapon?.id==='arena_cart')return null;
 const path=u.battleSpriteSrc?.split(/[?#]/)[0].split('/').pop();
 return !path||path.replace(/-[lr]\.(webp|png)$/,'')==='stand-'+k?k:null;
}
const polished={
 thief:shadowSeq,
 fighter:{beats:[65,94,14,130,164,93],
  poses:[0,0,7,1,12,13,17,1,21,12,25,12,34,7,43,17,52,7,56,6,59,14,62,15,65,3,67,4,69,5,72,7,75,16,80,17,88,7,91,8,93,18,94,19,110,9,118,10,124,11,129,2,133,23,143,2,146,10,152,11,158,0],
  path:[[0,0],[17,-8],[23,0],[51,0],[56,-6],[61,-15],[65,0],[69,51,8],[72,99,2],[78,144,70],[83,177,99],[86,202,96],[90,235,58],[94,265],[108,265],[114,273],[125,258],[130,222],[136,131,51],[142,40,19],[144,18],[150,-5],[158,0]]},
 cavalier:{beats:[65,83,9,114,148,120],
  poses:[0,0,6,11,10,1,14,13,18,14,21,12,56,12,59,1,62,16,65,3,67,4,70,5,72,3,74,17,78,4,80,7,83,18,93,19,99,9,106,10,112,6,116,23,126,6,130,2,134,10,138,11,142,1,146,0],
  path:[[0,0],[18,-4],[55,-4],[59,-11],[63,-17],[65,-8],[69,41,12],[72,70,3],[76,124,21],[79,159,14],[83,222,14],[92,222,14],[95,241],[104,232],[113,207],[120,110,49],[124,37,22],[127,8],[131,-8],[144,0]]}
};
export function meleePlan(m,revised=false){
 if(!m.a.meleeArt||m.e.broke)return m;
 const seq=m.c?(revised&&polished[m.k]||critical[m.k]):normal[m.k];
 const [start,contact,freeze,returnAt,end,height]=seq.beats;
 const hit=ms(contact),hold=ms(m.e.hit?m.e.noDamage?3:freeze:0);
 return {...m,melee:true,seq,shadow:seq===shadowSeq,hit,hold,wind:ms(start),release:hit+hold,back:ms(returnAt),end:ms(end),height};
}
function interpolate(track,f){
 let n=1;
 while(n<track.length-1&&track[n][0]<f)n++;
 const [a,x,y=0,alpha=1]=track[n-1],[b,X,Y=0,A=1]=track[n];
 const w=sat((f-a)/(b-a));
 return [x+(X-x)*w,y+(Y-y)*w,alpha+(A-alpha)*w];
}
export function meleePose(m,t){
 if(m.shadow)return shadowPose(m,t);
 const {a,k,c,seq,dir}=m, f=Math.max(0,t*.06+.0001);
 const frame=f-seq.beats[1],shield=m.flow&&m.b.meleeArt&&m.b.cls==='armor';
 const shift=!m.e.hit?Math.min(5,Math.max(0,frame)*(m.flow?.88:.45)):0;
 const z=Math.min(seq.beats[4],f+shift);
 let j=0;
 while(j+2<seq.poses.length&&seq.poses[j+2]<=z)j+=2;
 let i=seq.poses[j+1], [x,h,alpha]=interpolate(seq.path,z);
 let tilt=0;
 if(shield&&!c&&(m.e.noDamage||!m.e.hit)){
   // End on the shield rim. A checked axe recoils above the wrist,
   // while a missed swing follows through to the floor.
   const block=m.e.hit;
   const reach=({fighter:154,armor:181,thief:128,cavalier:177})[k];
   const stop=Math.abs(a.home-m.b.home)-reach-(block?46:31);
   x*=stop/seq.path.find(row=>row[0]===seq.beats[1])[1];
   if(block&&frame>=0){
     const recoil=ease((frame-2)/5)*(1-ease((frame-10)/10));
     x-=recoil*22;
     tilt=-recoil*(k==='fighter'?.085:.054);
     if(k==='fighter'&&frame>=6&&frame<23)i=frame<13?12:frame<18?20:11;
     if(k==='thief'&&frame>=6&&frame<17)i=frame<11?7:10;
   }
 }
 const flip=k==='thief'&&c&&z>=61&&z<77;
 const prop=c&&m.flow&&((k==='cavalier'&&f>=21&&f<59)||(k==='fighter'&&f>=25&&f<56));
 return {i,x:a.home+dir*x,y:-h,tilt,alpha,flip,prop:prop?f:0};
}
export function meleeCel(g,u,p,Y,ghost=false){
 if(!u.meleeArt)return false;
 if(p.alpha<.005)return true;
 const [sx,sy,w,h,pivot]=cels[u.cls][p.i];
 const ax=anchors[u.cls][p.i]??pivot;
 g.save();g.globalAlpha*=p.alpha;
 g.translate(Math.round(p.x),Math.round(Y+p.y));g.scale(u.dir*(p.flip?-1:1),1);g.rotate(p.tilt||0);
 if(p.flash)g.filter='brightness(2.6) saturate(.6)';
 if(ghost){g.globalCompositeOperation='lighter';g.filter='saturate(2.1)'}
 if(p.prop)drawFlourish(g,u,p.prop);
 else g.drawImage(u.meleeArt,sx,sy,w,h,-ax,-h,w,h);
 g.restore();
 return true;
}
// Pivots are body landmarks, independent of the current weapon overhang.
const anchors={
 thief:{2:90,5:76,8:132,9:78,13:73,18:104,21:104},
 fighter:{1:67,2:124,3:121,4:121,5:117,6:137,8:102,9:119,10:97,11:74,12:72,14:120,18:76,19:90,21:80,22:80},
 armor:{0:66,1:64,4:113,5:111,6:112,7:113,8:103,9:103,10:104,12:66,14:100,16:114,17:94,18:145,19:128,21:132},
 cavalier:{1:76,2:80,3:104,4:108,5:92,6:86,7:83,8:96,9:105,10:94,11:74,12:79,13:90,14:89,16:78,17:116,18:132,19:100,21:83,22:97}
};
export function meleeGuard(g,u,q,Y,m,t){
 if(!u.meleeArt)return false;
 if(m.reply?.melee&&t>=m.cue){
   const pose=meleePose(m.reply,t-m.cue);
   pose.x=u.home+pose.x-m.reply.a.home;
   return meleeCel(g,u,pose,Y);
 }
 const h=t-m.hit,r=t-m.release,brace=u.cls==='armor'?1:20;
 let i=0,y=q.y;
 if(!m.e.broke&&t>0&&t<m.end-59){
   if(!m.e.hit){
     if(h>=-180&&h<240){
       if(m.shot){i=h< -96?20:h<143?22:20;y=0}
       else{i=h< -98?20:h<125?23:22;y-=20*ease((h+98)/77)*(1-ease((h-48)/75))}
     }
   }else if(h>=-190){
     if(h<0||m.e.noDamage)i=r<125?brace:0;
     else i=r<75?21:r<201||m.e.targetDefeated?22:r<291?brace:0;
   }
 }
 if(m.flow&&!m.e.broke&&u.cls==='armor'){
   y=q.y;
   if(!m.e.hit){
     i=h< -184||h>=269?0:h< -123||h>205?3:h< -65||h>148?11:m.shot?22:2;
   }else if(m.e.noDamage){
     i=h< -207||h>234?0:h< -102||h>151?1:20;
   }else if(!m.c&&!m.e.targetDefeated&&r>=75&&r<201)i=2;
 }
 if(m.shadow&&t*.06>=54&&h<0)i=20;
 return meleeCel(g,u,{...q,y,i},Y);
}
