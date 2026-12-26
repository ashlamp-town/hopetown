import {normalizeAccount} from './rules.js?v=arena6';

const MATCH_STORAGE_KEY='ht-ranked-10v10-match';
const AUTHORITY_SESSION_KEY='ashlamp-authority-session-v1';
const TOWN_SAVE_KEY='ashlamp-town-save-v1';
/** Live authority server that hosts POST /arena-api (GitHub Pages cannot). */
const AUTHORITY_BASE='https://64.177.59.226.sslip.io';
const pause=ms=>new Promise(r=>setTimeout(r,ms));

/**
 * Resolve the ranked matchmaking endpoint.
 * - Same-origin relative `arena-api` when the page is served by ashlamp-server
 *   or the standalone tactics server (localhost / sslip authority host).
 * - Absolute authority URL when the static game is on hopetown.win / GitHub Pages,
 *   because those hosts cannot serve /arena-api (Cloudflare only proxies /hopetown/* files).
 * - Optional override: window.__HOPE_TOWN_ARENA_API__
 */
export function arenaApiUrl(){
  try{
    if(typeof window!=='undefined'&&typeof window.__HOPE_TOWN_ARENA_API__==='string'&&window.__HOPE_TOWN_ARENA_API__){
      return window.__HOPE_TOWN_ARENA_API__;
    }
  }catch{}
  try{
    const host=String(location.hostname||'');
    if(host==='hopetown.win'||host.endsWith('.hopetown.win')||host==='ashlamp-town.github.io'){
      return AUTHORITY_BASE+'/arena-api';
    }
    // Authority host itself, or local standalone / proxied server.
    if(host==='64.177.59.226.sslip.io'||host==='127.0.0.1'||host==='localhost'){
      return 'arena-api';
    }
  }catch{}
  return 'arena-api';
}

export function saveMatch(info){
  try{sessionStorage.setItem(MATCH_STORAGE_KEY,JSON.stringify(info))}catch{}
}
export function savedMatch(){
  try{return JSON.parse(sessionStorage.getItem(MATCH_STORAGE_KEY)||'null')}catch{return null}
}
export function forgetMatch(){
  try{sessionStorage.removeItem(MATCH_STORAGE_KEY)}catch{}
}

/**
 * Read the signed-in Hope Town account address (and optional Bearer token)
 * from the main game's authority session or saved game state.
 * Tactics never connects a wallet directly.
 */
export function readAccountSession(){
  try{
    const raw=localStorage.getItem(AUTHORITY_SESSION_KEY);
    if(raw){
      const row=JSON.parse(raw);
      const addr=normalizeAccount(row?.address);
      const expired=typeof row?.expiresAt==='number'&&row.expiresAt<=Date.now();
      if(addr&&!expired){
        return {address:addr,token:typeof row.token==='string'&&row.token?row.token:null};
      }
    }
  }catch{}
  try{
    const raw=localStorage.getItem(TOWN_SAVE_KEY);
    if(raw){
      const save=JSON.parse(raw);
      const addr=normalizeAccount(save?.address||save?.wallet||save?.account);
      if(addr)return {address:addr,token:null};
    }
  }catch{}
  return null;
}

async function post(data,authToken=null){
  const headers={'Content-Type':'application/json'};
  if(authToken)headers.Authorization='Bearer '+authToken;
  const res=await fetch(arenaApiUrl(),{
    method:'POST',
    headers,
    body:JSON.stringify(data),
    signal:AbortSignal.timeout(23000)
  });
  const packet=await res.json();
  if(packet.error)throw new Error(packet.error);
  return packet;
}

export const fetchLocks=token=>post({type:'locks'},token);
export async function fetchArenaStats(){
  try{
    return await post({type:'stats'});
  }catch{
    return null;
  }
}

export class RankedLink{
  constructor(receive,status){
    this.receive=receive;
    this.status=status;
    this.v=-1;
    this.closed=false;
    this.ticket=null;
    this.info=null;
    this.authToken=null;
  }

  accept(packet){
    if(this.closed||!packet?.state)return;
    this.status('');
    if(packet.state.version<=this.v)return;
    this.v=packet.state.version;
    this.receive(packet.state,packet.now-Date.now());
  }

  async queue({account,team,authToken,onQueued,onMatched}){
    this.authToken=authToken||null;
    this._account=account;
    this._onMatched=onMatched;
    const first=await post({type:'queue',account,team},this.authToken);
    if(this.closed)return;
    if(first.status==='matched'){
      this._enterMatch(first,account,onMatched);
      return;
    }
    this.ticket=first.ticket;
    onQueued?.(first);
    this._pollQueue(account,onQueued,onMatched);
  }

  async _pollQueue(account,onQueued,onMatched){
    while(!this.closed&&this.ticket){
      try{
        const p=await post({type:'poll_queue',ticket:this.ticket},this.authToken);
        if(this.closed)return;
        this.status('');
        if(p.status==='matched'){
          this.ticket=null;
          this._enterMatch(p,account,onMatched);
          return;
        }
        if(p.status==='cancelled'||p.status==='replaced'||p.status==='expired'){
          this.ticket=null;
          onQueued?.(p);
          return;
        }
        onQueued?.(p);
      }catch(e){
        if(this.closed)return;
        if(e.message==='missing'){
          this.ticket=null;
          onQueued?.({status:'expired'});
          return;
        }
        this.status('offline');
        await pause(1100);
      }
    }
  }

  async cancelQueue(){
    const t=this.ticket;
    this.ticket=null;
    if(!t)return true;
    try{
      const p=await post({type:'cancel_queue',ticket:t},this.authToken);
      if(p.status==='matched'&&!this.closed){
        this._enterMatch(p,this._account,this._onMatched);
        return false;
      }
    }catch{}
    return true;
  }

  _enterMatch(packet,account,onMatched){
    const info={matchId:packet.matchId,side:packet.side,key:packet.key,account:account||packet.state?.accounts?.[packet.side]||null};
    saveMatch(info);
    this.info=info;
    onMatched?.(packet);
    this.accept(packet);
    this._pollMatch();
  }

  async resume(authToken=null){
    this.authToken=authToken||null;
    const info=savedMatch();
    if(!info?.matchId||!info?.key)throw new Error('missing');
    const p=await post({type:'sync',matchId:info.matchId,key:info.key,version:-1},this.authToken);
    if(this.closed)return;
    this.info=info;
    this.accept(p);
    this._pollMatch();
  }

  async _pollMatch(){
    while(!this.closed&&this.info){
      try{
        const p=await post({type:'sync',matchId:this.info.matchId,key:this.info.key,version:this.v},this.authToken);
        this.accept(p);
        if(p.state?.game?.winner){
          forgetMatch();
          break;
        }
      }catch(e){
        if(this.closed)return;
        if(e.message==='missing'){
          forgetMatch();
          this.close();
          this.status('missing');
          break;
        }
        this.status('offline');
        await pause(1100);
      }
    }
  }

  async send(action){
    if(!this.info)throw new Error('missing');
    const p=await post({...action,matchId:this.info.matchId,key:this.info.key},this.authToken);
    this.accept(p);
    if(p.state?.game?.winner)forgetMatch();
    return p;
  }

  close(){
    this.closed=true;
    this.ticket=null;
  }
}
