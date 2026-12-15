'use strict';
const assert=require('node:assert/strict'),G=require('./engine'),Modern=require('./modern'),Space=require('./space'),{api}=require('./server');
const {gov}=G;
const roster=G.nations.slice(0,2).map(([name,cap,trait],color)=>({name,cap,trait,color,ai:false}));
function advance(s,p,era){
 s.round=1+s.pace*era;p.era=era;p.tech=G.syllabus.slice(0,era).flat();
 p.left=G.orders(p,s);G.explore(s,p)
}
{
 // Earlier dates alone do not unlock politics. Saves made before governments
 // existed can fill in their history, one valid step at a time.
 const s=G.create(roster,43),p=s.players[0];
 p.era=5;assert.deepEqual(G.governmentOptions(p),[]);
 assert(!G.adopt(s,p,'democracy'));
 delete p.governments;advance(s,p,6);G.upgrade(s);
 assert.deepEqual(p.governments,[]);
 assert(!G.adopt(s,p,'gaian'));
 assert(G.adopt(s,p,'communism'));assert(!G.adopt(s,p,'civic'));
 assert(G.adopt(s,p,'cybernetic'));assert(G.adopt(s,p,'gaian'));
 assert(!G.adopt(s,p,'biosphere'));assert(!G.adopt(s,p,'gaian'));
 assert.equal(gov.family(p),'ecologism');
 assert.equal(gov.effects(p).ind,30);assert.equal(gov.effects(p).science,15);
 assert(!gov.valid(['democracy','cybernetic'],5));
 assert(!gov.valid(['democracy','market','gaian'],6));
 assert(!gov.valid(['autocracy','capital'],4));
 assert(!gov.valid(['autocracy','capital','environment','dominion'],7));
}
{
 let paths=0;const seen=new Set();
 function visit(s,era){
  const p=s.players[0];
  if(era===8){
   assert.deepEqual(G.governmentOptions(p),[]);
   const fresh=G.upgrade(JSON.parse(JSON.stringify(s)));
   assert.deepEqual(gov.effects(fresh.players[0]),gov.effects(p));
   assert.deepEqual(G.income(fresh,fresh.players[0]),G.income(s,p));
   paths++;return
  }
  advance(s,p,era);
  const opts=G.governmentOptions(p);
  assert.equal(opts.length,era===7?2:3);
  for(const option of opts){
   seen.add(option.id);
   const copy=structuredClone(s),q=copy.players[0],before=G.score(copy,q);
   assert(G.adopt(copy,q,option.id));
   assert(!G.adopt(copy,q,option.id));
   assert(gov.valid(q.governments,era));
   assert.equal(q.left,G.orders(q,copy));
   assert.equal(G.score(copy,q),before);assert(!copy.win);
   assert.equal(gov.family(q),option.family);
   assert(!option.desc.includes('undefined'));
   assert(Object.values(G.income(copy,q)).filter(x=>typeof x==='number').every(Number.isFinite));
   visit(copy,era+1)
  }
 }
 visit(G.create(roster,735),4);
 assert.equal(paths,54);assert.equal(seen.size,Object.keys(gov.entries).length)
}
{
 const cultures=new Set();
 for(let i=0;i<72;i++){
  const pace=G.paces[i%3],level=(i+1)%3,s=Modern.create(i*30491,pace,level,i%4);
  assert.equal(s.players[0].slot,i%4);
  for(const t of s.map)if(t.owner>=0)assert(s.players[t.owner]);
  assert.equal(G.year(s.round,pace),1940);assert.equal(s.mapType,0);
  assert.equal(s.map.filter(t=>t.b==='castle').length,4);
  assert.equal(s.south,2);assert(s.poles);assert.deepEqual(s.space,{});
  assert.deepEqual(s.players.map(p=>p.ai),[false,true,true,true]);
  assert.deepEqual(s.players.map(p=>G.culture(p)).sort(),[0,1,2,3]);
  cultures.add(s.players[0].culture);
  assert.equal(s.players[0].governments.length,0);
  assert.deepEqual(s.players.slice(1).map(gov.family).sort(),['autocracy','communism','democracy']);
  assert.equal(new Set(s.map.filter(G.city).map(t=>t.name)).size,20);
  assert(s.map.every(t=>!t.type||t.region||t.world||t.hidden||t.owner>=0),'every Old World land hex is owned');
  for(const p of s.players){
   assert(G.cultureNames[p.culture].nations.includes(p.name));
   assert(G.cultureNames[p.culture].capitals.includes(p.cap));
   assert.equal(G.age(p),4);assert.equal(p.tech.length,G.syllabus.slice(0,4).flat().length);
   const unknown=s.map.filter(t=>!G.known(s,p,t.i));
   assert(unknown.some(t=>t.type)&&unknown.every(t=>t.region==='south'&&t.type&&t.owner===-1&&G.around(s,t.i).every(u=>u.type)),'only inland New World land is uncharted');
   assert(!s.map.some(t=>t.resource==='nuclear'&&G.discovered(s,p,t)));
   const tiles=G.owned(s,p),cities=tiles.filter(G.city),inc=G.income(s,p);
   assert.equal(cities.length,5);assert(cities.some(t=>t.region==='south'&&G.coast(s,t)));
   assert(cities.every(t=>!G.around(s,t.i).some(G.city)));
   assert.equal(cities.reduce((v,t)=>v+t.pop,0),p.pop);
   assert.equal(tiles.filter(t=>t.fleet).length,1);
   assert.equal(s.wonders.filter(owner=>owner===p.id).length,1);
   assert.equal(s.map[p.capital].wonder,s.wonders.indexOf(p.id),'the starting wonder stands in the capital');
   assert(inc.power>=3&&inc.ind>0&&inc.gold>0&&inc.science>0&&inc.food>0);
   assert.equal(p.left,G.orders(p,s)+(p.ai?G.levels[level].extra:0));
  }
 }
 assert.equal(cultures.size,4);
 assert.deepEqual(Modern.create(618),Modern.create(618))
}
{
 const cultures=new Set(),families=new Set();
 for(let i=0;i<72;i++){
  const pace=G.paces[i%3],level=(i+1)%3,s=Space.create(i*30491,pace,level,i%4),you=s.players[0];
  assert.equal(you.slot,i%4);
  assert.deepEqual(s.lunarLandings,[null,null,null,null]);
  for(const t of s.map){
   if(t.world){assert.equal(t.owner,-1);continue}
   assert(!t.tribe&&!t.camp);
   if(t.type||t.fleet)assert(s.players[t.owner]);
   else assert.equal(t.owner,-1);
   if(!t.type&&t.resource==='oil')assert(s.players[t.platform])
  }
  assert.equal(G.year(s.round,pace),2030);assert.equal(s.scenario,'space');assert.equal(s.mapType,0);
  assert.equal(s.map.filter(t=>t.b==='castle').length,4);
  assert.equal(s.round,6*pace+1);assert(s.poles);assert.equal(s.south,2);
  assert(s.space.moon);assert(!s.space.mars);assert(!s.space.belt);assert.deepEqual(s.flights,[]);
  assert.equal(s.news.length,1);assert(s.news[0].msg.startsWith('2030'));assert.equal(s.news[0].who,undefined);
  assert.deepEqual(s.players.map(p=>p.ai),[false,true,true,true]);
  assert.deepEqual(s.players.map(p=>G.culture(p)).sort(),[0,1,2,3]);
  cultures.add(you.culture);families.add(G.gov.family(you));
  assert.equal(you.governments.length,2);assert(G.gov.valid(you.governments,6));
  const options=G.governmentOptions(you);
  assert.equal(options.length,3);
  assert.equal(options.filter(o=>o.family===G.gov.family(you)).length,2);
  assert(options.some(o=>o.family==='ecologism'));
  const rivals=s.players.slice(1);
  assert.deepEqual(rivals.map(p=>p.governments.length),[3,3,3]);
  for(const q of rivals)assert(G.gov.valid(q.governments,6));
  assert.equal(G.governmentOptions(rivals[0]).length,0);
  const aiFamilies=rivals.map(G.gov.family);
  assert.equal(new Set(aiFamilies).size,3);
  assert(aiFamilies.includes(G.gov.family(you)));assert(aiFamilies.includes('ecologism'));
  for(const option of options)assert(aiFamilies.includes(option.family));
  assert.equal(new Set(s.map.filter(G.city).map(t=>t.name)).size,20);
  assert.equal(s.wonders.filter(id=>id!==null).length,4);
  assert.equal(s.wonders[6],null);assert.equal(s.wonders[7],null);
  for(const p of s.players){
   assert(G.cultureNames[p.culture].nations.includes(p.name));
   assert(G.cultureNames[p.culture].capitals.includes(p.cap));
   assert.equal(G.age(p),6);assert.equal(p.tech.length,G.syllabus.slice(0,6).flat().length);
   assert(!p.tech.some(k=>G.techEra(k)>=6));assert(G.choices(p).some(k=>G.techEra(k)===6));
   assert.equal(p.stage,0);assert.deepEqual(p.arsenal,[]);assert(!s.map[p.capital].launcher);
   assert(!G.access(p,'moon'));assert(!G.access(p,'mars'));assert(!G.access(p,'belt'));
   assert(s.map.every(t=>!!t.world!==G.known(s,p,t.i)));
   const tiles=G.owned(s,p),cities=tiles.filter(G.city),inc=G.income(s,p),lunar=G.lunar(p);
   assert.equal(cities.length,5);assert(cities.some(t=>t.region==='south'&&G.coast(s,t)));
   assert.equal(cities.reduce((v,t)=>v+t.pop,0),p.pop);assert.equal(p.pop,46);
   assert.equal(tiles.filter(t=>t.fleet).length,1);
   assert.equal(s.wonders.filter(owner=>owner===p.id).length,1);
   assert.equal(s.map[p.capital].wonder,s.wonders.indexOf(p.id),'the starting wonder stands in the capital');
   for(const key of ['coal','oil','nuclear','grid']){
    assert(tiles.some(t=>t.b===key));
    assert(inc.supplyByType[key].running>=1)
   }
   assert(inc.power>=lunar.power);assert(inc.gold>0&&inc.ind>0&&inc.science>0&&inc.food>0);
   assert(G.affordable(s,p,lunar));
   assert.equal(p.left,G.orders(p,s)+(p.ai?G.levels[level].extra:0))
  }
  assert(G.income(s,you).heat>=3)
 }
 assert.equal(cultures.size,4);assert(families.size>1);
 assert.deepEqual(Space.create(618),Space.create(618))
}
{
 // Picking a seat changes control, leaving the world and Digital history intact.
 const original=Space.create(220);
 for(let seat=1;seat<4;seat++){
  const s=Space.create(220,15,1,seat);
  assert.equal(s.players[0].name,original.players[seat].name);
  for(const p of s.players){
   const q=original.players[p.slot];
   for(const key of ['name','color','culture','trait','capital','cap'])assert.equal(p[key],q[key]);
   assert.deepEqual(p.governments.slice(0,2),q.governments.slice(0,2));
   assert.equal(s.wonders.indexOf(p.id),original.wonders.indexOf(q.id))
  }
  for(const t of s.map){
   const u=original.map[t.i];
   assert.equal(s.players[t.owner]?.slot,original.players[u.owner]?.slot);
   assert.equal(s.players[t.platform]?.slot,original.players[u.platform]?.slot);
   assert.equal(t.b,u.b)
  }
 }
}
{
 const s=Space.create(220,10,1,2),you=s.players[0];
 assert(G.adopt(s,you,G.governmentOptions(you)[0].id));
 for(const p of s.players)p.ai=false;
 for(let stage=0;stage<3;stage++)for(const p of s.players){
  assert(G.play(s,p,'project',p.capital));
  if(stage===2&&p.id<2){
   const site=s.map.find(t=>t.world==='moon'&&G.flightsTo(s,p,s.map[p.capital],t).some(a=>a.key==='expedition'));
   assert(site&&G.play(s,p,'expedition',site.i,p.capital));
   assert.equal(s.lunarLandings[p.id],null)
  }
  G.next(s)
 }
 assert.deepEqual(s.lunarLandings,[s.round,s.round,null,null]);
 assert.equal(s.news.filter(n=>n.msg.startsWith('First lunar settlement')).length,1);
 const restored=JSON.parse(JSON.stringify(s));G.upgrade(restored);
 assert.deepEqual(restored.lunarLandings,s.lunarLandings);
 assert(!s.win)
}
{
 const s=Modern.create(91),p=s.players[0],q=s.players.find(a=>gov.family(a)==='democracy');
 const base=G.income(s,p);
 assert(G.adopt(s,p,'democracy'));assert(G.income(s,p).gold>base.gold&&G.income(s,p).science>base.science);
 const [a,b]=[p.gold,q.gold];
 G.treaty(s,p.id,q.id,'offer');
 assert.equal(p.gold,a+7);assert.equal(q.gold,b+7);assert.equal(G.income(s,p).trade,7);
 const other=s.players.find(a=>gov.family(a)==='communism');
 G.treaty(s,p.id,other.id,'offer');assert.equal(G.income(s,p).trade,11);
 advance(s,p,5);G.treaty(s,p.id,q.id,'offer');assert.equal(G.income(s,p).trade,7);
 assert(G.adopt(s,p,'civic'));assert.equal(G.income(s,p).trade,4);
 const research=G.income(s,p).science;
 G.breakPact(s,p.id,q.id);assert.equal(G.income(s,p).science,research-6)
}
{
 // A shared ideology attracts an offer even from a non-neighbour.
 const s=G.create(roster,8),[p,q]=s.players;
 for(const player of s.players){advance(s,player,4);G.adopt(s,player,'autocracy')}
 q.ai=true;s.active=1;q.left=0;
 assert(!G.owned(s,p).some(t=>G.around(s,t.i).some(u=>u.owner===q.id)));
 G.aiTurn(s,q);assert.deepEqual(s.offers,[[1,0]]);
 G.treaty(s,0,1,'accept');assert.equal(G.income(s,p).trade,7);
 for(let i=0;i<5;i++)s.round++;
 assert.equal(G.income(s,p).trade,0)
}
{
 const s=Modern.create(68),p=s.players[0];
 advance(s,p,6);
 const t=G.owned(s,p).find(t=>t.b==='market');
 t.b='grid';t.resource='grid';
 const before=G.income(s,p),cost=G.construction(p,'city',t);
 assert(G.adopt(s,p,'communism'));assert(G.adopt(s,p,'planning'));assert(G.adopt(s,p,'collective'));
 const after=G.income(s,p);
 assert(after.clean===before.clean+3&&after.food>before.food&&after.ind>before.ind);
 // Moving from 6 to 9 clean power clears the 4-food shortage, then halves coal losses.
 assert.equal(before.heat,6);assert.equal(after.heat,1);
 assert(G.construction(p,'city',t).i<cost.i);
 advance(s,p,7);assert(G.adopt(s,p,'biosphere'));
 const home=s.map[p.capital];home.launcher=true;home.ships=1;
 const site=s.map.find(u=>u.world==='mars'&&G.landingSite(s,u));
 const [flight]=G.flightsTo(s,p,home,site);
 assert.equal(flight.freight,32);assert.equal(flight.i,49);
 assert.equal(G.construction(p,'city',site).i,24);
 Object.assign(site,{b:'city',owner:p.id});
 assert.equal(G.income(s,p).production.mars,18)
}
{
 // Both governments must resolve before orders, even with rotating seat priority.
 const create=G.create,s=create(roster,721),[p,q]=s.players;
 for(const nation of s.players)advance(s,nation,4);
 let room;
 try{G.create=()=>s;room=api({cmd:'create',players:roster})}finally{G.create=create}
 const plan=(seat,government,treaties=[])=>api({cmd:'plan',id:room.id,secret:room.seats[seat],round:s.round,actions:[],government,treaties});
 assert.throws(()=>plan(0,'civic'));
 const before=p.gold;
 plan(0,'autocracy',[['offer',1]]);assert.deepEqual(p.governments,[]);
 plan(1,'autocracy',[['accept',0]]);
 assert.equal(G.income(s,p).trade,7);
 assert.equal(p.gold,before+7+G.income(s,p).gold);
 assert.equal(q.left,G.orders(q,s));assert.equal(gov.family(q),'autocracy');
 assert.throws(()=>plan(1,'democracy'))
}
{
 // A custom campaign can open in a later era. Every nation gets the date, the discoveries
 // and a settled heartland whose city populations add up to its own.
 const custom=[0,1,2,3].map(id=>({name:'Seat '+id,cap:'Town '+id,trait:id,culture:id,color:id,ai:id>0}));
 for(const mapType of [0,1,2,3])for(let era=1;era<G.eraStarts.length;era++){
  const s=G.startEra(G.create(custom,500+era,mapType,15,1),era),plan=G.eraStarts[era];
  assert.equal(s.round,1+15*era);assert.equal(G.year(s.round,15),G.dates[era]);
  for(const p of s.players){
   assert.equal(G.age(p),era);assert.equal(p.tech.length,G.syllabus.slice(0,era).flat().length);
   const cities=G.owned(s,p).filter(G.city);
   assert(cities.length>1);assert.equal(p.pop,plan.pop);
   assert.equal(cities.reduce((n,t)=>n+t.pop,0),p.pop);
   assert(cities.every(t=>!G.around(s,t.i).some(u=>u!==t&&G.city(u))));
   assert.equal(p.left,G.orders(p,s)+(p.ai?1:0)*G.levels[1].extra);
   // From the Digital era each nation also holds a New World port.
   assert.equal(cities.some(t=>t.region==='south'&&G.coast(s,t)),!!plan.overseas)
  }
  // Every hex of land on Earth has an owner from the Digital era, the New World and poles included.
  const earth=s.map.filter(t=>t.type&&!t.world&&!t.hidden);
  if(plan.overseas)assert(earth.some(t=>t.region==='south')&&earth.some(G.polar)&&earth.every(t=>t.owner>=0&&!t.tribe))
  assert.deepEqual(JSON.stringify(G.startEra(G.create(custom,500+era,mapType,15,1),era)),JSON.stringify(s))
 }
 // Later starts chart more of Earth: every sea and coast by Modern, all of it from Digital.
 for(const mapType of [0,1,2,3]){
  let last=0;
  for(let era=0;era<G.eraStarts.length;era++){
   const s=G.startEra(G.create(custom,640+mapType,mapType,15,1),era);
   const earth=s.map.filter(t=>!t.world&&!t.hidden);
   for(const p of s.players){
    G.explore(s,p);
    const share=earth.filter(t=>G.known(s,p,t.i)).length/earth.length;
    if(era>=5)assert.equal(share,1);
    if(era===4)assert(earth.every(t=>t.type&&!G.around(s,t.i).some(u=>!u.type)||G.known(s,p,t.i)));
    if(!p.id){assert(share>last||share===1,'era '+era+' charts more than the one before');last=share}
   }
  }
 }
 const plain=G.create(custom,77);assert.equal(JSON.stringify(G.startEra(G.create(custom,77),0)),JSON.stringify(plain));
 const room=api({cmd:'create',players:custom.map((p,id)=>({...p,ai:id>1})),era:4});
 assert(room.id);assert.throws(()=>api({cmd:'create',players:custom.map((p,id)=>({...p,ai:id>1})),era:9}))
}
{
 // Spies choose between five operations, each with its own effect on the host.
 const s=G.create(roster,61),[p,q]=s.players,t=s.map[q.capital];
 advance(s,p,6);q.tech=G.syllabus.slice(0,7).flat().filter(k=>k!==16);q.era=6;
 const ops=G.agents.filter(a=>a.spy).map(a=>a.key);
 assert.deepEqual(ops,['radical','heist','theft','subvert','unrest']);
 for(const k of ops)assert(G.eligible(s,p,t,G.agents.find(a=>a.key===k)),k+' can target a rival');
 // Open the gates strips the city bonus and walls but not the garrison.
 t.inside=['walls'];t.troops=4;const shut=G.defense(t,s);
 t.agent={key:'subvert',by:p.id,until:s.round+5};
 // The city's own 4, Masonry's 2 and Star forts' 3, and the walls' 4.
 assert.equal(G.defense(t,s),shut-13);
 // Embezzle moves gold; unrest costs food and an order.
 delete t.inside;t.agent={key:'heist',by:p.id,until:s.round+5};
 const before=[G.income(s,p).gold,G.income(s,q).gold];
 delete t.agent;
 assert.equal(before[0]-G.income(s,p).gold,7);assert.equal(G.income(s,q).gold-before[1],7);
 const food=G.income(s,q).food;
 t.agent={key:'unrest',by:p.id,until:s.round+5};
 assert.equal(G.income(s,q).food,food-3);assert.equal(G.unrest(s,q),1);
 G.collect(s,q);assert.equal(q.left,G.orders(q,s)-1);
 // Steal technology takes the oldest missing technology at the sender's next income round, then ends.
 const want=G.stealable(p,q)[0];assert(want!==undefined);
 t.agent={key:'theft',by:p.id,until:s.round+5};
 G.collect(s,p);
 assert(p.tech.includes(want));assert(!t.agent);
 // Trade partners, Adaptive cities and immune governments are off limits.
 q.tech.push(16);
 for(const k of ops)assert(!G.eligible(s,p,t,G.agents.find(a=>a.key===k)));
 t.agent={key:'radical',by:p.id,until:s.round+5};assert.equal(G.mission(s,q,t),null);
 // Expel spies with one order.
 q.tech.pop();q.left=1;q.gold=q.ind=99;
 assert.equal(G.actions(s,q,t).find(a=>a.key==='dismiss').label,'Expel spies');
 // Spies are sometimes caught on arrival, and counter-intelligence catches more of them.
 q.tech=q.tech.filter(k=>k!==47);delete t.agent;
 const send=()=>{let caught=0;for(let n=0;n<400;n++){delete t.agent;s.active=p.id;p.left=9;p.gold=p.ind=999;assert(G.play(s,p,'radical',t.i));if(!t.agent)caught++}return caught/400};
 const plain=send();assert(plain>.12&&plain<.28,'about 20% caught: '+plain);
 assert.equal(G.capture(s,q,false),.1);
 s.active=q.id;q.left=2;q.gold=q.ind=99;
 assert(G.play(s,q,'counterintel',q.capital));assert(G.watching(s,q));assert.equal(G.capture(s,q,false),.35);
 assert(!G.actions(s,q,t).some(a=>a.key==='counterintel'),'one campaign at a time');
 assert(G.actions(s,p,t).find(a=>a.key==='radical').desc.includes('50% chance of capture'));
 const wary=send();assert(wary>.4&&wary<.6,'about 50% caught: '+wary);
 // Spies in place are caught at the host's income round, but not in the round they arrive.
 t.agent={key:'radical',by:p.id,until:s.round+4};const rolls=s.spyRolls;G.collect(s,q);assert.equal(s.spyRolls,rolls);
 let gone=0;for(let n=0;n<400;n++){t.agent={key:'radical',by:p.id,until:s.round+3};G.collect(s,q);if(!t.agent)gone++}
 assert(gone/400>.25&&gone/400<.45,'about 35% caught in place: '+gone/400);
 // Cyber defence adds 15 points to both chances, with or without counter-intelligence.
 q.tech.push(47);
 assert(Math.abs(G.capture(s,q,false)-.5)<1e-9&&Math.abs(G.capture(s,q,true)-.65)<1e-9);
 q.watch=0;assert(Math.abs(G.capture(s,q,true)-.35)<1e-9&&Math.abs(G.capture(s,q,false)-.25)<1e-9);
}
{
 // Every era offers at least six discoveries, and the new ones each change the rules they describe.
 assert(G.syllabus.every(row=>row.length>=6));
 assert.equal(new Set(G.syllabus.flat()).size,G.tech.length);
 const s=G.create(roster,62),p=s.players[0],cap=s.map[p.capital];
 const gain=(k,f)=>{const before=f();p.tech.push(k);const after=f();p.tech.pop();return after-before};
 const n=G.income(s,p).cities;
 assert.equal(gain(39,()=>G.income(s,p).gold),2*n,'Toll roads');
 assert.equal(gain(46,()=>G.income(s,p).gold),3*n,'Online commerce');
 assert.equal(gain(38,()=>G.income(s,p).science),n,'Cathedral schools');
 assert.equal(gain(43,()=>G.income(s,p).science),2*n,'Telegraph');
 assert.equal(gain(51,()=>G.income(s,p).ind),4*n,'Fusion reactors');
 assert.equal(gain(48,()=>G.income(s,p).food),4*n,'Vertical farms');
 p.pop=12;assert.equal(gain(40,()=>G.income(s,p).gold),4,'Double-entry banking');
 assert.equal(gain(36,()=>G.defense(cap,s)),2,'Masonry');
 assert.equal(gain(41,()=>G.defense(cap,s)),3,'Star forts');
 assert.equal(gain(45,()=>G.force(p,true).atk),1,'Radar');
 assert.equal(gain(45,()=>G.force(p,true).def),1,'Radar');
 const site=G.owned(s,p).find(t=>!t.b);
 site.b='market';assert.equal(gain(37,()=>G.income(s,p).gold),2,'Market fairs');
 site.b='harbour';assert.equal(gain(42,()=>G.income(s,p).gold),4,'Canals');
 assert.equal(gain(42,()=>G.income(s,p).ind),2,'Canals');
 assert.equal(gain(49,()=>G.income(s,p).science),0,'Smart grids require power');
 site.b='hydro';assert.equal(gain(49,()=>G.income(s,p).science),2*n,'Smart grids');
 site.b='city';site.world='moon';
 assert.equal(gain(50,()=>G.income(s,p).production.moon),6,'Space foundries');
 assert.equal(gain(45,()=>G.force(p).atk),0,'Radar leaves armies alone');
 const castle=()=>G.inflate(p,{key:'castle',g:100,i:100}).g;
 assert.equal(gain(44,castle),-10,'Mass production');
 assert.equal(gain(44,()=>G.inflate(p,{key:'recruit',g:100,i:100}).g),0,'Mass production leaves troops alone');
 assert.equal(gain(44,()=>G.inflate(p,{key:'library',g:100,i:100}).g),-10,'Mass production covers city buildings');
 assert.equal(gain(44,()=>G.inflate(p,{key:'reclaim',g:100,i:100}).g),0,'Mass production leaves reclamation alone');
}
{
 // A nation that has finished its era banks one next-era discovery and turns the rest into treatises.
 const s=G.create(roster,61),p=s.players[0];
 advance(s,p,2);p.tech=G.syllabus.slice(0,3).flat();p.research=null;
 assert.equal(G.age(p),2);assert.deepEqual(G.choices(p),[]);
 const bank=G.fee(G.syllabus[3][0],s.pace),unit=G.fee(G.syllabus[2][0],s.pace),before=G.score(s,p);
 G.scholarship(s,p,bank+2*unit+5);
 assert.equal(p.science,bank);assert.equal(p.scholarship,2);assert.equal(p.studied,5);
 assert.equal(G.score(s,p),before+20);
 G.scholarship(s,p,bank+unit-5);
 assert.equal(p.scholarship,3);assert.equal(p.studied,0);
 // Income runs through the same path, so no science is lost between eras.
 p.science=bank;p.studied=0;const sci=G.income(s,p).science;G.collect(s,p);
 assert.equal(p.science,bank);assert.equal(p.studied+unit*(p.scholarship-3),sci);
 // In Solar every point of surplus counts.
 advance(s,p,7);p.tech=G.syllabus.flat();p.research=null;p.science=0;p.studied=0;p.scholarship=0;
 G.scholarship(s,p,G.fee(G.syllabus[7][0],s.pace)*3+1);
 assert.equal(p.science,0);assert.equal(p.scholarship,3);assert.equal(p.studied,1);
 // Older saves start with no scholarship.
 delete p.scholarship;delete p.studied;G.upgrade(s);
 assert.equal(p.scholarship,0);assert.equal(p.studied,0);
}
console.log('Passed all 54 government paths, inherited bonuses, trade, saves, 1940 and 2030 starts, custom era starts, simultaneous choices, spy operations and scholarship.');
