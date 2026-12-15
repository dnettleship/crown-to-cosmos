'use strict';
const assert=require('node:assert/strict');
const G=require('./engine'),{api}=require('./server');
function roster(humans){
 return G.nations.slice(0,humans+2).map(([name,cap,trait],id)=>({name,cap,trait,ai:id>=humans,color:id}));
}
assert.deepEqual([1,16,31,46,61,76,91,106,121].map(r=>G.year(r)),[800,1100,1450,1760,1940,2000,2030,2075,2150]);
for(let map=0;map<4;map++)for(let h=1;h<=3;h++){
 let s=G.create(roster(h),37,map),fleetSeen=false,cargoSeen=false;
 assert.equal(s.players.filter(p=>p.ai).length,2);
 for(const p of s.players)assert.equal(G.owned(s,p).length,7);
 while(!s.win){
  assert(!s.players[s.active].ai);
  G.aiTurn(s,s.players[s.active]);G.next(s);
  assert(s.round<=G.turns());
  for(let p of s.players){
   assert(p.ind>=0&&p.gold>=0&&p.left>=0&&p.tech.length<=G.tech.length);
   assert.equal(new Set(p.tech).size,p.tech.length);
   // A nation can enter era j at its date, or up to a third of an era early.
   const j=G.age(p);
   assert(j===0||s.round-1>=(j-1)*s.pace+Math.ceil(s.pace*2/3));
  }
  const names=s.map.filter(G.city).map(t=>t.name.toLowerCase());
  assert.equal(new Set(names).size,names.length);
  for(const t of s.map){
    assert.equal(!!t.fleet,!t.type&&t.owner>=0);
    if(t.fleet){assert(t.troops>0);assert((t.cargo||0)<=t.troops);if(s.players[t.owner].ai)fleetSeen=true;if(t.cargo)cargoSeen=true}
    else assert(!t.cargo);
  }
 }
 assert(s.win);assert(fleetSeen);
 console.log(G.mapTypes[map],h,'human seats,',cargoSeen?'troops sailed,':'no troops sailed,','winner',s.win.id,'round',s.round,s.win.why);
}
{
 // A computer nation besieges a capital that no single march can take: lost attacks wear the garrison down.
 // A garrison that holds always keeps 1 strength, so the siege needs enough marches to beat that last stand.
 const s=G.create(roster(1),414,0),[human,ai]=s.players,cap=s.map[human.capital];
 s.round=2*s.pace+1;s.active=ai.id;
 const t=G.around(s,cap.i).find(u=>u.type&&u.type!==4&&!G.city(u));
 t.owner=ai.id;t.troops=25;ai.gold=200;ai.left=7;cap.troops=7;
 for(const u of G.around(s,t.i))ai.chart[u.i]=true;
 assert(G.marchSize(ai,t)*G.force(ai).atk<=G.defense(cap,s));
 G.aiTurn(s,ai);
 assert.equal(cap.owner,ai.id,'the siege did not take the capital');
 assert(human.out);
}
{
 // Difficulty: Easy rivals never besiege. Hard rivals collect a quarter more and get an extra order.
 const siege=level=>{
  const s=G.create(roster(1),414,0,15,level),[human,ai]=s.players,cap=s.map[human.capital];
  s.round=2*s.pace+1;s.active=ai.id;
  const t=G.around(s,cap.i).find(u=>u.type&&u.type!==4&&!G.city(u));
  t.owner=ai.id;t.troops=25;ai.gold=200;ai.left=7;cap.troops=7;
  for(const u of G.around(s,t.i))ai.chart[u.i]=true;
  G.aiTurn(s,ai);return cap.owner===ai.id
 };
 assert(!siege(0),'an Easy rival besieged a capital');
 assert(siege(2));
 const normal=G.create(roster(1),414,0,15),hard=G.create(roster(1),414,0,15,2);
 assert.equal(normal.level,1);assert.equal(G.upgrade(JSON.parse(JSON.stringify({...normal,level:undefined}))).level,1);
 for(const s of [normal,hard]){G.aiTurn(s,s.players[0]);G.next(s)}
 const [nh,na]=normal.players,[hh,ha]=hard.players;
 assert.equal(hh.left,nh.left,'Hard changed the person\'s orders');
 assert.equal(ha.left,na.left+1);
 assert.equal(hh.gold,nh.gold,'Hard changed the person\'s gold');
}
{
 // City defence. A rival army beside a thinly held capital makes it endangered: the computer nation
 // recruits there, or marches an army in, until the capital reaches its safe garrison, and keeps it there.
 const setup=(level=1,funds=200)=>{
  const s=G.create(roster(1),414,0,15,level),[human,ai]=s.players,cap=s.map[ai.capital];
  s.round=2*s.pace+1;s.active=ai.id;ai.gold=ai.ind=funds;ai.left=4;
  const t=G.around(s,cap.i).find(u=>u.type&&u.type!==4&&!G.city(u));
  t.owner=human.id;t.troops=15;for(const u of G.around(s,t.i))human.chart[u.i]=true;
  return {s,human,ai,cap,t};
 };
 let {s,ai,cap}=setup();
 const safe=G.dangers(s,ai).get(cap.i);
 assert(safe>cap.troops,'the capital was not seen as endangered');
 G.aiTurn(s,ai);
 assert(cap.troops>=safe,'the capital did not recruit up to its safe garrison');
 // Without gold to recruit, a neighbouring army marches in whole and stays.
 ({s,ai,cap}=setup(1,0));
 const home=G.around(s,cap.i).find(u=>u.owner===ai.id&&u.type&&u.type!==4&&!G.city(u));
 home.troops=10;const before=cap.troops;
 G.aiTurn(s,ai);
 assert.equal(cap.troops,before+10,'the army did not reinforce the capital');
 assert.equal(home.troops,0);
 // An army two marches away is a threat too: it can take the hex between and then attack.
 ({s,ai,cap}=setup());
 {
  const human=s.players[0],next=G.around(s,cap.i);
  for(const u of s.map)if(u.owner===human.id&&u.troops)u.troops=0;
  const far=s.map.find(u=>u.type&&u.type!==4&&!G.city(u)&&!next.includes(u)&&u!==cap&&G.around(s,u.i).some(v=>next.includes(v)&&v.type&&v.type!==4&&!G.city(v)));
  far.owner=human.id;far.troops=20;for(const u of s.map)human.chart[u.i]=true;
  cap.troops=0;
  assert(!G.landRoutes(s,human,far).includes(cap.i),'the test army should be more than one march away');
  assert(G.dangers(s,ai).get(cap.i)>cap.troops,'an army two marches away was not seen as a threat');
 }
 // Fleets count too: one beside a coastal city can assault it or land its troops, and one a sail away
 // can get there first. The city recruits or builds walls until it is safe.
 for(const gap of [1,2]){
  const s=G.create(roster(1),414,0),[human,ai]=s.players;
  s.round=2*s.pace+1;s.active=ai.id;ai.gold=ai.ind=200;ai.left=4;
  for(const u of s.map)if(u.owner===human.id&&u.troops)u.troops=0;
  const port=s.map.find(t=>t.owner===ai.id&&!G.city(t)&&t.type&&t.type!==4&&G.around(s,t.i).some(w=>!w.type&&w.owner===-1));
  Object.assign(port,{b:'city',name:'Testport',pop:1,troops:2});
  const shore=G.around(s,port.i).filter(w=>!w.type&&w.owner===-1);
  const sea=gap===1?shore[0]:s.map.find(w=>!w.type&&w.owner===-1&&!G.around(s,port.i).includes(w)&&G.around(s,w.i).some(v=>shore.includes(v)));
  Object.assign(sea,{owner:human.id,fleet:true,troops:8,cargo:8,vessel:'fleet'});
  for(const u of s.map)human.chart[u.i]=true;
  assert.equal(G.routes(s,sea).includes(port.i),gap===1);
  assert(G.dangers(s,ai).get(port.i)>port.troops,'a fleet '+gap+' sail(s) away was not seen as a threat');
  G.aiTurn(s,ai);
  assert(!(G.dangers(s,ai).get(port.i)>port.troops),'the port was not made safe from the fleet');
 }
 // A computer rival holds its armies until round pace*2, so it is not a threat before then.
 ({s,ai,cap}=setup());
 const [,,third]=s.players,t=G.around(s,cap.i).find(u=>u.owner===s.players[0].id);
 t.owner=third.id;for(const u of G.around(s,t.i))third.chart[u.i]=true;
 assert(G.dangers(s,ai).has(cap.i));
 s.round=2*s.pace-1;assert(!G.dangers(s,ai).has(cap.i));
 // Easy rivals keep the old behaviour: no recruiting for safety.
 ({s,ai,cap}=setup(0));const easy=cap.troops;G.aiTurn(s,ai);assert.equal(cap.troops,easy);
}
{
 // A runaway leader holds 1.4 times the next score. Rivals break pacts with it at army parity, not 2 to 1.
 for(const lead of [false,true]){
  const s=G.create(roster(1),414,0),[human,ai]=s.players;
  s.round=2*s.pace+1;s.active=ai.id;
  for(const t of s.map)if(t.owner===human.id&&!t.fleet)t.troops=1;
  const t=s.map.find(t=>t.owner===-1&&t.type&&t.type!==4&&G.around(s,t.i).some(u=>u.owner===human.id&&!G.city(u)));
  t.owner=ai.id;t.troops=12;ai.gold=200;
  const army=p=>G.owned(s,p).reduce((n,u)=>n+u.troops+(u.cargo||0),0)*G.force(p).atk;
  s.map[human.capital].troops+=Math.max(0,Math.ceil(army(ai)*.8/G.force(human).atk)-army(human)/G.force(human).atk);
  assert(army(ai)<2*army(human));
  if(lead)human.pop=80;
  assert.equal(G.runaway(s),lead?human:null);
  s.pacts[[human.id,ai.id].sort().join('-')]=s.round+3;
  G.aiTurn(s,ai);
  assert.equal(!G.pact(s,human.id,ai.id),lead,lead?'kept a pact with the runaway leader':'broke a pact without the usual 2 to 1 army');
 }
 // Easy rivals ignore a runaway leader.
 const s=G.create(roster(1),414,0,15,0),[human,ai]=s.players;
 s.round=2*s.pace+1;s.active=ai.id;human.pop=80;ai.gold=200;
 s.pacts[[human.id,ai.id].sort().join('-')]=s.round+3;
 G.aiTurn(s,ai);assert(G.pact(s,human.id,ai.id));
}
{
 // The AI needs the discovery and stops funding a wonder that a rival will finish first.
 for(const [known,rival] of [[false,false],[true,false],[true,true]]){
  const s=G.create(roster(1),414,0),[human,ai]=s.players;
  s.round=10;s.active=ai.id;
  let n=0;for(const t of G.owned(s,ai))if(!G.city(t)&&t.type&&t.type!==4)t.b=n++%2?'mine':'market';
  ai.gold=ai.ind=500;ai.left=8;
  if(known)ai.tech.push(G.wonders[0].tech);
  if(rival)human.works[0]={start:5,done:G.wonders[0].steps-1};
  G.aiTurn(s,ai);
  assert.equal(!!ai.works[0],known&&!rival);
 }
}
{
 // A computer nation with twice the army breaks a pact once it is two rounds old and it can win a border attack.
 const setup=left=>{
  const s=G.create(roster(1),414,0),[human,ai]=s.players;
  s.round=2*s.pace+1;
  for(const t of s.map)if(t.owner===human.id&&!t.fleet)t.troops=1;
  const t=s.map.find(t=>t.owner===-1&&t.type&&t.type!==4&&G.around(s,t.i).some(u=>u.owner===human.id&&!G.city(u)));
  t.owner=ai.id;t.troops=40;ai.gold=200;
  s.pacts[[human.id,ai.id].sort().join('-')]=s.round+left;
  return {s,human,ai};
 };
 let {s,human,ai}=setup(5);G.aiTurn(s,ai);
 assert(G.pact(s,human.id,ai.id),'a fresh pact was broken');
 ({s,human,ai}=setup(3));G.aiTurn(s,ai);
 assert.equal(G.pact(s,human.id,ai.id),0);
 assert(s.news.some(n=>n.msg===ai.name+' breaks its trade pact with '+human.name+'.'));
 assert(s.news.some(n=>n.who===human.id&&n.msg.startsWith(ai.name+' has broken your trade pact')),'the betrayed player was not told');
 for(let r=0;r<4;r++){s.round++;G.aiTurn(s,ai);assert(!s.offers.some(o=>o[0]===ai.id),'re-offered too soon after breaking')}
}
{
 // Computer nations sign pacts with each other and propose them to people, who may decline.
 const s=G.create(roster(2).map((p,id)=>({...p,ai:id>0})),37,0),human=s.players[0];
 let signed=0,lapsed=false,asked=0,declined=null;
 while(!s.win&&s.round<=60){
  // The person plays like a computer nation but never proposes pacts, so every offer they see is the AI's.
  const refused={...s.refused};
  s.refused={...refused,...Object.fromEntries(s.players.map(q=>[[human.id,q.id].sort().join('-'),s.round]))};
  G.aiTurn(s,human);s.refused=refused;
  G.next(s);
  for(const [k,end] of Object.entries(s.pacts))if(end<s.round)lapsed=true;
  signed=Math.max(signed,Object.keys(s.pacts).length);
  const offer=s.offers.find(([a,b])=>b===human.id);
  if(offer){
   asked++;assert(s.news.some(n=>n.who===human.id&&n.msg.includes('proposes')));
   if(declined&&offer[0]===declined.by)assert(s.round>=declined.r+5,'declined offer repeated too soon');
   if(!declined){declined={by:offer[0],r:s.round};G.treaty(s,human.id,offer[0],'reject');assert(!G.pact(s,0,offer[0]))}
   else G.treaty(s,human.id,offer[0],'accept');
  }
 }
 assert(signed>0,'no AI pacts were signed');
 assert(asked>0,'no AI offered a pact to the human seat');
 console.log('AI pact pairs by round',s.round+':',signed,lapsed?'(some lapsed)':'','· offers to human:',asked);
}
{
 const s=G.create(roster(1),414,1),p=s.players[0],capital=p.capital;
 assert(G.rename(s,p,capital,'Avalon'));assert.equal(p.cap,'Avalon');
 assert(!G.rename(s,p,s.players[1].capital,'Something'));
 let t=s.map.find(u=>G.actions(s,p,u).some(a=>a.key==='claim'));
 assert(G.play(s,p,'claim',t.i));assert(G.play(s,p,'city',t.i));assert.equal(t.name,'York');
 assert(!G.rename(s,p,t.i,'avalon'));assert(G.rename(s,p,t.i,'Port Royal'));
 assert.equal(JSON.parse(JSON.stringify(s)).map[t.i].name,'Port Royal');
}
{
 // Armies embark one point per ship point, sail with the fleet and land while the fleet stays at sea.
 const s=G.create(roster(1),122,1),p=s.players[0];
 p.ind=p.gold=300;p.left=20;p.tech.push(24);
 const dock=G.owned(s,p).find(t=>G.coast(s,t)&&!G.city(t));
 assert(G.play(s,p,'harbour',dock.i));
 const launch=G.around(s,dock.i).find(t=>!t.type);
 assert(G.play(s,p,'fleet',launch.i));
 dock.troops=6;
 assert(G.armyTargets(s,p,dock).includes(launch.i));
 assert.equal(G.actions(s,p,launch,dock)[0].label,'Embark 4');
 assert(G.play(s,p,'embark',launch.i,dock.i));
 assert.equal(launch.cargo,4);assert.equal(dock.troops,2);assert.equal(launch.troops,4);
 assert(!G.armyTargets(s,p,dock).includes(launch.i),'a full fleet still accepts troops');
 assert.equal(G.income(s,p).troops,G.owned(s,p).reduce((n,t)=>n+t.troops,0)+4);
 const plain=t=>t.owner<0&&t.type>=1&&t.type<=3;
 const sea=G.routes(s,launch).find(i=>!s.map[i].type&&G.around(s,i).filter(plain).length>=2);
 assert(G.play(s,p,'sail',sea,launch.i));assert.equal(launch.owner,-1);assert.equal(s.map[sea].cargo,4);
 G.explore(s,p);
 const [dest,shore]=G.around(s,sea).filter(plain);
 assert.deepEqual(G.actions(s,p,dest,s.map[sea]).map(a=>a.key),['land'],'ships must not go ashore');
 assert(G.play(s,p,'land',dest.i,sea));
 assert.equal(dest.owner,p.id);assert.equal(dest.troops,4);
 assert.equal(s.map[sea].owner,p.id);assert(s.map[sea].fleet);assert.equal(s.map[sea].troops,4);assert(!s.map[sea].cargo);
 // Ships attack a coastal army: it is destroyed and the land stays with its owner.
 const fleet=s.map[sea],q=s.players[1];
 Object.assign(shore,{owner:q.id,troops:1});
 assert.equal(G.actions(s,p,shore,fleet)[0].label,'Attack army');
 assert(G.play(s,p,'sail',shore.i,sea));
 assert.equal(shore.owner,q.id);assert.equal(shore.troops,0);assert(fleet.fleet);assert(fleet.troops>0);
 const raid=s.news[0].battle;
 assert.equal(raid.kind,'coast');assert.equal(raid.attacker.after,fleet.troops);assert.equal(raid.defender.after,0);
 // Ships assault a coastal city and the troops aboard garrison it.
 Object.assign(shore,{b:'city',name:'Testport',troops:1});fleet.troops=8;fleet.cargo=3;
 assert.equal(G.actions(s,p,shore,fleet)[0].label,'Assault city');
 assert(G.play(s,p,'sail',shore.i,sea));
 assert.equal(shore.owner,p.id);assert.equal(shore.troops,3);assert(fleet.fleet);assert(!fleet.cargo);assert(fleet.troops<8);
 assert.equal(s.news[0].battle.city,'Testport');assert.equal(s.news[0].battle.attacker.after,fleet.troops);
 // A failed naval assault sinks the fleet and everyone aboard.
 Object.assign(shore,{owner:q.id,troops:30});fleet.cargo=2;
 assert(G.play(s,p,'sail',shore.i,sea));
 assert.equal(shore.owner,q.id);assert(!fleet.fleet);assert.equal(fleet.owner,-1);assert(!fleet.cargo);
 assert.equal(s.news[0].battle.attacker.after,0);assert.equal(s.news[0].battle.defender.after,shore.troops);
 assert.equal(raid.city,'');assert.equal(raid.defender.before,1);
}
{
 const s=G.create(roster(1),122,1),p=s.players[0];
 p.ind=p.gold=200;p.left=9;p.tech.push(24);G.explore(s,p);
 const dock=G.owned(s,p).find(t=>G.coast(s,t));
 assert(G.play(s,p,'harbour',dock.i));
 const [a,b]=G.around(s,dock.i).filter(t=>!t.type&&t.owner<0);
 assert(G.play(s,p,'fleet',a.i));assert(G.play(s,p,'fleet',b.i));
 assert(G.routes(s,a).includes(b.i));
 assert.equal(G.actions(s,p,b,a)[0].label,'Merge fleets');
 a.cargo=3;b.cargo=2;
 assert(G.play(s,p,'sail',b.i,a.i));
 assert.equal(b.troops,8);assert.equal(b.cargo,5);assert(b.fleet);assert.equal(a.owner,-1);assert(!a.fleet);assert(!a.cargo);
 assert(!s.news.some(n=>n.battle));
}
{
 // The journal keeps the committed strength, independent of reserves, transports and later orders.
 // Battles roll some luck, but the stronger side usually wins, one side always survives, and the same
 // campaign state always gives the same result.
 const fight=(kind,a,d,seed)=>{
  const s=G.create(roster(1),seed),p=s.players[0];
  const f=G.around(s,p.capital)[0],t=G.around(s,f.i).find(u=>u.owner===0&&!G.city(u));
  Object.assign(f,{troops:a,type:kind==='land'?1:0,fleet:kind!=='land'});
  Object.assign(t,{troops:d,type:kind==='sea'?0:1,fleet:kind==='sea',owner:1});
  if(kind==='landing'){f.troops=8;f.cargo=a}
  const key=kind==='land'?'move':kind==='landing'?'land':'sail';
  assert(G.play(s,p,key,t.i,f.i));
  const b=s.news[0].battle;
  assert.equal(b.kind,kind);
  assert.deepEqual({...b.attacker,after:0},{id:0,era:0,before:kind==='land'?Math.min(a,5):a,after:0});
  assert.deepEqual({...b.defender,after:0},{id:1,era:0,before:d,after:0});
  const won=b.attacker.after>0;
  assert(won?b.defender.after===0&&b.attacker.after<=b.attacker.before:b.defender.after>=1,'a battle wiped out both sides');
  assert.equal(t.troops,b.attacker.after+b.defender.after);
  assert.equal(t.owner,won?0:1);
  if(kind==='landing')assert.equal(f.troops,8);
  assert.deepEqual(JSON.parse(JSON.stringify(b)),b);
  return b
 };
 const wins={};
 for(const [kind,a,d] of [['land',9,3],['land',3,5],['landing',3,1],['sea',6,2],['sea',2,6],['sea',4,4],['land',5,5]]){
  for(let seed=30;seed<70;seed++){const b=fight(kind,a,d,seed);wins[kind+a+d]=(wins[kind+a+d]||0)+(b.attacker.after>0)}
  assert.deepEqual(fight(kind,a,d,37),fight(kind,a,d,37),'the same campaign rolled a different battle');
 }
 // Clear advantages always win. Even fights go either way.
 for(const k of ['land93','landing31','sea62'])assert.equal(wins[k],40,k);
 for(const k of ['land35','sea26'])assert.equal(wins[k],0,k);
 for(const k of ['sea44','land55'])assert(wins[k]>5&&wins[k]<35,k+' won '+wins[k]+' of 40');
}
{
 // Rough terrain shelters defenders, and high ground helps attackers.
 const s=G.create(roster(1),37),p=s.players[0],t=G.around(s,p.capital).find(u=>u.owner===0&&!G.city(u));
 Object.assign(t,{troops:4,owner:1,b:''});
 const at=type=>{t.type=type;return G.defense(t,s)};
 assert(at(1)<at(2)&&at(2)<at(3),'woodland and highlands should defend better than grassland');
 assert.equal(G.highGround({type:3},{type:1}),1.2);assert.equal(G.highGround({type:1},{type:3}),1);assert.equal(G.highGround({type:3},{type:3}),1);
 assert(G.odds(12,10)>.9&&G.odds(10,10)>.4&&G.odds(10,10)<.5&&G.odds(8,10)<.05);
}
{
 const s=G.create(roster(1),414,1),p=s.players[0],cap=s.map[p.capital];
 p.left=9;cap.troops=9;
 const next=G.around(s,cap.i).find(t=>t.owner===p.id&&t.type&&t.type!==4);
 next.troops=2;
 const opts=G.actions(s,p,next,cap);
 assert(opts.some(o=>o.key==='merge')&&opts.some(o=>o.key==='move'));
 assert(G.play(s,p,'merge',next.i,cap.i));
 assert.equal(next.troops,11);assert.equal(cap.troops,0);assert.equal(cap.owner,p.id);
}
for(const h of [2,3]){
 const {id,seats}=api({cmd:'create',players:roster(h).slice(0,4),mapType:1});
 const join=i=>api({cmd:'join',id,secret:seats[i]});
 const game=join(0).game;
 assert.equal(game.mapType,1);
 assert.throws(()=>api({cmd:'join',id,secret:'invalid'}));
 for(let i=h-1;i>=0;i--){
  const p=join(i).game.players[i],a=[['recruit',p.capital,null,i,null]];
  const request={cmd:'plan',id,secret:seats[i],round:1,actions:a,study:22,treaties:[],names:{[p.capital]:'City '+i}};
  api(request);api(request);
 }
 for(let i=0;i<h;i++){
  const turn=join(i);assert.equal(turn.round,2);assert.equal(turn.game.active,i);
  const p=turn.game.players[i];assert.equal(p.cap,'City '+i);assert.equal(turn.game.map[p.capital].troops,6);
 }
}
{
 const s=G.create(roster(1),414,1),p=s.players[0];
 assert.equal(G.orders(p,s),3);
 p.pop=10;assert.equal(G.orders(p,s),4);
 p.pop=20;assert.equal(G.orders(p,s),5);
 p.pop=40;assert.equal(G.orders(p,s),5);
 p.tech=[21,22,0,1];p.era=2;assert.equal(G.age(p),2);assert.equal(G.orders(p,s),6);
 p.tech.push(11);assert.equal(G.orders(p,s),7);
}
{
 const {id,seats}=api({cmd:'create',players:roster(2).slice(0,3),mapType:1});
 const p=api({cmd:'join',id,secret:seats[0]}).game.players[0];
 const plan=n=>({cmd:'plan',id,secret:seats[0],round:1,actions:Array.from({length:n},()=>['recruit',p.capital,null,0,null]),study:22,treaties:[],names:{}});
 assert.doesNotThrow(()=>api(plan(8)));
 assert.throws(()=>api({...plan(13),secret:seats[1]}));
}
{
 // Mountains open in the Industrial era for mountain-only buildings. Armies still cannot enter them.
 const s=G.create(roster(1),2,3),p=s.players[0];
 p.gold=p.ind=999;p.left=20;
 const t=s.map.find(t=>t.type===4&&t.owner<0&&G.known(s,p,t.i)&&G.around(s,t.i).some(n=>n.owner===p.id&&n.type));
 assert.equal(G.claimCost(s,p,t),0);assert.deepEqual(G.actions(s,p,t),[]);
 p.tech=[21,22,0,1,3,4,5,2,6,7,8];p.era=3;assert.equal(G.age(p),3);
 assert.equal(G.claimCost(s,p,t),9);assert(G.play(s,p,'claim',t.i));
 assert.deepEqual(G.actions(s,p,t).map(a=>a.key),['deepmine','observatory']);
 const ind=G.income(s,p).ind;assert(G.play(s,p,'deepmine',t.i));assert.equal(G.income(s,p).ind,ind,'an unpowered deep mine produces nothing');
 {
  // Power goes to cities first, then silos, Modern universities, deep mines and observatories.
  const dam=G.owned(s,p).find(u=>u!==t&&!G.city(u)&&!u.b);dam.b='hydro';
  const g=G.grid(s,p);assert.equal(g.powered,g.cities);assert(g.on.has(t.i));
  assert.equal(G.income(s,p).ind,ind+9+2*g.powered,'a powered deep mine and powered cities with Steam engines');
  p.tech.splice(p.tech.indexOf(6),1);assert.equal(G.income(s,p).powerInd,0,'no city power bonus without Steam engines');p.tech.push(6);
  p.research=0;p.labRound=0;p.ind=100;assert(G.industrialResearch(s,p));
  delete dam.b;assert.equal(G.industrialResearch(s,p),null,'industrial research needs 1 power per city');p.ind=999;p.research=null;
 }
 assert(!G.citySites(s,p).includes(t));
 p.tech.push(9,11);
 assert.deepEqual(G.actions(s,p,t).map(a=>a.key),['observatory','hydro','silo']);
 assert(G.play(s,p,'silo',t.i));assert(p.deterrence);assert(!G.deterred(s,p),'an unpowered silo gives no deterrence');
 assert(!G.actions(s,p,s.map[p.capital]).some(a=>a.key==='deterrence'));
 assert(G.play(s,p,'hydro',t.i));assert(!p.deterrence);
 p.tech.push(10,12,24);p.era=4;assert(G.actions(s,p,t).some(a=>a.key==='skiresort'));
 // Neutral mountains stay impassable. Held mountains can be garrisoned or captured from a bordering tile.
 const wild=s.map.find(u=>u.type===4&&u.owner<0);
 assert(!s.map.some(u=>u.owner===p.id&&u.type&&u.type!==4&&G.landRoutes(s,p,{...u,troops:3}).includes(wild.i)));
 const q=s.players[1],base=G.around(s,t.i).find(n=>n.owner===p.id&&n.type&&n.type!==4);
 t.owner=q.id;t.b='silo';q.deterrence=true;t.troops=1;
 base.troops=8;q.tech=[];p.left=5;
 assert.equal(G.actions(s,p,t,base).find(a=>a.key==='move').g,4,'an unpowered silo adds no deterrence fee');
 G.owned(s,q).find(u=>u!==t&&!G.city(u)&&!u.b).b='hydro';
 const atk=G.actions(s,p,t,base).find(a=>a.key==='move');
 assert(atk&&atk.g===24&&atk.desc.includes('vs '+G.defense(t,s)+' defence'));
 assert(G.play(s,p,'move',t.i,base.i));
 assert.equal(t.owner,p.id);assert(!t.camp);assert(t.troops>0);assert(!q.deterrence);
 const step=G.around(s,t.i).find(n=>n.type===4&&n.owner<0);
 if(step)assert(!G.landRoutes(s,p,t).includes(step.i));
}
{
 // A slaver mission depends on its sender's era, not on whichever player is collecting income.
 const s=G.create(roster(1),414,1),[a,b,c]=s.players,t=s.map[c.capital];
 t.agent={key:'slaver',by:b.id,until:s.round+5};
 a.era=4;
 assert(G.mission(s,a,t));assert(G.mission(s,c,t));
 b.era=4;
 assert.equal(G.mission(s,a,t),null);
}
{
 // Construction and units cost 30% more per era. Extra orders cost gold and twice as much industry, at most three per round.
 const s=G.create(roster(1),414,1),p=s.players[0],cap=s.map[p.capital];
 const farm=s.map.find(t=>G.actions(s,p,t).some(a=>a.key==='farm'));
 const cost=()=>G.actions(s,p,farm).find(a=>a.key==='farm');
 assert.equal(cost().g,5);assert.equal(G.force(p).g,8);
 p.tech=[21,22,0,1];p.era=2;assert.equal(G.age(p),2);
 assert.equal(cost().g,8);assert.equal(cost().i,5);assert.equal(G.force(p).g,13);
 assert(G.cityOptions(p,cap).every(a=>a.g===Math.round(G.interiors.find(x=>x.key===a.key).g*1.6)));
 p.gold=p.ind=1000;p.left=0;
 for(const c of [60,120,180]){assert.equal(G.extraOrder(s,p).g,c);assert.equal(G.extraOrder(s,p).i,2*c);assert(G.play(s,p,'order',p.capital))}
 assert.equal(p.left,3);assert.equal(p.gold,640);assert.equal(p.ind,280);
 assert.equal(G.extraOrder(s,p),null);assert(!G.play(s,p,'order',p.capital));
 p.gold=59;s.round++;assert(!G.play(s,p,'order',p.capital));
 p.gold=60;assert(G.play(s,p,'order',p.capital));assert.equal(p.left,4);
 p.gold=8;assert(G.play(s,p,'farm',farm.i));assert.equal(p.gold,0);assert.equal(p.left,3);
}
{
 // From the Modern era each point of army and fleet strength costs 1 industry per round, on top of gold upkeep.
 const s=G.create(roster(1),414,1),p=s.players[0],cap=s.map[p.capital];
 assert.equal(G.income(s,p).armsIndustry,0);
 p.tech=[21,22,0,1,3,4,6,7];p.era=3;assert.equal(G.age(p),3);
 assert.equal(G.income(s,p).armsIndustry,0);
 p.era=4;assert.equal(G.age(p),4);
 const before=G.income(s,p),troops=before.troops;
 assert.equal(before.armsIndustry,troops);
 cap.troops+=10;
 const after=G.income(s,p);
 assert.equal(after.armsIndustry,troops+10);assert.equal(after.ind,before.ind-10);
 assert.equal(after.gold,before.gold-(Math.floor((troops+10)/3)-Math.floor(troops/3)));
}
{
 // The AI recruits only if it can afford the new troops' upkeep, and buys extra orders only once its own are spent.
 const s=G.create(roster(1),414,1),p=s.players[0],cap=s.map[p.capital],army=()=>G.force(p);
 p.tech=[21,22,0,1,3,4,6,7];p.era=4;p.research=null;
 for(const t of G.owned(s,p))t.troops=0;
 cap.troops=2;G.around(s,cap.i).find(t=>t.owner===p.id&&t.type&&t.type!==4).troops=18;
 assert(G.income(s,p).ind<army().qty+10);assert(!G.affordsUpkeep(s,p,army()));
 p.era=3;assert.equal(G.age(p),3);assert.equal(G.affordsUpkeep(s,p,army()),G.income(s,p).gold-1>=5);
 p.era=4;
 for(const t of G.owned(s,p)){t.troops=0;if(!G.city(t))t.b=t.i%2?'mine':'market'}
 cap.troops=2;assert(G.affordsUpkeep(s,p,army()));
 p.gold=p.ind=1000;p.left=3;G.aiTurn(s,p);
 assert(p.left<=1);
}
{
 // Industrial research: from the Industrial era, 2 industry buys 1 science once per round, up to science income.
 const s=G.create(roster(1),414,1),p=s.players[0];
 p.tech=[21,22,0,1,3,4];p.era=2;p.research=6;p.ind=1000;
 assert.equal(G.age(p),2);assert.equal(G.industrialResearch(s,p),null);
 p.era=3;p.tech.push(25);p.research=6;assert.equal(G.age(p),3);
 assert.equal(G.industrialResearch(s,p),null,'industrial research needs 1 power per city');
 G.owned(s,p).find(u=>!G.city(u)&&!u.b).b='hydro';
 const sci=G.income(s,p).science,a=G.industrialResearch(s,p),left=p.left;
 assert.equal(a.science,sci);assert.equal(a.i,2*sci);
 assert(G.play(s,p,'fund',p.capital));
 assert.equal(p.ind,1000-2*sci);assert.equal(p.progress[6],sci);assert.equal(p.left,left);
 assert(!G.play(s,p,'fund',p.capital));
 s.round++;p.ind=11;assert.equal(G.industrialResearch(s,p).science,5);
 assert.equal(G.industrialResearch(s,p,11),null);
 p.research=null;p.ind=1000;assert.equal(G.industrialResearch(s,p),null);
}
{
 // Cities keep their own population and show it by growing denser. New cities start small.
 // Growth settles in the smallest city, and a granary draws the next people there.
 const s=G.create(roster(1),7,1),p=s.players[0],cap=s.map[p.capital];
 assert.equal(cap.pop,3);assert.equal(G.cityDense(cap),0);
 const far=s.map.find(t=>G.claimCost(s,p,t)&&t.type!==4&&!G.around(s,t.i).some(G.city));
 assert(far);p.gold=p.ind=800;p.left=4;
 assert(G.play(s,p,'claim',far.i));
 assert(G.play(s,p,'city',far.i,null,'Newport'));
 const town=s.map[far.i];
 assert.equal(town.pop,1);assert.equal(cap.pop,3);assert.equal(town.name,'Newport');
 assert.equal(G.cityDense(town),0);
 town.inside=['granary','library'];assert.equal(G.cityDense(town),1);
 town.inside=[];
 const grow=()=>{
  s.active=s.players.length-1;
  const inc=G.income(s,p).food;
  p.food=G.growth(p)-inc;
  assert(p.food>=0);
  const pop=p.pop;
  G.next(s);
  assert.equal(p.pop,pop+1);
 };
 grow();
 assert.equal(town.pop,2);assert.equal(cap.pop,3);
 cap.inside=['granary'];
 grow();
 assert.equal(cap.pop,4);assert.equal(town.pop,2);
 assert(s.news.some(n=>n.msg.includes('London now has 4 people.')));
 delete cap.pop;delete town.pop;G.upgrade(s);
 assert.equal(cap.pop,p.pop-1);assert.equal(town.pop,1);
 assert(!G.cityOptions(p,cap).some(a=>a.key==='exchange'));
 assert(G.unlocks(4).includes('Exchange'));
 assert(G.unlocks(8).includes('Hospital'));
 assert(G.unlocks(10).includes('Academy'));
 assert(G.unlocks(12).includes('Archive'));
 assert(G.unlocks(16).includes('Climate garden'));
 assert(G.unlocks(20).includes('Orbital spire'));
 p.tech.push(4,8);
 assert(G.cityOptions(p,cap).some(a=>a.key==='exchange'));
 assert(!G.cityOptions(p,cap).some(a=>a.key==='spire'));
 const gold=G.income(s,p).gold,food=G.income(s,p).food;
 cap.inside=['granary','exchange','hospital'];
 assert.equal(G.income(s,p).gold,gold+5);
 assert.equal(G.income(s,p).food,food+6);
 assert.equal(G.cityDense({b:'city',pop:11,inside:['a','b','c','d']}),2);
}
{
 // From the Industrial era, an AI with no free land founds a city on a built-over site instead of idling.
 const s=G.create(roster(1),414,1),p=s.players[0],cap=s.map[p.capital];
 p.tech=[21,22,0,1,3,4,6,7];p.era=3;p.research=null;assert.equal(G.age(p),3);
 const site=s.map.find(t=>t.type&&t.type!==4&&t.owner<0&&!G.around(s,t.i).some(G.city)&&G.around(s,t.i).some(u=>u.owner===p.id));
 site.owner=p.id;
 for(const t of s.map)if(t.owner<0&&t.type)t.owner=2;
 for(const t of G.owned(s,p))if(!G.city(t)){t.troops=0;if(t.type&&t.type!==4)t.b='farm'}
 cap.inside=G.interiors.map(a=>a.key);cap.troops=9;
 p.gold=p.ind=1000;p.left=3;G.aiTurn(s,p);
 assert(G.city(site));
}
{
 // Castles add defence on top of terrain and stay with the tile. City defences open in the Modern era.
 const s=G.create(roster(1),414,1),[p,q]=s.players,cap=s.map[p.capital];
 p.gold=p.ind=5000;p.left=8;q.gold=500;q.left=3;
 const land=s.map.find(t=>t.owner===p.id&&t.type===1&&!G.city(t)&&G.around(s,t.i).some(u=>u.type&&u.type!==4&&u.i!==p.capital));
 const castle=G.actions(s,p,land).find(a=>a.key==='castle');
 assert(castle&&castle.g===18&&castle.i===16);
 assert(!Object.hasOwn(G.buildings,'trench'));
 assert(G.cityOptions(p,cap).some(a=>a.key==='walls'));
 assert(!G.cityOptions(p,cap).some(a=>a.key==='defences'));
 const bare=G.defense(land,s),score=G.score(s,p),inc=G.income(s,p);
 assert(G.play(s,p,'castle',land.i));
 assert.equal(land.b,'castle');
 assert.equal(G.defense(land,s),bare+4);
 assert.equal(G.score(s,p),score+4);
 assert.equal(G.income(s,p).gold,inc.gold);
 land.troops=2;assert.equal(G.defense(land,s),2*G.force(p).def+4);land.troops=0;
 const hill=s.map.find(t=>t.owner===p.id&&t.type===3&&!G.city(t));
 hill.b='castle';assert.equal(G.defense(hill,s),1+4);hill.b='';
 const n=G.around(s,land.i).find(t=>t.type&&t.type!==4&&!G.city(t)&&t.i!==p.capital);
 n.owner=q.id;n.troops=3;n.b='';q.chart[land.i]=q.chart[n.i]=true;s.active=q.id;
 const atk=G.actions(s,q,land,n).find(a=>a.key==='move');
 const pct=a=>+a.desc.match(/(\d+)% to win/)[1];
 assert(atk.desc.includes('vs '+G.defense(land,s)+' defence')&&pct(atk)<=5);
 assert(G.play(s,q,'move',land.i,n.i));
 assert.equal(land.owner,p.id);assert.equal(land.b,'castle');
 s.active=p.id;
 const cityDef=G.defense(cap,s);
 assert(G.play(s,p,'walls',cap.i));
 assert.equal(G.defense(cap,s),cityDef+4);
 p.tech=[21,22,0,1,3,4];p.era=3;assert.equal(G.age(p),3);
 assert(!G.actions(s,p,land).some(a=>a.key==='trench'));
 assert(!G.play(s,p,'trench',land.i));
 assert.equal(land.b,'castle');assert.equal(G.defense(land,s),4);
 // Saved forts and replay artwork migrate together without recalculating past battles.
 const saved=JSON.parse(JSON.stringify(s)),battle=saved.news.find(n=>n.battle).battle;
 assert.equal(battle.fort,'castle');
 saved.map[land.i].b=battle.fort='trench';battle.defence=6;
 G.upgrade(saved);
 assert.equal(saved.map[land.i].b,'castle');assert.equal(G.defense(saved.map[land.i],saved),4);
 assert.equal(battle.fort,'castle');assert.equal(battle.defence,6);
 p.tech.push(6,7);p.era=4;assert.equal(G.age(p),4);
 assert(G.cityOptions(p,cap).some(a=>a.key==='defences'));
 const mid=G.defense(cap,s);
 assert(G.play(s,p,'defences',cap.i));
 assert.equal(G.defense(cap,s),mid+6);
 assert(cap.inside.includes('walls')&&cap.inside.includes('defences'));
 q.tech=[21,22,0,1,3,4,6,7,27];q.era=4;assert.equal(G.age(q),4);
 const from=G.around(s,cap.i).find(t=>t.type&&t.type!==4&&!G.city(t));
 from.owner=q.id;from.troops=8;from.b='';delete from.camp;q.chart.fill(true);q.left=3;s.active=q.id;
 const blow=G.actions(s,q,cap,from).find(a=>a.key==='move');
 assert(pct(blow)>=99);
 assert(G.play(s,q,'move',cap.i,from.i));
 assert.equal(cap.owner,q.id);assert.equal(cap.b,'city');
 assert(cap.inside.includes('walls')&&cap.inside.includes('defences'));
}
console.log('All campaign, city, fleet, merge, mountain, order scaling and simultaneous turn tests passed.');
{
 for(let n=2;n<=4;n++)for(let type=0;type<4;type++)for(let seed=1;seed<=12;seed++){
  const seats=roster(2).slice(0,n),s=G.create(seats,seed,type);
  const digest=state=>state.map.map(t=>t.resource);
  assert.deepEqual(digest(s),digest(G.create(seats,seed,type)));
  assert.deepEqual([s.w,s.h],G.sizes[n]);
  for(const key of G.sources)assert(digest(s).includes(key));
  for(const t of s.map)if(t.resource)assert(t.type?t.type!==4:t.resource==='oil');
  for(const p of s.players){
   assert(G.known(s,p,p.capital));
   assert(s.map.some(t=>!G.known(s,p,t.i)));
   for(const t of s.map)if(!G.known(s,p,t.i))assert.equal(G.claimCost(s,p,t),0)
  }
 }
 const s=G.create(roster(2).slice(0,2),968),[p,q]=s.players;
 p.era=5;p.tech=G.syllabus.slice(0,5).flat();G.explore(s,p);
 assert.equal(G.age(p),5);assert(p.chart.every(Boolean));assert(q.chart.includes(false));
 const plot=G.owned(s,p).filter(t=>!t.b);
 for(const t of s.map)delete t.resource;
 p.gold=p.ind=5000;p.left=10;
 assert(!G.play(s,p,'coal',plot[0].i));
 p.tech.push(12);
 const expected={coal:3,oil:5,nuclear:9,grid:6};
 for(const key of G.sources){
  const site=plot[1];site.resource=key;
  const build=G.actions(s,p,plot[0]).find(a=>a.key===key);
  assert(G.affordable(s,p,build));
  if(key!=='coal')assert(build.label.startsWith('Upgrade'));
  assert(G.play(s,p,key,plot[0].i));
  assert.equal(G.income(s,p).power,expected[key]);
  assert.equal(G.income(s,p).fuel,G.resources[key].cost);
  assert(!G.play(s,p,key,plot[2].i));
  site.owner=q.id;
  assert.equal(G.income(s,p).power,0);
  assert.equal(G.income(s,p).fuel,0);
  site.owner=p.id;site.camp=true;
  assert.equal(G.income(s,p).power,0);
  delete site.camp;
  assert.equal(G.income(s,p).power,expected[key])
 }
 p.tech.push(15);assert.equal(G.income(s,p).power,12);
 const migrated=JSON.parse(JSON.stringify(s));delete migrated.deposits;
 for(const t of migrated.map)delete t.resource;
 G.upgrade(migrated);
 assert.equal(G.income(migrated,migrated.players[0]).power,12);
}
{
 // Only a completed discovery in the wonder's own era permits the first stage.
 for(const [k,w] of G.wonders.entries()){
  assert.equal(G.techEra(w.tech),k);
  assert(G.unlocks(w.tech).includes(w.name));
  const s=G.create(roster(2).slice(0,2),5),p=s.players[0];
  p.gold=p.ind=200;p.era=k;p.tech=G.syllabus.slice(0,k+1).flat().filter(t=>t!==w.tech);
  p.research=w.tech;
  assert.equal(G.age(p),k);
  assert(!G.play(s,p,w.key,p.capital));
  assert.deepEqual([p.gold,p.ind,p.left,p.works],[200,200,3,{}]);
  p.tech.push(w.tech);p.research=null;
  assert(G.play(s,p,w.key,p.capital));
  p.tech.pop(); // Simulate a save made before the prerequisite existed.
  s.round++;
  const loaded=G.upgrade(JSON.parse(JSON.stringify(s)));
  assert(G.play(loaded,loaded.players[0],w.key,p.capital));
  assert.equal(loaded.players[0].works[k].done,2)
 }
}
{
 const s=G.create(roster(2).slice(0,2),5);
 for(const p of s.players){p.gold=100;p.ind=100;p.tech.push(G.wonders[0].tech)}
 for(let i=0;i<6;i++){
  const p=s.players[s.active];
  assert(!G.play(s,p,'wonder:1',p.capital));
  assert(G.play(s,p,'wonder:0',p.capital));
  assert(!G.play(s,p,'wonder:0',p.capital));
  assert.equal(s.wonders[0],null);
  G.next(s)
 }
 assert.equal(s.wonders[0],0);
 const [winner,other]=s.players;
 assert.equal(G.income(s,winner).food,8);
 assert.equal(other.gold,100-42+21+3*G.income(s,other).gold);
 assert.equal(other.ind,100-30+15+3*G.income(s,other).ind);
 assert(!G.wonderAction(s,other,0));assert(!other.works[0])
 // The wonder stands in the winner's capital, which the announcement names.
 const cap=s.map[winner.capital];
 assert.equal(cap.wonder,0);
 assert.deepEqual(s.wonderOrigins[0],{by:0,r:s.round-1,at:cap.i,city:cap.name});
 assert(s.news.some(n=>n.msg.startsWith(winner.name+' completes '+G.wonders[0].name+' in '+cap.name+'.')));
 // One wonder per city: a nation whose only city holds one cannot start another.
 winner.tech=G.syllabus.slice(0,2).flat();winner.era=1;winner.funded=0;
 assert.equal(G.age(winner),1);
 assert.equal(G.wonderSites(s,winner).length,0);
 assert(!G.wonderAction(s,winner,1));
 // A second city opens one more project, and its finished wonder goes there.
 const town=G.owned(s,winner).find(t=>!G.city(t)&&t.type);
 Object.assign(town,{b:'city',name:'Second Town',pop:1});
 assert(G.wonderAction(s,winner,1));
 winner.works[1]={start:1,done:G.wonders[1].steps};
 assert(!G.wonderAction(s,winner,2));
 s.active=0;G.next(s);while(s.active!==0)G.next(s);
 assert.equal(s.wonders[1],0);assert.equal(town.wonder,1);assert.equal(s.wonderOrigins[1].city,'Second Town');
 // A finished wonder waits while every city of its builder already holds one.
 winner.works[2]={start:1,done:G.wonders[2].steps};
 s.active=0;G.next(s);while(s.active!==0)G.next(s);
 assert.equal(s.wonders[2],null);assert(winner.works[2])
}
{
 const {id,seats}=api({cmd:'create',players:roster(2).slice(0,2)});
 const view=seats.map(secret=>api({cmd:'join',id,secret}).game);
 for(const [i,s] of view.entries()){
  const p=s.players[i],q=s.players[1-i];
  assert(!s.seed&&!q.chart);assert.equal(q.capital,-1);
  for(const t of s.map)if(!p.chart[t.i])assert(t.hidden&&!t.resource&&!t.name&&t.owner===-1);
 }
 // The server rejects premature orders, even on the round research finishes.
 const study=G.wonders[0].tech;
 let game=view[0];
 for(let round=1;round<=G.fee(study)+1;round++){
  const ready=game.players.map(p=>p.tech.includes(study));
  for(const [i,secret] of seats.entries()){
   const actions=game.players[i].works[0]?[]:[['wonder:0',view[i].players[i].capital,null,i,null]];
   api({cmd:'plan',id,secret,round,study,actions,treaties:[]})
  }
  game=api({cmd:'join',id,secret:seats[0]}).game;
  assert.equal(game.round,round+1);
  for(const p of game.players)assert.equal(!!p.works[0],ready[p.id]);
  if(ready.every(Boolean))break
 }
 assert(game.players.every(p=>p.works[0]?.done===1))
}
console.log('Passed regional resources, plant upgrades, shortages, chart privacy, satellites and wonder races.');
{
 const s=G.create(roster(2).slice(0,2),424),[p,q]=s.players;
 const home=G.owned(s,p).find(t=>!G.city(t));
 for(const t of s.map)delete t.resource;
 for(const key of G.sources){
  home.resource=key;
  const tech=G.obligation[key];
  p.tech=[];
  assert(!G.discovered(s,p,home));
  assert.equal(G.supply(s,p)[key].sites,0);
  p.tech=[tech];assert(G.discovered(s,p,home));
  assert.equal(G.supply(s,p)[key].sites,1);
  q.chart[home.i]=true;assert(!G.discovered(s,q,home));
  p.chart[home.i]=false;assert(!G.discovered(s,p,home));
  G.explore(s,p);assert(G.discovered(s,p,home));
 }
 p.tech=G.syllabus.slice(0,5).flat().filter(k=>![6,9,32].includes(k));p.era=5;
 G.explore(s,p);assert(p.chart.every(Boolean));
 for(const key of G.sources){home.resource=key;assert(!G.discovered(s,p,home))}
 home.resource='coal';p.science=1000;p.research=6;
 G.next(s);G.next(s);
 assert(G.discovered(s,p,home));
 assert(s.news.some(n=>n.who===p.id&&n.msg.includes('Coal survey complete. 1 site charted, 1 controlled.')));
 const {id,seats}=api({cmd:'create',players:roster(2).slice(0,2)});
 for(const secret of seats){
  const data=api({cmd:'join',id,secret});
  assert(data.game.map.every(t=>!t.resource));
 }
}
console.log('Passed tech-gated resource discovery, AI and human chart separation and multiplayer redaction.');
{
 // Nuclear weapons glass a tile outright. Thermonuclear blasts can spread. Wasteland stays until a costly Resilience reclamation.
 const s=G.create(roster(2).slice(0,2),7,0),[p,q]=s.players;
 s.active=p.id;p.gold=p.ind=q.gold=q.ind=9000;p.left=q.left=20;p.era=4;
 p.tech=[...new Set([...G.syllabus.slice(0,4).flat(),...G.syllabus[4]])];
 p.chart.fill(true);q.chart.fill(true);
 assert(!G.strikeTargets(s,p).some(t=>t.owner===p.id));
 assert(!G.play(s,p,'strike',q.capital,p.capital));
 const open=G.owned(s,p).filter(t=>!G.city(t)&&t.type&&t.type!==4);
 const silo=open.find(t=>t.type===1),uranium=open.filter(t=>t!==silo);
 for(const t of open)delete t.resource;
 uranium[0].resource='nuclear';
 const cap=s.map[p.capital];
 assert(G.actions(s,p,cap).some(a=>a.key==='warhead')&&!G.actions(s,p,cap).some(a=>a.key==='fusionhead'));
 assert(G.play(s,p,'warhead',cap.i));
 assert.deepEqual(p.arsenal,['fission']);
 assert(G.actions(s,p,cap).find(a=>a.key==='warhead').blocked);
 uranium[1].resource='nuclear';uranium[2].resource='nuclear';uranium[3].resource='nuclear';
 assert(G.play(s,p,'warhead',cap.i)&&G.play(s,p,'warhead',cap.i));
 assert.equal(p.arsenal.length,3);
 assert(G.actions(s,p,cap).find(a=>a.key==='warhead').blocked.includes('limit'));
 assert(G.play(s,p,'weaponsilo',silo.i));
 assert(G.launches(silo)&&!G.launches(silo,s),'an unpowered weapon silo cannot launch');
 G.owned(s,p).filter(u=>u!==silo&&!G.city(u)&&!u.b&&u.type).slice(0,2).forEach(u=>u.b='hydro');
 assert(G.launches(silo,s));
 const army=G.owned(s,q).find(t=>!G.city(t)&&t.type===1);
 army.troops=40;
 assert(G.defense(army,s)>30);
 assert(G.play(s,p,'strike',army.i,silo.i));
 assert.equal(army.troops,0);assert.equal(army.b,'');assert(army.fallout);assert.equal(army.owner,q.id);
 assert(s.news.some(n=>n.strike&&!n.strike.thermo&&n.strike.hits.some(h=>h.label.includes('army of 40'))));
 assert(!G.actions(s,q,army).some(a=>a.key==='farm'||a.key==='reclaim'));
 const york=G.around(s,q.capital).find(t=>t.owner===q.id&&t.type&&t.type!==4);
 Object.assign(york,{b:'city',name:'York',pop:2});q.pop+=2;
 s.wonders[4]=q.id;
 const old=q.capital,oldName=s.map[old].name;
 assert(G.play(s,p,'strike',old,silo.i));
 assert(s.map[old].fallout&&!G.city(s.map[old]));
 assert(!q.out);assert.equal(q.capital,york.i);assert.equal(q.cap,'York');assert.equal(s.wonders[4],q.id);
 assert(s.news.some(n=>n.msg.includes(oldName)&&n.strike));
 s.pacts['0-1']=s.round+5;
 assert(!G.strikeTargets(s,p).some(t=>t.owner===q.id));
 delete s.pacts['0-1'];
 p.tech.push(34);
 assert(G.play(s,p,'fusionhead',cap.i));
 assert(p.arsenal.includes('thermo'));
 const center=s.map.find(t=>t.type===1&&t.owner<0&&!t.fallout&&!G.around(s,t.i).some(n=>n.i===silo.i||n.i===york.i||n.i===p.capital));
 const want=new Set([center.i,...G.nuclearSplash(s,center.i)]);
 assert(G.play(s,p,'fusion',center.i,silo.i));
 for(const t of s.map)if(!t.world)assert.equal(!!t.fallout,want.has(t.i)||t===army||t.i===old);
 assert.equal(G.nuclearSplash(s,center.i).join(),G.nuclearSplash(s,center.i).join());
 s.active=q.id;
 q.tech=G.syllabus.slice(0,7).flat();q.era=6;
 const reclaim=G.actions(s,q,army).find(a=>a.key==='reclaim');
 assert(reclaim.g>=400&&reclaim.i>=500);
 assert(G.play(s,q,'reclaim',army.i));
 assert(!army.fallout);
 s.active=p.id;
 assert(G.play(s,p,'warhead',cap.i));
 const sea=s.map.find(t=>!t.type&&!t.fallout);
 Object.assign(sea,{owner:p.id,fleet:true,vessel:'sub',troops:3});
 const dump=s.map.find(t=>t.type===2&&t.owner<0&&!t.fallout);
 assert(G.launches(sea)&&G.play(s,p,'strike',dump.i,sea.i));
 assert(dump.fallout&&!sea.fallout);
 assert(G.play(s,p,'strike',york.i,silo.i));
 assert(q.out);assert.equal(s.wonders[4],null);assert.equal(york.owner,-1);
 assert(!G.owned(s,p).includes(york));
}
console.log('Passed nuclear weapons, thermonuclear splash, wasteland and reclamation.');

