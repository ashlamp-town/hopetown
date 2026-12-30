// This layer consumes resolved combat events. All timings below are local to a single action.
import {HERO,FOE,GOLD,FALL,at,ease,clamp} from './swordFrames.js?v=gold1';
import {makeSwordFx,cutIn} from './swordFx.js?v=gold1';
import {reaction} from './duelMotion.js?v=20261230a';
import {atmosphere,captions} from './duelFx.js?v=flow1';
import {getLang} from '../i18n.js?v=20261230a';

const ms=f=>f*1000/60;
const Z=1.95, FLOOR=202, HOME=214/Z-125, FOE_HOME=618/Z-369;
const RETURN=[
 [125,'y5',387],[127,'z5',380],[129,'z2',375],[131,'u0',374],[133,'u1',344],
 [135,'u2',331],[136,'u3',308,7],[137,'u3',292,21],[138,'u4',270,35],[139,'u4',247,48],
 [140,'u4',225,58],[141,'u5',205,84],[142,'u5',183,91],[143,'u5',164,92],
 [144,'u6',153,80],[145,'u6',138,75],[146,'u6',124,66],[147,'u7',108,41],
 [148,'u7',98,30],[149,'u7',89,17],[150,'h4',78,6],[151,'h5',73],[152,'h6',69],
 [154,'h7',75],[157,'h8',82],[160,'h9',80],[163,'h10',83],[167,'a1',87],[171,'a0',86]
];
// Reverse the sheathing cels as Leo turns to answer a surviving opponent.
const REDRAW=[
 [125,'y5',387],[126,'y4',387],[127,'y3',387],[128,'z5',382],
 [129,'y2',387],[130,'y1',388],...RETURN.filter(row=>row[0]>=131)
];
// Scabbard mouth and chape in the cropped drawing's pixel coordinates.
// A fifth number is the exposed hilt, reserved for the bare-handed cels.
const belt={
 x5:[53,39,20,45],x6:[57,36,24,41],x7:[52,57,19,66],x8:[46,52,13,62],
 x9:[48,36,15,44],z0:[44,40,11,49],x11:[43,39,10,51],z1:[43,42,11,56],
 z2:[36,46,6,63],z3:[33,48,5,68],z4:[32,51,4,70],y0:[32,51,4,71],
 y1:[32,52,4,72],y2:[32,61,2,77],z5:[36,56,5,71],y3:[36,50,6,68],
 y4:[36,50,6,69],y5:[36,49,6,68,13],y6:[36,48,6,67,13],
 z8:[34,49,4,68,13],z9:[33,50,3,69,13],
 y8:[23,47,-7,66,13],y9:[23,49,-7,68,13],y10:[23,50,-7,69,13],y11:[23,50,-7,69,13],
 u0:[58,43,24,55],u1:[52,38,84,49],u2:[49,33,82,42],u3:[49,33,83,41],
 u4:[54,36,88,41],u5:[48,31,82,36],u6:[49,37,82,47],u7:[52,43,84,54]
};
function drawSheath(g,hero,f){
 const row=belt[hero.id];
 if(!row)return;
 const [x,y,tailX,tailY,hilt]=row;
 const size=Math.hypot(x-tailX,y-tailY),dx=(x-tailX)/size,dy=(y-tailY)/size;
 // Draw individual texels on the same grid as the character. The camera
 // and side transforms already include the scale and horizontal flip.
 const ink='#271723',bronze='#975024',gold='#e39c39',glint='#ffe69c';
 const dot=(a,b,c)=>{g.fillStyle=c;g.fillRect(Math.round(a),Math.round(b),1,1)};
 const px=(u,v,c)=>dot(x+u*dx-v*dy,y+u*dy+v*dx,c);
 g.save();g.translate(hero.x,hero.y);
 // The left glove holds the leather suspension loop as the point drops.
 if(hero.id==='y2'||hero.id==='z5'){
   for(let j=0;j<y-49;j++){
     const k=x-1+.19*j;
     for(let v=-2;v<=2;v++)dot(k+v,49+j,Math.abs(v)===2?ink:v===-1?'#cf8851':'#713432');
   }
   for(let u=0;u<6;u+=.5){
     px(u,-1,'#dcc9df');px(u,0,'#ffefff');px(u,1,'#786379');
   }
 }
 // Tapered blue-black leather with stitched edge and a brass shoe.
 const brass=[ink,glint,gold,bronze,ink],leather=[ink,'#8585a0','#433451','#332337',ink];
 for(let i=0;i<=size*2;i++){
   const u=i*.5-size;
   const metal=i<9||u>=-4||Math.abs(u+9)<1;
   const ramp=metal?brass:leather;
   for(let j=-4;j<=4;j++)px(u,j*.5,i<2||i===9||u>=-.5?ink:ramp[Math.round(j*.5)+2]);
 }
 for(let i=-3;i<=0;i++)for(const j of [-3,3])px(i,j,i===-2?gold:ink);
 px(-2,-1,glint);px(-2,0,'#fffada');
 if(hilt){
   // Only the blade goes inside. The gilt guard seats against the throat,
   // with the leather grip, pommel and loose cord always visible.
   for(let i=1;i<=hilt*2;i++){
     const u=i*.5,cap=u>=hilt-3;
     const radius=cap?2:1.5;
     for(let v=-radius;v<=radius;v+=.5){
       px(u,v,Math.abs(v)===radius||u===hilt?ink:cap?(v<0?glint:gold):i%5<2?'#de9953':'#8a3331');
     }
   }
   for(let j=-5;j<=5;j++)for(let i=0;i<4;i++)px(i,j,i===0||i===3||Math.abs(j)===5?ink:i===1?glint:bronze);
   px(2,-1,gold);px(2,0,'#fff1a2');
   const a=x+(hilt-1)*dx,b=y+(hilt-1)*dy;
   for(let j=1;j<=11;j++){
     const k=a+j*.23+1.6*(j/9)**2*Math.sin(f*.23-j*.2);
     dot(k-1,b+j,ink);dot(k+1,b+j,ink);dot(k,b+j,j<3?gold:j<10?'#ce3445':ink);
   }
 }
 g.restore();
}
const STAGGER=[
 [121,'v7',224,5],[123,'v7',216,10],[125,'w3',206,14],[127,'w3',201,12],[129,'w4',190,7],
 [131,'w5',189,3],[133,'w6',191],[136,'w7',193],[140,'e5',209],[145,'e6',215],
 [149,'e7',238],[151,'e8',255],[154,'e9',274],[157,'e10',288],[160,'e11',302],
 [163,'b11',320],[166,'b2',332],[169,'b1',333],[172,'b0',337]
];
const KNOCKOUT=[
 [50,'e0',372],[53,'e1',371],[56,'e2',370],[59,'e3',368],[62,'e4',367],
 [65,'w7',346],[68,'w8',349],[71,'w9',341],[74,'w10',339],[76,'w11',325]
];
const evade=[[0,'b0',337],[24,'b1',333],[28,'b2',332],[32,'v1',318],[35,'b3',332],
 [48,'b2',332],[56,'b1',333],[65,'b0',337]];
