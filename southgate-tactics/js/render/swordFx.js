import {clamp,ease} from './swordFrames.js?v=gold1';
export function makeSwordFx(p,actors){
const HIT=110,GROUND=202;
const random=n=>{let z=Math.sin(n*123.111+6.379)*12248.11;return z-Math.floor(z)};
function rect(x,y,w,h,color){p.fillStyle=color;p.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(points,c){
 p.fillStyle=c;p.beginPath();points.forEach(([x,y])=>p.lineTo(Math.round(x),Math.round(y)));p.closePath();p.fill()
}
function ray(x,y,endX,endY,w,color){
 const a=Math.atan2(endY-y,endX-x),dx=w*Math.sin(a),dy=-w*Math.cos(a);
 poly([[x-dx,y-dy],[endX,endY],[x+dx,y+dy]],color);
}
function star(x,y,r,color){
 ray(x,y,x+r*1.25,y,1.2,color);ray(x,y,x-r*1.25,y,1.2,color);
 ray(x,y,x,y-r,.86,color);ray(x,y,x,y+r,.86,color);
 rect(x-1,y-1,2,2,'#fffde4');
}
function haze(x,y,r,c){
 const v=p.createRadialGradient(x,y,0,x,y,r);
 v.addColorStop(0,c);v.addColorStop(1,'rgba(255,160,66,0)');
 rect(x-r,y-r,r*2,r*2,v)
}
function shadow(x,r,above){
 p.save();p.globalAlpha=Math.max(.25,1-above/60);
 p.fillStyle='#1e152453';p.beginPath();p.ellipse(x-3,GROUND,r+5,4,0,0,Math.PI*2);p.fill();
 p.fillStyle='#201b2ca0';p.beginPath();p.ellipse(x,GROUND,r,2,0,0,Math.PI*2);p.fill();
 p.restore();
}
function fighter(q,flash=0){
 p.save();
 if(flash)p.filter='brightness('+flash+')';
 p.drawImage(actors,q.sx,q.sy,q.w,q.h,q.x,q.y,q.w,q.h);p.restore();
}
function grit(t,x,dir,count,force=1){
 if(t<0||t>24)return;
 p.save();
 for(let j=0;j<count;j++){
  const n=x+j*7.2,life=9+random(n+2)*14,u=clamp(t/life);
  if(u>=1)continue;
  const d=force*(4+random(n)*39),a=x+dir*(d*(2*u-u*u)+j%8),b=GROUND-1-4*u*(1-u)*force*(1+random(n+1)*13);
  const size=1+Math.floor((1-u)*random(n+3)*6);
  p.globalAlpha=(1-u)*.83;
  if(j%3){
   rect(a,b,size+2,size,'#ac7761');rect(a+1,b-1,size,size,'#e9bd88');rect(a+1,b-1,size,1,'#ffe8ad')
  }else rect(a,b,size,Math.max(1,size/2),j%2?'#ffe7af':'#62444b');
 }
 p.restore()
}
function streaks(f,q){
 if(f>=29&&f<=37){
  for(let j=0;j<9;j++){
   const x=q.x+random(j+18)*28;
   const y=GROUND-20-random(12+j)*44;
   ray(x,y,x-10-49*random(j+57),y+1,random(j+80)*1.1+.25,j%3?'#fff5cf9c':'#e5ab578e')
  }
 }
 // Sword trails go through hand-placed blade positions on the corresponding drawings.
 if(f===32)star(148,161,4,'#fef7d2');
 if(f>=33&&f<=35){
  const j=f-33;
  const a=[[221,155],[235,164],[274,143]][j],b=[[226,196],[267,192],[317,143]][j];
  const c=[[172,189],[230,203],[285,186]][j];
  poly([a,b,c],'#bbe9ff7f');
  ray(...b,...c,1.9,'#fffece');
 }
 if(f>=36&&f<=37){
  const tip=q.x+q.w-1, y=144;
  ray(tip,y,tip-61,y+4,2,'#bcecffd9');ray(tip,y,tip-51,y,1.4,'#fffdee');star(tip-7,y,4,'#fffce8')
 }
 if(f===72||f===73){
  poly([[q.x+16,q.y+59],[q.x+39,q.y+94],[q.x+93,q.y+70]],'#bce3ff36');
  ray(q.x+39,q.y+94,q.x+93,q.y+70,1,'#d2f6ffab')
 }
 if(f>=87&&f<96)star(q.x+27-(f-87)*3,GROUND-47+2.8*(f-87),Math.sin((f-87)/9*Math.PI)*5,'#ffffce')
}
function impact(h){
 if(h<0||h>=26)return;
 const x=368,y=145;
 if(h<6){
  const u=1-h/6;
  haze(x,y,48*u,'#ffba55ce');
  ray(x,y,x-122*u,y+1,2.5*u,'#fff9d7');
  ray(x,y,x+89*u,y-2,1.5*u,'#fff5c1');
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4-.35,len=(j%2?22:41)*u*(j===6?1.3:1);
   ray(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len,(j%2?6:4)*u,'#ffaf37');
   ray(x,y,x+Math.cos(a)*len*.90,y+Math.sin(a)*len*.9,(j%2?4:3)*u,'#fffdef');
  }
  star(x,y,16*u,'#ffffff');
 }
 for(let j=0;j<27;j++){
  const a=(j*.78-1.8)+random(j+15)*.3,life=9+random(j+11)*16;
  const u=clamp(h/life);
  if(u===1)continue;
  const d=(.14+1-(1-u)**2)*(14+43*random(92+j)),dx=Math.cos(a),dy=Math.sin(a);
  const x1=x+dx*d+h*.67,y1=y+dy*d+.092*h*h;
  const len=(j%4===1?22:9)*(1-u)**2;
  const ink=u>.72?'#ef6f28':j%2?'#ffc744':'#fff5bf';
  if(len>3)ray(x1,y1,x1-len*dx,y1-len*dy,1.3*(1-u),ink);
  rect(x1,y1,u>.48?1:2,1,ink)
 }
}
const CUT=66;
function span(t,a,b,c,d){return ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)))}
function goldLine(x,y,x1,y1,width,color){
 const r=Math.atan2(y1-y,x1-x),dx=Math.sin(r)*width*.5,dy=-Math.cos(r)*width*.5;
 poly([[x+dx,y+dy],[x1+dx,y1+dy],[x1-dx,y1-dy],[x-dx,y-dy]],color)
}
function spindle(x,y,w,h,c){
 poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],c)
}
// Sword tip tracks and hilt pivots rather than a generic ring around the unit.
const sweep=[
 [14,84,184,102,154],[16,94,187,106,159],[18,115,197,116,158],[20,171,157,123,141],[22,198,133,159,133],
 [24,165,102,140,134],[26,143,95,143,125],[28,97,106,125,123],
 [30,82,120,115,120],[31,80,150,105,137],[32,82,182,104,154],[33,94,187,106,159],
 [34,115,197,116,158],[35,171,157,123,141],
 [36,198,133,159,133],[38,165,102,140,134],[40,143,95,143,125]
];
function twirl(f){
 for(let j=1;j<sweep.length;j++){
  const [t,x,y,gx,gy]=sweep[j],age=f-t;
  if(age<0||age>4)continue;
  const [,a,b,ox,oy]=sweep[j-1],d=Math.hypot(x-a,y-b);
  const mx=(x+a)/2+(b-y)*.28,my=(y+b)/2+(x-a)*.28;
  p.save();p.globalAlpha=.77*(1-age/5);
  let prev;
  for(let i=0;i<=12;i++){
   const u=i/12,v=1-u,ex=a*v*v+2*u*v*mx+x*u*u,ey=b*v*v+2*u*v*my+y*u*u;
   const r=.24*(1-age/6)*u;
   const ix=ex+(gx*u+ox*v-ex)*r,iy=ey+(gy*u+oy*v-ey)*r;
   if(prev){
    poly([[prev[0],prev[1]],[ex,ey],[ix,iy],[prev[2],prev[3]]],'#ffd16a80');
    goldLine(prev[0],prev[1],ex,ey,.65+1.2*u,'#fff7c5');
   }
   prev=[ex,ey,ix,iy]
  }
  if(d>57)star(x,y,3,'#fff5cf');
  p.restore()
 }
}
function spinup(f){
 const power=span(f,25,43,54,62);
 if(f<25||f>62)return;
 p.save();p.globalAlpha=power;
 for(let i=0;i<26;i++){
  const a=i*1.293,t=(f+random(i)*30)%30/30,r=(1-t)*65+3;
  const x=148+Math.cos(a)*r,y=144+Math.sin(a)*r*.72;
  const d=t<.2?.45:1;
  ray(x,y,x+Math.cos(a)*(1+6*t),y+Math.sin(a)*(1+6*t),d,i%2?'#fff3b8':'#ffa743')
 }
 p.restore();
 if(f>=44&&f<=52){
  const t=(f-44)/8,x=160+36*ease(t),s=Math.sin(Math.PI*(t*.88+.1));
  haze(x,122,18*s,'#ffcc32b8');star(x,122,10*s,'#ffeb8b');
  ray(x,122,x-36*s,122,.85,'#fffdce')
 }
}
// The dash goes from colored ink to a vanishing silhouette, then resolves in profile.
function crossing(f){
 const dt=f-CUT;
 if(dt< -5||dt>24)return;
 p.save();
 if(f<77){
  for(let i=0;i<28;i++){
   const t=f-60-random(i+91)*6;
   if(t<0||t>=10)continue;
   const x=98+t*(22+12*random(i+54)),y=129+random(765+i)*65;
   const w=8+random(553+i)*54;
   ray(x,y,x-w,y+w*.07,random(i)> .6?1.2:.55,i%3?'#fff5b996':'#fea137bb');
  }
 }
 if(dt>=-1){
  const v=1-ease((dt-2)/17),a=dt===-1?240:dt===0?362:dt===1?422:465;
  const y=x=>152-(x-285)*.099;
  p.globalAlpha=v;
  for(const [w,c] of [[12,'#ff8b1325'],[6,'#ff961d59'],[2.3,'#ffb625ef'],[1,'#fffede']]){
   const thickness=dt<0?.5:dt<2?1.1:.8;
   goldLine(96,y(96),a,y(a),w*thickness,c)
  }
  if(dt<7)star(a,y(a),dt===-1?4:8-dt,'#fffbc5');
  if(dt>=0){
   for(let i=0;i<21;i++){
    const x=137+random(i+1.73)*261+dt*(i%2?1:-1),j=y(x)+(random(30+i)-.5)*dt*1.66;
    rect(x,j,i%3?1:2,1,i%2?'#fffbd6':'#ff9b34');
   }
  }
 }
 p.restore()
}
function edge(f,hero){
 if(f>=68&&f<=76){
  const fading=1-(f-68)/9;
  p.save();p.globalAlpha=fading;
  const tipX=Math.min(hero.x+hero.w,494),tipY=hero.y+[0,0,0,0,42,42,58,58,58][f-68];
  p.beginPath();p.moveTo(tipX,tipY);p.quadraticCurveTo(tipX-13,tipY-22,tipX-76,tipY+1);
  p.quadraticCurveTo(tipX-8,tipY-7,tipX-11,tipY+1);p.fillStyle='#ffe59e72';p.fill();
  star(tipX,tipY,3.5,'#fff9d2');p.restore();
 }
 if(f>=76&&f<109){
  const t=(f-76)/33;
  p.save();p.globalAlpha=.36+.22*Math.sin(t*Math.PI*3);
  const x=274+10*ease(t),y=153-5*ease(t);
  goldLine(x-14,y+3,x+13,y-3,1.35,'#fed67b');p.restore()
 }
 if(f>=103&&f<113){
  const u=span(f,103,108,108,113),x=419,y=151;
  if(u>.01){
   haze(x,y,12*u,'#ffd561be');star(x,y,7*u,'#ffec9e');
  }
 }
}
function burst(f){
 const h=f-HIT;if(h<0||h>48)return;
 // At release, fragments accelerate, independent of the eleven held character frames.
 const t=h<=11?h*.39:4.29+h-11;
 const x=285,y=148;
 if(h<16){
  const power=1-ease((h-1)/15);
  p.save();p.globalAlpha=power;
  if(h<2){
   const dark=h===0;
   goldLine(-10,198,524,108,dark?6:3,dark?'#f39935':'#471e39');
   goldLine(-10,198,524,108,dark?2:1,dark?'#fffef3':'#ffbd43');
  }
  if(h>=2)haze(x,y,83*power,'#ff9b136e');
  for(let i=0;i<16;i++){
   let a=i*Math.PI/8-.167;
   let len=(i%8===0?306:i%4===0?89:i%2===0?62:27)*(.55+.45*power);
   if(h===0&&i%4)continue;
   const dx=Math.cos(a)*len,dy=Math.sin(a)*len;
   ray(x,y,x+dx,y+dy,i%4?4:7,h===1?'#8f3527':'#ff8c1e');
   ray(x,y,x+dx*.94,y+dy*.94,i%4?1.9:3,'#fffece');
  }
  if(h!==1){spindle(x,y,22*power,10*power,'#fffce0');star(x,y,14,'#fff')}
  p.restore();
 }
 for(let i=0;i<66;i++){
  const a=i*2.4+random(i+33)*.6,duration=9+random(i+18)*27,u=t/duration;
  if(u>=1)continue;
  const speed=3+random(i+172)*10;
  const d=(.6+t*(1-.55*u))*speed;
  const dx=Math.cos(a),dy=Math.sin(a)*.79;
  const bx=x+dx*d-t*1.1,by=y+dy*d+t*t*.128;
  const sx=bx-dx*(2+12*(1-u)),sy=by-dy*(2+12*(1-u));
  const col=u>.58?'#de5c25':i%3===0?'#fff8c0':'#ffa324';
  if(by>203)continue;
  if(u<.68)ray(bx,by,sx,sy,(i%4===0?2.1:1)*(1-u),col);
  if(i%8===0&&u<.57)spindle(bx,by,2,2.9,'#fff2a3');
  else rect(bx,by,1.4,1.4,col);
 }
 if(h>=4&&h<22){
  p.save();const u=(h-4)/18;
  p.strokeStyle='#ffeb9e';p.globalAlpha=.69*(1-u);
  p.lineWidth=2.3*(1-u);
  p.beginPath();p.ellipse(x,y,14+31*u,31+75*u,.69,0,2*Math.PI);p.stroke();p.restore();
 }
}
return {shadow,fighter,grit,streaks,impact,twirl,spinup,crossing,edge,burst,star,span};
}
export function cutIn(g,eyes,f,en,span,reverse){
const R=832/512;
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function shape(coords,c){
 g.fillStyle=c;g.beginPath();for(const point of coords)g.lineTo(...point);g.closePath();g.fill();
}
function type(t,x,y,size,align,color,font='Georgia,serif',bold=700){
 g.font=bold+' '+(size*R)+'px '+font;
 g.textAlign=align;g.textBaseline='middle';
 g.fillStyle='#0c0b17ee';g.fillText(t,x*R,(y+1)*R);
 g.fillStyle=color;g.fillText(t,x*R,y*R);
}
const zh='"STKaiti","KaiTi","Noto Serif CJK SC","SimSun",serif';
 if(f>=32&&f<58){
  const k=span(f,32,37,53,58);
  g.save();
  g.scale(R,R);
  const y=49,x= -83+38*ease((f-32)/26),w=618;
  const slope=-.044,top=y-43*k,bot=y+43*k;
  const strip=(a,b)=>[[0,a],[512,a+slope*512],[512,b+slope*512],[0,b]];
  shape(strip(top-2,bot+2),'#24182c');
  shape(strip(top-1,bot+1),'#ffe7a5');
  g.beginPath();for(const [px,py] of strip(top,bot))g.lineTo(px,py);g.closePath();g.clip();
  const iy=y-96;
  g.save();if(reverse){g.translate(512,0);g.scale(-1,1)}g.drawImage(eyes,x,iy,w,w/3);g.restore();
  const shade=g.createLinearGradient(0,0,240,0);
  shade.addColorStop(0,'#0a1027ff');shade.addColorStop(.36,'#0a1027d9');shade.addColorStop(1,'#0a102700');
  box(0,0,245,99,shade);
  g.restore();g.save();g.globalAlpha=k;
  const d=36-11*ease((f-33)/13);
  type(en?'CRITICAL':'必  杀',d+8,27,9,'left','#ffe398',zh);
  type(en?'Golden Edge':'一线金',d,57,en?20:29,'left','#ffefbf',zh);
  g.restore()
 }
}
