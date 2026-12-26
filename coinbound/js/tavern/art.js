import {mintCanvas,mintFinish} from '../forge/mint.js';
import {L,R,W,H,LINE,friends} from './model.js';
export const assets={
 felt:'assets/coin/felt.webp',sword:'../assets/units/mug-sword.webp',
 archer:'../assets/units/mug-archer.webp',armor:'../assets/units/mug-armor.webp',
 thief:'../assets/units/mug-thief.webp',fighter:'../assets/units/mug-fighter.webp',cavalier:'../assets/units/mug-cavalier.webp',
 'bandit-sword':'../assets/units/portraits/bandit-sword.png','bandit-axe':'../assets/units/portraits/bandit-axe.png',
 'bandit-cav':'../assets/units/portraits/bandit-cav.png','bandit-bow':'../assets/units/portraits/bandit-bow.png',
 'kingdom-armor':'../assets/units/portraits/kingdom-armor.png','kingdom-bow':'../assets/units/portraits/kingdom-bow.png',
 'kingdom-cav':'../assets/units/portraits/kingdom-cav.png','kingdom-axe':'../assets/units/portraits/kingdom-axe.png',
 'assassin-blade':'../assets/units/portraits/assassin-blade.png','assassin-bow':'../assets/units/portraits/assassin-bow.png',
 'assassin-boss':'../assets/units/portraits/assassin-boss.png','regent-boss':'../assets/units/portraits/regent-boss.png'
};
export const resource=path=>globalThis.POCKET?.[path]||path;
export async function preload(){
 const imgs={};
 await Promise.all(Object.entries(assets).map(async([k,path])=>{
  const i=new Image();i.src=resource(path);imgs[k]=i;await i.decode();
 }));
 return imgs;
}
const tau=Math.PI*2, gold='#ffda74',hot='#fff7b6',red='#ff5a37',mint='#78fff7',ink='#1b0d07';
function circle(c,x,y,r,fill,stroke,w=1){
 c.beginPath();c.arc(x,y,Math.max(0,r),0,tau);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function path(c,points,color,w,fill){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
 if(fill){c.fillStyle=fill;c.fill()}if(color){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
}
function metal(g,colors){colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function star(c,x,y,r,color,n=4,ratio=.22){
 let pts=[];
 for(let j=0;j<n*2;j++){
  let a=j*Math.PI/n,s=j%2?r*ratio:r;pts.push([x+Math.cos(a)*s,y+Math.sin(a)*s]);
 }path(c,pts,null,0,color);
}
function label(c,s,x,y,size,color=hot,stroke=ink){
 c.font='bold '+size+'px Georgia,"Microsoft YaHei",serif';c.textAlign='center';c.textBaseline='middle';
 c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=Math.max(size/6,3);c.strokeText(s,x,y);
 c.fillStyle=color;c.fillText(s,x,y);
}
function halo(c,x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(c,x,y,r,g);
}
const bronze=['#fffaaf','#bd6625','#ffdc75','#77380b','#ffbb34','#fff3a7','#ad5412','#fffaaf'];

// Each playable seal gets a separate enamel, edge metal and tiny weapon badge.
// The support copy of a hero keeps the uniform blue ally rim.
const steel=['#effbff','#768fba','#e3f7ff','#24334e','#8fa9cd','#f2faff','#626c83','#effbff'];
const copper=['#ffeabd','#bd4d22','#ffc582','#883213','#ed9e60','#ffeac6','#b64716','#ffeabd'];
const regalia={
 sword:{tone:'#ffcc45',glass:'#793109',light:'#fff6b8',metal:bronze},
 fighter:{tone:'#ff8142',glass:'#8d2113',light:'#ffdc94',metal:copper},
 cavalier:{tone:'#6598ff',glass:'#17266f',light:'#ccecff',metal:bronze},
 archer:{tone:'#80e85e',glass:'#075037',light:'#edff9b',metal:bronze},
 thief:{tone:'#ce85ff',glass:'#4d176c',light:'#ffdbff',metal:steel},
 armor:{tone:'#8ed7ff',glass:'#213b63',light:'#e7ffff',metal:steel}
};
const emblemPaths={
 sword:'M-1 7V-5L1-9 3-5V7ZM-5 4H7M1 4V11',
 fighter:'M-1-9V9M-1-7L6-9 9-3 8 2 4-1-1-1ZM-1-7-6-9-9-3-8 2-4-1-1-1Z',
 cavalier:'M0 10V-4M0-10L4-2 0 1-4-2ZM-7 2L0 5 7 2M-7 6L0 9 7 6',
 archer:'M-6-8Q15 0-6 8L-2 0ZM-8 0H9M5-4L9 0 5 4',
 thief:'M-6 8L-2 2M-7-2L2 7M-3 2L3-6 9-9 7-3 0 4M-3-8L-9-3',
 armor:'M-8-6L0-9 8-6 7 2 4 6 0 9-4 6-7 2ZM0-7V8M-6-2H6'
};
function crest(c,id,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);
 if(id==='sword'||id==='fighter')c.rotate(.48);
 c.strokeStyle=color;c.lineWidth=2.1;c.lineCap=c.lineJoin='round';c.stroke(new Path2D(emblemPaths[id]));c.restore();
}
function heroRim(c,id,ring){
 const {tone,glass,light}=regalia[id];
 c.save();
 // Alternating cut stones and pearling, stamped over a dark groove.
 circle(c,0,0,51,null,glass,6);
 for(let i=0;i<16;i++){
  c.rotate(tau/16);
  if(i%4===0){
   path(c,[[0,-62],[6,-53],[0,-44],[-6,-53],[0,-62]],'#4b220c',1,ring);
   path(c,[[0,-59],[3,-53],[0,-48],[-3,-53]],null,0,tone);
   path(c,[[-3,-53],[0,-59],[0,-53]],null,0,light);
  } else if(i%2===0){
   circle(c,0,-51,3.2,light,'#582b0d',.9);circle(c,0,-51,2,tone);
  }else{
   for(let j=-1;j<=1;j++)circle(c,j*4.8,-51+Math.abs(j)*.3,1.5,light);
  }
 }
 circle(c,0,0,44.5,null,ring,2.8);
 for(const dir of [-1,1]){
  c.save();c.scale(dir,1);
  path(c,[[9,45],[28,43],[38,39],[27,54],[7,58]],'#381608',1.3,ring);
  path(c,[[7,51],[28,46],[20,51]],null,0,glass);c.restore();
 }
 circle(c,0,51,16,ring,'#371b07',1);
 circle(c,0,51,13,glass,light,1.1);crest(c,id,0,51,1,light);
 // A burnished highlight across the rim.
 c.strokeStyle='#ffffda';c.lineWidth=2.2;c.beginPath();c.arc(0,0,58,-2.6,-1.97);c.stroke();
 star(c,-43,-38,8,hot);
 c.restore();
}
function stud(c){
 // Fixed bumper: blackened steel shoe, octagonal bolt, two opposing chevrons.
 const ring=metal(c.createConicGradient(.4,0,0),steel);
 circle(c,0,0,60,'#1d2634','#17191a',3);
 for(let i=0;i<16;i++){
  c.rotate(tau/16);path(c,[[-4,-45],[-7,-59],[7,-59],[4,-45]],null,0,i%2?'#909799':'#383b3d');
 }
 circle(c,0,0,49,ring,'#151717',3);circle(c,0,0,42,'#1b252c','#acb9bd',2);
 for(let i=0;i<4;i++){
  c.rotate(tau/4);circle(c,0,-34,3,ring);
 }
 const faces=Array.from({length:9},(_,j)=>[27*Math.cos((j+.5)*tau/8),27*Math.sin((j+.5)*tau/8)]);
 path(c,faces,'#050b15',3,ring);
 circle(c,0,0,19,'#1c2227','#eff2e7',1.5);
 path(c,[[-12,4],[0,-6],[12,4]],'#f8d375',5);
}

function stamp(name,img,playable=false){
 const cv=document.createElement('canvas');cv.width=cv.height=320;
 const c=cv.getContext('2d');c.translate(160,160);c.scale(2,2);
 const ally=Object.hasOwn(friends,name),coin=name==='gold',style=playable?regalia[name]:null;
 const enamel=style?[style.glass,style.tone,style.light]:ally?['#05485f','#1cb7c8',mint]:name==='sword'||coin?['#773007','#fba723','#ffffb7']:['#5c0808','#d92f24','#ff9770'];
 const ring=metal(c.createConicGradient(-1.3,0,0),style?.metal||bronze);
 c.shadowBlur=17;c.shadowOffsetY=10;c.shadowColor='#000b';circle(c,0,4,61,'#0d0603');c.shadowColor='transparent';
 for(let i=5;i>=0;i--)circle(c,0,i,59,ring,ink,1);
 circle(c,0,0,58,ring,'#fff4af',1.4);
 for(let i=0;i<56;i++){
  c.rotate(tau/56);path(c,[[0,-58],[0,-53]],i%2?'#542007a1':'#fffbbaaf',1.65);
 }
 circle(c,0,0,53,enamel[1],'#441804',2);
 circle(c,0,0,50,null,enamel[2],1);
 circle(c,0,0,45,metal(c.createLinearGradient(0,-45,0,45),enamel),ring,4);
 c.save();circle(c,0,0,43);c.clip();
 if(img){
  for(let j=0;j<14;j++){c.rotate(tau/14);path(c,[[0,0],[-6,-48],[6,-48]],null,0,'#fff0a22b')}
  // Centre on each actual face; source art has different bow and shield margins.
  const [cx,cy]=({
   sword:[.48,.13],archer:[.38,.15],armor:[.41,.2],thief:[.46,.16],fighter:[.57,.15],cavalier:[.46,.17],
   'bandit-sword':[.55,.16],'bandit-axe':[.47,.17],'bandit-cav':[.54,.25],'bandit-bow':[.41,.33],
   'kingdom-armor':[.5,.31],'kingdom-bow':[.36,.34],'kingdom-cav':[.62,.33],'kingdom-axe':[.4,.19],
   'assassin-bow':[.38,.34],'assassin-blade':[.57,.2],'assassin-boss':[.6,.19],'regent-boss':[.53,.24]
  })[name];
  const width=playable?210:name.includes('boss')?193:183;
  c.filter='brightness(1.23) saturate(1.12)';
  c.drawImage(img,-width*cx,-Math.max(44,width*cy+10),width,width);
  c.filter='none';
  c.fillStyle=metal(c.createLinearGradient(0,13,0,46),['#08030100','#10070693']);c.fillRect(-46,12,92,35);
 }else if(coin){
  circle(c,0,0,41,ring,'#8a3b0b',3);circle(c,0,0,35,'#eb8413','#fff49b',3);
  star(c,0,0,30,'#833009',8,.58);star(c,0,-3,30,hot,8,.58);circle(c,0,-3,9,'#ffbf42');
 }else{
  for(let i=-3;i<=3;i++){
   c.fillStyle=i%2?'#a6451b':'#c86a24';c.fillRect(i*14-6,-45,12,90);
  }
  for(let y of [-29,29]){c.fillStyle=ring;c.fillRect(-44,y-5,88,10)}
  circle(c,0,0,25,'#6e0d08',gold,2);star(c,0,0,19,'#ffbd30',8,.49);
  path(c,[[-2,12],[-10,3],[-3,-6],[-3,-16],[9,-2],[8,7]],null,0,hot);
 }
 c.restore();
 if(!coin){
  for(let i=0;i<8;i++){c.rotate(tau/8);circle(c,0,49,2.6,'#fff1a3','#733607',1)}
  c.lineWidth=2.5;c.strokeStyle='#fff6bda6';c.beginPath();c.arc(0,0,43,3.53,5);c.stroke();
 }
 if(playable)heroRim(c,name,ring);
 if(name==='post')stud(c);
 return cv;
}

// Stamp the expensive felt treatment once per table skin. Keep physical rails,
// the original fabric grain and the aiming surface at exactly the same scale.
const regions=[
 ['酒　馆','TAVERN',null,'#f4ce76','#43240b'],
 ['黑　市','NIGHT MARKET','#482458','#ddadff','#241231'],
 ['监　狱','DUNGEON','#354457','#b6d2e5','#111c28'],
 ['王　厅','ROYAL HALL','#712335','#ffc278','#4e110c'],
 ['金　库','TREASURY','#624218','#ffdf72','#341807'],
 ['一弹残局','ONE SHOT','#184354','#9feaff','#122439']
];
function inscription(c,x,y,w,base,trim){
 c.save();c.translate(x,y);
 const points=[[-w-20,0],[-w-5,-6],[-w+4,-12],[w-4,-12],[w+5,-6],[w+20,0],
   [w+5,6],[w-4,12],[-w+4,12],[-w-5,6],[-w-20,0]];
 path(c,points,'#150a05',4,base);path(c,points,trim,1.3);
 path(c,[[-w+7,-9],[w-7,-9]],trim+'88',1);path(c,[[-w+7,9],[w-7,9]],trim+'77',1);
 for(let d of [-1,1]){
  star(c,d*(w-4),0,6,trim,4,.38);
  path(c,[[d*(w+18),0],[d*(w+46),0]],trim,1);
  circle(c,d*(w+46),0,2,trim);
 }
 c.restore();
}
function seal(c,zone,color){
 c.save();c.translate(360,439);
 c.globalAlpha=zone===0?.14:.18;
 circle(c,0,0,194,null,color,1);
 circle(c,0,0,182,null,color,1.6);
 const n=[16,12,8,6,32,4][zone];
 for(let i=0;i<n;i++){
  c.rotate(tau/n);
  star(c,0,188,i%2===0?7:4,color);
  if(zone===1||zone===5){
   path(c,[[0,-180],[22,-136],[0,-103],[-22,-136],[0,-180]],color,2.1);
   star(c,0,-142,12,color,4,.35);
  }
  if(zone===2){
   c.beginPath();c.roundRect(-9,-181,18,55,7);c.strokeStyle=color;c.lineWidth=3;c.stroke();
   path(c,[[0,-143],[0,-101]],color,4);
  }
  if(zone===3){
   c.fillStyle=color;c.fill(new Path2D('M0 -168 Q-27 -138 0 -125 Q-22 -147 -36 -132 Q-45 -107 -17 -117 Q-30 -122 -26 -127 Q-21 -134 -5 -113 L-16 -109 L0 -106 L16 -109 L5 -113 Q21 -134 26 -127 Q30 -122 17 -117 Q45 -107 36 -132 Q22 -147 0 -125 Q27 -138 0 -168'));
  }
  if(zone===4)path(c,[[-8,-174],[0,-162],[8,-174],[0,-128],[-8,-174]],null,0,color);
 }
 if(zone===1){
  // Crescent die with the cut-out formed by two arcs.
  c.fillStyle=color;c.fill(new Path2D('M32 -77 A81 81 0 1 0 74 38 A70 70 0 0 1 32 -77Z'));
  star(c,26,-17,31,color);
 }
 if(zone===2){
  circle(c,0,0,96,null,color,2);circle(c,0,-10,19,color);
  path(c,[[-8,2],[-17,43],[17,43],[8,2]],null,0,color);
 }
 if(zone===3){
  path(c,[[-56,18],[-76,-48],[-30,-11],[0,-66],[30,-11],[76,-48],[56,18],[-56,18]],color,6);
  path(c,[[-54,32],[54,32]],color,9);
 }
 if(zone===4){circle(c,0,0,104,null,color,5);star(c,0,0,88,color,8,.52)}
 c.restore();
}
function surface(img,width,zone){
 const cv=document.createElement('canvas');cv.width=width;cv.height=width*H/W;
 const c=cv.getContext('2d'),[, ,hue,trim,base]=regions[zone];
 c.scale(width/W,width/W);c.drawImage(img,0,0,W,H);
 c.save();c.beginPath();c.roundRect(L,34,R-L,H-68,42);c.clip();
 if(hue){
  c.globalCompositeOperation='color';c.fillStyle=hue;c.fillRect(0,0,W,H);
  c.globalCompositeOperation='source-over';c.fillStyle=hue+'45';c.fillRect(0,0,W,H);
 }
 let glow=c.createRadialGradient(360,400,60,360,400,530);
 glow.addColorStop(0,trim+'09');glow.addColorStop(.64,'#00000000');glow.addColorStop(1,base+'8a');
 c.fillStyle=glow;c.fillRect(0,0,W,H);
 seal(c,zone,trim);
 // Thin patterned piping runs inside the rails. Never draw over a coin.
 for(const d of [-1,1]){
  c.save();c.translate(d>0?L:R,0);c.scale(d,1);
  path(c,[[12,127],[12,773]],trim+'55',.9);
  for(let j=0;j<29;j++){
   const y=149+j*21.5;
   if(zone===2){
    c.beginPath();c.roundRect(j%2?10:8,y-14,j%2?4:8,28,4);
    c.strokeStyle=trim+'ac';c.lineWidth=1.6;c.stroke();
   }else if(zone===3||zone===4){
    path(c,[[12,y-12],[17,y],[12,y+12],[7,y],[12,y-12]],trim+'8b',1);
   }else if(j%3===0)star(c,12,y,5,trim+'a8');
  }
  c.restore();
 }
 c.restore();
 const rail=metal(c.createConicGradient(.4,0,0),zone===2?steel:bronze);
 for(let x of [15,705]){
  for(let j=0;j<5;j++){
   const y=150+j*150;
   circle(c,x,y,5.5,rail,'#2a1607',1.5);path(c,[[x-2.5,y+2.5],[x+2.5,y-2.5]],ink,1.6);
  }
 }
 inscription(c,360,16,107,base,trim);inscription(c,360,884,90,base,trim);
 return cv;
}
function shield(c,x,y,s,color){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';
 path(c,[[-12,-8],[0,-13],[12,-8],[10,3],[5,10],[0,14],[-5,10],[-10,3],[-12,-8]],'#041421',5,'#15415a');
 crest(c,'armor',0,0,1.45,color);c.restore();
}
function bossCrown(c,p,x,y,t){
 c.save();c.translate(x,y-p.r+3);const rim=metal(c.createLinearGradient(0,-29,0,4),[hot,'#dd8221','#ffe190','#c86812']);
 path(c,[[-21,1],[-26,-20],[-11,-12],[0,-27],[11,-12],[26,-20],[21,1],[-21,1]],'#582401',3,rim);
 if(p.bossStage){
  for(let i=1;i<=3;i++){
   const active=i<=p.bossStage;
   circle(c,(i-2)*13,-6.5,4.9,active?'#cf1706':'#67360e',hot,1.25);
   if(active)star(c,(i-2)*13-1,-8,2,hot);
  }
 }else{star(c,0,-9,9,'#ac1906',4,.58);star(c,-1,-10,4,hot)}
 if(p.shield){
  c.translate(0,p.r-3);
  circle(c,0,0,p.r+4,null,'#a4f5ff',2.7);
  for(let j=0;j<6;j++){
   const a=t*.55+j*tau/6;c.beginPath();c.arc(0,0,p.r+8,a,a+.8);
   c.strokeStyle='#62ceff';c.lineWidth=3;c.stroke();
  }
  shield(c,p.r*.81,p.r*.55,1.12,'#d4fcff');
 }
 c.restore();
}


// Time-based trails taper continuously across frames, even when the player
// holds to redirect. Separate paths per extra projectile prevent false bridges.
function contrail(c,trail,v,t,hero,fury,finish){
 const s=finish||regalia[hero],life=finish?.225:hero==='thief'?.20:.17;
 const last=trail[0];
 if(!last||last.x!==v.x||last.y!==v.y)trail.unshift({x:v.x,y:v.y,t});
 while(trail.length&&t-trail.at(-1).t>life)trail.pop();
 if(trail.length<2)return;
 c.save();c.lineCap=c.lineJoin='round';
 const boosted=fury||v.power>0;
 for(let j=trail.length-1;j>0;j--){
  const old=trail[j],cur=trail[j-1],dx=cur.x-old.x,dy=cur.y-old.y;
  const a=Math.max(.001,1-(t-old.t)/life),len=Math.hypot(dx,dy);
  if(len<.01)continue;
  const r=v.r*a;
  c.globalAlpha=.43*a;
  path(c,[[old.x,old.y],[cur.x,cur.y]],boosted?'#ff8531':s.tone,1.65*r);
  c.globalAlpha=.8*a;
  path(c,[[old.x,old.y],[cur.x,cur.y]],boosted?hot:s.light,.64*r);
  if(v.small)continue;
  if(finish){
   c.globalAlpha=.91*a;
   // The metal determines the light; the seal determines its silhouette.
   if(s.mark==='crown'){
    path(c,[[old.x-dy*r/len,old.y+dx*r/len],[cur.x,cur.y],[old.x+dy*r/len,old.y-dx*r/len]],s.edge,2.5*a);
   }else if(s.mark==='oak'){
    const side=Math.sin(old.t*61)*r;
    circle(c,old.x+side*dy/len,old.y-side*dx/len,4*a,s.edge,s.light,1);
   }else if(j%2===0)star(c,old.x,old.y,13*a,s.edge,6,.39);
  }
  let d=(hero==='armor'?1.05:.75)*r;
  if(hero==='cavalier'||hero==='sword'||hero==='armor'){
   for(let side of [-1,1]){
    const x=side*d*dy/len,y=-side*d*dx/len;
    path(c,[[old.x+x,old.y+y],[cur.x+x,cur.y+y]],s.light,2.8*a);
   }
  }else if(hero==='archer'){
   star(c,cur.x+.85*r*Math.sin(old.t*96),cur.y+.7*r*Math.cos(old.t*82),6*a,s.light);
  }else if(hero==='fighter'){
   for(let i=0;i<2;i++)circle(c,cur.x+Math.cos(108*old.t+i*3)*r,cur.y+Math.sin(124*old.t)*r,a*5,i?s.tone:hot);
  }else if(hero==='thief'&&j%3===0)circle(c,cur.x,cur.y,r+1,s.glass,s.light,2);
 }
 c.restore();
}
function impact(c,f,u){
 const a=1-u,k=1-a*a;
 c.save();c.translate(f.x,f.y);c.rotate(f.angle||0);
 c.globalAlpha=Math.min(1,a*1.65);
 const {color,mode}=f,style=regalia[mode];
 if(mode==='fighter'){
  // Radial cracks and a compressed ring of thrown dust.
  circle(c,0,0,k*147,'#ffa94114',color,a*9);
  for(let i=0;i<9;i++){
   c.rotate(tau/9);const r=(118+23*Math.sin(i*5))*k;
   const pts=[[r*.18,0],[r*.43,-9],[r*.72,5],[r,-7]];
   path(c,pts,'#482109',6*a);path(c,pts,hot,2.2*a);
   path(c,[[r,-6],[r+14,1],[r-8,6]],null,0,color);
  }
 }else if(mode==='sword'||mode==='thief'){
  for(const d of (mode==='sword'?[1]:[-1,1])){
   c.save();c.rotate(d*.64);
   const len=55+k*105,thickness=24*a;
   c.fillStyle=color;c.beginPath();c.moveTo(-len,13);
   c.quadraticCurveTo(0,-thickness*1.8,len,-16);
   c.quadraticCurveTo(0,thickness*1.3,-len,13);c.fill();
   path(c,[[-len,13],[len,-16]],hot,4*a);
   c.restore();
  }
 }else if(mode==='cavalier'){
  for(let i=-1;i<=1;i++){
   const y=i*23,reach=(i===0?140:100)*k,w=i===0?10*a:5*a;
   path(c,[[-100,y],[reach,y-w],[reach+43,y],[reach,y+w]],null,0,color);
   path(c,[[reach-65,y],[reach+41,y]],hot,w*.6);
  }
 }else if(mode==='archer'){
  c.strokeStyle=style.light;c.lineWidth=a*5;
  for(let j=0;j<2;j++){
   c.beginPath();c.arc(0,0,(73+j*20)*k,-1.19,1.19);c.stroke();
  }
 }else if(mode==='armor'){
  const pts=[];
  for(let i=0;i<7;i++)pts.push([Math.sin(i*tau/6)*101*k,Math.cos(i*tau/6)*101*k]);
  path(c,pts,color,a*8,'#85bfff24');shield(c,0,-52*k,2*5*a/3,style.light);
 }else if(mode==='boss'){
  for(let j=0;j<14;j++){
   c.rotate(tau/14);
   const r=(72+55*Math.sin(j*7)**2)*k;
   path(c,[[r-19,0],[r+9,-9],[r+3,7]],'#ecfffe',1.4,'#75ddffab');
  }
 }else{
  for(let j=0;j<9;j++){c.rotate(tau/9);star(c,k*83,0,13*a,color)}
 }
 c.restore();
}
function tracer(c,f,u){
 const {x,y,color,from}=f,a=1-u;
 if(f.mode==='arrow'){
  const dx=x-from.x,dy=y-from.y,len=Math.hypot(dx,dy);
  c.save();c.translate(from.x,from.y);c.rotate(Math.atan2(dy,dx));
  const tip=len*Math.min(1,u*3.4+.18),tail=Math.max(0,tip-260*a);
  path(c,[[tail,0],[tip,0]],color,9*a);
  path(c,[[tail,0],[tip,0]],hot,2.5);
  path(c,[[tip-18,-8],[tip+5,0],[tip-18,8],[tip-13,0]],null,0,hot);
  c.restore();
 }else if(f.mode==='spark'){
  const pts=[[from.x,from.y]];
  for(let j=1;j<=8;j++){
   const q=j/9,offset=Math.sin(j*17+Math.floor(u*7));
   pts.push([from.x+(x-from.x)*q+offset*12,from.y+(y-from.y)*q+offset*16]);
  }
  pts.push([x,y]);path(c,pts,'#73c6ff',11*a);path(c,pts,'#ecffff',4*a);
 }else{
  path(c,[[x,y],[from.x,from.y]],color,9*a);path(c,[[x,y],[from.x,from.y]],hot,3*a);
 }
}
function skillName(c,caption,t){
 const k=caption.age/caption.life;
 c.save();c.globalAlpha=Math.min(1,5*k,4-4*k);
 c.translate(360,665+8*(1-k)**4);
 c.scale(.96+.08*Math.sin(k*Math.PI),1);
 c.font='bold 24px Georgia,"Microsoft YaHei",serif';
 const w=Math.min(293,c.measureText(caption.text).width*.5+36);
 const g=metal(c.createLinearGradient(-w,0,w,0),['#09131300','#071416ea','#071416f5','#071416ea','#09131300']);
 c.fillStyle=g;c.fillRect(-w,-21,w*2,42);
 for(const i of [-1,1]){
  path(c,[[-w+18,19*i],[w-18,19*i]],caption.color+'bc',1.3);
  star(c,i*(w-14),0,7+Math.sin(t*8),caption.color);
 }
 label(c,caption.text,0,0,caption.text.length>26?19:24,caption.color,'#071416');
 c.restore();
}

export class Painter{
 constructor(canvas,imgs,equipped={}){
  this.canvas=canvas;this.c=canvas.getContext('2d',{alpha:false});this.imgs=imgs;
  this.chips=Object.fromEntries([...Object.keys(imgs).filter(k=>k!=='felt'),'gold','keg','post'].map(k=>[k,stamp(k,imgs[k])]));
  this.icons=new Map();
  this.finishes={};
  for(const id of Object.keys(regalia)){
   const spec=equipped[id],finish=mintFinish(spec);
   if(!finish||spec.hero!==id){this.chips['token-'+id]=stamp(id,imgs[id],true);continue}
   const face=mintCanvas(spec,imgs[id],260);
   const token=document.createElement('canvas');token.width=token.height=320;
   const ctx=token.getContext('2d');ctx.shadowColor='#000b';ctx.shadowBlur=14;ctx.shadowOffsetY=8;
   ctx.drawImage(face,30,30);
   this.chips['token-'+id]=token;
   this.finishes[id]=finish;
  }
  this.clean();this.time=0;
 }
 icon(id){
  if(!Object.hasOwn(regalia,id))id='sword';
  if(!this.icons.has(id))this.icons.set(id,this.chips['token-'+id].toDataURL());
  return this.icons.get(id);
 }
 clean(){this.contacts=0;this.fx=[];this.caption=null;this.shake=0;this.trails=new Map();this.punch=new Map();this.stop=0;this.flare=0;this.countTime=0}
 chip(c,name,x,y,r){
  const w=r*80/60;c.drawImage(this.chips[name],x-w,y-w,w*2,w*2);
 }
 event(e,lang){
  const {x,y,type,combo}=e;
  // A single physics tick can set off a whole chain. Keep the hit order visible.
  const delay=Math.min(.26,this.contacts*.016);
  if(type==='kill'||type==='blast')this.contacts++;
  const add=(kind,life,color,opt={})=>this.fx.push({x,y,kind,life,age:-delay,color,...opt});
  const style=this.finishes[this.hero]||regalia[this.hero]||regalia.sword;
  const hit=['kill','hit','blast','hurt'].includes(type);
  const color=type==='ally'?mint:type==='hurt'||type==='blast'?red:type==='coin'||type==='combo'?gold:style.tone;
  if(type==='skill'){
   const mode=e.fx||this.hero;
   const tint=regalia[mode]?.light||(mode==='boss'?'#bbfaff':gold);
   if(mode==='boss'||!this.caption||this.caption.mode!=='boss'||this.caption.age>.56){
    this.caption={mode,text:e.label[lang],age:0,life:mode==='boss'?1.24:.77,color:tint};
   }
   add('impact',mode==='boss'?.44:.32,regalia[mode]?.tone||tint,{mode});
   if(mode==='boss'){
    this.shake=Math.max(this.shake,6);this.stop=Math.max(this.stop,.048);
   }
  }
  if(hit||type==='dash'||type==='launch'||type==='ally'||type==='combo'||type==='wall'){
   const big=type==='blast'||type==='combo'||e.boss;
   add('wave',big?.46:.25,color,{r:type==='wall'?41:big?165:86});
   const n=this.fx.length>250?2:big?24:type==='wall'?5:12;
   for(let j=0;j<n;j++){
    const a=Math.random()*tau,v=(big?520:315)*(.25+Math.random());
    add('spark',Math.random()*.35+.19,j%3?color:hot,{dx:v*Math.cos(a),dy:v*Math.sin(a)});
   }
   if(type!=='wall'){
    this.shake=Math.max(this.shake,big?10:hit?5:2);
    if(hit){this.stop=Math.max(this.stop,big?.062:.032);this.flare=Math.max(this.flare,big?.13:.04)}
    if(combo)this.countTime=.9;
   }
  }
  if(type==='hit'){
   this.punch.set(x+':'+y,.15);
   add('text',.56,hot,{s:e.dmg?'−'+e.dmg:(lang?'Blocked':'格挡'),y:y-35});
  }
  if(e.arrow)add('beam',.37,red,{from:{x,y},x:360,y:LINE,mode:'arrow'});
  if(type==='hurt')add('text',.7,'#ff9b75',{s:(lang?'Guard ':'城防 ')+'−'+e.value});
  if(type==='ally')add('text',.7,mint,{s:friends[e.name][lang],y:y-24});
  if(type==='bolt')add('beam',.23,e.fx==='arrow'?'#a9ff74':mint,{from:e.from,mode:e.fx});
  if(type==='coin'){
   add('text',.67,gold,{s:'+'+e.value,y:y-18});
   for(let i=0;i<3;i++)add('cash',.58+i*.09,gold,{dx:Math.random()*110-55,dy:Math.random()*100});
  }
 }
 update(dt){
  this.contacts=0;this.time+=dt;this.stop=Math.max(0,this.stop-dt);this.countTime=Math.max(0,this.countTime-dt);
  this.shake*=Math.exp(-dt*14);this.flare*=Math.exp(-dt*10);
  if(this.caption&&(this.caption.age+=dt)>=this.caption.life)this.caption=null;
  for(const f of this.fx)f.age+=dt;
  this.fx=this.fx.filter(f=>f.age<f.life);
  for(const [k,v] of this.punch)if(v<dt)this.punch.delete(k);else this.punch.set(k,v-dt);
 }
 draw(m,aim,lang,dt){
  this.update(dt);
  const c=this.c,t=this.time,b=m.ball,fly=m.phase==='fly';
  const hero=this.hero=Object.hasOwn(regalia,m.hero)?m.hero:'sword';
  const style=this.finishes[hero]||regalia[hero],zone=m.puzzle?5:Math.max(0,Math.min(4,Math.floor(m.wave/3)||0));
  const trim=regions[zone][3];
  c.save();c.setTransform(this.canvas.width/W,0,0,this.canvas.height/H,0,0);
  if(this.zone!==zone||this.felt?.width!==this.canvas.width){
   this.zone=zone;this.felt=surface(this.imgs.felt,this.canvas.width,zone);
  }
  c.drawImage(this.felt,0,0,W,H);
  label(c,regions[zone][lang],360,17,lang?16:18,trim);
  label(c,(lang?'Redirect  ':'追击  ')+'× '+(m.dashes||0),360,885,16,m.dashes?trim:'#b9a694');
  c.translate(Math.sin(t*101)*this.shake,Math.cos(t*119)*this.shake);
  c.save();
  let line=metal(c.createLinearGradient(0,LINE-32,0,LINE+8),['#931c0900','#ff5e251e','#ee4d1600']);
  c.fillStyle=line;c.fillRect(L,LINE-32,R-L,42);c.setLineDash([7,9]);path(c,[[L+12,LINE],[R-12,LINE]],'#eb9e5d99',2);
  for(let x of [L+22,R-22])star(c,x,LINE,8,'#f0b469');c.restore();
  if(m.barrier&&!m.puzzle){
   c.save();c.globalAlpha=.84+.15*Math.sin(t*4);
   const guard=metal(c.createLinearGradient(0,LINE-26,0,LINE+10),['#37cafd00','#26a8e680','#90faffaa','#88dcff00']);
   c.fillStyle=guard;c.fillRect(L+5,LINE-26,R-L-10,36);
   path(c,[[L+6,LINE],[R-6,LINE]],'#baf6ff',3);
   for(const gx of [L+36,R-36])shield(c,gx,LINE,1.1,'#ceffff');c.restore();
  }
  if(!fly)this.trails.clear();
  else for(const v of m.balls){
   const trail=this.trails.get(v)||[];
   contrail(c,trail,v,t,hero,m.fury,this.finishes[hero]);
   this.trails.set(v,trail);
  }
  for(const p of m.coins)if(!p.used){
   let y=p.y+Math.sin(t*3+p.x)*3;
   halo(c,p.x,y,34,'#ffce4070');this.chip(c,'gold',p.x,y,p.r);
   star(c,p.x-9,y-10,4+3*Math.sin(t*4+p.y),hot);
  }
  const pred=aim&&m.canFire?m.predict(aim.x,aim.y):null;
  for(const p of m.pieces){
   if(p.hp<=0)continue;
   const punch=this.punch.get(p.x+':'+p.y)||0,x=p.x+Math.sin(t*125)*punch*41,y=p.y;
   const ally=p.side==='ally',keg=p.side==='keg',danger=y+100>=LINE;
   if(p.side==='post'){
    this.chip(c,'post',x,y,p.r);
    if(pred?.mark===p)circle(c,x,y,p.r+6,null,hot,2.3);
    continue;
   }
   if(ally&&!p.used)halo(c,x,y,76,'#0ad7ff9c');
   if(danger&&!ally&&!m.puzzle)halo(c,x,y,78,'#ff350fcd');
   if(p.boss)halo(c,x,y,95,p.shield?'#61cbffc0':'#ff9c32b7');
   if(pred?.mark===p)circle(c,x,y,p.r+6+Math.sin(t*7)*2,null,fly?mint:hot,2.3);
   if(ally&&p.used)c.globalAlpha=.55;
   this.chip(c,p.name,x,y,p.r);c.globalAlpha=1;
   if(keg){
    path(c,[[x+18,y-22],[x+27,y-39],[x+39,y-42]],'#d39054',5);
    halo(c,x+39,y-42,22,'#ff741bfc');star(c,x+39,y-42,11+Math.sin(t*14)*4,hot,6);
    if(pred?.mark===p)circle(c,x,y,m.gear?.includes('comet')?225:164,'#ff931216','#ffd5638f',1.8);
   }else if(ally){
    label(c,friends[p.name][lang],x,y+p.r+12,lang?16:18,p.used?'#9eaaa8':mint,'#032720');
   }else{
    const cy=y+p.r-4;
    if(p.boss)bossCrown(c,p,x,y,t);
    circle(c,x,cy,p.boss?19:14,'#79190d',gold,1.6);label(c,p.hp,x,cy+1,p.boss?24:20,'#fffad9','#5d0f04');
    if(p.clock){
     const cx=x-30,cy=y-28,soon=p.clock===1;
     if(soon)circle(c,x,y,p.r+3,null,'rgba(255,111,73,'+(.6+.35*Math.sin(t*7))+')',3);
     circle(c,cx,cy,16,soon?'#bd200b':'#321507',soon?'#fff5b0':'#f49250',2);
     for(let j=0;j<4;j++){
      const a=Math.PI*j/2;
      path(c,[[cx+Math.cos(a)*12,cy+Math.sin(a)*12],[cx+Math.cos(a)*21,cy+Math.sin(a)*21]],soon?hot:'#f49250',3);
     }
     label(c,p.clock,cx,cy+1,19,soon?hot:'#f9af72');
    }
    if(danger&&!m.puzzle)label(c,'!',x+36,y-32,27,'#ffb089');
   }
  }
  if(pred){
   const coords=pred.pts.map(p=>[p.x,p.y]),end=pred.pts.at(-1);
   c.save();c.lineCap='round';c.setLineDash([1,17]);c.lineDashOffset=-t*42;path(c,coords,fly?mint:style.light,5);
   c.restore();circle(c,end.x,end.y,9,fly?mint:gold,hot,2);circle(c,end.x,end.y,15,null,hot,1);
  }
  for(const v of fly?m.balls:[b]){
   const {x,y,r}=v;
   halo(c,x,y,r+49,m.canFire&&fly?'#2bffffbc':style.tone+'b0');
   if(!v.small&&m.canFire){
    const col=fly?mint:style.tone;
    circle(c,x,y,r+9+Math.sin(t*4)*2,null,col,1.8);
    c.save();c.translate(x,y);c.rotate(t*.6);
    for(let i=0;i<4;i++){star(c,r+10,0,7,style.light);c.rotate(tau/4)}c.restore();
    if(aim){
     c.save();c.translate(x,y);c.rotate(Math.atan2(aim.y-y,aim.x-x));
     path(c,[[r+7,-9],[r+19,0],[r+7,9],[r+10,0],[r+7,-9]],ink,1.8,col);c.restore();
    }
   }
   this.chip(c,'token-'+hero,x,y,r);star(c,x-r*.65,y-r*.69,8+4*Math.sin(t*5),hot);
  }
  if(!this.replay&&!m.puzzle&&m.phase==='ready'&&m.shots===0&&!aim?.manual){
   const y=615+Math.sin(t*4)*4;
   c.save();c.translate(360,y);
   for(let i=0;i<2;i++)path(c,[[-12,i*12],[0,i*12-9],[12,i*12]],hot,4);
   c.restore();
  }
  for(const f of this.fx){
   if(f.age<0)continue;
   const u=f.age/f.life,a=1-u,{x,y,color}=f;
   c.globalAlpha=Math.min(1,a*2);
   if(f.kind==='wave'){circle(c,x,y,f.r*(1-a*a),null,color,6*a);if(u<.3)star(c,x,y,64*a,hot,8,.34)}
   else if(f.kind==='spark'){
    const sx=x+f.dx*f.age,sy=y+f.dy*f.age+210*f.age*f.age;
    path(c,[[sx,sy],[sx-f.dx*.045*a,sy-f.dy*.045*a]],color,4*a);
   }else if(f.kind==='beam')tracer(c,f,u);
   else if(f.kind==='impact'){
    if(f.angle==null)f.angle=Math.atan2(b.vy,b.vx);
    impact(c,f,u);
   }else if(f.kind==='text')label(c,f.s,x,Math.max(50,y-69*u),26+5*a,color);
   else if(f.kind==='cash')this.chip(c,'gold',x+(699-x)*u*u+f.dx*Math.sin(u*3.14),y+(269-y)*u*u-f.dy*Math.sin(u*3.14),11*a+4);
  }c.globalAlpha=1;
  if(this.flare>.01){c.fillStyle='rgba(255,237,183,'+this.flare+')';c.fillRect(L,34,R-L,H-68)}
  if(this.caption)skillName(c,this.caption,t);
  if(!this.replay&&fly&&m.dashes&&Math.abs(b.y-LINE)>56&&!this.caption){
   c.globalAlpha=.91;
   label(c,lang?'Tap to redirect':'再点追击',360,LINE,22,mint,'#062421');
  }
  if(this.countTime&&m.combo>=2&&m.phase!=='ready'){
   c.globalAlpha=Math.min(1,this.countTime*4);
   label(c,m.combo+(lang?' HITS':' 连击')+(m.fury?' !':''),360,64,32,m.fury?'#ffbf48':hot);
  }
  c.restore();
 }
}
