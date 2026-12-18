import {execFile} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {networkInterfaces} from 'node:os';
import {fileURLToPath} from 'node:url';
import {check,viewMatch} from './js/pvp/rules.js';
import {RankedMatchmaker} from './js/pvp/matchmaker.js';

const MAX_BODY_BYTES=65536;
const POLL_MS=14000;
const KNOWN_ERRORS=new Set([
  'full','missing','turn','stale','account','in_match',
  'squad_size','slot','duplicate_nft','nft','nft_id','nft_class','nft_downed','weapon','map'
]);
const mime={
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8',
  '.webp':'image/webp',
  '.png':'image/png',
  '.ogg':'audio/ogg',
  '.mp3':'audio/mpeg',
  '.wav':'audio/wav',
  '.jpg':'image/jpeg',
  '.svg':'image/svg+xml'
};

function send(res,obj,status=200){
  if(!res.destroyed&&!res.writableEnded){
    res.writeHead(status,{'Content-Type':'application/json'});
    res.end(JSON.stringify(obj));
  }
}

function pollMatch(record,side,res){
  const done=()=>{
    record.wait.delete(done);
    clearTimeout(timer);
    if(!res.destroyed)send(res,{now:Date.now(),state:viewMatch(record,side)});
  };
  const timer=setTimeout(done,POLL_MS);
  res.once('close',done);
  record.wait.add(done);
}

function pollQueueEntry(mm,entry,res){
  const done=payload=>{
    entry.wait.delete(done);
    clearTimeout(timer);
    if(res.destroyed)return;
    if(payload)return send(res,payload);
    entry.seen=Date.now();
    send(res,{status:'queued',ticket:entry.ticket,queueSize:mm.queue.length,now:Date.now()});
  };
  const timer=setTimeout(()=>done(null),POLL_MS);
  res.once('close',()=>{
    entry.wait.delete(done);
    clearTimeout(timer);
  });
  entry.wait.add(done);
}

/**
 * Create the Hope Town Tactics + Ranked 10v10 Matchmaking HTTP server.
 *
 * Production integration note for `ashlamp-server`:
 * Pass `{ resolveTeam: async ({ account, team, authHeader }) => authoritativeTeam }`
 * to verify the Bearer session via `server/src/auth.js` and load the account's real
 * staked NFTs, stats, and small backpacks from the database instead of trusting client JSON.
 */
export function createArenaServer(opts={}){
  const mm=opts.matchmaker||new RankedMatchmaker({
    tokenFn:()=>randomBytes(24).toString('hex')
  });
  const resolveTeam=opts.resolveTeam||(({account,team})=>({account,team}));

  async function api(req,res){
    const ct=String(req.headers['content-type']||'').split(';')[0].trim().toLowerCase();
    check(req.method==='POST'&&ct==='application/json');
    if(req.headers.origin){
      const okOrigin=req.headers.origin==='http://'+req.headers.host||req.headers.origin==='https://'+req.headers.host;
      check(okOrigin);
    }
    let raw='';
    for await(const chunk of req){
      raw+=chunk;
      check(Buffer.byteLength(raw,'utf8')<=MAX_BODY_BYTES);
    }
    const a=JSON.parse(raw);
    const now=Date.now();

    if(a.type==='stats'){
      mm.prune(now);
      return send(res,{now,...mm.stats()});
    }
    if(a.type==='queue'){
      const resolved=await resolveTeam({
        account:a.account,
        team:a.team,
        authHeader:req.headers.authorization||null
      });
      const result=mm.enqueue({account:resolved.account,team:resolved.team},Date.now());
      return send(res,result);
    }
    if(a.type==='poll_queue'){
      const result=mm.checkQueue(a.ticket,now);
      if(result.status==='matched')return send(res,result);
      return pollQueueEntry(mm,result.entry,res);
    }
    if(a.type==='cancel_queue'){
      return send(res,mm.cancelQueue(a.ticket,now));
    }
    if(a.type==='sync'){
      const {record,side}=mm.getMatchForKey(a.matchId,a.key,now);
      if(a.version===record.version)return pollMatch(record,side,res);
      return send(res,{now,state:viewMatch(record,side)});
    }
    if(a.type==='move'){
      return send(res,mm.move(a.matchId,a.key,a,now));
    }
    if(a.type==='resign'){
      return send(res,mm.resign(a.matchId,a.key,now));
    }
    check(false);
  }

  const timer=setInterval(()=>mm.prune(Date.now()),250);
  timer.unref();

  const server=createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    try{
      const url=new URL(req.url,'http://localhost');
      if(url.pathname==='/arena-api')return await api(req,res);
      const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
      if(!['GET','HEAD'].includes(req.method)||
         !(/^(index|arena)\.html$|^(js|lib|css|assets)\/[a-zA-Z0-9_./-]+$/.test(file))||
         file.includes('..')||!mime[extname(file)]){
        return send(res,{},404);
      }
      const data=await readFile(new URL(file,import.meta.url));
      res.writeHead(200,{'Content-Type':mime[extname(file)],'Content-Length':data.length});
      res.end(data);
    }catch(e){
      if(e.code==='ENOENT')return send(res,{},404);
      const msg=KNOWN_ERRORS.has(e.message)?e.message:'invalid';
      send(res,{error:msg},400);
    }
  });
  server.on('close',()=>clearInterval(timer));
  return {server,matchmaker:mm};
}

const isMain=process.argv[1]&&fileURLToPath(import.meta.url)===process.argv[1];
if(isMain){
  const port=Number(process.argv[2]||8799);
  const lan=process.argv.includes('--lan');
  const {server}=createArenaServer();
  server.on('error',e=>{console.error(e.message);process.exitCode=1});
  server.listen(port,lan?'0.0.0.0':'127.0.0.1',()=>{
    if(process.argv.includes('--open')&&process.platform==='win32'){
      execFile('powershell.exe',['-NoProfile','-Command','Start-Process http://127.0.0.1:'+port+'/'],{windowsHide:true});
    }
    console.log('Hope Town Ranked 10v10  http://127.0.0.1:'+port+'/');
    if(lan)for(const list of Object.values(networkInterfaces()))for(const ip of list)
      if(!ip.internal&&ip.family==='IPv4')console.log('LAN  http://'+ip.address+':'+port+'/');
    console.log('Ctrl+C to stop.');
  });
}
