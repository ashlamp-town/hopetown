// Deterministic level curves keep legacy characters and fresh saves in sync.
// Base magic, growth %, base resistance, growth %. Magic is separate from skill.
const curves = {
  sword:    [0,  5,  2, 20],
  archer:   [0,  5,  3, 25],
  armor:    [0,  0,  0, 10],
  cavalier: [0,  5,  2, 20],
  thief:    [0, 10,  3, 30],
  fighter:  [0,  0,  1, 10],
  priest:   [5, 60,  7, 50]
};

export function magicStats(classId, level) {
  const [m,mg,r,rg]=curves[classId] || [0,0,0,0];
  const steps=Math.min(40,Math.max(1,Math.floor(Number(level)||1)))-1;
  return {mag:m+Math.floor(steps*mg/100), res:r+Math.floor(steps*rg/100), mg, rg};
}

export const lightBook = {
 id:'light_book',mainId:'light-book',name:{zh:'光魔法书',en:'Light Tome'},
 type:'light',damageType:'magic',promotedOnly:true,minRange:1,maxRange:2,
 mt:6,hit:85,crit:0,wt:5,maxUses:20
};
export function canStrike(unit,w){
 if(!w||w.type==='staff')return false;
 if(w.type==='light')return unit.classId==='priest' && !!unit.promoted;
 return unit.classId!=='priest';
}
export const STAFFS = [
  ['wood_staff','治疗杖','Heal',5,1,35],
  ['copper_staff','铜制治疗杖','Copper Staff',8,1,30],
  ['silver_staff','大治疗杖','Mend',12,1,25],
  ['far_staff','远程治疗杖','Physic',6,3,15],
  ['holy_staff','圣愈之杖','Sacred Staff',15,2,15]
];

export const staffCatalog = Object.fromEntries(STAFFS.map(([id,zh,en,mt,maxRange,maxUses])=>
  [id,{id,mainId:id.replace('_','-'),name:{zh,en},type:'staff',mt,hit:100,crit:0,wt:2,
       minRange:1,maxRange,maxUses,fromMainGame:true}]));

// Upper bound for planning. Issuance is disabled until a smaller season allocation
// and an authoritative collection contract are configured.
export const PRIEST_SUPPLY_CEILING=1000;
export const PRIEST_MINT_ALLOCATION=0;

