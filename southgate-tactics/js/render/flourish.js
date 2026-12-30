import {cels} from './meleeFrames.js?v=cast1';
import {ease,sat} from './duelMotion.js?v=20261230a';

// Weapon motions use the same local, right-facing space as the character cels.
// Render the free hand and weapon separately until the grip closes again.
const PI=Math.PI;
function stroke(g,pts,color,width){
 g.beginPath();g.moveTo(pts[0],pts[1]);
 for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);
 g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
function poly(g,pts,color){
 g.beginPath();g.moveTo(pts[0],pts[1]);
 for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);
 g.closePath();
 if(color){g.fillStyle=color;g.fill()}else g.clip();
}
function body(g,u,i,x,y,clip){
 const [sx,sy,w,h]=cels[u.cls][i];
 g.save();g.translate(Math.round(x),Math.round(y));
 if(clip)poly(g,clip);
 g.drawImage(u.meleeArt,sx,sy,w,h,0,0,w,h);
 g.restore();
}
function glint(g,x,y,size){
 if(size<=0)return;
 g.save();g.translate(x,y);g.rotate(.18);
 g.globalCompositeOperation='lighter';
 for(let i=0;i<2;i++){
   poly(g,[0,-size,2,0,0,size,-2,0],'#fff6b3');
   g.rotate(PI/2);size*=.71;
 }
 g.restore();
}
function hand(g,x,y,angle,left=false){
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.scale(left?-1:1,1);
 g.lineCap='round';
 const fingers=[[-7,0,-11,-4,-13,-11],[-4,-4,-4,-13,-2,-16],[0,-5,2,-14,5,-16],[4,-4,7,-12,10,-13],[7,-2,11,-8,13,-9]];
 for(const [col,w] of [['#351d18',5],['#d9884e',3],['#ffd18b',1.2]]){
   for(const pts of fingers)stroke(g,pts,col,w);
 }
 poly(g,[-8,1,-6,-6,4,-9,8,-4,6,3,-2,7],'#e5985a');
 stroke(g,[-7,0,-3,-4,4,-5],'#ffcd85',2);g.restore();
}
function barton(g,u,f){
 if(f<38){
   const a=ease((f-27)/13);
   body(g,u,12,-72,-233,[0,0,94,0,91,51,82,60,57,78,87,76,94,92,93,96,127,107,180,120,180,234,0,234]);
   const [sx,sy]=cels.fighter[12];
   g.save();g.translate(-13,-156);g.rotate(-.92*a);g.translate(-59,-77);
   poly(g,[50,67,77,52,105,52,126,43,141,43,146,62,132,68,62,88,50,88]);
   g.drawImage(u.meleeArt,sx,sy,149,92,0,0,149,92);
   hand(g,103,63,.45+.16*a);
   hand(g,133,55,.7+.22*a,true);
   g.restore();
 }else{
   // Plant both boots while reaching up. The upper body tracks the falling haft.
   body(g,u,12,-72,-233,[0,95,146,95,146,233,0,233]);
   const catchStep=ease((f-39)/9),x=-82+Math.round(catchStep*4),y=-234-Math.round(catchStep*10);
   body(g,u,7,x,y,[36,108,36,40,47,22,48,0,65,0,65,20,104,19,104,0,124,0,125,15,154,38,117,98,113,113,66,114]);
   const close=ease((f-46)/5);
   if(f<51){
     hand(g,x+56,y+13,-.27+.15*close);
     hand(g,x+116,y+10,.24-.19*close,true);
   }
 }
 // The mass centre is closer to the iron head. Tumble one and a half turns
 // with a roll about the haft so the bit points down at both endpoints.
 const u0=sat((f-25)/26),swing=t=>-.36-(3*PI-.27)*t;
 function path(t){
   const a=swing(t);
   return [77-101*t,-180-52*t-4*101*t*(1-t),a];
 }
 const [x,y,a]=path(u0);
 if(f>25&&f<51){
   g.save();g.lineCap='round';g.globalCompositeOperation='lighter';
   for(const [radius,w,col] of [[37,6,'#f46a1f'],[48,2,'#ffdc92'],[-70,1.5,'#ffaf65']]){
     let last;
     for(let j=0;j<=13;j++){
       const r=Math.max(0,u0-.01*(13-j)),[X,Y,A]=path(r),len=radius*depth(r)*(radius<0?haft(r):1),pt=[X+len*Math.cos(A),Y+len*Math.sin(A)];
       g.globalAlpha=.64*(j/13)**2;
       if(last)stroke(g,[...last,...pt],col,w*j/13);
       last=pt;
     }
   }
   g.restore();
 }
 // The long haft tilts away from the camera at the top of the toss.
 function depth(r){return 1-.26*Math.sin(PI*r)**4}
 function haft(r){return 1-.39*ease((r-.69)/.10)*(1-ease((r-.84)/.12))}
 g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a);g.scale(depth(u0),1);
 g.lineCap='round';
 for(const [dy,width,col] of [[0,12,'#26151b'],[0,9,'#79452b'],[-1,6,'#b16e3d'],[-3,2,'#f3bb78']])
   stroke(g,[-70*haft(u0),dy,36,dy],col,width);
 g.translate(-6,0);
 for(let j=0;j<5;j++)stroke(g,[19+j*3,-5,21+j*3,5],j%2?'#552c21':'#ecac60',2);
 g.save();g.scale(1,Math.cos(PI*ease((u0-.53)/.32)));
 const [sx,sy]=cels.fighter[1];
 g.drawImage(u.meleeArt,sx+123,sy+114,48,61,19,-12,48,61);
 glint(g,48,40,19*Math.sin(PI*sat((f-31)/8)));
 g.restore();g.restore();
 if(f>=51){
   // Knuckles sit over the handle for a clean handoff to drawing 7.
   const [sx,sy]=cels.fighter[7];
   g.drawImage(u.meleeArt,sx+48,sy+3,19,19,-24,-241,19,19);
   g.drawImage(u.meleeArt,sx+107,sy+1,18,18,35,-243,18,18);
   glint(g,-14,-231,26*Math.sin(PI*sat((f-51)/5)));
 }
}
// The pennon trails the actual tip. Its free end retains the earlier angles
// of the shaft, then settles under gravity as the hand stops.
function lance(g,u,f){
 const t=sat((f-21)/35);
 const phase=t=>t-.61*Math.sin(2*PI*t)/(2*PI);
 const angle=t=>-.46+6*PI*phase(sat(t));
 const a=angle(t),turn=Math.sin(PI*t);
 const drift=Math.round(turn*(1+3*Math.cos(a)));
 const x=-79+drift,y=-224+Math.round(3*turn*Math.cos(a));
 body(g,u,12,-79,-224,[0,104,60,104,67,89,96,89,108,111,132,224,0,224]);
 // Expose the one-handed pose, keeping the open palm and sash.
 body(g,u,12,x,y,[0,0,97,0,92,48,88,53,104,53,118,73,152,80,152,107,100,107,96,97,60,98,59,93,37,94,36,78,39,75,37,70,33,69,20,31]);
 g.save();g.translate(x,y);
 // Cloth, gold piping and the cuff behind the freely moving spear.
 poly(g,[52,66,74,54,76,65,54,73],'#562432');
 stroke(g,[54,70,67,66,75,57],'#411b2b',2);
 stroke(g,[55,66,72,59],'#854552',1.5);
 poly(g,[76,54,89,50,95,54,88,61,79,63],'#b77526');
 stroke(g,[78,57,83,58,92,53],'#ffda76',3);
 stroke(g,[76,54,77,65],'#351b1b',3);
 stroke(g,[74,53,75,63],'#ffd178',1.5);
 stroke(g,[90,53,94,51,100,56],'#42201d',2);
 poly(g,[94,53,97,53,103,60,93,57],'#fff1d9');
 stroke(g,[37,76,46,73],'#63362c',6);
 const handX=49+turn*(8+6*Math.cos(a)),handY=71+turn*5*Math.sin(a);
 stroke(g,[43,83,handX,handY],'#24141b',16);
 stroke(g,[43,83,handX,handY],'#663738',12);
 stroke(g,[43,79,handX,handY],'#d49749',4);
 g.translate(handX,handY);
 const grip=54+49*Math.min(ease(t/.22),ease((1-t)/.21)),reach=216-grip;
 const alpha=Math.min(1,turn*3.2);
 if(alpha>0){
   g.save();g.globalCompositeOperation='lighter';
   for(const [r,off,w,col] of [[reach-3,0,11,'#b3751b'],[reach,0,2,'#ffedc2'],[grip-6,PI,4,'#d9a853']]){
     for(let j=0;j<16;j++){
       const v=angle(t-j*.005)+off,p=angle(t-(j+1)*.005)+off;
       g.globalAlpha=alpha*(1-j/16)*.77;
       g.beginPath();g.arc(0,0,r,p,v);g.lineWidth=w*(1-j/18);g.strokeStyle=col;g.stroke();
     }
   }
   g.restore();
 }
 let xx=(reach-56)*Math.cos(a),yy=(reach-56)*Math.sin(a);
 for(let j=1;j<=14;j++){
   const v=j/14,ang=angle(t-.045*v)+PI/2-2.23*alpha+.53*Math.sin(5*v-f*.37);
   const X=xx+5*Math.cos(ang),Y=yy+5*Math.sin(ang);
   const w=1+Math.sin(PI*v)*9;
   stroke(g,[xx,yy,X,Y],'#5a301a',w+2);
   stroke(g,[xx,yy,X,Y],j<7?'#efa621':'#ffdc58',w);
   xx=X;yy=Y;
 }
 g.save();g.rotate(a);
 for(const [dy,width,col] of [[0,6,'#1d131f'],[0,4,'#855545'],[-1,1.5,'#f3ded4']])
   stroke(g,[-grip,dy,reach-29,dy],col,width);
 const [sx,sy]=cels.cavalier[14];
 g.drawImage(u.meleeArt,sx,sy+65,22,16,-grip,-7,22,16);
 g.drawImage(u.meleeArt,sx+151,sy+54,67,26,reach-67,-14,67,26);
 glint(g,reach-4,0,18*ease((f-52)/4));
 g.restore();
 // The thumb clamps the shaft at each half-turn.
 g.rotate(.46+.23*Math.sin(2*a));g.drawImage(u.meleeArt,41,64+864,15,14,-8,-7,15,14);
 g.restore();
}
export function drawFlourish(g,u,f){
 if(u.cls==='fighter')barton(g,u,f);
 else lance(g,u,f);
}
