// Shared between the browser and South Gate replay. Dates are fixed to UTC+8.
export const DAY = 86400000;
export const dayNumber = ms => Math.floor((ms + 8 * 3600000) / DAY);
export const dayKey = n => new Date(n * DAY).toISOString().slice(0,10);
export const weekly = n => (n + 3) % 7;  // Monday = 0
export const thresholds = [8,10,15,20,25];
export const tickets = (bank,n) => bank ? Math.min(3,bank.left + Math.max(0,n-bank.day)) : 1;
export const bestStage = (level,cleared) => thresholds.reduce((best,lv,i) =>
  level>=lv && cleared.includes(i+1) ? i+1 : best,0);
export const weatherNames = [
  ['暴雨','Heavy rain','双方骑兵移动力 −2','Cavalry on both sides lose 2 movement.'],
  ['箭雨','Arrow storm','第 2 回合增援两名银弓手','Two silver archers arrive on turn 2.'],
  ['破甲阵','Armour breakers','两名敌方近卫换装破甲枪','Two guards carry heavy spears.'],
  ['浓雾','Dense fog','仅能辨认友军 5 格内的敌人','Identify enemies within 5 tiles of your party.'],
  ['战地救援','Field hospital','第 2 回合敌军增援一名牧师','A field priest arrives on turn 2.'],
  ['两翼奔袭','Flanking charge','第 3 回合精锐骑兵从两翼夹击','Elite riders flank you on turn 3.'],
  ['黑旗督军','Black Banner','敌军首领生命 +8、力量 +2','Enemy commanders gain 8 HP and 2 strength.']
];
export function weatherMap(base,weather) {
  if (base.order<6 || !weatherNames[weather]) return base;
  const out={...base,weather,enemies:base.enemies.map(u=>({...u})),reinforcements:[...(base.reinforcements||[])]};
  const [zh,en,desc,hint]=weatherNames[weather];
  out.openingLine={zh:zh+' · '+desc+'。'+base.openingLine.zh,en:en+' · '+hint+' '+base.openingLine.en};
  const mid=Math.floor(base.grid.length/2);
  if(weather===2){
    const targets=out.enemies.filter(u=>!/boss|heal|priest|bow|archer/.test(u.template)).slice(0,2);
    for(const t of targets) {t.template='regent_armor';t.weaponId='slayer_armor_lance';}
  }
  const add=(turn,template,weaponId,amount)=>out.reinforcements.push({
    turn,message:{zh:desc,en:hint},units:Array.from({length:amount},(_,i)=>({
      id:'daily_'+weather+'_'+i,template,weaponId,level:base.recLevel,x:i?base.grid[0].length-2:1,
      y:weather===4?3:mid,aiMode:weather===4?'support':'aggressive'
    }))
  });
  if(weather===1)add(2,'kingdom_bow','silver_bow',2);
  if(weather===4)add(2,'field_priest','silver_staff',1);
  if(weather===5)add(3,'regent_cavalier','silver_lance',2);
  return out;
}
export function weatherUnit(u,weather) {
  if(weather===0 && u.classId==='cavalier')u.mov=Math.max(1,u.mov-2);
  if(weather===6 && u.faction==='enemy' && u.isBoss){
    u.hp+=8;u.maxHp+=8;u.stats.str+=2;
    u.name={zh:'黑旗督军 · '+(u.name?.zh||'亲卫长'),en:'Black Banner · '+(u.name?.en||'Captain')};
  }
  return u;
}
export function visibleInMist(units,x,y){
  return units.some(u=>u.faction==='player'&&u.hp>0&&!u.retreated&&Math.abs(u.x-x)+Math.abs(u.y-y)<=5);
}

