// A die has five bands of metal (dark recess through specular highlight),
// two enamels and a gemstone. Geometry is in original 512-unit mint space.
const dies = {
  bronze:{metal:['#301508','#703519','#b75b2d','#ec965d','#ffd194','#fff1ca'],glass:'#113735',gem:'#42d5a7',glow:'#b7fff3'},
  iron:  {metal:['#121314','#293032','#505e60','#818f8e','#b3c1ba','#f3ffeb'],glass:'#373332',gem:'#ff7e3f',glow:'#ffed95'},
  silver:{metal:['#142337','#485777','#8092b3','#c1d2ee','#e4f9ff','#ffffff'],glass:'#12356e',gem:'#43cfff',glow:'#c7fbff'},
  gold:  {metal:['#3b1c03','#7c3a02','#c87a0b','#f8bc37','#ffe991','#fffed3'],glass:'#58101c',gem:'#ff4e43',glow:'#ffd9a2'},
  black: {metal:['#060514','#181428','#36304f','#575778','#aaa7cc','#eee7ff'],glass:'#2a154e',gem:'#cc82ff',glow:'#f9cfff'}
};
const faces = { // face-centre x, top of portrait and scale in medallion units
  sword:[.442,-149,558],fighter:[.446,-150,569],archer:[.42,-164,559],
  cavalier:[.557,-161,534],thief:[.51,-155,544],armor:[.445,-189,573]
};
const tau=Math.PI*2;
function stops(g,colors){
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
}
function polar(r,a){return [Math.sin(a)*r,-Math.cos(a)*r]}
function draw(c,fill,stroke,width=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function disk(c,x,y,r,fill,stroke,width){
  c.beginPath();c.arc(x,y,r,0,tau);draw(c,fill,stroke,width)
}
function poly(c,pts,fill,stroke,w){
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
  if(fill)c.closePath();
  draw(c,fill,stroke,w);
}
function around(c,n,fn){
  c.save();for(let i=0;i<n;i++){fn(i);c.rotate(tau/n)}c.restore()
}
function flare(c,x,y,r,color,n=4,q=.19){
  poly(c,Array.from({length:n*2},(_,i)=>[x+Math.sin(Math.PI*i/n)*r*(i%2?q:1),y-Math.cos(Math.PI*i/n)*r*(i%2?q:1)]),color)
}
function facet(c,x,y,r,d){
  c.save();c.translate(x,y);
  const {metal:m,glass,gem,glow}=d;
  poly(c,[[0,-r*1.26],[r,0],[0,r*1.26],[-r,0]],glass,m[0],2);
  poly(c,[[0,-r*1.15],[r*.91,0],[0,r*1.15],[-r*.91,0]],gem,m[4],1.35);
  poly(c,[[0,-r*1.09],[-r*.83,0],[0,0]],glow);
  poly(c,[[r*.83,0],[0,r*1.09],[-r*.83,0],[0,r*.24]],glass+'aa');
  poly(c,[[0,0],[r*.83,0],[0,r*1.09]],m[0]+'66');c.restore();
}
function insignia(c,mark,d){
  const {metal:m,glass,glow}=d;
  const gold=stops(c.createLinearGradient(0,-27,0,24),[m[3],m[5],m[3],m[2],m[4]]);
  if(mark==='oak'){
    // A single oak leaf with three pairs of lobes.
    const shape=[[0,-28],[6,-22],[5,-12],[12,-18],[17,-16],[18,-11],[13,-5],
      [23,-10],[25,-4],[21,4],[14,6],[19,6],[21,13],[15,17],[0,19]];
    poly(c,shape.concat(shape.slice(1,-1).reverse().map(([x,y])=>[-x,y])),gold,m[0],2);
    poly(c,[[0,-20],[0,25]],null,m[1],3);
    for(let y of [-5,3,12])for(let sign of [-1,1])poly(c,[[0,y],[sign*(y<0?11:14),y-6]],null,m[1],2.2);
    poly(c,[[1,18],[1,25]],null,m[4],3);
  }else if(mark==='crown'){
    poly(c,[[-25,-12],[-11,-3],[0,-22],[11,-3],[25,-12],[18,12],[-18,12]],gold,m[0],2);
    poly(c,[[-19,16],[19,16]],null,m[4],5);
    for(const [x,y] of [[-25,-13],[25,-13],[0,-23]])disk(c,x,y,3.5,m[5],m[1]);
    facet(c,0,1,6.8,d);
  }else{
    around(c,12,i=>poly(c,[[-3.6,-13],[0,i%2?-22:-29],[3.6,-13]],i%2?m[3]:m[5]));
    disk(c,0,0,11,gold,m[4],1.5);disk(c,-2,-2,6,glow);
  }
}
function crest(c,mark,d){
  const {metal:m,glass}=d;
  c.save();c.translate(0,-190);
  const bright=stops(c.createLinearGradient(-30,-32,31,28),[m[4],m[5],m[2],m[3],m[5]]);
  for(let s of [-1,1]){
    c.save();c.scale(s,1);
    poly(c,[[18,-23],[49,-17],[94,-1],[70,0],[85,11],[58,8],[63,18],[21,17]],bright,m[0],2);
    poly(c,[[30,-15],[72,-5],[38,-6],[60,4],[37,1]],null,m[1],2.5);c.restore();
  }
  disk(c,0,3,41,m[0]);
  disk(c,0,0,41,bright,m[0],2);
  disk(c,0,0,35,stops(c.createLinearGradient(0,-35,0,35),[m[0],glass,glass,m[1]]),m[1],1.8);
  disk(c,0,0,32,null,m[4],1);
  insignia(c,mark,d);c.restore()
}
function borders(c,tier,d,metal){
  const {metal:m,glass,gem}=d;
  // Hand-cut ridges and side-wall in shadow.
  disk(c,0,7,235,m[0]);
  for(let i=0;i<88;i++){
    const a=tau*(.25+i/176),[x,y]=polar(234,a);
    poly(c,[[x,y-1],[x,y+6]],null,i%2?m[2]:m[1],4);
  }
  disk(c,0,0,234,metal,m[0],2);
  disk(c,0,0,231,null,m[4],1.5);
  disk(c,0,0,223,null,m[0],1.6);
  around(c,152,i=>{
    poly(c,[[-2,-229],[.5,-224]],null,m[0]+'c0',1.8);
    poly(c,[[0,-229],[2,-224]],null,m[5]+'a8',1);
  });
  disk(c,0,0,218,glass,m[0],2);disk(c,0,0,215,null,m[4],1.3);
  disk(c,0,0,213,null,m[0],2);
  disk(c,0,0,175,metal,m[0],2);
  disk(c,0,0,170,null,m[5],1.7);
  // Two symmetric sectors, leaving the top and bottom dies open.
  for(const hand of [-1,1]){
    c.save();c.scale(hand,1);
    if(tier==='gold'||tier==='silver'){
      for(let j=0;j<10;j++){
        c.save();c.rotate(.43+.18*j);c.translate(0,-194);
        for(const s of [-1,1]){
          c.save();c.scale(1,s);
          c.beginPath();c.moveTo(18,0);c.quadraticCurveTo(-6,-3,-17,-15);c.quadraticCurveTo(7,-20,18,0);
          draw(c,metal,m[0],1);
          poly(c,[[-13,-13],[5,-7],[15,0]],null,m[4],1.25);c.restore()
        }
        if(tier==='silver')disk(c,4,0,2,gem);
        c.restore()
      }
    }else if(tier==='black'){
      for(let j=0;j<12;j++){
        c.save();c.rotate(.4+.15*j);
        poly(c,[[-19,-212],[2,-208],[16,-183],[-1,-188]],metal,m[0],1);
        poly(c,[[-16,-208],[4,-201],[-4,-181]],m[0],m[4],1);
        poly(c,[[-10,-200],[6,-193],[-5,-185]],gem);
        c.restore()
      }
    }else{
      for(let j=0;j<9;j++){
        c.save();c.rotate(.43+.2*j);
        if(tier==='iron'){
          poly(c,[[-18,-211],[18,-211],[17,-180],[-17,-180]],metal,m[0],1.5);
          disk(c,0,-196,10,m[0]);disk(c,0,-197,8,metal,m[4],1.1);
        }else{
          poly(c,[[-15,-208],[0,-194],[-15,-181],[0,-181],[15,-194],[0,-208]],metal,m[0],1);
        }
        c.restore()
      }
    }
    for(const a of [.48,1.27,2.05]){
      c.save();c.rotate(a);
      const outer=tier==='black'&&a===1.27?31:24;
      poly(c,[[-27,-195],[0,-195-outer],[27,-195],[0,-195+outer]],metal,m[0],2);
      facet(c,0,-195,outer*.54,d);c.restore()
    }
    c.restore()
  }
}
function portrait(c,img,id,d){
  const {metal:m,glass,gem,glow}=d;
  c.save();disk(c,0,0,165);c.clip();
  disk(c,0,0,166,stops(c.createRadialGradient(0,-41,12,0,-21,191),[glow,gem,glass,m[0]]));
  c.save();c.translate(0,-32);
  around(c,36,i=>poly(c,[[0,0],[-12,-206],[8,-206]],i%2?'#ffffff29':m[5]+'4a'));
  disk(c,0,0,127,null,m[4]+'b8',1);
  disk(c,0,0,118,null,m[4]+'b8',1);
  around(c,36,i=>disk(c,0,-122.5,i%3?1.3:2.7,m[5]+'cb'));c.restore();
  const [cx,top,h]=faces[id],w=h*img.width/img.height;
  // Offsetting the silhouette gives a shallow minted relief without tinting the face.
  c.shadowColor='#120604a3';c.shadowBlur=c.canvas.width/55;c.shadowOffsetY=c.canvas.width/120;
  c.drawImage(img,-cx*w,top,w,h);
  c.shadowColor='transparent';c.shadowOffsetY=0;c.shadowBlur=0;
  disk(c,0,0,167,stops(c.createRadialGradient(0,0,113,0,0,170),[m[0]+'00',m[0]+'16',m[0]+'35',m[0]+'aa']));
  disk(c,0,0,167,stops(c.createLinearGradient(-140,-130,140,130),['#fffde437','#fff5d307','#fff5d300','#fff5d300',glow+'16']));
  c.restore();disk(c,0,0,165,null,m[0],2);
}
function legend(c,spec,d){
  const m=d.metal;
  const text=Array.from(String(spec.inscription||'').trim()).slice(0,8);
  const run=text.length?text:spec.id?Array.from('Nº '+String(spec.id).padStart(5,'0')).slice(0,11):[];
  c.save();c.rotate(Math.PI);
  for(const s of [-1,1]){
    c.save();c.rotate(s*.795);facet(c,0,-195,10,d);c.restore()
  }
  if(run.length){
    const size=run.length>8?21:26,step=Math.min(.2,1.35/run.length);
    c.font='bold '+size+'px Georgia, "STKaiti", "KaiTi", "Microsoft YaHei", serif';
    c.textAlign='center';c.textBaseline='middle';
    for(let j=0;j<run.length;j++){
      c.save();c.rotate(((run.length-1)*.5-j)*step);c.translate(0,-194);c.rotate(Math.PI);
      c.lineWidth=3;c.strokeStyle=m[0];c.strokeText(run[j],0,1,30);
      c.fillStyle=m[5];c.fillText(run[j],0,0,30);c.restore();
    }
  }else {
    for(let i=-4;i<=4;i++){
      c.save();c.rotate(i*.159);
      if(i)flare(c,0,-194,Math.abs(i)%2?7:11,Math.abs(i)%2?m[3]:m[4]);
      else facet(c,0,-195,13,d);
      c.restore();
    }
  }
  c.restore()
}
export function mintCanvas(spec,portraitImage,size=512){
  const cv=document.createElement('canvas');
  cv.width=cv.height=Math.max(16,Math.min(2048,Math.round(Number(size)||512)));
  const c=cv.getContext('2d'),tier=Object.hasOwn(dies,spec.tier)?spec.tier:'bronze';
  const d=dies[tier],m=d.metal,hero=Object.hasOwn(faces,spec.hero)?spec.hero:'sword';
  c.scale(cv.width/512,cv.width/512);c.translate(256,252);
  c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';
  const metal=stops(c.createConicGradient(-2.49,0,0),[5,4,3,1,3,4,2,1,3,5,3,2,1,3,4,2,3,5].map(i=>m[i]));
  borders(c,tier,d,metal);portrait(c,portraitImage,hero,d);legend(c,spec,d);crest(c,spec.mark,d);
  for(const [x,y,r] of [[-166,-158,16],[177,136,10],[-37,-214,7]]){
    disk(c,x,y,r*1.4,stops(c.createRadialGradient(x,y,0,x,y,r*1.4),[m[5]+'aa',m[5]+'00']));
    flare(c,x,y,r,m[5]);
  }
  return cv;
}
export function mintFinish(spec){
  const die=dies[spec?.tier];
  if(!die||!Object.hasOwn(dies,spec.tier))return null;
  return {tone:die.gem,glass:die.glass,light:die.glow,edge:die.metal[4],mark:spec.mark};
}
