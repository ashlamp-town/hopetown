import {sat,ease} from './duelMotion.js?v=20261223s';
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
 const tone=f.dir===1?'#ff6f55':'#63cdff';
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
function crescent(g,x,y,r,angle,color,width){
 g.save();g.translate(x,y);g.rotate(angle);
 g.beginPath();g.arc(0,0,r,-1.6,1.35);g.quadraticCurveTo(r*1.89-width,6,-.029*r,-r);
 g.fillStyle=color;g.fill();g.restore();
}
export function trails(g,m,t,p,Y,seed){
 const {a,b,k,shot,c,wind,dir,hit,e,release,blink}=m;
 const col=tint[k],h=t-hit,d=(t-wind)/(hit-wind);
 g.save();g.translate(a.home,Y);g.scale(dir,1);
 const range=Math.abs(a.home-b.home),x=(p.x-a.home)*dir,y=a.cart?-78:shot?-146:-109;
 g.globalCompositeOperation='lighter';
 if(c&&d<0){
   const z=sat(t/wind);
   g.globalAlpha=Math.sin(z*Math.PI);
   glow(g,x,-104,137,col+'66');
   for(let i=0;i<23;i++){
     const theta=i*2.4+z,len=152-113*z;
     const dx=Math.cos(theta),dy=Math.sin(theta);
     line(g,x+len*dx,-109+len*dy,x+(len+20)*dx,-109+(len+20)*dy,col,1+i%2);
   }
   star(g,x+32,-157,40*Math.pow(Math.sin(z*Math.PI),5),'#fffbd8');
 }
 if(shot&&d>=0&&(h<0||(!e.hit&&h<126))){
   const q=a.cart?131:81,X=q+(range-q)*d;
   g.globalCompositeOperation='source-over';
   line(g,X-62,y,X,y,'#321b19',5);line(g,X-63,y-1,X,y-1,'#ffebb5',2);
   for(const dy of [-6,6])line(g,X-12,y+dy,X,y,'#fffefa',3);
   g.globalCompositeOperation='lighter';
   line(g,X-105,y,X,y,col+'aa',2);
 }
 if(shot&&d>=0&&(c||a.cart)&&t<release+135){
   g.globalAlpha=1-ease((t-hit)/250);
   const X=Math.min(range+300,90+d*(range-90));
   line(g,89,y,X,y,col+'66',17);line(g,89,y,X,y,'#efffff',4);
   for(const o of [114,253,353])if(X>o)wave(g,o,y,Math.min(74,10+(X-o)*.18),.26,col,2);
 }
 if(!shot&&d>.42&&t<release+150){
   const v=sat((d-.42)/.58),fade=1-ease((t-release)/145);
   g.globalAlpha=fade*.86;
   if(blink||k==='cavalier'||k==='armor'){
     const dy=k==='thief'?126:k==='cavalier'?19:0,to=blink?range+185:range+47;
     const start=k==='thief'?range-171:blink?-20:x+39;
     const end=start+(to-start)*v;
     const width=c?11:6;
     g.fillStyle=col+'90';g.beginPath();g.moveTo(start,y+dy);
     g.lineTo((start+end)/2,y+dy*(1-v)-width);
     g.lineTo(end,y+dy-2*dy*v);g.lineTo((start+end)/2,y+dy*(1-v)+width);
     g.fill();
     line(g,start,y+dy,end,y+dy-2*dy*v,'#fff6d2',c?4:2);
     if(k==='thief'&&h>22){
       const rr=135*ease((h-22)/74);
       line(g,range-rr,y-rr,range+rr,y+rr,col+'91',10);
       line(g,range-rr,y-rr,range+rr,y+rr,'#ffe9ff',3);
     }
   }else{
     const angle=-1.98+v*2.14+.61*sat((t-release)/132);
     crescent(g,x+20,-113+p.y,k==='fighter'?144:119,angle,col+'b0',39);
     crescent(g,x+20,-113+p.y,k==='fighter'?143:118,angle,'#fffce1ab',11);
   }
 }
 g.restore();
}
export function impact(g,m,t,Y,seed){
 const {hit,c,k,b,e,dir,heavy,release,shot,a}=m,h=t-hit;
 if(h<0||!e.hit||h>610)return;
 const x=b.home,y=Y-(a.cart?78:shot?146:107),color=e.noDamage?'#9fe9ff':tint[k];
 const age=Math.max(0,t-release)+Math.min(h,m.hold)*.36,u=sat(age/430);
 g.save();g.translate(x,y);g.scale(dir,1);
 if(c&&heavy&&!e.noDamage){
   g.globalAlpha=1-u;
   for(let i=0;i<7;i++){
     let X=0,D=Y-y;
     for(let j=0;j<5;j++){
       const A=X+(i-3)*13*rnd(i*7+j,seed),B=D+(i%2?12:-7)*rnd(i+j,seed);
       line(g,X,D,A,B,'#321d29',5);line(g,X,D,A,B,'#ffcc65',2);X=A;D=B;
     }
   }
   if(k==='fighter')for(let i=-2;i<=2;i++)line(g,i*19,Y-y,i*40,Y-y-240*(1-u)*rnd(i+14,seed),'#ff9a2bab',11);
 }
 g.globalCompositeOperation='lighter';g.globalAlpha=1-u;
 if(c||e.noDamage)wave(g,0,0,29+152*Math.sqrt(u),e.noDamage?.32:1,color,4*(1-u)+.5);
 const f=1-ease(age/138);
 if(f>0){
   g.globalAlpha=f;glow(g,0,0,c?87:54,color+'9b');star(g,0,0,c?96:57,'#fff5bc');
   g.rotate(.69);star(g,0,0,c?76:42,'#fff');g.rotate(-.69);
 }
 g.globalAlpha=1-u;
 for(let i=0;i<(c?54:23);i++){
   const theta=rnd(i,seed)*tau,speed=(c?248:141)*(.23+rnd(i+70,seed));
   const vx=Math.cos(theta)*speed+35,vy=Math.sin(theta)*speed;
   const X=vx*u,D=vy*u+93*u*u;
   line(g,X,D,X+vx*.077,D+(vy+180*u)*.077,i%3?color:'#fffce2',i%4+1);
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
   const text=!e.hit?lang('闪避','MISS'):e.noDamage?lang('格挡','BLOCK'):String(e.actualDamage);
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
