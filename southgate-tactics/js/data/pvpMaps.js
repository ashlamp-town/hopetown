import {parseMapGrid} from './maps.js?v=20261223s';

// Both banks mirror each other. Keep map ID 3 for existing 7/8-player defense codes.
const center=()=>[{x:11,y:6,key:'C'}];
const half=[
 'MMMF..F~FMMM',
 'MFF.===B==.F',
 'FF..=.F~.MF.',
 '..=====B====',
 'F....F~~.W..',
 '..F..=B====.',
 '.W===.~F..==',
 '..F..FV..=..',
 'F.....~~F=..',
 '..=====B====',
 '...W=.F~W.F.',
 'FF..===V==..',
 'MFF..W.~~FFW'
];
const grid=half.map(r=>r+[...r.slice(0,-1)].reverse().join(''));
export const maps={3:{
  ...parseMapGrid({grid}),grid,name:{zh:'双桥河谷',en:'Twin Bridge Valley'},
  bg:'../assets/ui/battle-bg-bridge.webp',
  carts:center(),
  start:[[3,6],[4,4],[2,6],[4,3],[3,8],[3,5],[4,8],[4,9],[4,7],[3,4]]
}};
// The north and south roads are separated by a fortified central corridor.
// Both armies have identical choices, including the exposed ice on either side.
const frost=[
 'MMMFF..F.WXX',
 'MF....SS..F.',
 '..========I=',
 'F..F.F..SW..',
 '...W.SS..XXW',
 '.....IIIFX..',
 '.===========',
 '.....IIIFX..',
 '..F..SS..XXW',
 'F....W..FW..',
 '..========I=',
 'FF.S...SS..F',
 'MMFF..FF..MM'
].map(r=>r+[...r.slice(0,-1)].reverse().join(''));
maps[4]={
  ...parseMapGrid({grid:frost}),grid:frost,name:{zh:'霜钟堡',en:'Frostbell Keep'},
  winter:true,bg:'../assets/ui/battle-bg-stonegate.webp',
  carts:center(),
  start:[[3,6],[3,3],[2,6],[4,2],[4,8],[4,5],[3,9],[4,10],[4,7],[3,5]]
};
export const rotation=[3,4];
export const nextMap=id=>rotation[(rotation.indexOf(id)+1)%rotation.length];

export function spawn(side,slot,map=maps[3]){
  const [x,y]=map.start[slot];
  return {x:side==='B'?x:map.cols-1-x,y};
}
