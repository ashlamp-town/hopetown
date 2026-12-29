// Link only the wind-up of an already resolved reply. Damage, hitstop,
// camera cut-ins and callbacks belong solely to the active event.
const ms=f=>f*1000/60;
export function linkExchange(turns){
 for(let i=0;i<turns.length;i++){
   const m=turns[i],n=turns[i+1];
   if(!(m.a.meleeArt||m.a.sylvie||m.gold||m.b.meleeArt||m.b.sylvie||m.b.hero)||m.a.cart||m.b.cart)continue;
   m.flow=true;
   if(m.bow&&m.c)m.height=160;
   if(!n||m.e.broke||m.e.targetDefeated||n.e.broke)continue;
   m.chain=true;
   if(m.b!==n.a||!(n.melee||n.bow||n.gold))continue;
   // Leave enough room to see the struck pose and to land after a dodge.
   const free=m.end-Math.max(m.release+275,m.hit+335);
   if(free<ms(4))continue;
   const frames=n.gold?(n.c?13:17):n.bow?(n.c?9:14):
     n.c?10:({thief:13,fighter:17,armor:20,cavalier:16})[n.k];
   n.entry=Math.min(ms(frames),n.wind-ms(3),free);
   m.reply=n;
   m.cue=m.end-n.entry;
 }
}
export function tempo(m,t){
 if(!m.flow||m.e.broke)return 1;
 if(t>m.release+100&&m.chain)return m.c?1.22:1.52;
 if(t>=0&&t<m.wind-32){
   if(m.c)return m.e.isFollowUp?1.16:1;
   if(m.entry||m.e.isFollowUp)return 1.32;
   return 1.12;
 }
 return 1;
}
// Fan the fragments back towards the blocked weapon, away from the bearer.
export function shieldContact(g,m,t,Y){
 if(!m.flow||!m.e.hit||!m.e.noDamage||m.e.broke||m.b.cls!=='armor'||!m.b.meleeArt)return false;
 const age=t-m.hit;
 if(age<0||age>355)return true;
 const u=age/355;
 g.save();g.translate(m.b.home-46*m.dir,Y-(m.k==='fighter'?141:m.height));
 g.scale(m.dir,1);g.globalCompositeOperation='lighter';
 g.globalAlpha=1-u;
 for(let j=0;j<18;j++){
   const a=-1.39+2.78*j/17,v=(80+(j*61)%111)*Math.sqrt(u);
   const x=-Math.cos(a)*v,y=Math.sin(a)*v;
   g.lineWidth=j%3===1?3:1.6;g.strokeStyle=j%3===1?'#ffd07a':'#b7e8ff';
   const tail=.56+.4*u;
   g.beginPath();g.moveTo(x*tail,y*tail+92*u*u);g.lineTo(x,y+100*u*u);g.stroke();
 }
 if(age<123){
   const a=1-age/123;
   g.globalAlpha=a;
   for(const [r,w,color] of [[42,6,'#617dff'],[30,3,'#b6f4ff'],[16,2,'#ffffff']]){
     g.beginPath();g.ellipse(0,0,6+r*(1-a),r*(1.6-a*.51),.1,0,Math.PI*2);
     g.lineWidth=w;g.strokeStyle=color;g.stroke();
   }
 }
 g.restore();return true;
}
