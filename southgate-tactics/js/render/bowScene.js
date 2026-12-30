// Sylvie · Starfall. The animation is keyed to one already-resolved combat event.
import {frames} from './bowFrames.js?v=star1';
import {ease,sat} from './duelMotion.js?v=20261230a';
import {getLang} from '../i18n.js?v=20261230a';

const ms=n=>n*1000/60;
const beat=t=>Math.floor(t*.06+.00001);
const ramp=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c)));
const shot=[
 [-10,'i0'],[1,'i1'],[3,'i2'],[5,'i3'],[8,'i4'],[10,'i5'],[12,'i6'],[14,'i7'],[16,'i8'],
 [18,'i9'],[20,'i10'],[22,'i11'],[24,'s0'],[26,'s1'],[28,'s2'],[30,'s3'],[33,'s4'],[36,'s5'],
 [40,'s6'],[46,'s7'],[49,'s8'],[62,'s9'],[67,'s10'],[71,'s11'],[76,'i3'],[82,'i0']
];
const starfall=[
 [-10,'i0'],[1,'i1'],[4,'i2'],[8,'k0'],[12,'k1'],[18,'k2'],[27,'k3'],[33,'k4'],[41,'k6'],
 [48,'k7'],[54,'k8'],[62,'k9'],[77,'k10'],[94,'k11'],[100,'r0'],[105,'r1'],[110,'r2'],
 [115,'r3'],[119,'i2'],[124,'i1'],[129,'i0']
];
// Starfall, standing. Only s9, s8, s7 and s10 have an empty string hand.
// In those drawings the right hand works the shaft as a separate prop.
const standing=[
 [-10,'i0'],[2,'i1'],[5,'i2'],[8,'i3'],[10,'i4'],[12,'i5'],[13,'i6'],[15,'i7'],
 [16,'s9'],[23,'s7'],[26,'s8'],[32,'s9'],[37,'s10'],[39,'i9'],
 [42,'i10'],[44,'i11'],[46,'s0'],[48,'s1'],[51,'s2'],[54,'s3'],[58,'s4'],
 [62,'s5'],[66,'s6'],[77,'s7'],[81,'s8'],[96,'s9'],[103,'s10'],[110,'s11'],
 [116,'i3'],[121,'i2'],[125,'i1'],[129,'i0']
];
const grip={s9:[-48,-171],s7:[-38,-177],s8:[-41,-181],s10:[-22,-130]};
function celAt(seq,frame){
 let i=0;
 while(i+1<seq.length&&frame>=seq[i+1][0])i++;
 return seq[i][1];
}
export function isArcher(u){
 return (u.battleSpriteClass||u.classId)==='archer'&&!u.still&&!u.extraFrames&&
   u.weapon?.id!=='arena_cart'&&(!u.battleSpriteSrc||/(?:^|\/)stand-archer-[lr]\.(?:png|webp)(?:[?#].*)?$/i.test(u.battleSpriteSrc));
}
export function bowPlan(m){
 if(!m.a.sylvie||m.e.broke||m.a.cart)return m;
 const hit=ms(m.c?83:55),hold=ms(!m.e.hit?0:m.e.noDamage?3:m.c?10:5);
 return {...m,bow:true,hit,hold,release:hit+hold,wind:ms(m.c?77:46),
   back:ms(m.c?100:68),end:ms(m.c?132:87),height:m.c?128:160};
}
function paintCel(g,u,key,x,y,tilt=0,alpha=1,flash=false){
 const [sx,sy,w,h,ax]=frames[key];
 const pivot=key==='r9'?76:key==='r10'?78:ax;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(u.dir,1);g.rotate(tilt);
 if(flash)g.filter='brightness(2) saturate(.64)';
 g.globalAlpha*=alpha;
 g.drawImage(u.sylvie,sx,sy,w,h,-pivot,-h,w,h);
 g.restore();
}
export function bowPose(m,t){
 const f=beat(t),age=(t-m.wind)*.06;
 const recoil=age<0?0:Math.sin(Math.PI*sat(age/8))*(m.c?5:3);
 if(m.flow&&m.c){
   const i=celAt(standing,f);
   const plant=3*ramp(f,12,20,32,38)+2*ramp(f,53,62,77,89);
   return {i,x:m.a.home+m.dir*(plant-recoil),y:0,alpha:1,tilt:0,
     twirl:f>=16&&f<39?Math.max(16,t*.06):null};
 }
 const dx=m.c?8*ramp(f,13,39,94,112)+34*ramp(f,95,100,101,114):0;
 return {i:celAt(m.c?starfall:shot,f),x:m.a.home+m.dir*(dx-recoil),y:0,alpha:1,tilt:0};
}
export function drawBow(g,m,p,Y){
 if(p.twirl==null){paintCel(g,m.a,p.i,p.x,Y);return}
 const f=p.twirl;
 // The elbow is planted on the rolled cuff. The forearm swings outward
 // from the quiver, then inward to the nocking position.
 const bend=p.i==='s9'?(-2.58*(1-ease((f-16)/3.5))+1.54*ease((f-33)/4)):0;
 if(!bend)paintCel(g,m.a,p.i,p.x,Y);
 else{
   g.save();g.translate(Math.round(p.x),Y);g.scale(m.a.dir,1);
   const [sx,sy,w,h,ax]=frames.s9;
   const patch=()=>{
     g.moveTo(-60,-184);g.lineTo(-34,-184);g.lineTo(-34,-165);
     g.lineTo(-45,-159);g.lineTo(-45,-146);g.lineTo(-60,-146);g.closePath();
   };
   const body=()=>g.drawImage(m.a.sylvie,sx,sy,w,h,-ax,-h,w,h);
   const bowArm=f<18?'s11':f<20||f>=35?'s10':null;
   g.save();g.beginPath();g.rect(-ax,-h,w,h);patch();g.clip('evenodd');
   if(bowArm){g.beginPath();g.rect(-ax,-h,ax+10,h);g.clip()}
   body();g.restore();
   if(bowArm){
     const [bx,by,bw,bh,bp]=frames[bowArm];
     g.save();g.beginPath();g.rect(10,-bh,bw,bh);g.clip();
     g.drawImage(m.a.sylvie,bx,by,bw,bh,-bp,-bh,bw,bh);g.restore();
   }
   g.translate(-51,-146);g.rotate(bend);g.translate(51,146);
   g.beginPath();patch();g.clip();body();g.restore();
 }
 spinArrow(g,m.a,p,Y,bend);
}
export function bowGuard(g,u,q,Y,m,t){
 if(!u.sylvie)return false;
 if(m.reply?.bow&&t>=m.cue){
   const p=bowPose(m.reply,t-m.cue);
   paintCel(g,u,p.i,u.home+p.x-m.reply.a.home,Y);
   return true;
 }
 let key='i0',dy=0;
 const h=t-m.hit,k=t-m.release;
 if(!m.e.broke&&t<m.end-75){
   if(!m.e.hit){
     if(h>=-150&&h<260){
       if(m.shot){
         // Duck under a level shaft rather than jumping into its path.
         key=h< -85?'r2':h< -45?'r8':h<140?'r11':h<207?'r1':'r2';
         dy=-q.y;
       }else{
         key=h< -102?'r8':h<38?'r9':h<108?'r10':h<167?'r11':h<211?'r1':'r2';
         dy=-26*ramp(h,-128,-42,35,94);
       }
     }
   }else if(h>=-172){
     if(m.e.noDamage)key=k<104?'r4':k<182?'r2':'i0';
     else if(h<0)key='r4';
     else if(k<88)key='r6';
     else if(m.e.targetDefeated)key=k<189?'r7':'r8';
     else if(k<202)key='r7';
     else if(k<272)key='r2';
     else if(k<336)key='r3';
   }
 }
 if(q.alpha>.005)paintCel(g,u,key,q.x,Y+q.y+dy,q.tilt,q.alpha,q.flash);
 return true;
}
const mint='#81ffe9',light='#ffffdc',amber='#ffcf64';
function ray(g,x,y,X,Y,r,c){
 const angle=Math.atan2(Y-y,X-x),dx=r*Math.sin(angle),dy=-r*Math.cos(angle);
 g.fillStyle=c;g.beginPath();g.moveTo(x-dx,y-dy);g.lineTo(X,Y);g.lineTo(x+dx,y+dy);g.fill();
}
function glare(g,x,y,r){
 if(r<=0)return;
 const a=g.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,'#fffed2');a.addColorStop(.17,'#c8ffefad');a.addColorStop(1,'#51ffeb00');
 g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
 for(let i=0;i<4;i++){
   const l=r*(i%2?.74:1.25),a=i*Math.PI/2;
   ray(g,x,y,x+l*Math.cos(a),y+l*Math.sin(a),r*.066,light);
 }
}
function nock(g,f,upright){
 // The bright point follows the head of each arrow on the drawing.
 const x=upright?(f<46?78:f<48?69:f<51?74:f<54?79:f<58?97:99):(f<48?128:f<54?137:f<62?141:156);
 const dy=upright?(f<42?-99:f<44?-102:f<46?-115:f<51?-131:f<54?-141:f<58?-152:f<62?-156:-160):(f<48?-120:f<54?-122:f<62?-124:-128);
 if(f<41||f>=77)return;
 g.save();g.translate(x,dy);
 const focus=ramp(f,upright?44:41,62,76,77);
 g.globalAlpha=focus;
 for(let j=0;j<25;j++){
   const angle=j*2.42+f*.028,p=((f+j*13)%24)/24;
   const r=1+(1-p)*(52+j%7*9),dx=Math.cos(angle),dy=Math.sin(angle);
   ray(g,r*dx,r*dy,dx*(r+7),dy*(r+7),1.5*(1-p),j%3===0?amber:mint);
 }
 g.lineWidth=1.5;g.strokeStyle=mint;g.beginPath();
 g.ellipse(0,0,1+11*(1-focus),5+42*(1-focus),0,0,Math.PI*2);g.stroke();
 glare(g,0,0,13+29*ramp(f,60,65,68,74));g.restore();
}
function shaft(g,x,y,length){
 g.save();g.translate(x,y);
 g.fillStyle='#301d21';g.fillRect(-length,-2,length-2,5);
 g.fillStyle='#ffcc85';g.fillRect(-length,-1,length-4,2);
 for(const dy of [-1,1]){
   ray(g,-length+3,dy*4,-length+20,0,3,'#e0fffc');
   ray(g,-15,dy*4,1,0,3,'#d4eaff');
 }
 ray(g,-11,0,2,0,2,light);g.restore();
}
// One pair of turns, sliding from the fletching to the balance point
// and back. Each pivot is measured relative to that cel's planted foot.
function spinArrow(g,u,p,Y,bend){
 const [x,y]=grip[p.i],f=p.twirl;
 const v=sat((f-16)/22),a=.73-Math.PI*4*(v*.6+ease(v)*.4);
 const turn=ramp(f,16,18,34,38);
 const tip=66-31*turn,tail=76-tip;
 g.save();g.translate(Math.round(p.x),Y);g.scale(u.dir,1);
 g.translate(-51,-146);g.rotate(bend);g.translate(51+x,146+y);
 g.save();g.rotate(-bend);g.scale(1-.18*turn,1);
 // The sweep follows the point. A brighter edge marks the leading side.
 const opacity=ramp(f,17,20,33,37);
 for(const side of [0,Math.PI]){
   const r=side?tail:tip;
   for(const [width,sweep,color] of [[7,1.36,'#68ffe93e'],[2,1.16,side?amber:mint],[1,.63,light]]){
     g.save();g.globalAlpha*=opacity;
     g.lineWidth=width;g.strokeStyle=color;
     g.beginPath();g.arc(0,0,r,a+side,a+side+sweep);g.stroke();g.restore();
   }
 }
 g.save();g.rotate(a);
 shaft(g,tip,0,76);
 ray(g,tip-13,0,tip+2,0,5,'#392835');
 ray(g,tip-12,0,tip,0,3.6,'#d2f1ff');
 ray(g,tip-12,1,tip,0,1.7,'#62859b');
 for(const sign of [-1,1]){
   ray(g,-tail+7,sign*4,-tail+23,0,2.8,'#f4d69f');
   ray(g,-tail+7,sign*4,-tail+19,0,1.15,light);
 }
 glare(g,tip,0,4+7*opacity);g.restore();g.restore();
 // Bring just the gripping fingers back over the shaft.
 const [sx,sy,,h,ax]=frames[p.i];
 g.beginPath();g.ellipse(-1,1,5,4,-.45,0,Math.PI*2);g.clip();
 g.drawImage(u.sylvie,sx+ax+x-8,sy+h+y-8,16,16,-8,-8,16,16);
 g.restore();
}
function flight(g,m,t){
 const u=(t-m.wind)/(m.hit-m.wind),d=Math.abs(m.a.home-m.b.home),f=(t-m.hit)*.06;
 if(u<0||f>22)return;
 const stop=m.flow&&m.e.noDamage&&m.b.meleeArt&&m.b.cls==='armor'?46:0;
 const x0=m.c?(m.flow?101:164):100,tip=x0+(d-stop-x0)*u;
 // Both flight and impact share this one horizontal centreline.
 g.save();g.translate(0,-m.height);
 if(m.c){
   const fade=1-ease((f-3)/19),x=Math.min(d+310,tip);
   g.save();g.globalAlpha=fade;
   for(const [r,c] of [[19,'#2cfff326'],[9,'#45eacbcf'],[4,'#ffffcd'],[1.5,'#ffffff']]){
     ray(g,x0-39,0,x+25,0,r,c);ray(g,x,0,x0-55,0,r*.85,c);
   }
   for(const o of [172,247,346,435]){
     if(tip<o)continue;
     const age=sat((tip-o)/554);
     g.strokeStyle=age>.36?mint:light;g.lineWidth=1+3*(1-age);
     g.globalAlpha=(1-age)*fade;
     g.beginPath();g.ellipse(o+12*age,0,4+12*age,12+65*Math.sqrt(age),.08,0,Math.PI*2);g.stroke();
   }
   for(let j=0;j<18;j++){
     const back=tip-((j*31+29)%224),z=(j%2?-1:1)*(5+(j*29)%47);
     if(back<x0)continue;
     g.globalAlpha=fade*.7;ray(g,back,z,back-32-j,z,.5+j%2,j%3?mint:amber);
   }
   g.restore();
 }else if(f<0||!m.e.hit)ray(g,tip-29,0,tip-164,0,2,'#ffefb582');
 if(f<0||(!m.e.hit&&tip<d+360)){
   shaft(g,tip,0,m.c?108:96);
   if(m.c)glare(g,tip,0,17);
 }else if(!m.c&&!m.e.noDamage&&f<7){
   g.globalAlpha=1-ease((f-2)/5);
   shaft(g,d+6,Math.sin(f*2)*1.5,88);
 }
 g.restore();
}
export function bowEffects(g,m,t,p,Y){
 const f=beat(t);
 g.save();g.translate(m.a.home,Y);g.scale(m.dir,1);
 if(m.c){
   if(!m.flow&&f>=17&&f<35){
     const v=sat((f-17)/17),a=1.78-3.29*v;
     g.save();g.translate(85,-89);g.globalAlpha=.75*Math.sin(v*Math.PI);
     for(const [r,w,c] of [[77,7,'#a7e5ce66'],[80,2.3,light],[73,1.6,amber]]){
       g.beginPath();g.ellipse(0,0,r,r*.95,-.3,a,a+1.32);
       g.strokeStyle=c;g.lineWidth=w;g.stroke();
     }
     g.restore();
   }
   g.save();g.translate((p.x-m.a.home)*m.dir,0);nock(g,f,m.flow);g.restore();
 }else if(f>=38&&f<46)glare(g,100,-160,9*Math.sin(Math.PI*(f-38)/8));
 flight(g,m,t);g.restore();
}
export function bowPortrait(g,m,t){
 const f=beat(t);
 if(!m.c||!m.a.bowEyes||f<32||f>=65)return;
 const a=ramp(f,32,37,59,65),v=ease((f-32)/33);
 g.save();
 // Mirror the art with the combatant while keeping the lettering readable.
 if(m.dir<0){g.translate(832,0);g.scale(-1,1)}
 const y=87,H=68*a;
 function panel(h,c){
   g.beginPath();g.moveTo(0,y-h+12);g.lineTo(832,y-h-14);g.lineTo(832,y+h-14);g.lineTo(0,y+h+12);
   g.closePath();g.fillStyle=c;g.fill();
 }
 panel(H+4,'#211423');panel(H+2,'#ffe6a5');panel(H,'#04231f');g.clip();
 g.drawImage(m.a.bowEyes,-132+48*v,-36,960,320);
 const shade=g.createLinearGradient(0,0,378,0);
 shade.addColorStop(0,'#07121dee');shade.addColorStop(.48,'#0a201dd7');shade.addColorStop(1,'#05211b00');
 g.fillStyle=shade;g.fillRect(0,0,832,176);
 g.restore();
 g.save();g.globalAlpha=a;g.textAlign=m.dir>0?'left':'right';g.textBaseline='middle';
 const x=m.dir>0?46:786,en=getLang()==='en';
 g.shadowColor='#071c1c';g.shadowBlur=5;g.fillStyle='#93ffe4';
 g.font='bold 16px Georgia, "Microsoft YaHei",serif';g.fillText(en?'CRITICAL':'必  杀',x,66);
 g.font='bold 48px Georgia, "KaiTi","Microsoft YaHei",serif';g.fillStyle='#fff3c5';g.fillText(en?'Starfall':'逐星矢',x,111);
 g.restore();
}

