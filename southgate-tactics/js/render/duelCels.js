// Hinge coordinates are relative to the foot anchor of the hand-painted
// hero cel. Draw the near arm in sections so the grip stays on the weapon.
import {ease,sat} from './duelMotion.js?v=20261230a';

function rect(g,f,i,x=-210,y=-280,X=236,Y=1,dx=0,dy=0){
 const [sx,sy,w,h,ax]=f.frames[i];
 const l=Math.max(-ax,x),r=Math.min(w-ax,X),t=Math.max(-h,y),b=Math.min(0,Y);
 if(r<=l||b<=t)return;
 g.drawImage(f.img,sx+l+ax,sy+h+t,r-l,b-t,l+dx,t+dy,r-l,b-t);
}
function hinge(g,x,y,a){
 g.translate(x,y);g.rotate(a);g.translate(-x,-y);
}
function joint(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
}
function arm(g,f,p,bend){
 // The elbow leads the blade back down after a level thrust.
 const i=p.i;
 rect(g,f,i,-210,-280,23);
 rect(g,f,i,23,-280,236,-158);
 rect(g,f,i,23,-111);
 joint(g,21,-145,7,'#273150');
 hinge(g,21,-145,bend*1.02);
 rect(g,f,i,19,-158,47,-111);
 joint(g,45,-149,6,'#2c365a');
 hinge(g,45,-149,-.29*bend);
 rect(g,f,i,43,-158,80,-111);
 joint(g,77,-149,4,'#e4ad7a');
 hinge(g,77,-149,-.54*bend);
 rect(g,f,i,76,-158,235,-111);
}
function drawAxe(g,f,amount){
 // The handle and hands turn together. Keep the back foot planted.
 rect(g,f,8,-210,-280,19);
 rect(g,f,8,19,-126);
 rect(g,f,8,19,-280,32,-199);
 joint(g,17,-171,10,'#e9c390');
 hinge(g,13,-172,amount);
 rect(g,f,8,12,-202,211,-126);
}
export function drawActionCel(g,f,p,m,t){
 if(!m||f.kind!==0||f.cart)return false;
 const {k,hit,wind,release,back,end,c}=m;
 const d=sat((t-wind)/(hit-wind)),s=sat((t-release)/(back-release)),r=sat((t-back)/(end-back));
 if(k==='sword'&&p.i===1&&s>0){
   arm(g,f,p,ease(s/.46));
 }else if(k==='sword'&&p.i===5&&r>0){
   // Roll the point back around the wrist, clear of the coat, before landing.
   rect(g,f,5,-210,-280,55);
   rect(g,f,5,55,-61);
   rect(g,f,5,55,-280,200,-105);
   hinge(g,49,-87,2.42*ease(r/.32));
   rect(g,f,5,50,-105,157,-61);
 }else if(k==='fighter'&&p.i===8&&t>=wind&&t<hit){
   drawAxe(g,f,-.62+1.26*ease((d-.74)/.17));
 }else if(k==='thief'&&(p.i===4||p.i===1)&&t>=wind&&t<back){
   // Slash on the way out, then carry the knife up into the reverse cut.
   const lift=p.i===1?0:1,angle=t<hit?.36*(1-d):-(.25+.32*lift)*ease(s/(c?.33:.68));
   const axis=lift?-119:-122;
   rect(g,f,p.i,-210,-280,61);
   rect(g,f,p.i,61,-93);
   hinge(g,58,axis,angle);
   rect(g,f,p.i,56,-152,190,-94);
 }else if(k==='cavalier'&&p.i===4&&t>=wind&&t<back){
   // Keep the extended leg airborne on contact, folding into the landing.
   rect(g,f,4,-210,-280,209,-64);
   rect(g,f,4,-210,-64,69,0);
   joint(g,67,-56,7,'#ddc5a1');
   hinge(g,67,-56,.58*(1-ease((d-.79)/.21))+.31*ease(s/.38));
   rect(g,f,4,64,-64,209,0);
 }else if(k==='archer'&&(p.i===4||p.i===5)&&c&&r<.34){
   // Release keeps the same bent knees as the last full-draw drawing.
   const rise=Math.round(8*(1-ease(r/.34)));
   rect(g,f,p.i,-210,-280,210,-104,0,rise);
   rect(g,f,11,-210,-106+rise,46,-82);
   rect(g,f,11,-210,-82,57,-73);
   rect(g,f,11,-210,-73);
   rect(g,f,p.i,51,-104,140,-49,0,rise);
 }else return false;
 return true;
}
