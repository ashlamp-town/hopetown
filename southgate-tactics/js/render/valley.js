// Original art for Twin River Valley. Geometry is read-only and belongs to the rules.
// All texture sampling uses a private, deterministic stream independent of combat.
const S=40,cache=new WeakMap();
const sin=Math.sin,cos=Math.cos,floor=Math.floor,abs=Math.abs;
const reduced=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
function sheet(w,h){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  return el;
}
function brush(ctx){
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
  function oval(x,y,a,b,c){
    for(let j=-b;j<=b;j++){
      const k=Math.round(a*Math.sqrt(1-j*j/(b*b+.4)));
      box(x-k,y+j,k*2+1,1,c);
    }
  }
  function line(x,y,x1,y1,c,w=1){
    const n=Math.max(abs(x1-x),abs(y1-y),1);
    for(let i=0;i<=n;i++)box(x+(x1-x)*i/n,y+(y1-y)*i/n,w,w,c);
  }
  return {box,oval,line};
}
function bake(map){
  const snow=!!map.winter;
  const width=map.cols*S,height=map.rows*S;
  const ground=sheet(width,height),ctx=ground.getContext('2d'),{box,oval,line}=brush(ctx);
  const springs=[],trees=[],flags=[],flames=[],reeds=[],water=[];
  let seed=75539+(map.campaign||0)*3349;
  function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return floor(seed/4294967296*n)}
  const one=a=>a[rand(a.length)];
  const type=(i,j)=>map.tiles[j]?.[i];
  const river=t=>t==='water'||t==='ford'||t==='bridge';
  const route=t=>t==='gate'||t==='road'||t==='bridge'||t==='ford';
  function each(fn){
    map.tiles.forEach((row,j)=>row.forEach((t,i)=>fn(t,i*S,j*S,i,j)));
  }
  // Continuous pixel fields, softened joins and weathered paths. A second mask
  // follows the river under the deck of every crossing.
  const tex=ctx.createImageData(width,height),rgb=tex.data;
  const grass=snow?['68809c','8099b6','91a9c5','a2bcd1','b7cee1','c5dcea','d1e7f0','e5eff7']:['486f49','567e47','638c49','70994d','7da44e','8aaf57','96b65c','a7bf65'];
  if(map.campaign && !snow){
    const autumn=map.campaign===1||map.campaign===5;
    grass.splice(0,8,...(autumn
      ?['716640','80783d','8c8c47','a39c51','b2a95f','bdae6c','d7c378','e3d394']
      :['395749','45654d','5b7951','648755','70945a','839f64','93ad6b','acc379']));
  }
  if(map.campaign===8)grass.splice(0,8,'415774','536782','657d95','7792ab','89a5bd','a2bed2','afc7db','c4d8e9');
  const dirt=snow?['645057','79636a','887579','9f8b87','b4a196','b5aa9e']:['ab784e','c08c5c','d09f68','dbaf74','e4be83','edd091'];
  const pool=['194b6c','185b78','206f8a','23839a','309aa3','49b7ac','82d1b7'];
  const pal=Object.fromEntries([...grass,...dirt,...pool,'d1e7f0','8c8348','a69956','54593c','8b643f','dbad6b','476450','d4e9ad'].map(h=>[h,parseInt(h,16)]));
  const clamp=(n,m)=>Math.min(Math.max(floor(n),0),m);
  const offsets=Array.from({length:width},(_,x)=>sin(x*.17)*1.1+sin(x*.41)*.6+sin(x*.082)*1.6);
  const region=new Uint8Array(width*height);
  each((t,x0,y0,i,j)=>{
    const wet=river(t),road=route(t);
    const near=wet?river:route;
    const n=near(type(i,j-1))||(wet&&!j),s=near(type(i,j+1))||(wet&&j===map.rows-1);
    const w=near(type(i-1,j)),e=near(type(i+1,j));
    const fill=map.campaign&&road&&!wet;
    const nw=fill&&n&&w&&route(type(i-1,j-1)),ne=fill&&n&&e&&route(type(i+1,j-1));
    const sw=fill&&s&&w&&route(type(i-1,j+1)),se=fill&&s&&e&&route(type(i+1,j+1));
    if(wet)water.push([x0,y0,t]);
    for(let v=0;v<S;v++)for(let u=0;u<S;u++){
      const x=x0+u,y=y0+v,k=y*width+x;
      const local=sin(x*.053+y*.048)+cos(x*.026-y*.072)+sin(x*.139+y*.113)*.33+cos(x*.014+y*.018);
      const fine=(rand(101)-50)/120;
      let c=grass[clamp(4.15+local*.68+sin(x*.23+y*.18)*.24+fine,7)];
      if(wet||road){
        const a=u-19.5,b=v-19.5;
        const dx=abs(a+offsets[y]*.73),dy=abs(b+offsets[x]*.72);
        const alongX=(a<0?w:e),alongY=(b<0?n:s);
        let d=Math.min(alongX?dy:100,alongY?dx:100,Math.sqrt(dx*dx+dy*dy));
        if(fill){
          const joint=b<0?(a<0?nw:ne):(a<0?sw:se);
          if(joint)d=Math.min(d,2+sin(x*.19)*1.5);
          else if(alongX&&alongY)d=Math.min(d,20-Math.hypot(20-dx,20-dy));
        }
        if(wet){
          const edge=map.campaign
            ? Math.min(n?42:v,s?42:39-v,w||i===0?42:u,e||i===map.cols-1?42:39-u)
              -3.4+sin(x*.09)*2+cos(x*.24)*1.2+sin(x*.59)*.6+fine*1.8
            : 16.4-d+fine*1.8;
          if(edge>2.5){
            c=pool[clamp(5.7-edge*.26+sin(y*.19+sin(x*.22))*.48+fine+(t==='ford'?1.5:0),6)];
            if(edge<3.4&&rand(4))c='d4e9ad';
            region[k]=2;
          }else if(edge>0)c=edge<.8?'dbad6b':edge<1.5?'8b643f':'476450';
          else if(edge>-.9)c='54593c';
        }else{
          const end=Number(n)+Number(s)+Number(w)+Number(e)<=1;
          const taper=end?Math.max(0,((w&&a>0)||(e&&a<0)?abs(a):(n&&b>0)||(s&&b<0)?abs(b):0)):0;
          const edge=12.6-d+fine*(4+taper*.9)-taper*.32;
          if(edge>1.4){
            c=dirt[clamp(3.35+local*.45+fine*1.2-((abs(d-6)<1.4) ? .85 : 0),5)];
            region[k]=1;
          }else if(edge>0)c=snow?'d1e7f0':edge>.8?'a69956':'8c8348';
        }
      }
      const color=pal[c];
      rgb[4*k]=color>>16;rgb[4*k+1]=(color>>8)&255;rgb[4*k+2]=color&255;rgb[4*k+3]=255;
    }
  });
  ctx.putImageData(tex,0,0);
  for(let m=0;m<19800;m++){
    const x=rand(width-5),y=rand(height),k=x+y*width;
    if(snow&&!region[k]){
      box(x,y,1+rand(4),1,one(['#f4ffff80','#627bad29','#7083a122']));
      if(!rand(60)){box(x,y,4,1,'#8090a5');box(x+2,y-1,2,1,'#f8fcff')}
      continue;
    }
    if(region[k]===2){
      box(x,y,rand(5)+1,1,one(['#88ffef48','#155a7333','#18406444']));
    }else if(region[k]===1){
      box(x,y,1+rand(4),1,one(['#88553366','#ffebac85','#97643a44']));
      if(!rand(13)){box(x,y,3,2,'#aa794e');box(x,y,2,1,'#ffd999')}
    }else{
      box(x,y,1+rand(4),1+rand(2),one(['#cde76435','#25563428','#e7ed792b','#4b953c32']));
      if(!rand(9)){
        box(x,y,4,1,'#315c3b80');box(x+1,y-2,1,2,'#4b7637');box(x+2,y-1,1,2,'#cfda67');
        if(!rand(6)){box(x,y-2,2,1,one(['#ffdf86','#fff9c7','#fff8dc','#ffb767']));box(x+4,y+1,1,1,'#fff8d6')}
      }
    }
  }
  function stone(x,y,r){
    oval(x+1,y+1,r+1,Math.ceil(r/2),'#2a372e73');
    oval(x,y,r,Math.ceil(r/2),'#574f48');oval(x-1,y-1,Math.max(1,r-1),Math.ceil(r/2),'#998672');
    box(x-r,y-2,r,1,'#dbbf8e');
  }
  // Stones, wheel ruts and sparse tufts break up the lane edges.
  each((t,x,y,i,j)=>{
    if(t!=='road')return;
    const horizontal=route(type(i+1,j))||route(type(i-1,j));
    for(const d of [-1,1])for(let k=0;k<40;k++){
      const offset=20+d*(6+Math.round(sin((horizontal?x:y)*.06+k*.06)*1.4));
      const a=x+(horizontal?k:offset),b=y+(horizontal?offset:k);
      if(region[a+b*width]===1&&rand(10)>1){
        box(a,b,1,1,'#7b4a3470');box(a+Number(!horizontal),b+Number(horizontal),1,1,'#ffe7af80');
      }
      if(rand(23)===0){
        const l=20+d*(13+rand(4)),u=x+(horizontal?k:l),v=y+(horizontal?l:k);
        if(!region[u+v*width])stone(u,v,1+rand(2));
      }
    }
  });
  for(const [x,y,t] of water){
    for(let i=0;i<23;i++){
      const u=x+2+rand(36),v=y+rand(40);
      if(region[u+v*width]!==2)continue;
      if(region[u-3+v*width]!==2||region[u+3+v*width]!==2){
        if(rand(2))stone(u,v,1+rand(2));else reeds.push([u,v]);
      }else if(t!=='bridge'&&rand(3)===0)springs.push([u,v,rand(60)]);
    }
    if(t==='ford'){
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        const a=x+4+i*8+rand(3),b=y+9+j*10+rand(4);
        box(a-4,b+3,8,1,'#bcffed');stone(a,b,2+rand(2));
      }
    }
    if(t!=='bridge')continue;
    if(map.campaign){
      // Bridges run north/south in the campaign. Share a deck across adjacent spans.
      const left=type(x/S-1,y/S)!=='bridge', right=type(x/S+1,y/S)!=='bridge';
      const start=left?4:0,end=right?36:40;
      box(x+start,y,end-start,S,'#413d48');
      for(let v=0;v<40;v+=5){
        for(let u=(v%2?-6:0);u<40;u+=12){
          const a=Math.max(start,u),b=Math.min(end,u+12);
          if(a>=b)continue;
          const c=one(['#afa18b','#ae9982','#a49180','#c7b9a4']);
          box(x+a,y+v,b-a-1,4,c);box(x+a,y+v,b-a-1,1,'#e5d4b1');
        }
      }
      for(const u of [left?1:null,right?33:null]){
        if(u===null)continue;
        box(x+u,y,6,S,'#413d48');
        for(let v=0;v<S;v+=10){
          box(x+u+1,y+v,4,9,snow?'#c6d8e7':'#c1ad8e');
          box(x+u+1,y+v,2,9,snow?'#f4ffff':'#faddaf');
        }
        if(type(x/S,y/S-1)!=='bridge')flames.push([x+u+3,y+5]);
      }
      continue;
    }
    box(x+2,y+6,38,34,'#15253c6b');box(x,y+4,40,31,'#352630');
    for(let i=0;i<10;i++){
      const a=x+i*4;
      box(a,y+6,3,26,one(['#ac683b','#bd7947','#915435','#bb7443']));
      box(a,y+7,1,25,'#efae65');box(a+2,y+rand(15)+7,1,5,'#794435');
      for(let j of [10,28])box(a+1,y+j,1,1,'#482f2d');
    }
    for(let j of [5,31]){
      box(x,y+j,40,3,'#4c3433');box(x,y+j,40,1,'#efb66e');
      for(let i of [1,17,34]){
        box(x+i,y+j-3,5,8,'#312536');box(x+i+1,y+j-2,3,6,'#a06642');
        box(x+i,y+j-3,5,3,'#dbc08c');box(x+i+1,y+j-3,3,1,'#fff1b7');
      }
    }
  }
  for(const [x,y] of reeds){
    for(let i=-2;i<=2;i++){const l=2+rand(5);line(x,y,x+i,y-l,'#415f32');box(x+i,y-l,1,2,'#c6c868')}
  }

  function peak(x,y,r,h){
    oval(x+2,y,r,3,'#2d433c80');
    const ridge=rand(5);
    for(let i=0;i<h;i++){
      const yy=y-h+i,u=i/h,ww=Math.round(r*u+sin(i*.5)*1.25+rand(2));
      const left=x-ww,right=x+ww;
      const split=x+Math.round(sin(i*.34+ridge)*2.3-i*.09);
      box(left,yy,ww*2+1,1,'#263543');
      for(let xx=left+1;xx<right;xx++){
        const a=(xx-x)/Math.max(1,ww);
        const band=sin((xx-x)*1.3+i*.57)+cos(xx*.81+i*.43);
        const shade=xx>=split;
        const snow=u<.23+sin(xx*1.5)*.072+sin(i*.45)*.035;
        let c=shade?(band>.9?'#637181':band<-.6?'#303b51':'#465365'):
          (band>.75?'#d2bf99':band>-.6?'#ad9e8a':'#837e78');
        if(snow)c=shade?'#aec6cf':'#ffefcf';
        if(u>.8&&rand(6)<(u-.8)*24)c=one(['#405444','#58694b','#68774b']);
        box(xx,yy,1,1,c);
      }
    }
  }
  function masonry(x,y,w,h){
    box(x-1,y-1,w+2,h+2,'#353340');
    for(let v=0;v<h;v+=5){
      for(let k=-(v%2)*4;k<w;k+=8){
        const a=Math.max(k,0),len=Math.min(w,k+8)-a;
        if(len<2)continue;
        const xx=x+a,yy=y+v;
        const lit=a<w*.65;
        box(xx,yy,len-1,4,lit?one(['#ab9883','#a69888','#c3aa8c']):'#716a65');
        box(xx,yy,len-1,1,lit?'#ebd29d':'#9b9684');
        box(xx,yy+3,len-1,1,lit?'#806b5f':'#564f56');
        if(!rand(4))box(xx,yy,2,3,'#62703a');
      }
    }
  }
  function ruin(x,y,tower){
    oval(x+2,y+5,19,6,'#303b3280');
    for(let i=0;i<9;i++)stone(x+rand(34)-17,y+rand(12)-5,2);
    if(tower){
      masonry(x-13,y-31,26,35);masonry(x-16,y-34,32,10);
      for(let i of [-16,-6,8])masonry(x+i,y-39,6,5);
      for(let a of [-8,4]){
        box(x+a,y-21,4,8,'#282132');box(x+a+1,y-20,1,6,'#ffbc62');
      }
      box(x-5,y-7,10,12,'#2e2430');oval(x,y-7,5,4,'#2e2430');
      box(x-4,y-7,3,11,'#473232');
      for(let i=0;i<38;i++)box(x+9+rand(7),y-32+rand(19),2,3,one(['#4c612d','#788b3d','#a4ac4e']));
      flags.push([x-8,y-38,0]);
    }else{
      masonry(x-16,y-8,32,10);
      masonry(x-16,y-13,10,5);masonry(x+4,y-13,12,5);
      for(let i=0;i<22;i++)box(x+rand(32)-16,y+rand(5),3,2,one(['#415735','#819441','#b1b950']));
    }
  }
  // Isolated crowns can shift with the gusts without disturbing the ground or grid.
  function crown(x,y,r,pine){
    const el=sheet(34,35),b=brush(el.getContext('2d'));
    const palette=one([['#1f403d','#285c45','#3c7741','#669543','#9fbb52','#ccda6e'],
      ['#1b3c3c','#245542','#33704a','#559243','#80af48','#baca60'],
      ['#1f3c36','#365d33','#557837','#799535','#b2b749','#dfcd70']]);
    if(snow)pine=true;
    if(y>height*.7&&!pine&&rand(3)===0)palette.splice(0,6,'#453534','#78412a','#aa5432','#cb7236','#eba448','#ffdb73');
    if(pine&&map.campaign){
      // Offset boughs and uneven snow caps keep pine groves distinct.
      const h=23+rand(8),r=9+rand(4);
      for(let k=0;k<5;k++){
        const base=30-Math.round(k*h/6),length=Math.ceil(h/3),span=r-k;
        for(let a=-span;a<=span;a++){
          const side=a>0,dy=Math.floor(abs(a)*.26)+rand(3);
          const high=base-length+Math.floor(abs(a)*length/span*.81)+rand(2);
          const low=base+dy-2;
          b.box(17+a,high,1,low-high+1,'#182e36');
          b.box(17+a,high,1,Math.max(1,low-high-1),side?'#204949':'#347061');
          const cap=1+rand(3);
          b.box(17+a,high,1,cap,snow?(side?'#9fb8cc':'#eff8fc'):(side?'#387363':'#71a555'));
          if(rand(3)===0)b.box(17+a,high+cap,1,1,snow?'#b3c8d8':'#598955');
        }
      }
    }else if(pine){
      for(let k=0;k<4;k++){
        const a=13-k*2,base=29-k*6;
        for(let j=0;j<a;j++){
          const w=Math.ceil((a-j)*.78);
          b.box(16-w,base-j,w*2+1,1,'#172e36');
          b.box(17-w,base-j,w,1,j<2?'#28473a':'#34714b');
          if(j>2)b.box(17-w,base-j,Math.ceil(w*.58),1,k<2?'#4b9657':'#78af57');
          if(snow&&j>2){
            b.box(16-w,base-j,w+1,1,j%4===0?'#a4c6da':'#cce6f4');
            b.box(16-w,base-j,2,1,'#f2fdff');
            if(w>3)b.box(17,base-j,w-2,1,'#7293ac');
          }
          if(!snow&&j%3===0)b.box(16-w,base-j,2,2,k>=2?'#afc965':'#478858');
          b.box(17,base-j,Math.max(1,w-2),1,'#245740');
        }
      }
    }else{
      b.oval(17,16,r,r,palette[0]);
      for(let i=0;i<26;i++){
        const a=i*2.4,l=i<12?r*.66:r*.44;
        const u=Math.round(17+cos(a)*l),v=Math.round(15+sin(a)*l);
        b.oval(u,v,5,5,palette[0]);
      }
      for(let v=24;v>=6;v-=4)for(let a=-10;a<=10;a+=5){
        const u=a+rand(3)-1;
        if(u*u+(v-15)**2>(r-2)**2)continue;
        const light=(v<16?1:0)+(u<3?1:0);
        b.oval(17+u,v,5,4,palette[1+light]);
        b.oval(16+u,v-2,4,3,palette[2+light]);
        for(let i=0;i<8;i++)b.box(12+u+rand(8),v-5+rand(4),2,1,palette[3+light]);
        b.box(17+u,v+1,2,2,palette[light]);
        b.box(16+u,v+2,2,1,palette[light]);
      }
    }
    line(x-5,y-9,x,y-4,'#352d29',2);box(x-2,y-9,5,10,'#352d29');box(x-1,y-6,2,6,'#956742');
    trees.push({el,x:x-17,y:y-33,phase:rand(20)});
  }
  each((t,x,y,i,j)=>{
    if(t==='cliff'){
      // Continuous ledges across connected cells, darker rock on the south face.
      const south=type(i,j+1)!=='cliff',north=type(i,j-1)!=='cliff';
      const west=type(i-1,j)!=='cliff',east=type(i+1,j)!=='cliff';
      for(let u=0;u<S;u++){
        const X=x+u;
        const lip=Math.floor(18+4*sin(X*.13)+3*sin(X*.46)+rand(3));
        for(let v=0;v<S;v++){
          const Y=y+v,noise=sin(X*.12+Y*.06)+.6*cos(Y*.29+X*.07)+sin(X*.31-Y*.24)*.5;
          const d=Math.min(south?lip-v:50,west?u-6:50,east?33-u:50,north?v-4:50);
          const fissure=cos(X*.69+sin(Y*.19)+noise*.68)+sin(X*.195+Y*.057);
          let color;
          if(d<0){
            color=fissure>1.3?'#666574':fissure>.45?'#4d5264':fissure>-.6?'#3b4054':'#292f46';
            if(d===-1)color='#24283a';
          }else if(d<3)color=snow?'#e2eef8':'#b4a68b';
          else color=noise>.9?'#898999':noise>.1?'#6c7487':noise>-.65?'#566075':'#41495d';
          box(X,Y,1,1,color);
        }
      }
      if(south)for(let k=0;k<6;k++)stone(x+2+rand(36),y+33+rand(5),1+rand(3));
      if(!south||rand(4)===0){
        const mid=13+rand(15);
        peak(x+mid,y+(south?20:34),13+rand(7),south?14+rand(6):22+rand(12));
      }else for(let k=0;k<9;k++)stone(x+5+rand(31),y+7+rand(9),1+rand(3));
    }
    if(t==='gate'){
      masonry(x+2,y+9,36,27);
      box(x+12,y+19,16,18,'#392833');oval(x+20,y+20,8,7,'#392833');
      for(let a=0;a<4;a++)box(x+14+4*a,y+18,2,16,'#936041');
      for(const a of [1,30]){
        masonry(x+a,y+3,9,32);
        box(x+a-1,y,11,5,'#4c4753');box(x+a-1,y,11,2,snow?'#edfdff':'#f8da8d');
        flames.push([x+a+4,y+31]);
      }
      flags.push([x+31,y+8,-1]);
    }
    if(snow&&t==='ice'){
      const shine=ctx.createLinearGradient(x,y,x+20,y+40);
      shine.addColorStop(0,'#4286a5');shine.addColorStop(.55,'#66bbd0');shine.addColorStop(1,'#3979a1');
      box(x,y,40,40,shine);
      for(let k=0;k<11;k++){
        const u=x+rand(30),v=y+rand(30);
        line(u,v+5,u+9,v+1,k%2?'#e5ffff66':'#bff6ff55',k%2?1:3);
      }
      for(let u=0;u<40;u++){
        const q=1+rand(4);
        box(x+u,y,1,q,'#e0f6ff');box(x+u,y+40-q,1,q,'#daf2fc');
        if(type(i-1,j)!=='ice')box(x,y+u,q,1,'#edffff');
        if(type(i+1,j)!=='ice')box(x+40-q,y+u,q,1,'#edffff');
      }
      line(x+4,y+9,x+18,y+17,'#236895');line(x+18,y+17,x+15,y+23,'#266597');
      line(x+15,y+23,x+34,y+31,'#397797');line(x+16,y+24,x+34,y+32,'#bbf7ff');
      line(x+16,y+21,x+26,y+13,'#c3f8ff');springs.push([x+19,y+15,rand(35)]);
    }
    if(snow&&t==='snow'){
      oval(x+21,y+24,18,11,'#6f8aab');
      oval(x+20,y+21,18,11,'#94b1cf');
      oval(x+17,y+17,14,8,'#f1faff');
      for(let a=0;a<4;a++)stone(x+7+rand(24),y+23+rand(9),1+rand(2));
      line(x+8,y+18,x+15,y+11,'#789bb9');line(x+15,y+11,x+24,y+18,'#789bb9');
    }
    if(t==='mountain'){
      peak(x+13,y+31,16,29+rand(7));peak(x+28,y+35,14,18+rand(9));
      for(let k=0;k<5;k++)stone(x+rand(33)+3,y+31+rand(6),1+rand(3));
    }
    if(t==='forest'){
      oval(x+21,y+27,21,12,'#244635a0');oval(x+15,y+21,16,14,'#305536');
      const northern=j<4;
      crown(x+10,y+26,12,northern||!rand(3));
      crown(x+28,y+27,12,northern&&!!rand(3));
      crown(x+18,y+39,13,northern&&!!rand(2));
    }
    if(snow&&t==='ruin'){
      const roof=j!==0&&i!==11;
      const cx=x+20;
      oval(cx+2,y+32,19,6,'#46578199');
      box(x+3,y+9,34,29,'#292537');
      for(let r=0;r<5;r++){
        const top=y+11+r*5;
        box(x+5,top,30,4,'#50516a');box(x+6,top,17,4,'#797888');
        box(x+5,top,4,4,'#9c9998');
        for(let a=0;a<3;a++)box(x+8+a*10+(r%2)*4,top,1,4,'#44465e');
      }
      box(x+1,y+6,38,7,'#292c44');box(x+2,y+7,36,4,'#757487');
      for(let k=0;k<4;k++){
        const u=x+3+9*k;box(u,y+2,7,7,'#45465d');box(u,y+1,7,3,'#e0f6ff');
      }
      if(roof){
        for(let b=0;b<21;b++){
          const w=Math.round(b*.92);
          box(cx-w,y-12+b,2*w+1,1,'#232d49');
          box(cx-w,y-12+b,w+1,1,'#456188');
          box(cx-w,y-12+b,Math.min(w+1,4),1,'#eaf9ff');
          if(b%5===0)box(cx-w,y-12+b,2*w+1,1,'#819bb6');
        }
        box(cx-1,y-15,3,5,'#efb35d');
      }
      for(const dx of [-9,5]){
        box(cx+dx,y+16,5,11,'#302639');box(cx+dx+1,y+17,3,7,'#ff943d');
        box(cx+dx+1,y+18,2,3,'#fff39c');
        const halo=ctx.createRadialGradient(cx+dx+2,y+20,1,cx+dx+2,y+20,13);
        halo.addColorStop(0,'#ffae478c');halo.addColorStop(1,'#ffab3100');box(cx+dx-11,y+7,26,26,halo);
      }
      box(x+2,y+33,36,3,'#627391');box(x+3,y+32,34,2,'#d3e9fa');
    }else if(t==='wall'||t==='ruin'){
      ruin(x+20,y+29,t==='ruin');
      if(snow){box(x+4,y+14,11,3,'#effcff');box(x+24,y+14,11,3,'#effcff');box(x+15,y+19,9,2,'#d1ecff')}
    }
  });
  // Canvas shelters, low split-rail fences, supplies and pennants on the outer banks.
  if(!map.campaign)for(const right of [false,true]){
    const side=right?-1:1;
    const bank=x=>right?width-1-x:x;
    const post=(x,y)=>{box(x-1,y-7,3,9,'#44342d');box(x,y-6,1,7,'#aa7842');box(x-1,y-8,3,2,'#dcb172')};
    function tent(x,y,r){
      oval(x+3,y,r+3,5,'#393e30aa');
      const h=r+6;
      for(let j=0;j<h;j++){
        const w=Math.round(r*j/h),xx=x-w,yy=y-h+j;
        box(xx,yy,w*2+1,1,'#5c4439');box(xx+1,yy,Math.max(1,w),1,'#f0d49a');
        box(x+1,yy,w,1,j%6?'#ad7049':'#d39654');
        if(j>h*.46)box(x-2,yy,1+Math.floor((j-h*.46)*.65),1,'#422d2b');
      }
      line(x,y-h,x-r-2,y,'#fff1bb');line(x,y-h,x+r,y,'#edbb70');
      box(x-1,y-h-3,2,4,'#493539');
    }
    for(let v of [4*S+11,7*S+27]){
      for(let i=0;i<3;i++){
        line(bank(4+12*i),v-5,bank(16+12*i),v-5,'#663d2d',2);
        line(bank(4+12*i),v-5,bank(16+12*i),v-5,'#d4a368');post(bank(4+12*i),v);
      }
    }
    tent(bank(15),5*S+18,12);tent(bank(22),7*S+11,13);
    flags.push([bank(9),6*S+9,side]);
    flames.push([bank(31),6*S-3]);
    for(let k=0;k<3;k++){
      const x=bank(8+8*k),y=6*S+19+rand(7);
      box(x-4,y,9,9,'#58382a');box(x-3,y+1,7,7,'#99613b');
      line(x-3,y+1,x+3,y+7,'#da9c5b');line(x-3,y+7,x+3,y+1,'#dda55f');
    }
  }
  if(map.campaign){
    each((t,x,y,i,j)=>{
      if(t==='wall'&&type(i+1,j)!=='wall'&&rand(3)===0)flags.push([x+29,y+27,0]);
      if(t==='road'&&j===map.rows-1&&type(i-1,j)!=='road')flags.push([x+6,y+35,1]);
    });
    const light=ctx.createLinearGradient(0,0,width,height);
    light.addColorStop(0,snow?'#f7e8b42b':'#ffc86938');
    light.addColorStop(.46,'#ffdda000');
    light.addColorStop(1,map.campaign===8?'#22285566':'#1833493d');
    box(0,0,width,height,light);
  }
  return {snow,ground,width,height,springs,trees,flags,flames};
}

