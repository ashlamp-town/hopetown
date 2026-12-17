// Compact badge for a guarded cart.
const icon=[
 '         yy         ',
 '        yWWy        ',
 '   b    WWWW    b   ',
 '   db   bWWb   bd   ',
 '  dyyb   yy   byyd  ',
 '  bdyybbbbbbbbyydb  ',
 '  bbdyyyddddyyydbb  ',
 '  b bddyyyyyyddb b  ',
 '   v bbdyyyydbb v   ',
 '   v   bdyydb   v   ',
 '    v  bdyydb  v    ',
 '  bbbvbbdyydbbvbbb  ',
 ' bdddbyydbbdyybdddb ',
 ' bdydbddyyyydd bdyb ',
 ' bdydbbdddddbbbdydb ',
 ' bdddb bdyydb bdddb ',
 '  bbb  bdyydb  bbb  ',
 '        byyb        ',
 '        bbbb        '
];
const colors={b:'#241621',d:'#8e4925',v:'#fff1c1',y:'#eda247',W:'#fff9df'};
export function symbol(ctx,x,y,scale){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  for(const [j,line] of icon.entries())for(let i=0;i<line.length;i++){
    if(line[i]===' ')continue;ctx.fillStyle=colors[line[i]];ctx.fillRect(i-10,j-10,1.06,1.06);
  }
  ctx.restore();
}
export function drawCart(ctx,c,size,owner,cooling,mini=false){
  ctx.save();
  ctx.translate((c.x+.5)*size,(c.y+.5)*size);
  const tint=c.left===0?'#a1a9b4':owner==='B'?'#5dcaff':owner==='R'?'#ff7470':'#ffbf52';
  ctx.scale(size/56,size/56);
  if(!owner){
    if(!c.left&&!mini)ctx.globalAlpha=.58;
    ctx.fillStyle=c.left===0?'#29272bc9':'#372022d9';
    ctx.beginPath();ctx.arc(0,-2,24,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=tint;ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='#2e2023ad';ctx.beginPath();ctx.ellipse(0,13,26,8,0,0,2*Math.PI);ctx.fill();
    ctx.save();ctx.scale(.376,.376);
    drawSideCart(ctx,0,40,1,null,false);ctx.restore();
    ctx.globalAlpha=1;
  }else{
    ctx.fillStyle=tint+'37';ctx.fillRect(-24,-24,48,48);
  }
  for(const sx of [-1,1])for(const sy of [-1,1]){
    ctx.save();ctx.scale(sx,sy);
    for(const w of [6,3]){
      ctx.strokeStyle=w===6?'#37252a':tint;ctx.lineWidth=w;
      ctx.beginPath();ctx.moveTo(13,24);ctx.lineTo(24,24);ctx.lineTo(24,13);ctx.stroke();
    }
    ctx.restore();
  }
  if(!mini){
    ctx.fillStyle='#241621';ctx.fillRect(-15,20,30,8);
    for(let i=0;i<3;i++){
      ctx.fillStyle=i<c.left?(cooling?'#b39159':'#ffdd66'):'#504854';
      ctx.fillRect(i*9-12,22,7,4);
    }
    if(owner){ctx.fillStyle='#211829';ctx.fillRect(-27,-27,20,20);symbol(ctx,-17,-17,.95)}
  }
  ctx.restore();
}
export function shotTrace(ctx,{cart,x,y,start},size,now){
  const t=Math.min(1,(now-start)/450),dx=(x-cart.x)*size,dy=(y-cart.y)*size;
  ctx.save();ctx.translate((cart.x+.5)*size,(cart.y+.5)*size);
  ctx.shadowColor='#f29b28';ctx.shadowBlur=8;ctx.strokeStyle='#fff09a';
  const px=f=>dx*f,py=f=>dy*f-48*4*f*(1-f);
  ctx.lineWidth=4;ctx.beginPath();
  for(let j=0;j<=14;j++){const u=Math.max(0,t-(14-j)*.014);ctx.lineTo(px(u),py(u))}
  ctx.stroke();ctx.fillStyle='white';ctx.fillRect(px(t)-4,py(t)-4,8,8);
  if(t===1){ctx.beginPath();ctx.arc(dx,dy,10+(now-start-450)/7,0,Math.PI*2);ctx.stroke()}
  ctx.restore();
}

// Cut-in art uses its own side-view silhouette, mirrored for the opposing seat.
export function drawSideCart(ctx,x,y,dir,side,released){
  const ink='#261821', oak='#99502c', honey='#de8c42', brass='#ffc75c', steel='#9eafbe', light='#ffefbc';
  const cloth=!side?'#655139':side==='B'?'#2769ab':'#ad2e46';
  ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(2*dir,2);
  function path(color,...xy){
    ctx.beginPath();
    for(let i=0;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function circle(x,y,r,c){
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function wheel(x,y){
    circle(x,y,11,ink);circle(x,y,9.5,steel);circle(x,y,8.5,oak);circle(x,y,7,ink);
    ctx.save();ctx.translate(x,y);
    for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillStyle=honey;ctx.fillRect(-.8,1,1.6,7)}
    ctx.restore();circle(x,y,4,ink);circle(x,y,3,brass);circle(x,y,1.5,oak);
  }
  ctx.fillStyle='#120f1a91';ctx.beginPath();ctx.ellipse(0,0,32,4,0,0,Math.PI*2);ctx.fill();
  wheel(15,-12);
  path(ink,-27,-17,-10,-19,-5,-34,6,-34,9,-20,24,-18,21,-11,-26,-10);
  path(oak,-23,-16,-7,-17,-4,-33,3,-33,7,-17,21,-16,20,-13,-23,-12);
  path(honey,-22,-16,-8,-18,-4,-30,-3,-17,20,-16,-20,-14);
  path(brass,-7,-27,5,-27,6,-24,-8,-24);
  wheel(-13,-10);wheel(10,-10);
  ctx.translate(released?-2:0,released?1:0);
  path(ink,-30,-34,-25,-38,20,-40,24,-35,13,-30,-27,-28);
  path(oak,-28,-34,-23,-36,20,-38,14,-32,-25,-30);
  path(brass,-26,-35,17,-38,14,-36,-24,-33);
  path(ink,9,-36,9,-44,4,-52,-6,-57,2,-57,13,-53,20,-43,20,-36,16,-27,6,-21,-4,-21,6,-26);
  path(honey,12,-36,11,-45,2,-55,11,-51,18,-43,18,-36,15,-29,5,-23,10,-28);
  path(light,1,-55,11,-52,16,-46,10,-50);
  path(steel,11,-40,18,-44,19,-40,12,-37);
  path(ink,-11,-34,6,-35,6,-24,-2,-17,-11,-23);
  path(brass,-10,-33,5,-34,5,-25,-2,-19,-10,-24);
  path(cloth,-8,-32,3,-32,3,-26,-2,-21,-8,-25);
  path(light,-2,-31,-1,-28,1,-27,-1,-26,-2,-23,-3,-26,-6,-27,-3,-28);
  for(const k of [-22,-14,14])circle(k,-33,1,light);
  if(!released){
    path(ink,-26,-38,21,-40,19,-43,32,-39,19,-34,21,-37,-26,-35);
    path(light,-25,-37,23,-39,22,-41,29,-39,21,-36,23,-38,-25,-36);
  }
  ctx.restore();
}
