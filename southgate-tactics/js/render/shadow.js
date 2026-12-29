import {cels} from './meleeFrames.js?v=cast1';

// Nicole / Shadow Step. Direction is local to the attacker. Only frame 95
// resolves damage. The two passing cuts and the blade click are visual cues.
export const shadowSeq={beats:[47,95,10,115,134,120]};
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=sat(x),x*x*(3-2*x));
const windowAt=(f,a,b,c,d)=>smooth((f-a)/(b-a))*(1-smooth((f-c)/(d-c)));
const track=[
 // frame, posture, advance from origin, lift, opacity, reversed
 [0,0,0],[5,11,0],[10,1,3],[15,20,7],[20,12,9],[27,6,8],
 [32,10,6],[37,2,-5],[41,15,-13],[45,15,-17],
 [47,3,-7],[49,4,32,6],[51,5,80,15,.78],[52,16,107,24,.16],
 [53,16,138,30,0],[55,8,195,13,0],[56,7,232,2,.55],
 [57,8,266,20,1],[58,8,286,31],[59,8,300,41],
 [60,8,328,58,.62],[61,17,393,73,.12],[62,16,454,71,0],
 [63,23,479,47,.62,true],[65,9,492,0,1,true],
 [68,10,490,0,1,true],[71,15,496,0,1,true],
 [73,3,489,5,1,true],[74,6,484,5,1,true],
 [75,18,474,3,1,true],[76,18,467,9,1,true],[77,18,455,19,1,true],
 [78,8,395,56,.62,true],[79,8,307,89,.16,true],[80,16,222,96,0,true],
 [81,16,137,79,.34,true],[82,23,83,56,.9,true],[83,16,40,31],
 [85,9,12],[88,10,7],[92,10,7],[94,19,8],
 [106,19,8],[111,10,9],[116,2,6],[121,1,2],[126,11,0],[131,0,0]
];
export function shadowPose(m,t){
 const f=Math.max(0,t*.06+.00001);
 let j=0;
 while(j+1<track.length&&f>=track[j+1][0])j++;
 const [a,i,x,h=0,v=1,flip=false]=track[j];
 const [b,,X,H=0,V=1]=track[Math.min(track.length-1,j+1)],u=sat((f-a)/(b-a||1));
 return {i,x:m.a.home+m.dir*(x+(X-x)*u),y:-h-(H-h)*u,flip,alpha:v+(V-v)*u,tilt:0};
}

