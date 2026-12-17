import {newRoom,view,command,tick,randomSeed} from './rules.js?v=20261217a';

const pause=ms=>new Promise(r=>setTimeout(r,ms));
const save=(name,data)=>sessionStorage.setItem('ht-valley2-'+name,JSON.stringify(data));
const read=name=>JSON.parse(sessionStorage.getItem('ht-valley2-'+name)||'null');
const ids=['link','host','sealed'];
export function forget(){for(const key of ids)sessionStorage.removeItem('ht-valley2-'+key)}
export const saved=()=>read('link');
export function newCode(){return 'T'+String(10000+randomSeed()%90000)}
async function post(data){
  const res=await fetch('arena-api',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data),signal:AbortSignal.timeout(23000)});
  const packet=await res.json();
  if(packet.error)throw Error(packet.error);
  if(!packet.state)throw Error('network');
  return packet;
}
// A single tab hosts direct games. A sealed guest roster stays on the guest until blue locks.
export class Link{
  constructor(receive,status){
    this.receive=receive;this.status=status;this.v=-1;this.closed=false;
  }
  accept(p){
    if(this.closed)return;
    this.last=Date.now();this.status('');
    if(p.state.version<=this.v)return;
    this.v=p.state.version;
    this.receive(p.state,p.now-Date.now());
  }
  async open(request){
    const fresh=request.type!=='resume';
    let info=fresh?null:read('link');
    if(fresh&&request.code?.startsWith('T')){
      info={code:request.code,side:request.type==='create'?'B':'R',key:Array.from({length:4},randomSeed).join('-')};
      if(info.side==='B') save('host',{room:newRoom(request.cfg),guest:null});
    }
    if(info?.code.startsWith('T')){
      this.info=info;this.direct();return;
    }
    const p=await post(fresh?request:{...info,type:'sync'});
    if(this.closed)return;
    if(fresh)info={code:p.code,side:p.side,key:p.key};
    save('link',info);this.info=info;this.accept(p);this.poll();
  }
  async poll(){
    while(!this.closed){
      try{this.accept(await post({...this.info,type:'sync',version:this.v}))}
      catch(e){
        if(this.closed)return;
        if(e.message==='missing'){this.close();this.status('missing');break}
        this.status('offline');await pause(1100);
      }
    }
  }
  direct(){
    const {code,side,key}=this.info;
    this.bc=new BroadcastChannel('ht-valley2-'+code);
    this.last=Date.now();
    if(side==='B'){
      this.host=read('host');
      const h=this.host;
      if(!h)throw Error('missing');
      save('link',this.info);
      this.publish=()=>{
        save('host',h);
        this.accept({state:structuredClone(view(h.room,'B')),now:Date.now()});
        if(h.guest)this.bc.postMessage({to:h.guest,now:Date.now(),state:view(h.room,'R')});
      };
      this.bc.onmessage=({data:m})=>{
        if(!m.from)return;
        if(!h.guest&&m.ping){
          h.guest=m.from;h.room.seated=true;h.room.version++;
        }
        if(m.from!==h.guest){this.bc.postMessage({to:m.from,error:'full'});return}
        if(m.action){
          try{command(h.room,'R',m.action)}
          catch(e){this.bc.postMessage({to:m.from,error:e.message})}
        }
        if(m.ping&&m.v===h.room.version)this.bc.postMessage({to:h.guest,pong:true});
        else this.publish();
      };
      this.publish();
      this.interval=setInterval(()=>{if(tick(h.room,Date.now()))this.publish()},250);
    }else{
      this.bc.onmessage=({data:p})=>{
        if(p.to!==key)return;
        this.last=Date.now();
        if(p.error){this.status(p.error);return}
        if(p.pong){this.status('');return}
        save('link',this.info);this.current=p.state;
        this.accept(p);this.flush();
      };
      const ping=()=>{
        this.bc.postMessage({from:key,ping:true,v:this.v});
        if(Date.now()-this.last>4200)this.status(this.v<0?'missing':'offline');
        this.flush();
      };
      ping();this.interval=setInterval(ping,1150);
    }
  }
  flush(){
    const c=read('sealed'),s=this.current;
    if(!c||!s)return;
    if(c.match!==s.match||s.ready.R)sessionStorage.removeItem('ht-valley2-sealed');
    else if(s.ready.B)this.bc.postMessage({from:this.info.key,action:c});
  }
  async send(c){
    if(!this.bc){this.accept(await post({...this.info,...c}));return}
    if(this.host){command(this.host.room,'B',c);this.publish();return}
    if(c.type==='ready'){save('sealed',c);this.flush();return}
    this.bc.postMessage({from:this.info.key,action:c});
  }
  close(){this.closed=true;clearInterval(this.interval);this.bc?.close()}
}
export const sealed=()=>read('sealed');
