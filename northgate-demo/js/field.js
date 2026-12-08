window.PTD = window.PTD || {};
PTD.Field = (() => {
  const root = '../assets/fields/';
  const regions = [
    ['pasture','北门晒草坡',['蓑羽弓鸦','金牙野猪','草衣镰偶','金穗铃王'],'#ffd56c','踏野鸣钟'],
    ['mill','白溪磨坊',['翠羽唤潮师','双刃水獭','磨石盾蟹','沉轮磨主'],'#78dfff','水轮三叠浪'],
    ['grove','鹿影古道',['提灯孢巫','铜纹影猞','盘根拳卫','青铜鹿主'],'#b2e583','鹿纹缚根'],
    ['pass','裂谷山口',['灰翼晶妖','黑曜裂犬','断刃石卫','金隙龙督'],'#ff975b','裂隙星落']
  ];
  const specs = {};
  const stages = regions.map(([id,name,names,color,signature],level)=>{
    const roster=names.map((name,i)=>{
      const type=id+'-'+i, boss=i===3;
      specs[type]={
        name,region:id,role:['ranged','ambush','melee','boss'][i],boss,color,signature,
        hp:[680,860,1120,6800][i]*(1+level*.18)|0,spd:[126,205,118,160][i],dmg:[18,24,28,38][i]+level*3,
        heavyDmg:[24,34,36,52][i]+level*4,startupF:[30,24,20,32][i],activeF:[6,16,7,15][i],recF:[19,21,18,22][i],
        orbs:boss?20:3,waveCol:color,hurt:{x:boss?-60:-32,y:boss?-195:-104,w:boss?120:64,h:boss?195:104},
        hit:{x:0,y:boss?-155:-108,w:boss?155:104,h:boss?155:108},type
      };return type;
    });
    return {id,name,chapter:'第'+['一','二','三','四'][level]+'幕',bg:root+id+'-map.webp',field:true,worldWidth:3200,
      moteColor:color,roster:roster.slice(0,3),boss:specs[roster[3]],subtitle:'穿过'+name+'，迎战'+names[3]+'。'};
  });
  function startAttack(e,kind,title){
    Object.assign(e,{state:'attack',stateFrame:0,stateProgress:0,moveHitDone:false,waveFired:false,comboRemain:0,
      attackKind:kind,isHeavyAttack:['lunge','shockwave','signature'].includes(kind),vx:0});
    if(title)PTD.VFX.spawnCallout(e.x,e.y-(e.isBoss?220:137),title,e.spec.color,.68);
  }
  function decide(e,dist,active){
    const role=e.spec.role;
    const range={ranged:440,ambush:295,melee:102,boss:415}[role];
    if(e.aiCooldown<=0 && dist<range && (e.isBoss||active<5)){
      if(e.isBoss){
        const order=['lunge','shockwave','volley','signature','normal'];
        const kind=order[(e.pattern||0)%order.length];e.pattern=(e.pattern||0)+1;
        if(kind==='normal'&&dist>150){e.pattern--;e.state='walk';e.vx=e.facing*e.moveSpd;return false}
        startAttack(e,kind,({lunge:'突袭',shockwave:'地裂波',volley:'散射',signature:e.spec.signature,normal:'连击'})[kind]);
        if(kind==='normal')e.comboRemain=e.enraged?2:1;
      }else startAttack(e,role==='ranged'?'bolt':role==='ambush'?'lunge':'normal',role==='ambush'?'伏击！':'');
      return true;
    }
    let dir=dist>range*.78?1:role==='ranged'&&dist<174?-1:0;
    if(e.isBoss&&dist>132)dir=1;
    e.state=dir?'walk':'idle';e.vx+=(dir*e.facing*e.moveSpd-e.vx)*.15;return false;
  }
  function release(e,player,waves,width){
    const kind=e.attackKind,ground=PTD.Renderer.GROUND_Y;
    const base={x:e.x+e.facing*48,dir:e.facing,speed:355,dmg:e.spec.dmg,color:e.spec.color,life:2.2,owner:e.id};
    if(kind==='bolt'||kind==='volley'){
      const heights=kind==='volley'?[36,89,143]:[80];
      heights.forEach((h,i)=>waves.push({...base,shape:'bolt',y:ground-h,speed:355+i*38}));
    }else if(kind==='signature'){
      if(e.spec.region==='pasture'){
        for(const dir of [-1,1])for(const delay of [0,.35])waves.push({...base,dir,delay,speed:465});
      }else{
        const gaps=e.spec.region==='grove'?[0,-78,78]:e.spec.region==='mill'?[-105,0,105]:[-150,-60,40,145];
        gaps.forEach((gap,i)=>waves.push({...base,shape:'pillar',x:Math.max(28,Math.min(width-28,player.x+gap)),speed:0,
          y:ground,delay:.58+i*.18,life:.26,height:e.spec.region==='pass'?230:155}));
      }
    }
  }
  function hazardBox(w,ground){
    if(w.shape==='bolt')return {x:w.x-14,y:w.y-7,w:28,h:14};
    if(w.shape==='pillar')return {x:w.x-20,y:ground-w.height,w:40,h:w.height};
    return {x:w.x-24,y:ground-82,w:48,h:82};
  }
  function drawHazard(ctx,w,ground){
    if(!w.shape)return false;
    ctx.save();ctx.translate(w.x,w.y);ctx.fillStyle=w.color;ctx.strokeStyle=w.color;ctx.lineWidth=2;
    if(w.shape==='bolt'){
      ctx.scale(w.dir,1);ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-5,-5);ctx.lineTo(-19,0);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.fillStyle='#fffadc';ctx.fillRect(-9,-1,17,2);
    }else if(w.delay>0){
      ctx.globalAlpha=.6+.3*Math.cos(w.delay*23);ctx.fillRect(-20,-4,40,4);ctx.strokeRect(-18,-12,36,9);
    }else{
      ctx.globalAlpha=Math.min(.92,w.life*5);ctx.beginPath();ctx.moveTo(-20,0);ctx.lineTo(-9,-w.height*.66);ctx.lineTo(2,-w.height);ctx.lineTo(18,-13);ctx.lineTo(20,0);ctx.fill();
      ctx.fillStyle='#fff4cf';ctx.fillRect(-3,-w.height*.78,6,w.height*.78);
    }
    ctx.restore();return true;
  }
  function cell(e){
    const image=PTD.Assets.getImage(root+e.enemyType+'.webp');if(!image.naturalWidth)return null;
    const frame=e.state==='attack'?(e.stateFrame<e.spec.startupF?1:2):e.stunTimer>0?1:0;
    return {image,x:frame*360,y:0,w:360,h:256};
  }
  return {root,stages,specs,startAttack,decide,release,hazardBox,drawHazard,cell};
})();
