import {sat,ease} from './duelMotion.js?v=flow1';
import {getLang} from '../i18n.js?v=20261223s';
const tau=2*Math.PI;
const tint={priest:'#fff2a0',sword:'#ffe068',thief:'#c395ff',armor:'#ff9c46',fighter:'#ff642a',archer:'#68ffeb',cavalier:'#ffcc64'};
const names={priest:['圣光','Radiance'],sword:['一线金','Golden Edge'],archer:['逐星矢','Starfall'],armor:['叩城','Gatebreaker'],thief:['影返','Shadow Step'],fighter:['断梁','Earthsplitter'],cavalier:['金翎突阵','Golden Charge']};
const rnd=(i,seed)=>{let n=Math.imul(i+125,2654435761)^seed;n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
function ellipse(g,x,y,w,h,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill();
}
function line(g,x,y,X,Y,color,width=1){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
}
function star(g,x,y,r,color){
 g.save();g.translate(x,y);g.fillStyle=color;g.beginPath();
 for(let j=0;j<8;j++){const a=Math.PI*j/4,d=j%2?r*.105:r;g.lineTo(Math.cos(a)*d,Math.sin(a)*d*.77)}
 g.fill();g.restore();
}
function glow(g,x,y,r,color){
 const halo=g.createRadialGradient(x,y,0,x,y,r);
 halo.addColorStop(0,color);halo.addColorStop(1,color.slice(0,7)+'00');g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);
}
export function atmosphere(g,scene,time,seed,dim){
 const winter=scene>1;
 const shade=g.createLinearGradient(0,0,0,468);
 for(const [p,c] of [[0,'#09122b78'],[.33,'#11183209'],[.77,'#131a3628'],[1,'#060e24ac']])shade.addColorStop(p,c);
 g.fillStyle=shade;g.fillRect(0,0,832,468);
 if(dim){g.fillStyle='rgba(5,8,26,'+dim+')';g.fillRect(0,0,832,468)}
 for(let i=0;i<(winter?76:34);i++){
   const u=rnd(i,seed),v=rnd(i+188,seed),d=time*(.018+.034*u);
   const x=(u*897+d*1.2+Math.cos(d*.02+i)*15)%897-31,y=(v*515+d*(winter?1.38:.67))%515-23;
   if(scene===1&&i%3===0){
     g.save();g.translate(x,y);g.rotate(i+d*.043);ellipse(g,0,0,5+3*u,1.2+u,i%2?'#ffbf49':'#c8541a');g.restore();
   }else ellipse(g,x,y,1+1.4*u,.6+1.5*u,winter?'#edfcffd0':'#fff6b396');
 }
}
export function ground(g,f,p,y,scene,time){
 const x=f.home+(p.x-f.home)*.97;
 g.save();g.globalAlpha=p.alpha*.78;
 const radius=f.cls==='armor'?94:78;
 ellipse(g,x,y+2,radius,11,'#06081891');
 ellipse(g,x,y,radius*.7,7,'#09061399');
 const tone=(f.unit.side?f.unit.side==='R':f.dir===1)?'#ff6f55':'#63cdff';
 g.strokeStyle=tone;g.lineWidth=2;
 g.beginPath();g.ellipse(x,y+1,radius+3,11,0,.13,Math.PI-.13);g.stroke();
 if(scene===3&&f.img){
   const [sx,sy,w,h,ax]=f.frames[p.i];
   g.globalAlpha*=.18;g.translate(p.x,y+6-p.y*.45);g.scale(f.dir,-.45);
   g.drawImage(f.img,sx,sy,w,h,-ax,-h,w,h);
 }
 g.restore();
}
function wave(g,x,y,r,ratio,color,width=3){
 g.beginPath();g.ellipse(x,y,r*ratio,r,0,0,tau);g.strokeStyle=color;g.lineWidth=width;g.stroke();
}
export function dust(g,x,y,p,dir,seed,winter){
 if(p<=0||p>=1)return;
 g.save();g.globalAlpha=Math.sin(Math.PI*Math.sqrt(p))*(1-p)*.56;
 for(let i=0;i<13;i++){
   const n=rnd(i,seed),r=2+9*n;
   ellipse(g,x-dir*(i*8*p+6*n),y-Math.sin(p*3.14)*(7+35*n),r*1.4,r*.73,winter?'#daeaff':'#edcc94');
 }
 g.restore();
}
// A curved stroke is sampled between two moving edges, never a rotated decal.
function ribbon(g,x,y,rx,ry,angle,span,width,color,opacity=1){
 const start=angle-span,al=g.globalAlpha;
 g.globalAlpha*=opacity;g.fillStyle=color;g.beginPath();
 for(let i=0;i<=24;i++){
   const t=i/24,z=start+span*t;
   g.lineTo(x+rx*Math.cos(z),y+ry*Math.sin(z));
 }
 for(let i=24;i>=0;i--){
   const t=i/24,z=start+span*t,w=width*Math.sin(Math.PI*t)*Math.sqrt(t);
   g.lineTo(x+(rx-w)*Math.cos(z),y+(ry-w)*Math.sin(z));
 }
 g.fill();g.globalAlpha=al;
}
function gliss(g,x,y,X,Y,w,color){
 const angle=Math.atan2(Y-y,X-x),len=Math.hypot(Y-y,X-x);
 g.save();g.translate(x,y);g.rotate(angle);
 for(const [size,ink] of [[w*2,color+'39'],[w,color+'c8'],[w*.36,'#fffce6']]){
   g.fillStyle=ink;g.beginPath();g.moveTo(0,0);g.lineTo(len*.66,-size);g.lineTo(len,0);g.lineTo(len*.54,size*.72);g.fill();
 }
 g.restore();
}
export function windup(g,m,t,p,Y,seed){
 const {a,c,k,dir,wind,release,hit,blink}=m;
 if(!c||t<0||t>release+160)return;
 const z=sat(t/wind),strength=ease(z*2.1)*(1-ease((t-hit)/162)),color=tint[k];
 g.save();g.translate(a.home,Y);g.scale(dir,1);
 const x=(p.x-a.home)*dir;
 if(t<wind){
   g.globalAlpha=strength;
   glow(g,x,-106,163,color+'52');
   for(let j=0;j<20;j++){
     const q=(rnd(j,seed)+z*1.17)%1,tx=x+(rnd(j+33,seed)-.5)*194*(1-q*.48);
     g.globalAlpha=strength*Math.sin(q*Math.PI);
     line(g,tx,-q*165,tx+4,-q*165-3-18*q,j%4?color:'#fffbdb',j%2+1);
   }
   if(k==='armor'&&z>.73)wave(g,x,0,26*ease((z-.73)/.4),5,color,2);
 }
 if(t>wind-62&&t<hit+85){
   const u=sat((t-wind+62)/(hit-wind+147));
   const reach=blink?420:Math.max(0,x);
   for(let j=0;j<26;j++){
     const b=rnd(j+183,seed),len=26+b*180,xx=(u*803+785*rnd(j,seed))%851-220;
     const y=-20-270*rnd(j+88,seed);
     g.globalAlpha=.36*bell(u)*b;
     line(g,xx,y,xx+len,y-5*b,j%3?color:'#fffce8',1+j%3);
   }
   if(blink&&reach>0){g.globalAlpha=bell(u)*.45;gliss(g,-63,-98,reach,-127,6,color)}
 }
 g.restore();
}
const bell=u=>Math.sin(Math.PI*sat(u));
export function trails(g,m,t,p,Y,seed){
 const {a,b,k,shot,c,wind,dir,hit,e,release,blink,back}=m;
 const col=tint[k],h=t-hit,d=(t-wind)/(hit-wind);
 g.save();g.translate(a.home,Y);g.scale(dir,1);
 const range=Math.abs(a.home-b.home),x=(p.x-a.home)*dir,y=-m.height;
 if(c&&t<wind){
   const u=t/wind,s=bell((u-.31)/.43),focus=bell((u-.72)/.3);
   const [tx,ty]=({sword:[-98,-102],archer:[80,-154],thief:[-28,-175],armor:[98,-193],cavalier:[83,-188],fighter:[-53,-214]})[k]||[0,-136];
   g.globalCompositeOperation='lighter';
   g.globalAlpha=s;star(g,x+tx,ty,40*s,'#ffffec');glow(g,x+tx,ty,54*s+.1,col+'96');
   g.globalAlpha=focus;wave(g,x,-114,2+99*(1-u),.98,col,2);
   if(k==='fighter'||k==='cavalier'){
     g.globalAlpha=bell((u-.23)/.45);
     const angle=(u-.23)*11-1.85;
     ribbon(g,x,-153,119,101,angle,2.04,16,col,.78);
     ribbon(g,x,-153,123,105,angle,1.38,5,'#fffad5');
   }
   g.globalAlpha=1;
 }
 if(shot&&d>=0){
   const q=a.cart?131:78,X=q+(range-q)*d;
   if(h<0||(!e.hit&&h<120)){
     g.globalCompositeOperation='source-over';
     line(g,X-68,y,X,y,'#231521',6);line(g,X-67,y-1,X,y-1,'#ffdda0',2);
     for(const dy of [-6,6]){
       line(g,X-13,y+dy,X,y,'#f1faff',3);line(g,X-71,y+dy,X-59,y,'#ece9d7',3);
     }
     gliss(g,X-145,y,X-57,y,2,col);
   }
   if((c||a.cart)&&t<release+138){
     g.globalCompositeOperation='lighter';
     g.globalAlpha=1-ease((t-hit)/247);
     gliss(g,73,y,Math.min(range+290,X),y,a.cart?8:13,col);
     for(const o of [116,257,369])if(X>o){
       const age=sat((X-o)/656);g.globalAlpha=1-age;
       wave(g,o+15*age,y,9+82*Math.sqrt(age),.25,col,4-3*age);
     }
   }
 }else if(!shot){
   const progress=sat((d-.48)/.52),fade=1-ease((t-release)/132);
   if(k==='fighter'||(k==='sword'&&a.kind===2&&!blink)){
     // Overhand edge. Freeze the edge in the same place as the axe during hitstop.
     const u=sat((d-.32)/.68),v=sat((t-release)/126);
     g.globalAlpha=bell(u*.52)*fade;
     const angle=-2.18+u*2.47+.98*v;
     for(const [dr,width,ink,span] of [[7,7,col+'7d',1.72],[0,c?55:35,col+'a9',2.26],[-3,13,'#fff6cb',1.96],[-1,4,'#fff',1.72]]){
       ribbon(g,x+9,p.y-130,138+dr,130+dr,angle,(.2+.8*u)*span,width,ink);
     }
   }else if(blink){
     if(d>.35){
       const blade=k==='sword',sx=blade?-40:125,dy=blade?12:127;
       const u=sat((d-.35)/.65),v=sat((t-release)/194);
       g.globalAlpha=1-ease(v);
       gliss(g,sx,y+dy,range+150*u-(1-u)*(range-sx),y+dy-2*dy*u,blade?10:8,col);
       if(blade&&h>=0){
         for(let j=0;j<7;j++)star(g,range-276+j*63,y+6-j*3,9*bell((h-j*19)/134),'#fffed3');
       }
       if(!blade&&t>=release){
         const w=sat((t-release)/105);
         g.globalAlpha=1-ease((t-release-100)/133);
         gliss(g,range+149,y+122,range+149-291*w,y+122-244*w,9,col);
       }
     }
     if(t>=back&&t<=back+242){g.globalAlpha=bell((t-back)/242)*.57;gliss(g,range+98,-107,-17,-72,4,col)}
   }else if(progress>0&&fade>0){
     g.globalAlpha=fade*progress;
     const spear=k==='armor'||k==='cavalier',tip=range+22-(1-progress)*181;
     gliss(g,x+(spear?-36:1),y+(k==='thief'?37:7),tip,y,c?8:spear?5:3,col);
     if(spear&&c)for(let j=0;j<3;j++){
       const dx=range-165+j*75,age=sat((tip-dx+Math.max(0,t-release))/265);
       if(age>0){g.globalAlpha=.83*fade*(1-age*.7);wave(g,dx,y,9+72*age,.26,col,3)}
     }
     if(!spear&&t>release){
       const w=sat((t-release)/138);
       ribbon(g,x+19,-128,127,98,w*1.49,w*1.19,17,col+'ad');
     }
   }
 }
 g.restore();
}
export function impact(g,m,t,Y,seed){
 const {hit,c,k,b,e,dir,heavy,release}=m,h=t-hit;
 if(h<0||!e.hit||h>714)return;
 const x=b.home,y=Y-m.height,color=e.noDamage?'#a4e6ff':tint[k];
 const age=Math.max(0,t-release)+Math.min(h,m.hold)*.42,u=sat(age/515);
 g.save();g.translate(x,y);g.scale(dir,1);
 if(c&&heavy){
   const slam=sat((h-26)/194);
   g.globalAlpha=1-u;
   for(let i=0;i<8;i++){
     let X=0,D=Y-y;
     for(let j=0;j<5;j++){
       const A=X+(i-3.5)*slam*14*rnd(i*7+j,seed),B=D+(i%2?12:-7)*rnd(i+j,seed)*slam;
       line(g,X,D,A,B,'#321d29',6);line(g,X,D,A,B,'#ffce63',2);X=A;D=B;
     }
   }
   if(k==='fighter'){
     for(let i=-4;i<=4;i++){
       const v=bell((h-Math.abs(i)*18)/330);
       gliss(g,i*18,Y-y,i*37,Y-y-v*(298-26*Math.abs(i)),(13-Math.abs(i))*v,color);
     }
   }
 }
 const f=1-ease(age/(c?137:91));
 if(c||e.noDamage){
   g.globalAlpha=(1-u)**2;
   wave(g,0,0,18+163*Math.sqrt(u),e.noDamage?.38:1,color,5*(1-u)+.5);
   if(c)wave(g,0,0,10+129*Math.sqrt(u),1,'#fff6d9',1.4);
 }
 if(f>0){
   g.globalAlpha=f;glow(g,0,0,c?108:58,color+'bf');
   const flare=c?115:e.noDamage?44:65;
   for(let i=0;i<13;i++){
     const angle=i*tau/13+seed,r=(.42+rnd(i,seed))*flare*(1.2-f*.22);
     gliss(g,0,0,r*Math.cos(angle),r*Math.sin(angle),2+rnd(i+31,seed)*5,color);
   }
   star(g,0,0,flare,'#fff5bc');g.rotate(.7);star(g,0,0,flare*.69,'#fff');g.rotate(-.7);
 }
 // Short metal chips: ballistic arcs, bounce once on the terrain, cool at rest.
 for(let i=0;i<(c?57:e.noDamage?13:26);i++){
   const theta=rnd(i,seed)*tau,speed=(c?267:167)*(.36+rnd(i+70,seed));
   const vx=Math.cos(theta)*speed+46,vy=Math.sin(theta)*speed-69;
   const floor=Y-y,land=(Math.sqrt(vy*vy+4*331*floor)-vy)/662;
   const v=Math.max(0,u-land),X=vx*(u-v*.49),D=v>0?floor-v*(vy+662*land)*.41+360*v*v:vy*u+331*u*u;
   if(D>floor+1)continue;
   g.globalAlpha=(1-u)*(.6+.39*rnd(i+97,seed));
   const len=.084*(1-u)**1.4;
   const dx=X+vx*len,dy=Math.min(floor,D+(vy+662*u)*len);
   line(g,X,D,dx,dy,color,i%4+2);
   line(g,X,D,dx,dy,'#fff6df',i%2+1);
 }
 if(c&&k==='thief'&&t>=release){
   const v=bell((t-release)/148);g.globalAlpha=v;star(g,0,0,62*v,'#f6deff');
 }
 g.restore();
}
const lang=(zh,en)=>getLang()==='zh'?zh:en;
export function captions(g,m,t){
 const {c,k,e,b,hit,release,wind}=m,h=t-hit;
 const show=c||e.side==='defender'||e.isFollowUp;
 g.save();g.textAlign='center';g.textBaseline='middle';
 if(show&&t<release+96){
   const text=c?lang(...names[k]):e.isFollowUp?lang('追击','Follow-up'):lang('反击','Counter');
   g.globalAlpha=ease(t/120)*(1-ease((t-release)/96));
   const w=c?163:113;
   const strip=g.createLinearGradient(416-w,0,416+w,0);
   for(let [a,col] of [[0,'#09102800'],[.26,'#0b142be8'],[.74,'#0b142be8'],[1,'#09102800']])strip.addColorStop(a,col);
   g.fillStyle=strip;g.fillRect(416-w,21,2*w,44);
   for(let i of [-1,1]){line(g,416+i*62,43,416+i*(w-14),43,'#ffda83');star(g,416+i*(w-14),43,7,'#ffda83')}
   g.font='bold '+(c?23:18)+'px "Microsoft YaHei",serif';g.fillStyle=c?'#ffe296':'#fff5d3';g.fillText(text,416,44,115);
 }
 if(h>=0){
   const text=e.broke?lang('武器损坏','BROKEN'):!e.hit?lang('闪避','MISS'):e.noDamage?lang('格挡','BLOCK'):String(e.actualDamage);
   const x=b.home,y=137-29*ease(h/277);
   g.globalAlpha=1-ease((t-m.back)/265);
   g.translate(x,y);const s=1+.32*Math.sin(sat(h/155)*Math.PI);g.scale(s,s);
   g.font='900 '+(!e.hit||e.noDamage?29:c?55:44)+'px Georgia,"Microsoft YaHei",serif';
   g.lineJoin='round';g.lineWidth=6;g.strokeStyle='#201729';g.strokeText(text,0,0);
   g.fillStyle=!e.hit||e.noDamage?'#c2f7ff':c?'#ffd34f':'#fffcdf';g.fillText(text,0,-1);
   if(c){g.font='bold 16px "Microsoft YaHei"';const tag=lang('必 杀','CRITICAL');g.strokeText(tag,0,-39);g.fillText(tag,0,-39)}
 }
 g.restore();
}