{
 const s=G.create([{name:'Albion',cap:'London',trait:0,ai:false,color:0},{name:'Gaul',cap:'Paris',trait:1,ai:false,color:1}],11),[p,q]=s.players;
 p.era=q.era=7;p.tech=q.tech=G.syllabus.slice(0,8).flat();
 G.explore(s,p);G.explore(s,q);
 p.chart=q.chart=Array(s.map.length).fill(true);
 p.stage=q.stage=3;p.gold=5000;p.ind=5000;p.left=12;p.stock={moon:800,mars:800,belt:800};
 s.active=p.id;
 const earth=s.map[p.capital];
 assert(!G.actions(s,p,earth).some(a=>a.key==='satellite'));
 const moon=s.map.find(t=>t.world==='moon'&&G.canSettle(t)&&!t.hidden);
 const foe=s.map.find(t=>t.world==='moon'&&G.canSettle(t)&&!t.hidden&&t!==moon);
 Object.assign(moon,{owner:p.id,b:'city',name:'Selene',pop:2});
 Object.assign(foe,{owner:q.id,b:'city',name:'Tycho',pop:2,troops:6});
 assert(!G.play(s,p,'driver',foe.i,moon.i));
 const offer=G.actions(s,p,moon).find(a=>a.key==='satellite');
 assert.equal(offer.g,46);assert.equal(offer.i,58);assert.equal(offer.store,'moon');
 const gold=p.gold,local=p.stock.moon;
 assert(G.play(s,p,'satellite',moon.i));
 assert.equal(p.drivers.moon,1);assert.equal(p.gold,gold-46);assert.equal(p.stock.moon,local-58);
 assert(!G.driverTargets(s,p,'moon').some(t=>!t.world||t.owner===p.id));
 assert(!G.play(s,p,'driver',earth.i,moon.i));assert(!earth.fallout);
 const marsTile=s.map.find(t=>t.world==='mars'&&G.canSettle(t));
 assert(!G.play(s,p,'driver',marsTile.i,moon.i));
 assert(G.play(s,p,'driver',foe.i,moon.i));
 assert.equal(foe.troops,0);assert.equal(foe.b,'');assert.equal(foe.name,undefined);assert(!foe.fallout);assert.equal(foe.owner,q.id);
 assert.equal(p.drivers.moon,0);assert(!q.out);
 const hit=s.news.find(n=>n.strike);
 assert(hit.strike.driver&&hit.strike.thermo===false&&hit.msg.includes('Tycho')&&hit.strike.hits.length===1);
 for(let n=0;n<4;n++)assert(G.play(s,p,'satellite',moon.i));
 assert.equal(p.drivers.moon,4);
 assert(G.actions(s,p,moon).find(a=>a.key==='satellite').blocked);
 assert(!G.play(s,p,'satellite',moon.i));
 const mars=s.map.find(t=>t.world==='mars'&&G.canSettle(t)&&!t.hidden);
 const rival=s.map.find(t=>t.world==='mars'&&G.canSettle(t)&&!t.hidden&&t!==mars);
 Object.assign(mars,{owner:p.id,b:'city',name:'Ares',pop:1});
 Object.assign(rival,{owner:q.id,b:'city',name:'Hellas',pop:1});
 assert(G.play(s,p,'satellite',mars.i));
 assert.equal(p.drivers.moon,4);assert.equal(p.drivers.mars,1);
 s.pacts['0-1']=s.round+40;
 assert(!G.driverTargets(s,p,'mars').some(t=>t.i===rival.i));
 delete s.pacts['0-1'];
 assert(G.play(s,p,'driver',rival.i,mars.i));
 assert(!rival.fallout&&rival.b===''&&rival.owner===q.id);
 const rock=s.map.find(t=>t.world==='belt'&&t.type>=20&&t.type<=22);
 const belt=s.map.find(t=>t.world==='belt'&&G.canSettle(t)&&t!==rock);
 Object.assign(rock,{owner:q.id,troops:5});
 Object.assign(belt,{owner:p.id,b:'city',name:'Ceres',pop:1});
 assert(G.play(s,p,'satellite',belt.i));
 assert(G.play(s,p,'driver',rock.i,belt.i));
 assert.equal(rock.troops,0);assert(!rock.fallout);assert.equal(rock.owner,q.id);
 assert(!G.strikeTargets(s,p).some(t=>t.world));
 p.arsenal=['fission'];
 assert(!G.play(s,p,'strike',foe.i,earth.i));
 assert(!foe.fallout);
}
console.log('Passed mass driver satellites on the Moon, Mars and the Belt.');

require('./world-tests');
require('./government-tests');
