import { thresholds,bestStage,weatherNames } from './legion-rules.js';
import { victorySixths } from '../lib/merit.js';

const heroTypes=['sword','cavalier','armor','fighter','archer','thief','priest'];
const names=['剑士','骑士','重甲兵','战士','弓箭手','盗贼','牧师'];
const zones=['石门外道','山口乱林','石门主关','官道哨卡','营外断墙'];
const regions=['Stonegate Trail','Pine Pass','Stonegate','Road Checkpoint','Ruined Wall'];
const esc=s=>String(s).replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';');
const fmt=n=>Number((n/6).toFixed(2)).toString();
export function orderError(err,zh){
  const dict={
    batch_limit:['每批最多 500 人，请先保留一部分英雄。','Up to 500 per batch. Reserve some heroes first.'],
    new_day:['已跨日，请重新打开派遣。','New day. Refresh orders.'],
    south_spent:['队伍中有英雄今日已出征，请重新编队。','Some heroes already deployed today.'],
    south_wounded:['有英雄仍在负伤，请先到教堂治疗。','Heal your wounded heroes at the church.'],
    expedition_empty:['今日远征令已用完。','No expedition orders remaining.'],
    south_level:['等级或通关记录有变，请重新检查。','Check levels and campaign clears.'],
    policy_changed:['军令已更新，请刷新后确认。','Rules changed. Refresh before confirming.'],
    south_changed:['派遣消耗已调整，请刷新后重新确认。','Dispatch cost changed. Please refresh.'],
    south_weapon:['装备或耐久有变，请重新检查。','Check your weapon and durability.'],
    hungry:['有英雄饥饿，请先到食堂。','Feed hungry heroes first.'],
    login:['请使用出征账号重新登录。','Sign back in to the original account.'],
    save:['存档写入失败，请刷新后重试。','Save failed. Reload before retrying.'],
    rate_limited:['请求频繁，请稍候再试。','Please wait before trying again.']
  };
  return (dict[err?.message || err]||['未能确认战报，请刷新核对后再试。','Order unconfirmed. Check the latest report.'])[zh?0:1];
}
let serial=0;
export function askOrders(dispatch){
  return new Promise((resolve,reject)=>{
    const seq=++serial;
    if(window.parent===window)return reject(Error('login'));
    const done=()=>{clearTimeout(timer);window.removeEventListener('message',read);};
    const timer=setTimeout(()=>{done();reject(Error('network'));},18000);
    function read(e){
      const m=e.data;
      if(e.origin!==location.origin||e.source!==window.parent||m?.type!=='south-orders-reply'||m.seq!==seq)return;
      done();
      if(m.error)reject(Error(m.error));else resolve(m.result);
    }
    window.addEventListener('message',read);
    window.parent.postMessage({type:'south-orders',seq,dispatch},location.origin);
  });
}

