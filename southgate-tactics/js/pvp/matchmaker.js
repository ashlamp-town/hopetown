import {rotation} from '../data/pvpMaps.js?v=20261223s';
import {
  check,
  createRankedGame,
  finish,
  normalizeAccount,
  other,
  randomSeed,
  step,
  tickMatch,
  validateTeam,
  viewMatch
} from './rules.js?v=20261230a';

const QUEUE_STALE_MS=45000;
const MATCHED_TICKET_TTL_MS=60000;
const MATCH_IDLE_TTL_MS=2*3600000;
const MAX_MATCHES=512;

function defaultToken(){
  const buf=new Uint32Array(4);
  crypto.getRandomValues(buf);
  return [...buf].map(n=>n.toString(16).padStart(8,'0')).join('');
}

/**
 * Pure in-memory 2-account Ranked 10v10 matchmaker.
 * - Strictly pairs two DIFFERENT accounts (an account can never match itself).
 * - Immediately starts an authoritative 10v10 real-NFT battle on match (no room codes or second lock step).
 * - Designed so Hope Town's `ashlamp-server` can mount it directly and supply server-verified NFT snapshots.
 */
export class RankedMatchmaker{
  constructor(opts={}){
    this.tokenFn=opts.tokenFn||defaultToken;
    this.seedFn=opts.seedFn||randomSeed;
    this.pickMapFn=opts.pickMapFn||null;
    this.pickFirstFn=opts.pickFirstFn||null;
    this.onStart=opts.onStart;
    this.onFinish=opts.onFinish;
    this.refreshTeamFn=opts.refreshTeamFn||null;
    this.queue=[];
    this.matches=new Map();
    this.activeByAccount=new Map();
    this.matchedTickets=new Map();
    this.matchCounter=0;
  }

  _clearIfFinished(record){
    if(!record?.game?.winner||record.closed)return;
    record.closed=true;
    record.closedAt=record.seen;
    if(this.onFinish){
      try{record.game.score=this.onFinish(record);}
      catch(err){record.game.score={error:true};console.error('ranked settlement failed',record.matchId,err);}
    }
    for(const side of ['B','R']){
      const acct=record.accounts[side];
      if(this.activeByAccount.get(acct)===record.matchId){
        this.activeByAccount.delete(acct);
      }
    }
  }

  _notifyMatch(record){
    for(const fn of [...record.wait])fn();
  }

  _notifyQueue(entry,payload){
    for(const fn of [...entry.wait])fn(payload);
    entry.wait.clear();
  }

  _removeAccountFromQueue(account,reason='replaced'){
    for(let i=this.queue.length-1;i>=0;i--){
      if(this.queue[i].account===account){
        const [old]=this.queue.splice(i,1);
        this._notifyQueue(old,{status:reason});
      }
    }
  }

  stats(){
    let activeMatches=0;
    for(const record of this.matches.values()){
      if(!record.game.winner)activeMatches++;
    }
    return {queued:this.queue.length,activeMatches};
  }

  /**
   * Enter the 10v10 Ranked queue.
   * If a DIFFERENT account is already waiting, pairs them immediately and starts the match.
   */
  enqueue({account,team},now=Date.now()){
    this.prune(now);
    const acct=normalizeAccount(account);
    check(!!acct,'account');

    const activeId=this.activeByAccount.get(acct);
    if(activeId){
      const active=this.matches.get(activeId);
      if(active&&!active.game.winner)throw new Error('in_match');
      this.activeByAccount.delete(acct);
    }

    let cleanTeam=validateTeam(team);
    this._removeAccountFromQueue(acct,'replaced');

    let oppIdx=this.queue.findIndex(entry=>entry.account!==acct);
    if(oppIdx>=0&&typeof this.refreshTeamFn==='function'){
      // A09: refresh the joining side first; its own failure is reported to it.
      cleanTeam=validateTeam(this.refreshTeamFn(acct,cleanTeam,now));
      // A09: a waiting opponent that became invalid (unstaked, hungry, locked) is
      // removed from the queue; the joining side is not failed because of it.
      while(oppIdx>=0){
        const waiting=this.queue[oppIdx];
        try{
          waiting.team=validateTeam(this.refreshTeamFn(waiting.account,waiting.team,now));
          break;
        }catch(err){
          this.queue.splice(oppIdx,1);
          this._notifyQueue(waiting,{status:'expired',now,reason:String(err&&(err.errorCode||err.message)||'invalid')});
          oppIdx=this.queue.findIndex(entry=>entry.account!==acct);
        }
      }
    }
    if(oppIdx>=0){
      check(this.matches.size<MAX_MATCHES,'full');
      const opp=this.queue[oppIdx];
      const idx=this.matchCounter++;
      const mapId=this.pickMapFn?this.pickMapFn(idx):rotation[idx%rotation.length];
      const first=this.pickFirstFn?this.pickFirstFn(idx):(idx%2===0?'B':'R');
      const matchId='M'+this.tokenFn().slice(0,12);
      const keyB=this.tokenFn();
      const keyR=this.tokenFn();
      const game=createRankedGame({
        mapId,
        accounts:{B:opp.account,R:acct},
        teams:{B:opp.team,R:cleanTeam},
        now,
        first
      });
      const record={
        matchId,
        cfg:game.cfg,
        accounts:game.accounts,
        keys:{B:keyB,R:keyR},
        game,
        contact:{B:now,R:now},
        version:1,
        seen:now,
        wait:new Set()
      };
      try{ this.onStart?.(record,now); }
      catch(e){
        this.queue.splice(oppIdx,1);
        this._notifyQueue(opp,{status:'expired',now});
        throw e;
      }
      this.queue.splice(oppIdx,1);
      this.matches.set(matchId,record);
      this.activeByAccount.set(opp.account,matchId);
      this.activeByAccount.set(acct,matchId);

      const oppPacket={
        status:'matched',
        matchId,
        side:'B',
        key:keyB,
        now,
        state:viewMatch(record,'B')
      };
      if(opp.wait.size>0){
        this._notifyQueue(opp,oppPacket);
      }else{
        this.matchedTickets.set(opp.ticket,{matchId,side:'B',key:keyB,matchedAt:now});
      }

      return {
        status:'matched',
        matchId,
        side:'R',
        key:keyR,
        now,
        state:viewMatch(record,'R')
      };
    }

    const ticket='Q'+this.tokenFn().slice(0,16);
    this.queue.push({
      ticket,
      account:acct,
      team:cleanTeam,
      queuedAt:now,
      seen:now,
      wait:new Set()
    });
    return {
      status:'queued',
      ticket,
      queuedAt:now,
      queueSize:this.queue.length,
      now
    };
  }

