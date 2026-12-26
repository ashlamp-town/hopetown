import {Table,DT,rooms} from './model.js';
import {Painter} from './art.js?v=20261223s';

// Store just one pre-shot state and the exact input ticks, never a video feed.
export class Highlight {
 input(m,a){
  if(m.phase==='ready'){
   const {emit,...state}=m;
   this.current={before:structuredClone(state),inputs:[],step:0};
  }
  const r=this.current;
  if(r)r.inputs.push({x:a.x,y:a.y,t:r.step});
 }
 step(m){
  const r=this.current;if(!r)return;
  r.step++;
  if(m.phase==='fly')return;
  r.combo=m.combo;r.earned=m.gold-r.before.gold;
  if(!this.best||r.combo>this.best.combo||(r.combo===this.best.combo&&r.earned>this.best.earned))this.best=r;
  this.current=null;
 }
}
export function supported(){
 return typeof MediaRecorder!=='undefined'&&!!HTMLCanvasElement.prototype.captureStream&&typeof structuredClone==='function';
}
function canvas(h){const c=document.createElement('canvas');c.width=720;c.height=h;return c}
export async function clip({record,lang,imgs,audio,tag,brand,screen,signal,equipped}){
 const board=canvas(900),art=new Painter(board,imgs,equipped);
 art.replay=true;
 const state=Object.assign(Object.create(Table.prototype),structuredClone(record.before));
 state.emit=e=>{
  art.event(e,lang);
  if(e.type!=='bolt')audio.play(({blast:'kill',ally:'bumper'})[e.type]||e.type,e.combo,e.x/360-1);
 };
 const c=screen.getContext('2d',{alpha:false});
 const tr=(zh,en)=>lang?en:zh;
 const minted=equipped?.[state.hero];
 const signature=Number.isSafeInteger(minted?.id)?'   ·   #'+String(minted.id).padStart(5,'0'):'';
 const title=tr('希望镇  ·  弹金酒馆','HOPE TOWN   ✦   COINBOUND TAVERN');
 const bg=c.createLinearGradient(0,0,0,1120);bg.addColorStop(0,'#3d1d0b');bg.addColorStop(.25,'#150907');bg.addColorStop(1,'#32190c');
 function text(s,y,size,color){
  c.font='bold '+size+'px Georgia, KaiTi, serif';c.fillStyle=color;c.fillText(s,360,y);
 }
 function draw(dt,intro){
  art.draw(state,intro?record.inputs[0]:null,lang,dt);
  c.fillStyle=bg;c.fillRect(0,0,720,1120);c.drawImage(board,0,110);
  c.textAlign='center';c.textBaseline='middle';
  text(title,39,lang?30:40,'#ffda83');
  text(state.puzzle?(brand?brand+'    ✦    ':'')+tr('一弹残局','One-shot puzzle'):rooms[state.wave][lang]+'     ✦     '+tr('第 '+(state.wave+1)+' 桌','TABLE '+(state.wave+1))+signature,82,24,'#fff3cd');
  const hits=intro?0:state.combo;
  text(hits?tr(hits+' 连击     +'+(state.gold-record.before.gold)+' 金',hits+' HITS     +'+(state.gold-record.before.gold)+' GOLD'):tr('瞄准 · 出剑','AIM  ·  STRIKE'),1050,37,'#ffe689');
  text(tr('同桌挑战    ','CHALLENGE    ')+tag,1091,23,'#f2c893');
 }
 draw(0,true);
 const stream=screen.captureStream(30);
 let tap,recorder,raf,job;
 try{
  if(audio.ctx&&audio.master&&!audio.muted){
   tap=audio.ctx.createMediaStreamDestination();audio.master.connect(tap);
   stream.addTrack(tap.stream.getAudioTracks()[0]);
  }
  const types=tap?['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm']:['video/mp4;codecs=avc1.42E01F','video/mp4;codecs=avc1','video/webm'];
  const mimeType=types.find(s=>MediaRecorder.isTypeSupported(s));
  recorder=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:4400000});
  const chunks=[];
  return await new Promise((resolve,reject)=>{
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   recorder.onstop=()=>chunks.length?resolve(new Blob(chunks,{type:recorder.mimeType})):reject(Error('empty clip'));
   recorder.onerror=()=>reject(Error('encoder error'));
   job=()=>reject(Error('cancelled'));signal.addEventListener('abort',job,{once:true});
   recorder.start();
   let prev=performance.now(),elapsed=0,tail=0,tick=0,action=0,remainder=0;
   function animate(now){
    try{
     const dt=Math.min(.06,Math.max(0,(now-prev)*.001));prev=now;elapsed+=dt;
     const intro=elapsed<.84;
     if(!intro&&tick<record.step&&!art.stop){
      remainder+=dt*.78;
      while(remainder>=DT&&tick<record.step){
       while(record.inputs[action]?.t===tick){
        const {x,y}=record.inputs[action++];state.fire(x,y);
       }
       state.tick();tick++;remainder-=DT;
       if(art.stop){remainder=0;break}
      }
     }
     if(tick===record.step){
      if(state.combo!==record.combo||state.gold!==record.before.gold+record.earned)throw Error('replay mismatch');
      tail+=dt;
     }
     draw(dt,intro);
     if(tail>=1.3)recorder.stop();else raf=requestAnimationFrame(animate);
    }catch(e){reject(e)}
   }
   raf=requestAnimationFrame(animate);
  });
 }finally{
  cancelAnimationFrame(raf);
  if(job)signal.removeEventListener('abort',job);
  if(recorder?.state==='recording')recorder.stop();
  if(tap)audio.master.disconnect(tap);
  for(const t of stream.getTracks())t.stop();
 }
}