// Solid, dark silhouettes distinguish the departed body from the two
// luminous blade trails. No additional bitmap assets or per-pixel reads.
const echoes=[
 [48,15,-14,0,0],[51,4,39,5,0],[54,8,141,19,0],
 [61,8,278,24,0],[74,15,491,0,1],[78,18,474,7,1],
 [80,8,326,67,1],[82,8,218,75,1],[84,23,87,45,1]
];
function echoesAt(g,m,f){
 for(const [birth,i,x,lift,mirror] of echoes){
   const u=(f-birth)/8;
   if(u<0||u>=1)continue;
   const [sx,sy,w,h,pivot]=cels.thief[i];
   const ax=i===18?104:i===8?132:pivot;
   g.save();g.translate(x,-lift);g.scale(mirror?-1:1,1);
   g.globalAlpha=.45*(1-u)**1.6;
   g.filter='sepia(1) saturate(6) hue-rotate(214deg) brightness(.79)';
   g.drawImage(m.a.meleeArt,sx,sy,w,h,-ax,-h,w,h);
   g.restore();
 }
}
function spark(g,x,y,angle,length,width,color){
 g.save();g.translate(x,y);g.rotate(angle);
 g.fillStyle=color;g.beginPath();g.moveTo(-length,0);g.lineTo(0,width);
 g.lineTo(length,0);g.lineTo(0,-width);g.fill();g.restore();
}
function glint(g,x,y,r){
 if(r<1)return;
 spark(g,x,y,-.2,r,2,'#c58bff');
 spark(g,x,y,1.37,r*.68,2,'#f4cfff');
 spark(g,x,y,-.2,r*.49,1.3,'#fffde4');
 spark(g,x,y,1.37,r*.29,1.8,'#ffffff');
}
// A widening curved cut, then a razor-thin violet scar that collapses
// back to the target as the two blades touch the ground.
function carve(g,f,when,side){
 const age=f-when;
 if(age< -3||f>=107)return;
 const progress=sat((age+3)/6),impact=1-smooth((age-1)/8);
 const flare=windowAt(f,91,95,97,107);
 const extent=(1-.36*smooth((age-2)/10))*(1-.58*windowAt(f,88,94,94.5,98));
 g.save();g.scale(side,1);g.rotate(-.72);
 // Start the sweep just above the floor, then extend it past the far shoulder.
 const point=u=>[(u*2-1)*(u<.5?146:190)*extent,29*((u*2-1)**2)*impact];
 for(const [width,color,opacity] of [[28,'#3b136d',.6],[16,'#9857fc',.77],[8,'#e6a7ff',1],[3,'#fffdf1',1]]){
   const thick=width*(.16+.84*impact+.75*flare);
   g.globalAlpha=opacity*Math.min(1,.62+.5*impact+.5*flare)*(1-smooth((f-96)/11));
   g.fillStyle=color;g.beginPath();
   for(let i=0;i<=48;i++){
     const u=Math.min(i,48-i)/24,[x,y]=point(u*progress);
     g.lineTo(x,y+Math.sin(Math.PI*u)*thick*(i<24?1:-.37));
   }
   g.fill();
 }
 if(age<3){
   const [x,y]=point(progress);
   glint(g,x,y,34);
 }
 if(age>=0&&age<12){
   const u=age/12;
   for(let j=0;j<15;j++){
     const angle=j*2.39996,dist=(23+(j*41)%129)*Math.sqrt(u);
     g.globalAlpha=(1-u)**2;
     spark(g,dist*Math.cos(angle),dist*.7*Math.sin(angle)+22*u*u,angle,
       (4+j%5*4)*(1-u),j%3===0?2.5:1.6,j%3?'#e5bcff':'#ffe9a4');
   }
 }
 g.restore();
}
function wake(g,f,start,sign){
 const u=(f-start)/11;
 if(u<0||u>=1)return;
 g.save();g.translate(sign===1?0:463,0);g.scale(sign,1);
 for(let j=0;j<19;j++){
   const v=sat(u*1.35-(j%7)*.056);
   g.globalAlpha=Math.sin(v*Math.PI)*.85;
   const x=20+v*(135+j*71%320),y=-32-j*37%100-(sign===1?12:46)*Math.sin(v*Math.PI);
   spark(g,x,y,-.075,13+j%5*11,j%3===0?1.7:.8,j%3?'#a879fe':'#ffdefd');
 }
 g.restore();
}
export function shadowFx(g,m,t,p,Y){
 const f=t*.06,dx=(p.x-m.a.home)*m.dir;
 if(f<12||f>115)return;
 g.save();g.translate(m.a.home,Y);g.scale(m.dir,1);
 echoesAt(g,m,f);
 g.globalCompositeOperation='lighter';
 if(f<47){
   const pulse=windowAt(f,23,34,41,47);
   for(let j=0;j<18;j++){
     const a=j*2.4+f*.055,v=((f+j*11)%19)/19;
     g.globalAlpha=pulse*Math.sin(Math.PI*v);
     const r=34+93*(1-v);
     spark(g,dx+r*Math.cos(a),-70+r*.57*Math.sin(a),a,6*(1-v)+1,1.6,'#b675f6');
   }
   g.globalAlpha=1;
   if(p.i===10)glint(g,dx+50,-91,33*windowAt(f,32,34,35,37));
   if(p.i===15){
     const u=windowAt(f,41,44,45,47);
     glint(g,dx-70,-63,49*u);
     spark(g,dx-64,-63,0,89*u,u,'#b674ff');
   }
 }
 wake(g,f,48,1);wake(g,f,75,-1);
 if(f>=55&&f<108){
   g.save();g.translate(Math.abs(m.b.home-m.a.home),-120);
   g.globalCompositeOperation='source-over';
   carve(g,f,58,1);carve(g,f,76,-1);
   g.globalCompositeOperation='lighter';
   glint(g,0,0,28*windowAt(f,75,77,78,84)+49*windowAt(f,91,94,95,98));
   g.restore();
 }
 if(f>=85&&f<103){
   const u=(f-85)/18;
   g.globalAlpha=(1-u)*.9;
   g.strokeStyle='#cb90ff';g.lineWidth=2.3*(1-u);
   g.beginPath();g.ellipse(9,0,119*Math.sqrt(u),15*Math.sqrt(u),0,0,2*Math.PI);g.stroke();
   g.globalAlpha=1;
   glint(g,dx+14,-19,45*windowAt(f,93,94,95,102));
 }
 g.restore();
}
export function shadowSound(mix,m,prev,t){
 if(mix.muted())return;
 const at=f=>prev<f*1000/60&&t>=f*1000/60,pan=m.dir*.39;
 if(at(42))mix.play('sword-unsheathe',.18,1.63,-pan,0,.031,.11,-1200);
 if(at(58))mix.play('hit-dagger',.37,1.41,pan,0,0,.132);
 if(at(65))mix.play('step-infantry',.16,1.2,pan,0,0,.115);
 if(at(73))mix.play('miss',.28,1.42,pan,0,0,.143);
 if(at(76))mix.play('hit-dagger',.45,1.13,pan,0,0,.158);
 if(at(85))mix.play('step-infantry',.3,.88,-pan,0,0,.12);
 if(at(93))mix.play('no-damage',.25,1.22,-pan,0,0,.094,-1400);
}
