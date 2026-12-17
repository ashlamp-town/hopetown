import {equip,loadout,preview} from './rules.js?v=20261217a';
import {forShot,targets} from './siege.js?v=20261217a';

// Each row uses the exact attack origin and combat forecast used by the room.
export function compareGear(game,unit,pos,foe){
  return loadout(unit).map(w=>{
    const empty=w.uses<=0;
    if(empty && w.id!==unit.weapon.id)return {w,empty};
    const actor=empty?unit:equip(unit,w.id);
    const cart=forShot(game,actor,pos,foe);
    if(!targets(game,actor,pos).includes(foe))return {w,empty};
    return {w,actor,cart,forecast:preview(game,actor,pos,foe)};
  });
}
