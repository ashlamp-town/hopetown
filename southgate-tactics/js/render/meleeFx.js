import {ease,sat} from './duelMotion.js?v=20261230a';
import {getLang} from '../i18n.js?v=20261230a';
const identity={
 thief:[0,'影返','Shadow Step','#cd94ff'],
 fighter:[1,'断梁','Earthsplitter','#ff883a'],
 armor:[2,'叩城','Gatebreaker','#7cc9ff'],
 cavalier:[3,'金翎突阵','Golden Charge','#ffda60']
};
const windowAt=(f,start,rise,fall,end)=>ease((f-start)/(rise-start))*(1-ease((f-fall)/(end-fall)));
export function showEyes(g,m,t){
 const f=t*.06, u=m.flow&&(m.k==='fighter'||m.k==='cavalier')?windowAt(f,4,9,20,25):windowAt(f,16,21,41,46);
 if(!m.c||!m.a.eyes||!u)return;
 const [i,zh,en,ink]=identity[m.k],english=getLang()==='en';
 g.save();
 if(m.dir<0){g.translate(832,0);g.scale(-1,1)}
 const strip=(r,color)=>{
   g.fillStyle=color;g.beginPath();g.moveTo(0,98-r);g.lineTo(832,75-r);g.lineTo(832,75+r);g.lineTo(0,98+r);g.fill();
 };
 strip(66*u+4,'#170e1c');strip(66*u+2,ink);strip(66*u,'#0b1019');g.clip();
 const img=m.a.eyes,sy=img.height/4;
 g.drawImage(img,0,i*sy+2,img.width,sy-4,-92+52*ease((f-16)/30),8,960,160);
 g.restore();g.save();g.textBaseline='middle';g.textAlign=m.dir===1?'left':'right';g.globalAlpha=u;
 const x=m.dir===1?47:785;
 g.shadowColor='#080712';g.shadowBlur=5;g.fillStyle=ink;g.font='bold 16px Georgia,"Microsoft YaHei",serif';
 g.fillText(english?'CRITICAL':'必  杀',x,65);
 g.fillStyle='#fff2cf';g.font='bold '+(english?37:46)+'px Georgia,"KaiTi",serif';
 g.fillText(english?en:zh,x,113,326);g.restore();
}
function shard(g,x,y,X,Y,w,color){
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;
 g.fillStyle=color;g.beginPath();g.moveTo(x-w*dy/len,y+w*dx/len);
 g.lineTo(X,Y);g.lineTo(x+w*dy/len,y-w*dx/len);g.fill();
}
function slash(g,x,y,X,Y,w,color){
 for(const [r,c] of [[w*1.9,color+'36'],[w,color],[w*.32,'#fffbe3']]){
   const a=(x+X)*.5,b=(y+Y)*.5;
   shard(g,a,b,x,y,r,c);shard(g,a,b,X,Y,r,c);
 }
}
function arc(g,x,y,r,start,sweep,w,ink){
 for(const [width,col] of [[w,ink+'99'],[w*.25,'#fffde1']]){
   g.fillStyle=col;g.beginPath();
   for(let i=0;i<=40;i++){
     const u=(i<=20?i:40-i)/20,d=r-(i<=20?0:width*Math.sin(u*Math.PI)),a=start+u*sweep;
     g.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
   }
   g.fill();
 }
}
function shock(g,x,y,age,color){
 if(age<0||age>=1)return;
 g.save();g.globalAlpha=1-age;
 for(let i=0;i<2;i++){
   const d=Math.sqrt(age)*(i?117:166)+6;g.lineWidth=i?1:4;
   g.strokeStyle=i?'#fffbd6':color;
   g.beginPath();g.ellipse(x,y,d,d*.14,0,0,Math.PI*2);g.stroke();
 }
 for(let j=-5;j<=5;j++){
   const dx=(j*29+11)*age,dy=-4*age*(1-age)*(24+23*(j*j%5));
   shard(g,x+dx,y+dy,x+dx*.92,y+dy*.7,3,color);
 }
 g.restore();
}
export function extraFx(g,m,t,p,Y){
 const f=t*.06,h=(t-m.hit)*.06,{c,k,dir}=m,ink=identity[k][3];
 const dx=(p.x-m.a.home)*dir,d=Math.abs(m.b.home-m.a.home);
 g.save();g.translate(m.a.home,Y);g.scale(dir,1);
 if(c&&!m.flow&&f>10&&f<47){
   const v=sat((f-10)/37);
   g.globalAlpha=Math.sin(v*Math.PI);
   if(k==='cavalier'||k==='fighter'){
     const a=(k==='cavalier'?1:-1)*v*Math.PI*2;
     arc(g,dx,-129,125,a,2.74,18,ink);arc(g,dx,-129,111,a+Math.PI,1.9,8,ink);
   }else if(k==='thief'){
     arc(g,dx+10,-140,81,-v*7,1.83,9,ink);arc(g,dx+12,-140,71,2.4-v*7,1.7,7,ink);
   }
   g.globalAlpha=1;
 }
 if(c&&k==='armor')shock(g,57,0,(f-46)/24,ink);
 if(k==='thief'){
   if(c&&p.i===13){
     const r=sat((f-15)/6);
     g.save();g.translate(dx+48-38*r,-184-37*Math.sin(Math.PI*r));
     g.rotate(r*Math.PI*2-.62);g.fillStyle='#733d24';g.fillRect(-4,-2,8,25);
     g.fillStyle='#ffc15c';g.fillRect(-10,-2,20,5);
     shard(g,0,-2,0,-37,6,'#b0b7de');shard(g,0,-3,0,-37,2,'#fff');
     g.restore();
   }
   if(c){
     const x=d-8,y=-117;
     for(const [age,sign] of [[f-56,1],[f-69,-1]]){
       if(age<0||age>39)continue;
       const u=sat(age/6);
       g.globalAlpha=1-ease((age-17)/22);
       slash(g,x-170,y-112*sign,x-170+340*u,y+(-112+224*u)*sign,8,ink);
     }
   }else if(h>=-3&&h<7){
     g.globalAlpha=1-ease(h/7);arc(g,dx+4,-111,113,-1.6+sat((h+3)/4)*1.6,1.25,15,ink);
   }
 }else if(k==='fighter'){
   if(h>=-7&&h<9){
     const a=-2.3+(c?3.07:2.32)*ease((h+7)/7);
     g.globalAlpha=1-ease((h-2)/7);arc(g,dx+7,p.y-121,c?181:153,a-1.74,1.8,c?34:19,ink);
   }
   if(c)shock(g,d-17,0,h/24,ink);
 }else if(h>=-6&&h<14){
   const checked=m.flow&&!c&&m.b.meleeArt&&m.b.cls==='armor'&&(m.e.noDamage||!m.e.hit);
   const u=sat((h+6)/6),y=-m.height,x=d-134+u*(checked?76:162);
   g.globalAlpha=1-ease((h-2)/12);
   slash(g,dx-53,y,x+12,y,c?7:3,ink);
   if(c&&k==='cavalier'){
     for(let j=0;j<17;j++){
       const a=(f+j*3)%11/11,b=dx+81-a*270;
       const v=-9-j%5*34-26*Math.sin(a*Math.PI);
       g.save();g.translate(b,v);g.rotate(-.51+.48*a);
       g.globalAlpha*=Math.sin(Math.PI*a);
       shard(g,0,0,17,-3,3,ink);shard(g,0,0,-6,1,3,'#fff2c3');
       g.restore();
     }
   }
 }
 g.restore();
}
export function extraSound(mix,m,prev,t){
 if(!m.melee||!m.c||mix.muted())return;
 const cue=f=>prev<f*1000/60&&t>=f*1000/60,pan=m.dir*.32;
 if(m.k==='thief'){
   if(cue(m.flow?59:56))mix.play('hit-dagger',.27,1.38,pan,0,0,.15);
   if(cue(68))mix.play('miss',.31,1.52,-pan,0,0,.13);
   if(m.flow&&cue(72))mix.play('hit-dagger',.24,1.16,pan,0,0,.086);
 }else if(m.k==='armor'&&cue(46)){
   mix.play('no-damage',.4,.67,-pan);mix.play('hit-heavy',.34,.66,-pan);
 }else if(m.flow&&m.k==='fighter'){
   if(cue(24))mix.play('axe-spin',.39,.88,-pan,0,0,.29);
   if(cue(38))mix.play('miss',.23,.94,-pan*.7,0,0,.20);
   if(cue(51)){
     mix.play('step-armor',.53,.9,-pan,0,0,.19,2300);
     mix.play('hit-axe',.25,1.15,-pan,0,0,.115,3400);
   }
   if(cue(75))mix.play('axe-spin',.29,.59,0);
 }else if(m.flow&&m.k==='cavalier'){
   for(const [f,v] of [[23,.95],[34,1.14],[44,1.31]])if(cue(f))mix.play('lance-spin',.24,v,-pan,0,.01,.19);
   if(cue(56))mix.play('crit-glint',.24,1.23,-pan,0,0,.22);
 }else if(m.k==='fighter'&&cue(58))mix.play('axe-spin',.29,.59,0);
 else if(m.k==='cavalier'&&cue(59))mix.play('lance-spin',.27,1.28,0);
}
