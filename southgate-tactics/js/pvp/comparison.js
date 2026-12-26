import {equip,loadout,preview} from './rules.js?v=20261223s';
import {forShot,targets} from './siege.js?v=20261223s';

// Each row uses the exact attack origin and combat forecast used by the ranked match.
export function compareGear(game,unit,pos,foe){
  const rows=loadout(unit).map(w=>{
    if(!w.usable)return {w,locked:true};
    const empty=w.uses<=0;
    if(empty&&w.key!==unit.nftActiveKey)return {w,empty};
    const actor=(empty||w.key===unit.nftActiveKey)?unit:equip(unit,w.key);
    const cart=forShot(game,actor,pos,foe);
    if(!targets(game,actor,pos).includes(foe))return {w,empty};
    return {w,actor,cart,forecast:preview(game,actor,pos,foe)};
  });
  if(!rows.some(r=>r.forecast)){
    const cart=forShot(game,unit,pos,foe);
    if(cart){
      rows.push({
        w:{key:'__ballista__',id:'arena_cart',name:{zh:'中央长弩',en:'Ballista'},uses:cart.left,maxUses:3},
        actor:unit,
        cart,
        forecast:preview(game,unit,pos,foe)
      });
    }
  }
  return rows;
}