const guard=[[0,'b0',337],[19,'b1',333],[25,'b2',332],[33,'b3',332],[37,'v3',319],
 [45,'b3',333],[58,'b2',332],[70,'b1',333],[77,'b0',337]];
const bell=(t,start,peak,stop)=>ease((t-start)/(peak-start))*(1-ease((t-peak)/(stop-peak)));

export function isSwordsman(unit){
 const cls=unit.battleSpriteClass||unit.classId;
 return cls==='sword' && !unit.still && unit.weapon?.id!=='arena_cart' && !unit.extraFrames &&
   (!unit.battleSpriteSrc || /(?:^|\/)stand-sword-[lr]\.(?:webp|png)(?:[?#].*)?$/i.test(unit.battleSpriteSrc));
}
export function swordPlan(m,s,root){
 if(!s.sword||!m.a.hero||m.e.broke)return m;
 const {c,e}=m,hit=ms(c?110:38),release=ms(c?121:43);
 return {...m,gold:true,root,hit,release,hold:release-hit,wind:ms(c?61:27),
   back:ms(c?135:64),end:ms(c?(e.targetDefeated?204:176):115)};
}
function bandit(f,m){
 const e=m.e;
 if(m.c){
   if(e.targetDefeated||f<121)return at(FALL,f);
   const q=at(STAGGER,f);
   if(f>=136){
     // Retreat beneath the vault, with the sabre clear of the swordsman's boots.
     const center=168+149*ease((f-136)/26);
     q.x=Math.round(center-enemyOffset(f,m)-q.w*.5);
   }
   return q;
 }
 if(!e.hit){
   const q=at(evade,f),jump=bell(f,28,40,61);
   q.x+=Math.round(jump*57);q.above=Math.round(19*jump);q.y-=q.above;
   return q;
 }
 if(e.noDamage){
   const q=at(guard,f);
   q.x+=Math.round(7*bell(f,38,43,56));return q;
 }
 return at(e.targetDefeated&&f>=50?KNOCKOUT:FOE,f);
}
// Anchors are the bearing foot, measured from the left of each cropped drawing.
function swordGuard(m,t){
 const h=t-m.hit,e=m.e;
 if(m.reply?.gold&&t>=m.cue)return t-m.cue<55?['a0',39]:['a1',40];
 if(e.broke||h< -240||t>=m.end-120)return ['a0',39];
 if(!e.hit){
   if(h< -130)return ['a1',40];
   if(h< -72)return ['r3',47];
   if(h<28)return ['c4',35];
   if(h<94)return ['c5',34];
   if(h<152)return ['c6',41];
   if(h<225)return ['h5',47];
   if(h<290)return ['h8',46];
   return ['a0',39];
 }
 if(h< -136)return ['a1',40];
 if(h< -70)return ['u8',52];
 if(h<0||e.noDamage)return t<m.release+92?['u9',49]:t<m.release+185?['u8',52]:['a0',39];
 if(t<m.release+66)return ['u11',53];
 if(t<m.release+185||e.targetDefeated)return ['u10',55];
 if(t<m.release+250)return ['h8',46];
 if(t<m.release+320)return ['h10',36];
 return ['a0',39];
}
function drawGuard(g,fx,m,t,q){
 const [id,anchor]=swordGuard(m,t);
 g.save();g.translate(q.x,q.y);g.scale(m.b.dir*Z,Z);g.rotate(q.tilt);
 g.globalAlpha=q.alpha;g.translate(-anchor,-FLOOR);
 fx.fighter(at([[0,id,0]],0),q.flash?2.6:0);g.restore();
}
// Keep the same face and clothes when another class is taking its turn.
export function drawSwordGuard(g,s,m,t,q){
 if(!s.sword||!m.b.hero)return false;
 const fx=s.fx??=makeSwordFx(g,s.sword.actors);
 g.save();g.translate(0,s.Y);drawGuard(g,fx,m,t,q);g.restore();
 return true;
}
// An enemy swordsman keeps his own left-facing sabre drawings during a riposte.
export function drawSabre(g,s,m,t,p){
 if(!s.sword||m.a.key!=='bandit-sword'||m.e.broke)return false;
 const fx=s.fx??=makeSwordFx(g,s.sword.actors);
 const step=t<m.wind?clamp(t/m.wind)*4:t<m.hit?4+3*clamp((t-m.wind)/(m.hit-m.wind)):
   t<m.release?7:t<m.back?8+clamp((t-m.release)/(m.back-m.release))*2:10+clamp((t-m.back)/(m.end-m.back))*4;
 const [id,pivot]=[['b0',32],['b1',36],['b2',38],['b3',38],['v0',44],['v1',53],['v2',49],['v4',52],
   ['v4',52],['v5',57],['b3',38],['b11',43],['b2',38],['b1',36],['b0',32]][Math.floor(step)];
 g.save();g.translate(p.x,s.Y+p.y);g.scale(-m.dir*Z,Z);g.globalAlpha=p.alpha;
 g.translate(-pivot,-FLOOR);fx.fighter(at([[0,id,0]],0));g.restore();return true;
}
function cameraX(f,m){
 if(!m.c)return HOME+(FOE_HOME-HOME)*ease((f-27)/11)*(1-ease((f-64)/14));
 return HOME+(-78-HOME)*ease((f-60)/11)*(m.e.targetDefeated?1:1-ease((f-136)/15));
}
function enemyOffset(f,m){
 if(!m.c)return FOE_HOME;
 return FOE_HOME+(-78-FOE_HOME)*ease((f-50)/20)*(m.e.targetDefeated?1:1-ease((f-148)/23));
}
function otherPose(m,t,f){
 const q=reaction(m,t),d=m.dir;
 if(m.c){
   // The defender closes in before the pass, then recoils away from the sheathed blade.
   const enter=ease((f-49)/16),leave=m.e.targetDefeated?0:ease((f-136)/25);
   const hitX=(285-78)*Z;
   const recoil=98*ease((f-121)/13);
   q.x=m.b.home-d*(618-hitX+recoil)*enter*(1-leave);
   q.y-=20*bell(f,121,127,135);
   if(m.e.targetDefeated)q.alpha=1-ease((f-139)/28);
 }
 return {...q,x:(d>0?q.x:832-q.x)/Z};
}
function drawOther(g,fx,m,t,q,drawUnit){
 g.save();g.translate(q.x,FLOOR);g.scale(1/Z,1/Z);
 if(m.b.hero){
   g.scale(m.dir,1);drawGuard(g,fx,m,t,{...q,x:0});
 }else drawUnit(g,{...m.b,home:0,dir:-1},{...q,x:0},0);
 g.restore();
}
function foot(g,fx,unit,x,r,lift){
 fx.shadow(x,r,lift);
 if(!unit.side)return;
 g.save();g.globalAlpha=.95-.47*clamp(lift/70);
 g.lineWidth=1.2;g.strokeStyle=unit.side==='R'?'#ff6f55':'#63cdff';
 g.beginPath();g.ellipse(x,FLOOR+1,r+3,5,0,.13,Math.PI-.13);g.stroke();g.restore();
}
function backplate(g,s,t,dim){
 const {bg,scene}=s;
 if(bg&&s.atlas)g.drawImage(bg,scene%2*836+2,Math.floor(scene/2)*470+2,832,466,0,0,832,468);
 else if(bg)g.drawImage(bg,0,0,832,468);
 else {g.fillStyle='#293244';g.fillRect(0,0,832,468)}
 atmosphere(g,scene,s.clock+t,s.seed,dim);
}
export function drawSwordScene(g,s,m,t,drawUnit){
 const {c,e,dir}=m,f=Math.max(0,Math.floor(t*.06+.00001)),h=f-(c?110:38);
 const fx=s.fx??=makeSwordFx(g,s.sword.actors);
 const {span}=fx,impact=e.hit&&!e.noDamage;
 const hero=at(c?(!e.targetDefeated&&f>=125?(m.flow?REDRAW:RETURN):GOLD):HERO,f);
 const enemy=m.b.key==='bandit-sword'?bandit(f,m):null;
 const other=enemy?null:otherPose(m,t,f);
 // Keep the returning blade above a crouched enemy and a mounted opponent.
 if(c&&!e.targetDefeated&&f>=136&&f<151){
   const lift=Math.round((enemy?26:35)*bell(f,135,143,151));
   hero.y-=lift;hero.above+=lift;
 }
 const x=cameraX(f,m),bx=enemyOffset(f,m);
 const power=span(f,18,49,59,75),payoff=span(f,90,109,121,148);
 const zoom=c?1+.067*power+.04*payoff:1+.04*span(f,25,38,47,79);
 const shake=(c?[6,-4,3,-2,1,0,0,1,0,0,0,2,-1,1]:[3,-2,1,0,0,1,0,-1])[h]||0;
 const kick=shake*(impact?1:e.hit?.25:0);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(416+dir*kick*1.5,240-kick);g.scale(zoom,zoom);g.translate(-416,-240);
 backplate(g,s,t,c?Math.max(.55*power,.64*payoff):.09*span(f,25,38,47,79));
 if(c&&h>=0&&h<2){g.fillStyle=h?'#ffdb82':'#0d0921';g.fillRect(0,0,832,468)}
 if(c&&f===66){g.fillStyle='#0d0d29b3';g.fillRect(0,0,832,468)}
 if(!c&&impact&&h>=0&&h<2){g.fillStyle=h?'#fff2bc40':'#1419308f';g.fillRect(0,0,832,468)}
 if(dir<0){g.translate(832,0);g.scale(-1,1)}
 g.translate(0,s.Y-FLOOR*Z);g.scale(Z,Z);
 foot(g,fx,m.a.unit,x+hero.x+hero.w*(c&&f>145&&e.targetDefeated?.34:!c&&f>=35&&f<60?.44:.52),28,hero.above);
 if(enemy)foot(g,fx,m.b.unit,bx+enemy.x+enemy.w*.52,enemy.id==='w11'?54:34,enemy.above);
 else if(other.alpha>.3)foot(g,fx,m.b.unit,other.x,32,-other.y/Z);
 g.save();g.translate(x,0);
 if(c){
   fx.grit(f-61,129,-1,31,1.15);fx.grit(f-72,422,-1,21,1.1);
   fx.grit(f-74,461,1,18,.69);fx.spinup(f);
   if(!e.targetDefeated){fx.grit(f-135,402,1,16);fx.grit(f-151,123,-1,22)}
   else {fx.grit(f-136,167,1,18,.86);fx.grit(f-155,171,-1,11,.58)}
   if(f>=63&&f<76)for(let j=4;j>=1;j--){
     g.save();g.globalAlpha=(5-j)*.083*(1-ease((f-69)/7));
     g.filter='sepia(1) saturate(2.8) brightness(1.5)';
     g.translate(cameraX(f-j,m)-x,0);fx.fighter(at(GOLD,Math.max(61,f-j)));g.restore();
   }
 }else{
   fx.grit(f-27,118,-1,19);fx.grit(f-37,300,-1,12,.65);
   if(impact)fx.grit(f-50,424,1,14,.73);
   fx.grit(f-65,278,1,13,.7);fx.grit(f-78,121,-1,18,.76);fx.grit(f-78,157,1,9,.43);
 }
 g.restore();g.save();
 if(c&&h===1)g.filter='brightness(0.16)';
 if(c&&h===0)g.filter='sepia(1) saturate(5) brightness(1.8)';
 if(enemy){
   g.save();g.translate(bx,0);
   fx.fighter(enemy,c&&h>1&&h<7?1+(7-h)*.48:!c&&impact&&h>=0&&h<3?[3.1,1.84,1.24][h]:0);
   g.restore();
 }else drawOther(g,fx,m,t,other,drawUnit);
 g.translate(x,0);
 if(c&&f>=65&&f<=68)g.globalAlpha=[.58,.18,.06,.66][f-65];
 if(c&&m.flow&&f>=133)drawSheath(g,hero,f);
 fx.fighter(hero);
 if(c&&m.flow&&f<133)drawSheath(g,hero,f);
 g.restore();
 g.save();g.translate(x,0);
 if(c){
   fx.twirl(f);fx.crossing(f);fx.edge(f,hero);
   g.translate(-78-x,0);fx.burst(f);
 }else{
   fx.streaks(f,hero);
   if(impact)fx.impact(h);
   else if(e.hit&&h>=0&&h<8)fx.star(360,145,14*(1-h/8),'#c4f4ff');
 }
 g.restore();g.restore();
 if(c){
   cutIn(g,s.sword.eyes,f,getLang()==='en',span,dir<0);
   if(h>=3){
     const x=416-dir*ease((h-10)/24)*87;
     captions(g,{...m,b:{...m.b,home:x},release:-200,back:ms(120)},t);
   }
 }else captions(g,m,t);
}