// The same still is reused for the lobby, deployment and reduced-motion mode.
function paint(scene,time){
  const {width,height,ground,trees,springs,flags,flames}=scene;
  const ctx=scene.frame.getContext('2d'),{box,line,oval}=brush(ctx);
  ctx.drawImage(ground,0,0);
  for(const [x,y,k] of springs){
    const age=(time*1.25+k*.33)%2;
    const l=2+floor(4*sin(age*1.57));
    box(x-l/2,y+age*4-3,l,1,age>.4&&age<1.6?'#acfff09f':'#8ef8ee55');
    if(age>.88&&age<1.13)box(x,y+age*4-4,1,3,'#eaffee');
  }
  for(const {el,x,y,phase} of trees){
    const gust=sin(time*2.25-x*.022+y*.006)+.4*cos(time*4+phase);
    // Offset the crown more than the lower branches.
    ctx.drawImage(el,0,19,34,16,x,y+19,34,16);
    ctx.drawImage(el,0,9,34,10,x+Math.round(gust*.7),y+9,34,10);
    ctx.drawImage(el,0,0,34,9,x+Math.round(gust),y,34,9);
  }
  for(const [x,y,side] of flags){
    const h=side?31:15;
    box(x-1,y-h,3,h,'#4b332f');box(x,y-h,1,h,'#c48b55');oval(x,y-h,2,2,'#ffcb62');
    for(let i=1;i<(side?22:13);i++){
      const dy=sin(i*.41-time*4)*i*.15;
      const yy=y-h+3+dy,xx=x+i*(side||1),len=side?12-floor(Math.max(0,i-13)*.6):8-floor(i*.56);
      box(xx,yy,1,len,side===1?'#264183':side===-1?'#922639':'#693933');
      box(xx,yy,1,Math.max(1,len-3),side===1?'#448ae6':side===-1?'#ea4e39':'#cc8844');
      box(xx,yy,1,1,'#ffe29a');
      if(side&&abs(i-7)<4)box(xx,yy+2+abs(i-7),1,7-2*abs(i-7),'#fff4c4');
    }
  }
  for(const [x,y] of flames){
    oval(x,y+2,8,3,'#573b2e');
    const glow=ctx.createRadialGradient(x,y-4,2,x,y,19);
    glow.addColorStop(0,'#ffb029cc');glow.addColorStop(1,'#ff7c1400');
    box(x-20,y-20,40,40,glow);
    for(let i=-5;i<=5;i++){
      const h=Math.round((6-abs(i))*(2+sin(time*11+i*.65)));
      box(x+i,y-h,1,h+1,'#fc6a1b');box(x+i,y-floor(h*.64),1,floor(h*.64)+1,'#ffda54');
    }
    line(x-5,y+3,x+5,y,'#502b24',2);line(x-5,y,x+5,y+3,'#834124',2);
    for(let k=0;k<6;k++){
      const a=(time*.52+k/6)%1;
      ctx.globalAlpha=(1-a)*.6;
      oval(x+Math.round(sin(a*9)*3+a*12),y-10-26*a,1+floor(4*a),1+floor(3*a),'#f9e4bf');
    }
    ctx.globalAlpha=1;
  }
  // A drifting shade and occasional windblown leaves, always below tactical tints.
  for(let i=0;i<4;i++){
    const x=((time*12+i*427)%(width+460))-230,y=70+i*124+cos(time*.3+i)*35;
    const shade=ctx.createRadialGradient(x,y,12,x,y,172);
    shade.addColorStop(0,'#1a385e30');shade.addColorStop(1,'#1a385e00');
    box(x-172,y-172,344,344,shade);
  }
  if(scene.snow){
    for(let i=0;i<230;i++){
      const depth=.45+(i%9)*.1;
      const x=(width+i*147.2+time*depth*13+sin(time*1.4+i)*9)%width;
      const y=(i*79.4+time*depth*28)%height;
      const size=i%5===0?2:1;
      box(x,y,size,size,i%3?'#ffffffc0':'#ecfbff99');
    }
    return scene.frame;
  }
  for(let i=0;i<27;i++){
    const x=(time*(18+i%6)+i*213.4)%width;
    const y=(time*8+i*79+sin(time*2+i)*6+height)%height;
    box(x,y+4,3,1,'#27391647');
    box(x,y,2+Math.round(sin(time*6+i)),1,i%3?'#e5d45f':'#f9eda1');
    box(x+1,y-1,1,1,'#f9ec8a');
  }
  return scene.frame;
}
export function valleyFrame(map,time){
  let scene=cache.get(map);
  if(!scene){
    scene=bake(map);cache.set(map,scene);
    scene.frame=sheet(scene.width,scene.height);scene.still=sheet(scene.width,scene.height);
    scene.still.getContext('2d').drawImage(paint(scene,0),0,0);
  }
  if(time==null||reduced?.matches)return scene.still;
  const tick=floor(time/85);
  if(scene.tick!==tick){paint(scene,tick*.085);scene.tick=tick}
  return scene.frame;
}

