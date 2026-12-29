// Each tuple selects one independently rendered stereo clip from sword-foley.ogg.
// [animation frame at 60 fps, sample offset in ms, duration in ms].
const ordinary = [
  [15,50,300], [27,400,310], [33,760,250], [38,1060,960], [43,2070,290],
  [50,2410,360], [65,2820,360], [78,3230,280], [81,3560,260], [90,3870,450]
];
const critical = [
  [14,4370,420], [24,4840,280], [30,5170,270], [35,5490,260], [38,5800,300],
  [44,6150,770], [55,6970,340], [61,7360,290], [66,7700,540], [72,8290,330],
  [84,8670,440], [108,9160,220], [110,9430,820], [121,10300,360]
];
const missed = [[38,11870,360]], guarded = [[38,12280,590]];
const finish = [[136,10710,440],[155,11200,620]];
const recover = [[134,12920,390],[136,13360,290],[151,13700,310]];
const fall = [[76,11200,620]];
const pool = new Map(), selected = new WeakMap();
const path = (mix,root) => (root ?? mix.base ?? '') + 'assets/gold/sword-foley.ogg';

// A shared decoded buffer, not a new context per battle. The normal mixer can
// still handle a strike if an old browser cannot decode Vorbis.
export function warmSwordSound(mix,root) {
  const url = path(mix,root), ctx = mix.manager.ctx;
  if (!ctx) return;
  if (pool.has(url)) return pool.get(url).ready;
  const entry = {};
  pool.set(url,entry);
  entry.ready = fetch(url)
    .then(response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.arrayBuffer();
    })
    .then(bytes => ctx.decodeAudioData(bytes))
    .then(buffer => {
      if (buffer.numberOfChannels !== 2 || buffer.duration < 14.01) throw new Error('Incomplete sword foley');
      entry.buffer = buffer;
    })
    .catch(() => { pool.delete(url); });
  return entry.ready;
}

function playClip(mix,buffer,offset,length,reverse) {
  const ctx = mix.manager.ctx;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  // Exchange channels, preserving the motion of the dash and the reflections.
  let split,join;
  if (reverse) {
    split = ctx.createChannelSplitter(2);
    join = ctx.createChannelMerger(2);
    src.connect(split);
    split.connect(join,0,1);
    split.connect(join,1,0);
    join.connect(ctx.destination);
  } else src.connect(ctx.destination);
  src.onended = () => {
    mix.active.delete(src);
    src.disconnect();
    split?.disconnect();
    join?.disconnect();
  };
  src.start(ctx.currentTime,offset/1000,length/1000);
  mix.active.add(src);
}

export function tickSwordSound(mix,m,prior,t) {
  if (!m.gold || m.e.broke) return false;
  // Choose one mixer per action. Late decoding must never double a contact.
  if (!selected.has(m)) {
    const asset = pool.get(path(mix,m.root));
    if (t < 0 && !asset?.buffer) return true;
    selected.set(m,asset?.buffer || null);
  }
  const buffer = selected.get(m);
  if (!buffer) return false;
  if (mix.muted() || mix.manager.ctx?.state !== 'running') {
    if (mix.active.size) mix.stop();
    return true;
  }
  const e = m.e;
  const contact = e.hit && !e.noDamage;
  const gold = contact && m.c;
  const hitFrame = gold ? 110 : 38;
  function tick(cues,reverse=m.dir<0) {
    for (const [frame,offset,length] of cues) {
      const when = frame === hitFrame ? m.hit : frame*1000/60;
      if (prior >= when || when > t) continue;
      if (!contact && frame >= 38 && frame <= 50 && cues === ordinary) continue;
      playClip(mix,buffer,offset,length,reverse);
    }
  }
  // Never schedule future hits. Slow motion changes the spacing, not pitch.
  if (gold) {
    tick(critical);
    tick(e.targetDefeated ? finish : recover);
  } else {
    tick(ordinary);
    if (!contact) tick(e.hit ? guarded : missed);
    else if (e.targetDefeated) tick(fall,m.dir>0);
  }
  return true;
}