  /** Inspect or refresh a queued ticket; returns immediately if already matched. */
  checkQueue(ticket,now=Date.now()){
    this.prune(now);
    check(typeof ticket==='string'&&ticket.length>0,'missing');
    const matched=this.matchedTickets.get(ticket);
    if(matched){
      this.matchedTickets.delete(ticket);
      const record=this.matches.get(matched.matchId);
      check(!!record,'missing');
      record.seen=now;
      if(tickMatch(record,now)){
        if(record.game.winner)record.seen=now;
        this._clearIfFinished(record);
        this._notifyMatch(record);
      }
      if(!record.game.winner)record.contact[matched.side]=now;
      return {
        status:'matched',
        matchId:record.matchId,
        side:matched.side,
        key:matched.key,
        now,
        state:viewMatch(record,matched.side)
      };
    }
    const entry=this.queue.find(e=>e.ticket===ticket);
    check(!!entry,'missing');
    entry.seen=now;
    return {status:'queued',entry,queueSize:this.queue.length,now};
  }

  cancelQueue(ticket,now=Date.now()){
    check(typeof ticket==='string'&&ticket.length>0,'missing');
    const matched=this.matchedTickets.get(ticket);
    if(matched){
      this.matchedTickets.delete(ticket);
      const record=this.matches.get(matched.matchId);
      if(record){
        return {
          status:'matched',
          matchId:record.matchId,
          side:matched.side,
          key:matched.key,
          now,
          state:viewMatch(record,matched.side)
        };
      }
    }
    const idx=this.queue.findIndex(e=>e.ticket===ticket);
    if(idx>=0){
      const [entry]=this.queue.splice(idx,1);
      this._notifyQueue(entry,{status:'cancelled',now});
    }
    return {status:'cancelled',now};
  }

  getMatchForKey(matchId,key,now=Date.now()){
    const record=this.matches.get(matchId);
    check(!!record,'missing');
    const side=key&&key===record.keys.B?'B':key&&key===record.keys.R?'R':null;
    check(!!side,'missing');
    record.seen=now;
    if(tickMatch(record,now)){
      this._clearIfFinished(record);
      this._notifyMatch(record);
    }
    if(!record.game.winner)record.contact[side]=now;
    return {record,side};
  }

  move(matchId,key,payload,now=Date.now()){
    const {record,side}=this.getMatchForKey(matchId,key,now);
    check(payload.version===record.version,'stale');
    step(record.game,side,payload,now,payload.target?this.seedFn():0);
    record.version++;
    this._clearIfFinished(record);
    this._notifyMatch(record);
    return {now,state:viewMatch(record,side)};
  }

  resign(matchId,key,now=Date.now()){
    const {record,side}=this.getMatchForKey(matchId,key,now);
    check(!record.game.winner,'stale');
    finish(record.game,other(side),'resign');
    record.version++;
    this._clearIfFinished(record);
    this._notifyMatch(record);
    return {now,state:viewMatch(record,side)};
  }

  prune(now=Date.now()){
    for(let i=this.queue.length-1;i>=0;i--){
      if(now-this.queue[i].seen>QUEUE_STALE_MS){
        const [stale]=this.queue.splice(i,1);
        this._notifyQueue(stale,{status:'expired',now});
      }
    }
    for(const [ticket,info] of this.matchedTickets){
      if(now-info.matchedAt>MATCHED_TICKET_TTL_MS){
        this.matchedTickets.delete(ticket);
      }
    }
    for(const [matchId,record] of this.matches){
      if(record.closed){
        if(now-record.closedAt>5*60000)this.matches.delete(matchId);
        continue;
      }
      if(now-record.seen>MATCH_IDLE_TTL_MS && !record.game.expiresAt){
        this.matches.delete(matchId);
        for(const side of ['B','R']){
          if(this.activeByAccount.get(record.accounts[side])===matchId){
            this.activeByAccount.delete(record.accounts[side]);
          }
        }
        continue;
      }
      if(tickMatch(record,now)){
        if(record.game.winner)record.seen=now;
        this._clearIfFinished(record);
        this._notifyMatch(record);
      }
    }
  }
}
