import { SOUTH_GATE_MAPS as maps, SOUTH_GATE_TIERS as tiers } from './data/maps.js?v=light1';
import { getLang, pickText } from './i18n.js?v=20261223s';

// Markers use coordinates on the 1536 x 1024 painting. Keep clear of the buildings.
const marks=[[291,274],[775,274],[1264,274],[1237,521],[765,521],[278,521],[274,938],[766,918],[1250,939]];
const notes=[
  ['林道一分为二。西路有树可借，东路离守关弓手更远。','Take cover in the west or use the east trail to skirt the bow.'],
  ['沿雪坡抄近路，或从林间绕行。两翼弓手都能盯住路口。','Cut through snow or circle through the trees. Archers watch both approaches.'],
  ['石脊挡住中路。绕过两翼断墙，再合兵攻下会自愈的关口。','Split around the ridge. Regroup beyond the walls to break the healing gate.'],
  ['重甲扼守中桥。两侧小桥能绕后，先看清巡骑的冲锋范围。','Armor holds the center. Watch the riders before taking a side bridge.'],
  ['断墙能掩护步兵，东侧猎手却能绕向后队。留人守住路口。','Use the walls for cover. Guard the junction against hunters from the east.'],
  ['第 4 回合，东西两翼会有骑兵增援。后排别落在营外。','Riders arrive on both flanks on turn 4. Bring the rear guard inside.'],
  ['双桥各有重甲。第 4 回合北口来援，过河之前选好主攻方向。','Armor on both bridges. Pick a crossing before riders arrive from the north on turn 4.'],
  ['第 3 回合林间夹击，第 6 回合北口增援。别让队伍散在雪坡。','Ambush on turn 3, northern bows on turn 6. Stay together on the slopes.'],
  ['两关都要拿下。第 4 回合留意后方林地，第 7 回合提防内关骑兵。','Take both gates. Watch the rear woods on turn 4 and inner gates on turn 7.']
];
const colors={'.':'#899461','=':'#e1b677',F:'#314e40',S:'#f1f8fa',M:'#90867a','#':'#384352','~':'#428695',W:'#614f49',G:'#e4a33c',B:'#eace9a'};
function scout(canvas,m,fog){
  const s=12;
  canvas.width=m.grid[0].length*s;
  canvas.height=m.grid.length*s;
  const c=canvas.getContext('2d');
  m.grid.forEach((row,y)=>[...row].forEach((ch,x)=>{
    c.fillStyle=ch==='.'&&m.tier===3?'#b2c5d2':colors[ch];
    c.fillRect(x*s,y*s,s,s);
    c.fillStyle='#14273530';c.fillRect(x*s,y*s+s-1,s,1);
  }));
  function pin(p,fill,boss){
    c.save();c.translate(p.x*s+6,p.y*s+6);
    if(boss)c.rotate(Math.PI/4);
    c.fillStyle='#1c2027';c.fillRect(-6,-6,12,12);
    c.fillStyle=fill;c.fillRect(-5,-5,10,10);
    c.fillStyle=boss?'#762b2e':'#fffcda';c.fillRect(-2,-2,4,4);c.restore();
  }
  m.playerSlots.forEach(p=>pin(p,'#428cf7'));
  if(!fog)m.enemies.forEach(p=>pin(p,p.id.includes('boss')?'#ffcf55':'#ff5745',p.id.includes('boss')));
}

export function makeAtlas({exit,choose,list,language,sound,cleared,dispatch,intel,weather}){
  const el=document.getElementById('atlas');
  let selected=0;
  const zh=()=>getLang()==='zh';
  const tr=(a,b)=>zh()?a:b;
  function inspect(idx){
    selected=idx;
    const m=maps[idx];
    el.querySelectorAll('.waypoint').forEach((b,i)=>b.setAttribute('aria-pressed',String(idx===i)));
    el.querySelector('.orders').innerHTML=`
      <div class="district">${pickText(tiers[m.tier-1].name).split(' (')[0]}</div>
      <h2>${pickText(m.name).split(' · ').pop()}</h2>
      <div class="intel">Lv.${m.recLevel} 　·　 ${m.grid[0].length} × ${m.grid.length} 　·　 ${m.maxTurns} ${tr('回合','turns')}</div>
      <figure><canvas aria-label="${tr('敌我布阵','Deployment')}"></canvas></figure>
      <div class="legend"><span>■ ${tr('我军','Allies')}</span><span>■ ${tr('守军','Foes')} ${m.enemies.length}</span><span>◆ ${tr('首领','Boss')}</span></div>
      <h3>${pickText(m.objectiveText)}</h3>
      <div class="lg-intel" data-order="${idx+1}">${intel(idx+1)}</div>
      <p>${notes[idx][zh()?0:1]}</p>
      ${m.requiresPromoted?'<b>'+tr('限转职角色','Promoted units only')+'</b>':''}`;
    scout(el.querySelector('canvas'),m,m.order>=6&&weather?.()===3);
  }
  function draw(){
    el.innerHTML=`<div class="land"><div class="sheet" lang="${getLang()}">
      ${maps.map((m,i)=>`<button type="button" class="waypoint" style="left:${marks[i][0]/15.36}%;top:${marks[i][1]/10.24}%"><i>${cleared.has(m.id)?'✓':m.order}</i><span>${pickText(m.name).split(' · ').pop()}</span></button>`).join('')}
    </div>
    <header><button id="atlas-exit">‹　${tr('返回希望镇','Hope Town')}</button><button id="atlas-lang">${tr('EN','中文')}</button></header>
    <footer>${tr('南门外','South Gate')} <small>${tr('行军图','CAMPAIGN')}</small></footer></div>
    <aside><div class="orders" aria-live="polite"></div>
    <button id="prepare">${tr('编队出征','Prepare squad')}　›</button>
    <button id="legion-open">⚑　${tr("军团派遣","Legion dispatch")}</button>
    <button id="atlas-list">${tr('全部关卡','All stages')}</button></aside>`;
    el.querySelectorAll('.waypoint').forEach((b,i)=>b.onclick=()=>{
      sound.unlock();sound.uiCursor();inspect(i);
    });
    el.querySelector('#atlas-exit').onclick=exit;
    el.querySelector('#atlas-lang').onclick=()=>{language();draw()};
    el.querySelector('#legion-open').onclick=dispatch;
    el.querySelector('#atlas-list').onclick=list;
    el.querySelector('#prepare').onclick=()=>choose(maps[selected]);
    inspect(selected);
  }
  el.onkeydown=e=>{
    if(!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
    const order=[0,1,2,5,4,3,6,7,8];
    inspect(order[(order.indexOf(selected)+step+9)%9]);
    el.querySelectorAll('.waypoint')[selected].focus();
  };
  function show(stage){
    if(stage)selected=stage.order-1;
    document.querySelectorAll('.town-header,.town-body').forEach(node=>node.inert=true);
    el.classList.remove('hidden');draw();
  }
  show.refresh=()=>{
    if(!el.querySelector('.orders'))return;
    inspect(selected);
    el.querySelectorAll('.waypoint i').forEach((pin,i)=>pin.textContent=cleared.has(maps[i].id)?'✓':maps[i].order);
  };
  return show;
}
