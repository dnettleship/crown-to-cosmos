'use strict';
const assert=require('node:assert/strict'),G=require('./engine'),Worlds=require('./worlds'),{api}=require('./server');
const roster=n=>G.nations.slice(0,n).map(([name,cap,trait],color)=>({name,cap,trait,color,ai:false}));
function advance(s,p,j){
 s.round=1+s.pace*j;p.era=j;p.tech=G.syllabus.slice(0,j).flat();
 p.gold=p.ind=2000;p.left=10;G.explore(s,p);
 assert.equal(G.age(p),j)
}
function round(s){s.active=s.players.length-1;G.next(s)}
function setup(){
 const s=G.create(roster(2),45),p=s.players[0];
 advance(s,p,6);
 const home=s.map[p.capital];home.troops=8;
 for(const t of G.owned(s,p).filter(t=>!G.city(t)).slice(0,2)){t.b='grid';t.resource='grid'}
 return s
}
for(let n=2;n<=4;n++)for(let type=0;type<4;type++)for(let seed=1;seed<=8;seed++){
 const s=G.create(roster(n),seed,type),[p,q]=s.players,initial=structuredClone(s.map);
 assert.equal(G.layout(s,p).h,s.homeH);
 advance(s,p,2);
 assert(!s.poles);assert(s.h>s.homeH);
 const south=s.map.filter(t=>t.region==='south'&&t.type);
 assert.equal(south.filter(t=>t.tribe).length,2);
 assert(south.every(t=>t.owner===-1&&!G.known(s,q,t.i)));
 for(const k of [1,3,4,6,7,8])assert(south.some(t=>t.type===k),'Southern terrain '+k);
 const remaining=new Set(south);let count=0;
 while(remaining.size){
  const group=new Set([remaining.values().next().value]);count++;
  for(const t of group){remaining.delete(t);for(const u of G.around(s,t.i))if(remaining.has(u))group.add(u)}
 }
 assert.equal(count,n===2?1:2);
 advance(s,p,3);assert.equal(G.layout(s,q).h,s.homeH);
 for(const key of ['northPole','southPole']){
  const cap=s.map.filter(t=>t.region===key);
  assert(cap.some(t=>t.resource==='oil'));
  assert(cap.filter(t=>t.resource==='nuclear').length>initial.filter(t=>t.resource==='nuclear').length);
  assert(cap.some(t=>G.around(s,t.i).some(u=>!u.type&&u.region!==key)));
 }
 assert(initial.some(t=>t.resource==='nuclear'));
 assert(initial.some(t=>t.resource==='oil'&&t.type));
 assert(south.filter(t=>t.resource==='oil').length>initial.filter(t=>t.resource==='oil'&&t.type).length);
 advance(s,p,7);assert.equal(G.ages[7],'Solar');
 assert.deepEqual(s.map.slice(0,initial.length),initial);
 assert.equal(p.chart.length,s.map.length);assert.equal(q.chart.length,s.map.length);
 assert(s.map.filter(t=>t.world==='moon').every(t=>!G.known(s,p,t.i)));
 assert(s.map.filter(t=>t.world==='mars').every(t=>G.known(s,p,t.i)));
 const belt=s.map.filter(t=>t.world==='belt'),asteroids=belt.filter(t=>!Worlds.emptySpace(t));
 const vacuum=belt.filter(Worlds.vacuum);
 assert(vacuum.length>=s.space.belt.w);
 assert(vacuum.every(t=>G.known(s,p,t.i)&&!G.known(s,q,t.i)&&!G.canSettle(t)));
 for(let x=0;x<s.space.belt.w;x++){
  const column=belt.filter((t,i)=>i%s.space.belt.w===x);
  assert(column.some(G.canSettle)&&column.some(t=>t.type===20))
 }
 assert(asteroids.every(t=>G.known(s,p,t.i)&&!G.known(s,q,t.i)));
 assert(asteroids.filter(G.canSettle).length>=n*2);
 for(const k of [19,20,21,22])assert(asteroids.some(t=>t.type===k));
 const connected=new Set([asteroids[0]]);
 for(const t of connected)for(const u of G.around(s,t.i))if(!Worlds.vacuum(u))connected.add(u);
 assert.equal(connected.size,asteroids.length,'Every asteroid must be reachable without crossing open space');
 for(const t of s.map)for(const u of G.around(s,t.i)){
  assert.equal(G.body(t),G.body(u));assert(G.adjacent(u.i,s).includes(t.i))
 }
 const migrated=G.create(roster(n),seed,type);
 delete migrated.space;delete migrated.flights;delete migrated.homeH;
 Object.assign(migrated.players[0],{tech:[...p.tech],era:p.era});G.upgrade(migrated);
 assert.deepEqual(migrated.map,s.map);
}
{
 const s=G.create(roster(2),284),[p,q]=s.players;
 advance(s,p,2);
 const shore=s.map.find(t=>t.region==='south'&&!t.type&&G.around(s,t.i).some(u=>!u.region));
 const fleet=G.around(s,shore.i).find(u=>!u.region&&!u.type);
 Object.assign(fleet,{fleet:true,troops:4,owner:p.id});G.explore(s,p);
 assert(G.routes(s,fleet).includes(shore.i));assert(G.play(s,p,'sail',shore.i,fleet.i));
 assert(!G.known(s,q,shore.i));
 const tribe=s.map.find(t=>t.guard===3);
 const adjacent=G.around(s,tribe.i).find(t=>t.type&&t.type!==4&&!t.tribe);
 Object.assign(adjacent,{owner:p.id,troops:1});G.explore(s,p);
 assert(!G.claimCost(s,p,tribe));assert(G.play(s,p,'move',tribe.i,adjacent.i));assert(tribe.tribe);
 adjacent.troops=3;assert(G.play(s,p,'move',tribe.i,adjacent.i));assert(!tribe.tribe&&tribe.camp);
 assert(G.play(s,p,'claim',tribe.i));assert(G.play(s,p,'city',tribe.i));
 advance(s,p,5);
 const shelf=s.map.find(t=>G.polar(t)&&t.resource==='nuclear'&&G.coast(s,t));
 const harbour=s.map[p.capital];G.around(s,harbour.i)[0].type=0;
 // Charter coast needs one of your fleets on the water beside the hex.
 assert(!G.claimCost(s,p,shelf));
 const bay=G.around(s,shelf.i).find(t=>!t.type);Object.assign(bay,{fleet:true,troops:2,owner:p.id});
 assert.equal(G.claimCost(s,p,shelf),28);
 assert(G.play(s,p,'claim',shelf.i));assert.deepEqual(G.actions(s,p,shelf),[]);
 assert(!G.citySites(s,p).includes(shelf));
}
{
 const s=setup(),[p,q]=s.players;
 const field=s.map.find(t=>!t.type&&t.resource==='oil'&&!G.around(s,t.i).some(u=>u.owner===p.id));
 const before=G.supply(s,p).oil.sites;
 assert(!G.play(s,p,'platform',field.i));
 Object.assign(field,{owner:p.id,fleet:true,troops:4});
 assert.equal(G.supply(s,p).oil.sites,before);
 p.tech.splice(p.tech.indexOf(9),1);assert(!G.play(s,p,'platform',field.i));
 p.tech.push(9);assert(G.play(s,p,'platform',field.i));
 assert(!G.play(s,p,'platform',field.i));
 const target=G.routes(s,field).find(i=>!s.map[i].type);
 assert(G.play(s,p,'sail',target,field.i));assert.equal(field.platform,p.id);
 assert.equal(G.supply(s,p).oil.sites,before+1);
 advance(s,q,6);s.active=q.id;
 Object.assign(field,{owner:q.id,fleet:true,troops:3});
 assert(G.play(s,q,'captureRig',field.i));assert.equal(G.supply(s,p).oil.sites,before);
 const coast=s.map.find(t=>!t.type&&G.around(s,t.i).some(u=>u.type&&u.type!==4&&u.owner<0));
 coast.resource='oil';G.around(s,coast.i).find(u=>u.type&&u.type!==4&&u.owner<0).owner=q.id;
 assert(G.play(s,q,'platform',coast.i));assert(!coast.fleet&&coast.owner===-1)
}
{
 const s=setup(),[p,q]=s.players,home=s.map[p.capital];
 advance(s,p,7);advance(s,q,7);
 const target=s.map.find(t=>t.world==='mars'&&G.landingSite(s,t));
 assert(G.play(s,p,'launcher',home.i));assert(G.play(s,p,'spaceship',home.i));
 assert(G.play(s,p,'expedition',target.i,home.i));round(s);
 // A rival expands onto the selected hex while the ship is en route.
 target.owner=q.id;round(s);
 assert.equal(home.troops,8);assert.equal(home.ships,1);assert.equal(target.owner,q.id);
 assert(s.news.some(n=>n.msg.includes('diverted')));
 target.owner=-1;s.round=G.turns(s.pace)-1;
 assert(!G.play(s,p,'expedition',target.i,home.i));assert.equal(home.ships,1);
}
for(let culture=0;culture<4;culture++){
 const s=setup(),p=s.players[0],base=s.map[p.capital];p.culture=culture;
 const moon=s.map.find(t=>t.world==='moon'&&G.canSettle(t));
 for(let i=0;i<3;i++){
  assert(!G.known(s,p,moon.i));assert(!G.play(s,p,'expedition',moon.i,base.i));
  const score=G.score(s,p);assert(G.play(s,p,'project',base.i));assert.equal(G.score(s,p),score+45);
  assert(!G.play(s,p,'project',base.i));round(s);assert(!s.win)
 }
 assert(!s.space.mars&&!s.space.belt);assert(G.known(s,p,moon.i));assert(base.launcher&&base.ships===1);
 assert(!G.play(s,p,'move',moon.i,base.i));assert(!G.play(s,p,'claim',moon.i));
 assert(!G.play(s,p,'city',moon.i));assert(!G.play(s,p,'rover',base.i));
 const ind=p.ind;
 assert(G.play(s,p,'expedition',moon.i,base.i));
 assert.equal(base.troops,6);assert.equal(p.ind,ind-60);assert(!G.city(moon));
 assert(G.play(s,p,'spaceship',base.i));assert(!G.play(s,p,'expedition',moon.i,base.i));
 const saved=G.upgrade(JSON.parse(JSON.stringify(s)));round(saved);
 round(s);assert.deepEqual(saved.map[moon.i],moon);assert.equal(moon.owner,p.id);
 assert.equal(moon.name,'Luna '+['Aurora','Zorya','Hikari','Noor'][culture]);
 assert.equal(G.nextCity(s,p),G.cultureNames[culture].cities[0]);
 assert.equal(moon.ships,1);assert.equal(p.stock.moon,40);
 assert(!G.play(s,p,'recruit',moon.i));assert(!G.play(s,p,'library',moon.i));
 const local=p.ind;assert(G.play(s,p,'foundry',moon.i));assert.equal(p.ind,local);
 assert(!G.play(s,p,'rover',moon.i));assert(G.play(s,p,'freight',moon.i,base.i));round(s);
 assert.equal(p.stock.moon,110);assert.equal(moon.ships,2);
 assert(G.play(s,p,'rover',moon.i));assert.equal(moon.troops,5);
 const near=G.around(s,moon.i)[0];assert(G.play(s,p,'claim',near.i));
 assert(G.play(s,p,G.improvements[near.type][0],near.i));assert(!G.play(s,p,'farm',near.i));
 advance(s,p,7);const mars=s.map.find(t=>t.world==='mars'&&G.canSettle(t));
 assert(!G.play(s,p,'move',mars.i,moon.i));assert(G.play(s,p,'expedition',mars.i,moon.i));
 round(s);assert(!G.city(mars));round(s);assert(G.city(mars));
 assert.equal(mars.name,'Ares '+['Aurora','Zorya','Hikari','Noor'][culture]);
 assert(G.play(s,p,'crawler',mars.i));assert(!G.play(s,p,'rover',mars.i));
 assert(G.play(s,p,'transport',base.i,mars.i));assert.equal(mars.troops,1);
 round(s);round(s);assert.equal(base.troops,11);assert.equal(base.ships,1);
 assert(G.play(s,p,'ferry',mars.i,base.i));round(s);round(s);assert.equal(mars.ships,1);
 s.round=G.turns(s.pace);round(s);assert.equal(s.win.why,'legacy')
}
{
 // Older Solar saves must gain the new chart without moving the other worlds or their flights.
 const s=setup(),p=s.players[0],base=s.map[p.capital];
 advance(s,p,7);
 Object.assign(base,{launcher:true,ships:1});
 const mars=s.map.find(t=>t.world==='mars'&&G.landingSite(s,t));
 assert(G.play(s,p,'expedition',mars.i,base.i));
 const old=structuredClone(s);
 old.map.length=old.space.belt.start;delete old.space.belt;
 for(const q of old.players){q.chart.length=old.map.length;delete q.stock.belt}
 G.upgrade(old);
 assert.deepEqual(old.map,s.map);assert.deepEqual(old.flights,s.flights);
 assert.deepEqual(old.players[0].chart,p.chart);assert.equal(old.players[0].stock.belt,0);
 round(old);round(old);assert(G.city(old.map[mars.i]));
}
{
 // Launch directly from Earth, before completing the lunar programme.
 const s=setup(),[p,q]=s.players,base=s.map[p.capital];
 advance(s,p,7);Object.assign(base,{launcher:true,ships:1});
 const belt=s.map.filter(t=>t.world==='belt'),gap=belt.find(Worlds.gap);
 const site=belt.find(t=>G.landingSite(s,t)&&G.around(s,t.i).some(u=>u.type===20));
 const metal=G.around(s,site.i).find(u=>u.type===20);
 assert.equal(site.type,19);assert(!G.access(q,'belt'));assert(!G.known(s,q,site.i));
 assert.deepEqual(G.around(s,gap.i),[]);assert.deepEqual(G.actions(s,p,gap),[]);
 assert(!G.play(s,p,'expedition',gap.i,base.i));assert(!G.play(s,p,'expedition',metal.i,base.i));
 assert(!G.play(s,p,'move',site.i,base.i));assert(!G.play(s,p,'claim',site.i));
 const gold=p.gold,ind=p.ind;
 assert(G.play(s,p,'expedition',site.i,base.i));assert.equal(s.flights[0].due,s.round+3);
 assert.equal(p.gold,gold-60);assert.equal(p.ind,ind-60);assert.equal(base.troops,6);
 const saved=G.upgrade(JSON.parse(JSON.stringify(s)));
 round(s);round(s);assert(!G.city(site));const before=G.score(s,p);round(s);
 round(saved);round(saved);round(saved);assert.deepEqual(saved.map[site.i],site);
 assert(G.city(site)&&G.pad(site));assert.equal(site.name,'Ceres Aurora');assert.equal(site.ships,1);
 assert(G.score(s,p)>before);assert.equal(p.stock.belt,40);
 const earth=p.ind;
 assert(G.play(s,p,'claim',metal.i));assert(!G.play(s,p,'city',metal.i));
 assert(G.play(s,p,'oreMine',metal.i));assert.equal(p.ind,earth);assert.equal(p.stock.belt,10);
 assert.equal(G.income(s,p).production.belt,30);
 assert(!G.play(s,p,'hopper',site.i));round(s);
 assert(!G.play(s,p,'crawler',site.i));assert(G.play(s,p,'hopper',site.i));
 assert.equal(site.troops,5);assert.equal(G.force(p,false,'belt').range,4);
 const reach=G.landRoutes(s,p,site);
 assert(reach.length>G.adjacent(site.i,s).length&&reach.every(i=>s.map[i].world==='belt'&&!Worlds.emptySpace(s.map[i])));
 assert(G.play(s,p,'move',metal.i,site.i));
 round(s);assert(G.play(s,p,'smelter',site.i));assert.equal(G.income(s,p).production.belt,48);
 round(s);const inc=G.income(s,p);assert(G.play(s,p,'exchangeBelt',site.i));
 assert.equal(G.income(s,p).gold,inc.gold+14);
 round(s);round(s);const stock=p.stock.belt;
 assert(G.play(s,p,'freight',base.i,site.i));assert.equal(p.stock.belt,stock-80);
 round(s);round(s);const expected=p.ind+G.income(s,p).ind+80;round(s);
 assert.equal(p.ind,expected);assert.equal(base.ships,1);
 s.round=G.turns(s.pace)-2;assert(!G.play(s,p,'ferry',site.i,base.i))
}
{
 // A Mars launch can still reach the belt on the last turn of a campaign.
 const s=setup(),p=s.players[0];advance(s,p,7);
 const mars=s.map.find(t=>t.world==='mars'&&G.canSettle(t));
 Object.assign(mars,{owner:p.id,b:'city',name:'Ares',ships:1,troops:4,pop:1});p.stock.mars=60;
 const site=s.map.find(t=>t.world==='belt'&&G.landingSite(s,t));
 assert.deepEqual(G.flightCost('moon','belt'),{rounds:3,g:60});
 assert.deepEqual(G.flightCost('belt','mars'),{rounds:1,g:20});
 s.round=G.turns(s.pace)-1;
 assert(G.play(s,p,'expedition',site.i,mars.i));assert.equal(p.stock.mars,0);assert.equal(p.gold,1980);
 round(s);assert(G.city(site));assert.equal(site.troops,2)
}
{
 // The AI should use the same launch, arrival and settlement rules.
 const s=setup(),p=s.players[0];p.stage=2;
 G.aiTurn(s,p);assert.equal(p.stage,3);assert(s.flights.some(f=>f.by===p.id));round(s);
 assert(G.owned(s,p).some(t=>t.world==='moon'&&G.city(t)));
 // A trade pact keeps a nuclear strike from ending the campaign before the flight arrives.
 advance(s,p,7);s.pacts['0-1']=s.round+40;G.aiTurn(s,p);round(s);round(s);
 assert(G.owned(s,p).some(t=>t.world==='mars'&&G.city(t)));
 G.aiTurn(s,p);round(s);round(s);round(s);
 assert(G.owned(s,p).some(t=>t.world==='belt'&&G.city(t)))
}
for(const world of ['mars','belt']){
 // Give the network resolver a deterministic late-game campaign.
 const s=setup(),[p,q]=s.players;
 advance(s,p,7);p.stage=3;G.explore(s,p);
 const from=s.map[p.capital],to=s.map.find(t=>t.world===world&&G.canSettle(t));
 Object.assign(from,{launcher:true,ships:1});
 const create=G.create;let room;
 try{G.create=()=>s;room=api({cmd:'create',players:roster(2)})}finally{G.create=create}
 const request=(id,opts={})=>api({cmd:'join',id:room.id,secret:room.seats[id],...opts}).game;
 assert(request(1).map[to.i].hidden);
 const plan=(id,actions=[])=>request(id,{cmd:'plan',round:s.round,treaties:[],actions});
 plan(0,[['expedition',to.i,from.i,-1,null]]);plan(1);
 assert.equal(request(0).flights.length,1);assert.equal(request(1).flights.length,0);
 assert(!request(1).players[0].stock);assert(!G.known(s,q,to.i));
 if(world==='belt'){plan(1);plan(0);assert(!G.city(request(0).map[to.i]))}
 plan(1);plan(0);assert(G.city(request(0).map[to.i]));assert(request(1).map[to.i].hidden)
}
{
 // The Expanse starts with two complete holdings and no claims on vacuum.
 const {Expanse}=require('./modern');
 for(const pace of G.paces)for(const seat of [0,1]){
  const s=Expanse.create(143,pace,1,seat),earth=s.players[seat],mars=s.players[1-seat];
  assert.equal(s.scenario,'expanse');assert.equal(G.year(s.round,pace),2075);
  assert.deepEqual(s.players.map(p=>p.ai),[false,false]);
  assert.deepEqual([earth.name,G.culture(earth),mars.name,G.culture(mars)],['Earth',0,'Mars',1]);
  for(const p of s.players){
   const cap=s.map[p.capital];
   assert.equal(G.body(cap),p.name.toLowerCase());assert.equal(cap.owner,p.id);
   assert(G.pad(cap)&&cap.ships);assert.equal(G.age(p),7);
   assert(s.map.every(t=>G.known(s,p,t.i)));
   assert.equal(G.owned(s,p).filter(G.city).length,8);
   assert.equal(cap.wonder,s.wonders.indexOf(p.id),'the starting wonder stands in the capital');
   for(const world of Object.keys(G.worldNames)){
    assert(G.access(p,world));
    if(world!==G.body(cap))assert(s.map.some(t=>G.body(t)===world&&G.flightsTo(s,p,cap,t).length))
   }
  }
  for(const t of s.map){
   if(Worlds.emptySpace(t)){
    assert.equal(t.owner,-1);assert(!t.b&&!t.troops);
    assert.equal(G.claimCost(s,mars,t),0);assert.deepEqual(G.actions(s,mars,t),[]);
    assert.deepEqual(G.flightsTo(s,earth,s.map[earth.capital],t),[]);
   }else if(t.type)assert.equal(t.owner,['mars','belt'].includes(t.world)?mars.id:earth.id)
  }
  assert.deepEqual(G.upgrade(JSON.parse(JSON.stringify(s))).map,s.map);
 }
 // Find a route that requires crossing vacuum within the hopper's range.
 const s=Expanse.create(1,15,1,1),p=s.players[0],belt=G.owned(s,p).filter(t=>t.world==='belt');
 let crossed=false;
 for(const start of belt){
  const rockOnly=new Set([start.i]);
  for(let j=0;j<4;j++)for(const i of [...rockOnly])for(const u of G.around(s,i))if(!Worlds.vacuum(u))rockOnly.add(u.i);
  const dest=G.landRoutes(s,p,start).find(i=>!rockOnly.has(i));
  if(dest===undefined)continue;
  start.troops=3;
  assert(!G.play(s,p,'move',s.map.find(Worlds.vacuum).i,start.i));
  const before=s.map[dest].troops;
  assert(G.play(s,p,'move',dest,start.i));assert.equal(s.map[dest].troops,before+3);
  crossed=true;break
 }
 assert(crossed);
}
{
 const room=api({cmd:'create',scenario:'expanse',seat:1});
 assert.equal(room.seats.length,2);
 const join=id=>api({cmd:'join',id:room.id,secret:room.seats[id]}).game;
 const s=join(0),p=s.players[0],from=s.map[p.capital];
 assert.equal(p.name,'Mars');assert.equal(join(1).players[1].name,'Earth');
 assert(s.map.some(Worlds.vacuum));
 const to=s.map.find(t=>!t.world&&G.landingSite(s,t,p));
 for(const round of [s.round,s.round+1])for(const id of [0,1]){
  const actions=!id&&round===s.round?[['expedition',to.i,from.i,to.owner]]:[];
  api({cmd:'plan',id:room.id,secret:room.seats[id],round,actions,treaties:[]})
 }
 const landed=join(1).map[to.i];
 assert(G.pad(landed)&&landed.ships===1&&landed.owner===0);
}
// Invasions. The rival (seat 1) never acts, so only the attacking AI moves. Each step is one AI turn.
function campaign(s,p,rounds,done){
 for(let r=0;r<rounds&&!done();r++){
  s.round++;s.active=p.id;p.left=4;p.gold=p.ind=2000;
  for(const w of Worlds.spaceWorlds)p.stock[w]=2000;
  G.aiTurn(s,p)
 }
 return done()
}
{
 // Sea: on an archipelago no army can reach the rival's island overland. The AI loads its fleet,
 // keeps a garrison at home, sails across and lands troops beside the rival's coastal city.
 const s=G.create(roster(2),3,1),[p,q]=s.players;p.ai=true;
 s.round=2*s.pace+1;p.chart.fill(true);p.tech.push(24);
 const port=G.owned(s,p).find(t=>!G.city(t)&&G.coast(s,t));port.b='harbour';
 const home=s.map[p.capital];home.troops=12;
 const water=G.around(s,port.i).find(u=>!u.type);
 Object.assign(water,{fleet:true,owner:p.id,troops:4});
 const island=[s.map[q.capital]];
 for(const t of island)for(const u of G.around(s,t.i))if(u.type&&!island.includes(u))island.push(u);
 const town=island.find(t=>!G.city(t)&&G.coast(s,t)&&!G.around(s,t.i).some(G.city));
 Object.assign(town,{owner:q.id,b:'city',name:'Harbourtown',pop:1,troops:2});
 const ashore=()=>G.around(s,town.i).some(u=>u.owner===p.id&&u.type&&u.troops)||town.owner===p.id;
 assert(campaign(s,p,25,ashore),'the AI never landed troops beside an overseas city');
 assert(home.troops>=6,'the AI emptied its capital to invade');
}
for(const world of Worlds.spaceWorlds){
 // Space: the rival's colony is too strong for any single march. The AI gathers local units at
 // its nearest colony and takes it with several marches.
 const s=setup(),[p,q]=s.players;p.ai=true;
 advance(s,p,7);advance(s,q,7);p.stage=q.stage=3;G.explore(s,p);G.explore(s,q);
 // This scenario is a conventional siege. Nuclear weapons would glass the colony instead.
 for(const n of [p,q])n.tech=n.tech.filter(k=>k<33);
 s.round=2*s.pace+1;
 const tiles=s.map.filter(t=>t.world===world&&G.canSettle(t));
 // Two colonies three hexes apart, with nothing in between to claim first.
 const dist=(a,b)=>{let seen=new Set([a.i]),edge=[a.i];for(let d=0;d<9;d++){if(seen.has(b.i))return d;edge=edge.flatMap(i=>G.adjacent(i,s)).filter(i=>!seen.has(i)&&seen.add(i))}return 9};
 let ours,theirs;
 for(const a of tiles){theirs=tiles.find(b=>dist(a,b)===3);if(theirs){ours=a;break}}
 Object.assign(ours,{owner:p.id,b:'city',name:'Base',pop:1,troops:3});
 Object.assign(theirs,{owner:q.id,b:'city',name:'Target',pop:1,troops:6});
 const u=G.force(p,false,world);
 assert(G.marchSize(p,ours)*u.atk<=G.defense(theirs,s),'the target should need more than one march');
 assert(campaign(s,p,20,()=>theirs.owner===p.id),'the AI never took the rival colony on '+world);
}
{
 // Last stand: a nation down to two cities reinforces only while its income pays the new upkeep.
 const s=G.create(roster(2),46),p=s.players[0];
 advance(s,p,4);
 const cap=s.map[p.capital],reinforce=()=>G.actions(s,p,cap).find(a=>a.key==='recruit');
 const sites=G.owned(s,p).filter(t=>!G.city(t)&&t.type&&t.type!==4&&!t.world).slice(0,2);
 for(const t of sites){t.b='city';t.name='Test '+t.i}
 assert.equal(G.owned(s,p).filter(G.city).length,3);
 cap.troops=600;
 assert(G.income(s,p).ind<0||G.income(s,p).gold<0,'the army should outrun income');
 assert(!G.actions(s,p,cap).find(a=>a.key==='recruit').blocked,'a nation with three cities reinforces at a loss');
 sites[1].b='';delete sites[1].name;
 const a=reinforce();assert(a.blocked&&a.blocked.includes('2 cities'),'with two cities a large army blocks more troops');
 cap.troops=3;assert(!reinforce().blocked,'a small army is affordable');
 cap.troops=600;
 assert(!G.play(s,p,'recruit',cap.i),'a blocked reinforcement cannot be played');
}
console.log('Passed Earth expansion, polar and offshore resources, programme, colonies, flights, AI, invasion and network tests.');