export function createLegion({lang,party,call=askOrders,changed=()=>{},art=key=>'../assets/map/units/'+key+'.webp',demo=false}){
  const modal=document.createElement('dialog');
  modal.id='legion';
  document.body.append(modal);
  const zh=()=>lang()==='zh',L=(cn,en)=>zh()?cn:en;
  const $=s=>modal.querySelector(s);
  let state,storageKey,locked=new Set(),busy=false,filter='',tab='all',review=false,pending;
  const weather=()=>weatherNames[state.weather]||weatherNames[0];
  const troops=partyList=>partyList.slice(0,13).map((u,i)=>{
    const type=heroTypes.includes(u.classKey)?u.classKey:'sword';
    return '<span class="marcher" style="--i:'+i+'"><img alt="" src="'+art(type+'-0')+'"><img alt="" src="'+art(type+'-1')+'"></span>';
  }).join('');
  function plan(){
    const used=new Set(state.used);
    return party().map(u=>{
      const id=String(u.tokenId);
      const stage=(state.thresholds||thresholds).reduce((n,min,i)=>u.level>=min&&state.cleared.includes(i+1)?i+1:n,0),wear=state.wear[stage-1]||0;
      const reason=used.has(id)?L('今日已出征','Deployed'):u.hp<=1||state.wounds?.[id]?L('待治疗','Wounded'):
        u.hungry?L('饥饿','Hungry'):!u.weaponId?L('请装备','Equip'):
        stage&&!(u.weaponUses>=wear)?L('耐久不足','Repair'):
        !stage?(u.level<(state.thresholds||thresholds)[0]?L('等级不足','Low level'):L('需先手动通关','Clear manually')):'';
      return {...u,id,stage,wear,reason,hold:locked.has(id),go:!reason&&!locked.has(id)};
    });
  }
  function remember(){try{localStorage.setItem(storageKey,JSON.stringify([...locked]));}catch{}}
  function banner(title,sub){
    return '<header class="lg-head"><div><small>'+esc(sub)+'</small><h2>'+esc(title)+'</h2></div><button data-a="close" aria-label="'+L('关闭','Close')+'">×</button></header>';
  }
  function open(){
    if(!modal.open)modal.showModal();
    document.body.classList.add('orders-open');
  }
  function close(){
    if(busy)return;
    const done=pending;
    pending=null;
    modal.close();
    document.body.classList.remove('orders-open');
    done?.(false);
  }
  modal.oncancel=e=>{e.preventDefault();close();};
  function summary(planRows){
    const rows=planRows.filter(u=>u.go),groups=zones.map((name,i)=>{
      const units=rows.filter(u=>u.stage===i+1);
      return {id:i+1,name:zh()?name:regions[i],n:units.length,points:units.length*(state.awards?.[i]||victorySixths(i+1,1))};
    });
    return {rows,groups,wear:rows.reduce((n,r)=>n+r.wear,0),total:groups.reduce((n,g)=>n+g.points,0)};
  }
  function draw(){
    const list=plan(),{rows,groups,total,wear}=summary(list);
    const hold=list.filter(u=>u.hold).length;
    const left=list.filter(u=>u.reason).length;
    modal.className='legion-wide';
    modal.innerHTML=banner(L('军团派遣','Legion dispatch'),(demo?L('百人推演 · 独立试玩','100 HEROES · PRACTICE'):L('希望镇  /  南门','HOPE TOWN  /  SOUTH GATE'))+'   ·   '+state.day)+
    '<div class="lg-orders"><section class="lg-left"><div class="lg-scene"><div class="lg-count"><b>'+rows.length+'</b> / '+list.length+' '+L('人出征','deploying')+'</div><div class="lg-rank">'+troops(rows)+'</div></div>'+
    '<p class="lg-caption">'+L('按最高免战关卡分配 · 每人耐久','Highest eligible stage · Uses per hero')+'</p>'+
    groups.map((g,i)=>'<div class="lg-route '+(g.n?'active':'')+'"><i>'+g.id+'</i><strong>'+g.name+'</strong><small>Lv.'+(state.thresholds||thresholds)[i]+(state.cleared.includes(g.id)?' · −'+state.wear[i]:L(' 未通',' Locked'))+'</small><span>'+g.n+L(' 人',' units')+'</span><b>+'+fmt(g.points)+'</b></div>').join('')+
    '<div class="lg-weather"><b>'+L('精锐远征','Elite')+'　'+L('令','Orders')+' '+state.tickets+'/'+(state.orders?.cap??3)+'</b><span>'+weather()[zh()?0:1]+' · '+weather()[zh()?2:3]+'</span></div>'+
    '<p class="lg-note">'+L('第六至九关只可亲征。北京时间零点补 '+(state.orders?.daily??1)+' 令，上限 '+(state.orders?.cap??3)+'。','Stages 6–9 are manual. +'+(state.orders?.daily??1)+' at midnight UTC+8, cap '+(state.orders?.cap??3)+'.')+'</p></section>'+
    '<section class="lg-right"><div class="lg-title"><b>'+L('保留主力','Reserve squad')+'　'+hold+'</b><button data-a="top">'+L('保留最强六人','Keep top 6')+'</button><button data-a="all">'+L('取消保留','Clear')+'</button></div>'+
    '<div class="lg-search"><input type="search" placeholder="'+L('查找编号或职业','Search ID or class')+'" value="'+esc(filter)+'"><select aria-label="'+L('筛选','Filter')+'">'+[['all',L('全部','All')],['ready',L('将出征','Ready')+' '+rows.length],['hold',L('保留','Held')+' '+hold],['skip',L('不符合','Unavailable')+' '+left]].map(([v,t])=>'<option value="'+v+'" '+(v===tab?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+
    '<div class="lg-scroll"></div></section></div>'+
    '<footer><div><strong>'+L('预计功勋','Merit')+'　+'+fmt(total)+'</strong><small>'+L('总耐久 −','Total uses −')+wear+L(' · 战后 1 HP · 治疗另付 ',' · 1 HP · Heal ')+rows.length*5+L(' 金币',' gold')+'</small></div><button class="lg-go" data-a="review" '+(!rows.length?'disabled':'')+'>'+L('一键派遣','Dispatch')+'　›</button></footer>';
    $('input').oninput=e=>{filter=e.target.value;roster();};
    $('select').onchange=e=>{tab=e.target.value;roster();};
    roster();
  }
  function roster(){
    $('.lg-scroll').innerHTML=plan().map(u=>{
      const type=heroTypes.indexOf(u.classKey),label=(zh()?names[type]:heroTypes[type])||u.classKey;
      if(!('#'+u.id+' '+label).toLowerCase().includes(filter.trim().toLowerCase()))return '';
      if(tab==='ready'&&!u.go||tab==='hold'&&!u.hold||tab==='skip'&&!u.reason)return '';
      return '<button class="lg-unit '+(u.hold?'held':'')+'" data-id="'+esc(u.id)+'" aria-pressed="'+u.hold+'"><img alt="" src="'+art((heroTypes[type]||'sword')+'-0')+'"><span><b>'+esc(label)+' #'+esc(u.id)+'</b><small>Lv.'+Number(u.level)+' · '+L('耐久 ','Uses ')+Number(u.weaponUses||0)+(u.go?' → '+(u.weaponUses-u.wear):'')+'</small></span><em>'+esc(u.reason||(u.hold?L('主力','Held'):L('第 ','Stage ')+u.stage+L(' 关','')))+'</em><i>'+(u.hold?'✓':'＋')+'</i></button>';
    }).join('')||'<p class="lg-note">'+L('没有符合条件的英雄','No matching heroes')+'</p>';
  }
  function card(title,desc,detail,action,button){
    modal.className='legion-small';
    modal.innerHTML=banner(title,L('南门军令','SOUTH GATE'))+'<section class="lg-review"><strong>'+esc(desc)+'</strong><p>'+esc(detail)+'</p></section><footer><button data-a="back">'+L('返回','Back')+'</button><button class="lg-go" data-a="'+action+'">'+button+'</button></footer>';
  }
  function failure(err){
    busy=false;review=false;
    card(L('军令未确认','Not confirmed'),orderError(err,zh()),L('已提交的派遣请先核对今日记录。','Check today’s roster before retrying.'),'refresh',L('重新核对','Refresh'));
  }
  function sync(out){
    if(!Array.isArray(out?.legion?.wear)||out.legion.wear.length!==5)throw Error('south_changed');
    state=out.legion;storageKey='south-reserve-v1:'+(out.owner||'local');
    try {locked=new Set(JSON.parse(localStorage.getItem(storageKey)||'[]'));}catch{locked=new Set();}
    changed(state);
  }
  async function show(){
    if(busy)return;
    open();tab='all';filter='';review=false;
    modal.className='legion-small';modal.innerHTML=banner(L('正在清点军团…','Loading roster…'),L('南门','South Gate'));
    try{sync(await call());if(modal.open)draw();}catch(e){failure(e);}
  }
  async function send(){
    if(!review||busy)return;
    if(review.rows.length>500)return failure(Error('batch_limit'));
    const {rows,groups,wear:reviewWear}=review;
    busy=true;modal.className='legion-small';
    const data=rows.map(u=>({tokenId:u.id,stage:u.stage,wear:u.wear,rowId:u.equippedRowId,uses:u.weaponUses}));
    modal.innerHTML='<section class="lg-scene lg-marching"><div class="lg-count">'+L('军团出城','Marching out')+'</div><div class="lg-rank">'+troops(rows)+'</div></section>';
    try{
      const [out]=await Promise.all([call({day:review.day,version:review.version,rows:data}),new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?50:2350))]);
      sync(out);
      busy=false;review=false;
      card(L('讨伐战报','After action'),rows.length+L(' 人归队　功勋 +',' returned · Merit +')+fmt(out.awarded6),groups.filter(g=>g.n).map(g=>g.name+' × '+g.n).join('  /  ')+L(' · 总耐久 −',' · Total uses −')+reviewWear+L('。全员剩 1 HP，未扣治疗费。','. 1 HP each. Healing not charged.'),'close',L('收下战报','Done'));
    }catch(e){failure(e);}
  }
  modal.onclick=e=>{
    const b=e.target.closest('button');if(!b||busy)return;
    const id=b.dataset.id,a=b.dataset.a;
    if(a==='close')return close();
    if(a==='yes'){const done=pending;pending=null;close();done?.(true);return;}
    if(a==='refresh')return show();
    if(a==='back'){if(pending||!review)return close();review=false;draw();return;}
    if(a==='send')return send();
    if(a==='review'){
      review={...summary(plan()),version:state.version,day:state.day};if(!review.rows.length)return draw();
      card(L('确认派遣','Confirm dispatch'),review.rows.length+L(' 人出征 · 功勋 +',' heroes · Merit +')+fmt(review.total),
        L('每人消耗一次南门机会。','One entry each. ')+review.groups.filter(g=>g.n).map(g=>L('第 '+g.id+' 关 '+g.n+' 人 × '+state.wear[g.id-1],'Stage '+g.id+' '+g.n+' × '+state.wear[g.id-1])).join(' / ')+L('，共消耗 ',' · Total uses ')+review.wear+L(' 点耐久。归队剩 1 HP。治疗另需 ',' · 1 HP. Healing costs ')+review.rows.length*5+L(' 金币，本次不扣。',' gold, not charged now.'),'send',L('确认出征','Confirm'));return;
    }
    const pos=$('.lg-scroll')?.scrollTop||0;
    if(id){if(locked.has(id))locked.delete(id);else locked.add(id);}
    else if(a==='top')locked=new Set(plan().filter(u=>!u.reason).sort((a,b)=>b.level-a.level||b.weaponUses-a.weaponUses).slice(0,6).map(u=>u.id));
    else if(a==='all')locked.clear();else return;
    remember();draw();$('.lg-scroll').scrollTop=pos;
  };
  async function confirm(stage,ids){
    if(modal.open)return false;
    const out=await call();if(modal.open)return false;sync(out);
    if(ids.some(id=>state.used.includes(id)))throw Error('south_spent');
    if(ids.some(id=>state.wounds?.[id]))throw Error('south_wounded');
    if(stage>=6&&!state.tickets)throw Error('expedition_empty');
    const cost=stage>=6?L('，远征令 −1',' and 1 expedition order'):'';
    open();review=false;
    card(L('确认亲征','Confirm sortie'),ids.length+L(' 人出战　胜利功勋 +',' heroes · Win +')+fmt(state.awards?.[stage-1]*ids.length||victorySixths(stage,ids.length)),
      (stage>=6?weather()[zh()?2:3]+' · ':'')+L('每人消耗一次南门机会','One daily entry each')+cost+L('。中途退出不退还，归队剩 1 HP。','. No refund on exit. Return at 1 HP.'),'yes',L('确认出征','Deploy'));
    return new Promise(resolve=>{pending=resolve;});
  }
  return {show,confirm,sync,open:()=>modal.open,read:()=>state};
}

