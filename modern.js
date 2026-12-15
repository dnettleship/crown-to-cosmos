'use strict';
// Build an established four-nation world without simulating the risk of an
// elimination before the human player's first turn.
const ModernScenario=(()=>{
 const G=typeof module!=='undefined'?require('./engine'):Game;
 function create(seed=Math.floor(Math.random()*1e8),pace=15,level=1,seat=0){
  if(!Number.isInteger(seat)||seat<0||seat>3)throw Error('Invalid scenario seat');
  let n=seed^0x742abf;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const take=a=>a.splice(Math.floor(random()*a.length),1)[0];
  const seats=[0,1,2,3],cultures=[...seats],colors=[0,1,2,3],traditions=[0,1,2,3];
  const players=seats.map((_,id)=>{
   const culture=take(cultures),pool=G.cultureNames[culture];
   return {culture,color:take(colors),trait:take(traditions),ai:id>0,name:take([...pool.nations]),cap:take([...pool.capitals])}
  });
  // Some random coastlines leave a capital landlocked. Pick the first map
  // with room for all four heartlands, ocean fleets and New World ports.
  for(let attempt=0;attempt<100;attempt++){
   const s=G.create(players,seed+attempt,0,pace,level);
   s.scenario='modern';s.round=4*pace+1;s.news=[];
   for(const p of s.players)Object.assign(p,{tech:G.syllabus.slice(0,4).flat(),era:4,pop:30,gold:220,ind:200});
   G.upgrade(s);
   if(!settle(s))continue;
   partition(s);uncharted(s);
   const wonders=[0,1,2,3],founders=[...G.gov.branches([])];
   for(const p of s.players)s.wonders[take(wonders)]=p.id;
   // Move the chosen nation into the human seat without changing the world.
   const order=[seat,...seats.filter(id=>id!==seat)];
   s.players=order.map((slot,id)=>Object.assign(s.players[slot],{slot,id,ai:id!==0}));
   for(const t of s.map)if(t.owner>=0)t.owner=order.indexOf(t.owner);
   s.wonders=s.wonders.map(id=>id===null||id===undefined?id:order.indexOf(id));
   G.placeWonders(s);
   for(const p of s.players){
    p.left=G.orders(p,s)+(p.ai?G.levels[level].extra:0);
    // One AI of each tradition guarantees a potential partner for any choice.
    if(p.ai)G.adopt(s,p,take(founders))
   }
   s.news.unshift({r:s.round,msg:'1940 · Four nations divide the Old World. Both poles and most of the New World are charted, but a few interiors remain terra incognita. Choose a government and look for trade partners in Nations.'});
   return s
  }
  throw Error('Could not place four modern nations')
 }
 function settle(s){
  const {w,homeH}=s,x=t=>t.i%w,y=t=>Math.floor(t.i/w);
  const ocean=new Set([0]);
  for(const i of ocean)for(const t of G.around(s,i))if(!t.type)ocean.add(t.i);
  const port=t=>G.around(s,t.i).find(u=>ocean.has(u.i)&&u.owner===-1);
  function grow(origin,p,limit,within){
   const land=[origin];origin.owner=p.id;
   for(const t of land){
    for(const u of G.around(s,t.i)){
     if(land.length===limit)return land;
     if(u.type&&u.type!==4&&!u.tribe&&within(u)&&(u.owner===-1||u.owner===p.id)&&!land.includes(u)){
      land.push(u);u.owner=p.id
     }
    }
   }
   return land
  }
  for(const p of s.players){
   p.chart.fill(true,0,s.w*s.h);
   const cap=s.map[p.capital],west=x(cap)<w/2,north=y(cap)<homeH/2;
   const sameHalf=t=>west===(x(t)<w/2);
   const land=grow(cap,p,28,t=>!t.region&&sameHalf(t)&&north===(y(t)<homeH/2));
   const valid=t=>G.canSettle(t)&&!G.city(t)&&!G.around(s,t.i).some(G.city);
   const harbour=land.find(t=>valid(t)&&port(t));
   if(!harbour||land.length<28)return false;
   const city=(t,pop,troops,inside)=>Object.assign(t,{owner:p.id,b:'city',pop,troops,inside,name:t.name||G.nextCity(s,p,t)});
   city(cap,10,10,['walls','granary','library','guild','exchange','station','hospital']);
   city(harbour,6,5,['walls','library','exchange','guild']);
   Object.assign(port(harbour),{owner:p.id,fleet:true,vessel:'fleet',troops:5});
   for(const pop of [6,5]){
    const t=land.slice().reverse().find(valid);
    if(!t)return false;
    city(t,pop,4,['walls','library','guild'])
   }
   // Opposite ends of each southern continent remain separated by an
   // unsettled interior. Preserve independent tribes and resource deposits.
   const southern=t=>t.region==='south'&&sameHalf(t)&&north===(y(t)<homeH+7);
   const sites=s.map.filter(t=>southern(t)&&valid(t)&&port(t));
   const distance=t=>Math.hypot(x(t)-(west?5:17),y(t)-homeH-(north?3:10));
   const outpost=sites.sort((a,b)=>distance(a)-distance(b))[0];
   if(!outpost)return false;
   const overseas=grow(outpost,p,7,southern);
   if(overseas.length<7)return false;
   city(outpost,3,5,['walls','granary']);
   const lots=[...land,...overseas].filter(t=>!G.city(t));
   if(!land.some(t=>t.resource==='coal'))lots.find(t=>!t.resource).resource='coal';
   function improve(key,types){
    const t=lots.find(t=>!t.b&&types.includes(t.type));
    if(t)t.b=key;
    return !!t
   }
   for(let j=0;j<3;j++){
    improve('farm',[1,8]);improve('mine',[3,7]);improve('mill',[2,6])
   }
   const open=lots.filter(t=>!t.b).sort((a,b)=>a.style-b.style);
   for(const key of ['coal','market','university','market','university','market','university','castle','market','market'])open.pop().b=key;
   for(const t of overseas)if(!t.b)t.b=({6:'mill',7:'mine',8:'farm'})[t.type]||'market'
  }
  return true
 }
 // By 1940 the Old World is fully partitioned. Borders spread outward over
 // land one ring at a time, so each hex goes to the nearest heartland.
 function partition(s){
  const {w}=s,x=t=>t.i%w,y=t=>Math.floor(t.i/w);
  const old=t=>t.type&&!t.region&&!t.world&&!t.hidden;
  let front=s.map.filter(t=>old(t)&&t.owner>=0);
  while(front.length){
   const next=[];
   for(const t of front)for(const u of G.around(s,t.i))if(old(u)&&u.owner===-1){u.owner=t.owner;next.push(u)}
   front=next
  }
  // Islands with no land route go to the nearest capital.
  for(const t of s.map)if(old(t)&&t.owner===-1){
   const d=p=>Math.hypot(x(t)-x(s.map[p.capital]),y(t)-y(s.map[p.capital]));
   t.owner=s.players.reduce((a,b)=>d(b)<d(a)?b:a).id
  }
 }
 // A few New World interiors remain terra incognita: inland land, out of sight
 // of any coast, farthest from every border. The seas are all charted. Each
 // nation's own survey then trims whatever its cities and fleets can see.
 function uncharted(s,count=3,radius=2,gap=3){
  const dist=new Map(),queue=s.map.filter(t=>t.owner>=0).map(t=>t.i);
  for(const i of queue)dist.set(i,0);
  for(const i of queue)for(const u of G.around(s,i))if(!dist.has(u.i)){dist.set(u.i,dist.get(i)+1);queue.push(u.i)}
  const far=t=>dist.get(t.i)??Infinity;
  const inland=t=>t.region==='south'&&t.type&&t.owner===-1&&!G.around(s,t.i).some(u=>!u.type);
  const sites=s.map.filter(t=>inland(t)&&far(t)>=gap).sort((a,b)=>far(b)-far(a)||a.i-b.i);
  const pockets=[];
  for(const t of sites){
   if(pockets.length===count)break;
   const ring=[t.i],within=new Map([[t.i,0]]);
   for(const i of ring)if(within.get(i)<radius)for(const u of G.around(s,i))if(!within.has(u.i)&&inland(u)){within.set(u.i,within.get(i)+1);ring.push(u.i)}
   if(pockets.some(p=>p.some(i=>within.has(i)||G.around(s,i).some(u=>within.has(u.i)))))continue;
   pockets.push(ring)
  }
  for(const p of s.players){
   for(const ring of pockets)for(const i of ring)p.chart[i]=false;
   G.explore(s,p)
  }
  return pockets
 }
 return {create,settle}
})();
// Kept in this file so a server started before space.js existed can still
// serve the 2030 scenario. That process already allows modern.js.
const SpaceScenario=(()=>{
 const G=typeof module!=='undefined'?require('./engine'):Game;
 function create(seed=Math.floor(Math.random()*1e8),pace=15,level=1,seat=0){
  if(!Number.isInteger(seat)||seat<0||seat>3)throw Error("Invalid scenario seat");
  let n=seed^0x51a9c0;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  const take=a=>a.splice(Math.floor(random()*a.length),1)[0];
  const seats=[0,1,2,3],cultures=[...seats],colors=[0,1,2,3],traditions=[0,1,2,3];
  const players=seats.map((_,id)=>{
   const culture=take(cultures),pool=G.cultureNames[culture];
   return {culture,color:take(colors),trait:take(traditions),ai:id>0,name:take([...pool.nations]),cap:take([...pool.capitals])}
  });
  for(let attempt=0;attempt<100;attempt++){
   const s=G.create(players,seed+attempt,0,pace,level);
   s.scenario='space';s.round=6*pace+1;s.news=[];s.lunarLandings=Array(players.length).fill(null);
   for(const p of s.players)Object.assign(p,{tech:G.syllabus.slice(0,6).flat(),era:6,pop:46,gold:360,ind:280});
   G.upgrade(s);
   if(!ModernScenario.settle(s)||!prosper(s))continue;
   divideEarth(s);
   develop(s);
   // Keep the population-scoring wonder open so the draw cannot double one
   // nation's starting population score before the first turn.
   const wonders=[0,1,2,3,4];
   for(const p of s.players)s.wonders[take(wonders)]=p.id;
   // Two pairs of related Digital governments. Each seat can choose either
   // continuity or Ecologism and find a trade partner in the resulting family.
   const paths={};
   for(const founder of G.gov.branches([]))for(const id of G.gov.branches([founder])){
    const family=G.gov.entries[id].family;
    (paths[family]??=[]).push([founder,id])
   }
   const families=Object.keys(paths),available=s.players.slice();
   for(let pair=0;pair<2;pair++){
    const family=take(families);
    for(let j=0;j<2;j++)take(available).governments=take(paths[family])
   }
   // The engine expects the human to act first. Move the chosen seat and
   // remap ownership without rerolling geography or changing any nation.
   const order=[seat,...seats.filter(id=>id!==seat)];
   s.players=order.map((slot,id)=>Object.assign(s.players[slot],{slot,id,ai:id!==0}));
   for(const t of s.map){
    if(t.owner>=0)t.owner=order.indexOf(t.owner);
    if(t.platform!==undefined)t.platform=order.indexOf(t.platform)
   }
   s.wonders=s.wonders.map(id=>id===null?null:order.indexOf(id));
   G.placeWonders(s);
   const family=G.gov.family(s.players[0]);
   const green=take(s.players.filter(p=>G.gov.family(p)!==family));
   for(const p of s.players){
    if(p.ai){
     const target=p===green?'ecologism':G.gov.family(p);
     const option=take(G.governmentOptions(p).filter(o=>o.family===target));
     G.adopt(s,p,option.id)
    }
    p.left=G.orders(p,s)+(p.ai?G.levels[level].extra:0)
   }
   s.news=[{r:s.round,msg:'2030 · All land on Earth belongs to four nations. Choose a Resilience government and open the Moon panel to start the race for the first lunar settlement.'}];
   return s
  }
  throw Error('Could not place four spacefaring nations')
 }
 // Partition each continent between its two established nations. A gently
 // winding latitude keeps borders continuous, with equal shares of free land.
 function divideEarth(s){
  const x=t=>t.i%s.w,y=t=>Math.floor(t.i/s.w),west=t=>x(t)<s.w/2;
  const earth=s.map.filter(t=>!t.world&&t.type);
  for(const t of earth){
   if(t.tribe){delete t.tribe;delete t.guard;t.b='market'}
   if(t.type===5)t.type=1
  }
  for(const side of [true,false]){
   const half=earth.filter(t=>west(t)===side);
   const [north,south]=s.players.filter(p=>west(s.map[p.capital])===side).sort((p,q)=>p.capital-q.capital);
   for(const t of half)if(G.polar(t))t.owner=t.region==='northPole'?north.id:south.id;
   for(const region of [undefined,'south']){
    const lots=half.filter(t=>t.owner<0&&t.region===region);
    const latitude=t=>y(t)+Math.sin(x(t)*.69+s.seed+(region?3:0));
    lots.sort((a,b)=>latitude(a)-latitude(b));
    lots.forEach((t,i)=>t.owner=i<lots.length/2?north.id:south.id)
   }
  }
  // Sea remains navigable. Offshore platforms belong to the nearest coast.
  const coast=earth.filter(t=>G.coast(s,t));
  for(const t of s.map)if(!t.world&&!t.type&&t.resource==='oil'){
   const distance=u=>(x(t)-x(u))**2+(y(t)-y(u))**2;
   t.platform=t.fleet?t.owner:coast.reduce((a,b)=>distance(a)<=distance(b)?a:b).owner
  }
 }
 // Distribute a similar mix of working infrastructure across both holdings.
 // Leave some room for player-led development and new cities.
 function develop(s){
  for(const p of s.players){
   const owned=G.owned(s,p).filter(t=>t.type&&!G.polar(t)&&!t.b);
   for(const region of [undefined,'south']){
    const lots=owned.filter(t=>t.region===region).sort((a,b)=>a.style-b.style);
    function put(key,test){
     const t=lots.find(u=>!u.b&&test(u));
     if(t)t.b=key
    }
    put('harbour',t=>t.type!==4&&G.coast(s,t));
    put('observatory',t=>t.type===4);
    put('deepmine',t=>t.type===4);
    for(let i=0;i<(region?2:3);i++){
     put('farm',t=>t.type===1||t.type===8);
     put('mill',t=>t.type===2||t.type===6);
     put('mine',t=>t.type===3||t.type===7);
     put('market',t=>t.type!==4)
    }
   }
  }
 }
 // The 1940 settlement is the geography. This pass is the Digital-era economy
 // those cities would have built by the time spaceflight begins.
 function prosper(s){
  for(const p of s.players){
   const cities=s.map.filter(t=>t.owner===p.id&&G.city(t));
   const capital=s.map[p.capital];
   const home=cities.filter(t=>!t.region&&t!==capital);
   const harbour=home.find(t=>t.inside?.includes('exchange'));
   const inland=home.filter(t=>t!==harbour);
   const overseas=cities.filter(t=>t.region==='south');
   if(!harbour||inland.length!==2||overseas.length!==1)return false;
   const equip=(t,keys,pop,troops)=>{
    t.pop=pop;t.troops=troops;
    for(const k of keys)if(!t.inside.includes(k))t.inside.push(k)
   };
   equip(capital,['academy','archive','defences'],16,12);
   equip(harbour,['station','hospital','defences'],10,6);
   equip(inland[0],['academy','defences'],8,5);
   equip(inland[1],['academy','hospital','defences'],7,5);
   equip(overseas[0],['exchange','defences'],5,6);
   p.pop=46;
   const fleet=s.map.find(t=>t.owner===p.id&&t.fleet);
   if(fleet)fleet.troops=6;
   const lots=s.map.filter(t=>t.owner===p.id&&!t.region&&!t.fleet&&!G.city(t));
   for(const key of ['oil','nuclear','grid']){
    const tile=lots.find(t=>t.b==='market');
    if(!tile)return false;
    tile.b=key
   }
   for(const key of ['coal','oil','nuclear','grid']){
    // A fleet sitting on offshore oil does not supply a plant. Only a controlled deposit does.
    if(s.map.some(t=>t.resource===key&&G.discovered(s,p,t)&&G.controls(p,t)))continue;
    const open=t=>!t.resource&&t.type&&t.type!==4;
    const tile=lots.find(t=>open(t)&&(key!=='grid'||G.coast(s,t)))||lots.find(open);
    if(!tile)return false;
    tile.resource=key
   }
  }
  return true
 }
 return {create}
})();
// Both seats start on the same generated map, whichever one goes first.
const ExpanseScenario=(()=>{
 const G=typeof module!=='undefined'?require('./engine'):Game;
 const geo=typeof module!=='undefined'?require('./worlds'):Worlds;
 const nations=[
  {name:'Earth',culture:0,color:1,trait:1,cap:'Geneva',path:['democracy','social','green']},
  {name:'Mars',culture:1,color:0,trait:2,cap:'Zorya',path:['communism','mixed','automated']}
 ];
 function create(seed=Math.floor(Math.random()*1e8),pace=15,level=1,seat=0,solo=false){
  if(seat!==0&&seat!==1)throw Error('Invalid scenario seat');
  const players=[seat,1-seat].map((slot,id)=>{
   const {path,...nation}=nations[slot];
   return {...nation,slot,ai:solo&&id===1,governments:[...path]}
  });
  for(let attempt=0;attempt<100;attempt++){
   const s=G.create(players,seed+attempt,0,pace,level);
   s.scenario='expanse';s.round=7*pace+1;
   for(const p of s.players)Object.assign(p,{tech:G.syllabus.slice(0,7).flat(),era:7,stage:3,gold:480,ind:360});
   G.upgrade(s);
   const earth=s.players[seat],mars=s.players[1-seat];
   // Clear both medieval starts, including the capital that moves to Mars.
   for(const t of s.map){
    if(!t.type){if(t.resource==='oil')t.platform=earth.id;continue}
    if(geo.emptySpace(t))continue;
    t.owner=t.world==='mars'||t.world==='belt'?mars.id:earth.id;
    t.troops=0;t.b='';
    delete t.name;delete t.pop;delete t.tribe;delete t.guard;
    if(t.type===5)t.type=1
   }
   if(!settle(s,earth,mars)||Object.keys(G.worldNames).some(world=>
    !s.map.some(t=>G.body(t)===world&&G.landingSite(s,t,t.owner===earth.id?mars:earth))))continue;
   earth.stock.moon=200;mars.stock.mars=320;mars.stock.belt=200;
   // The Archive of Lives offsets Earth's larger land area in the legacy standings.
   s.wonders[0]=earth.id;s.wonders[5]=mars.id;
   G.placeWonders(s);
   for(const p of s.players){
    p.pop=G.owned(s,p).reduce((sum,t)=>sum+(t.pop||0),0);
    if(p.ai)G.adopt(s,p,G.gov.preference(s,p,G.governmentOptions(p),G.income(s,p)));
    p.left=G.orders(p,s)+(p.ai?G.levels[level].extra:0)
   }
   s.news=[{r:s.round,msg:'2075 · The Expanse. Earth holds the Moon. Mars holds the Asteroid Belt. All four worlds are charted. Choose a Solar government and open Flights to plan your first crossing.'}];
   return s
  }
  throw Error('Could not place the settlements of The Expanse')
 }
 function settle(s,earth,mars){
  // Pick the closest suitable hex to each city centre. Coordinates are local
  // to each map, with the original Earth rows followed by the New World.
  function town(p,world,x,y,name,pop,troops,inside,ships=0,port=false){
   const {start,w}=G.layout(s,p,world);
   const distance=t=>((t.i-start)%w-x)**2+(Math.floor((t.i-start)/w)-y)**2;
   const t=G.citySites(s,p,world).filter(u=>!port||G.coast(s,u)).sort((a,b)=>distance(a)-distance(b))[0];
   if(!t)return;
   Object.assign(t,{b:'city',name,pop,troops,inside});
   if(name===p.cap)p.capital=t.i;
   if(ships){t.launcher=true;t.ships=ships}
   if(port){
    const water=G.around(s,t.i).find(u=>!u.type);
    Object.assign(water,{owner:p.id,vessel:'fleet',fleet:true,troops:5})
   }
  }
  const civic=['library','guild','exchange','station','hospital','gardens'];
  town(earth,'earth',3,5,earth.cap,26,12,[...civic,'academy','archive','walls','defences'],1);
  town(earth,'earth',11,5,'Singapore',18,6,[...civic],0,true);
  town(earth,'earth',4,2,'London',14,5,[...civic]);
  town(earth,'earth',5,16,'Nairobi',12,4,[...civic],1);
  town(earth,'earth',10,18,'São Paulo',10,4,[...civic]);
  town(earth,'moon',4,3,'Tranquillity',10,6,['lab','foundry'],1);
  town(earth,'moon',1,2,'Tycho',6,4,['greenhouse','foundry']);
  town(earth,'moon',7,5,'Shackleton',4,4,['greenhouse','lab']);
  town(mars,'mars',5,4,mars.cap,26,12,['biosphere','institute','refinery'],1);
  town(mars,'mars',2,2,'Gagarin',18,7,['biosphere','refinery'],1);
  town(mars,'mars',8,2,'Novograd',14,6,['institute','refinery']);
  town(mars,'mars',2,6,'Korolev',12,5,['biosphere','institute']);
  town(mars,'mars',8,6,'Vostok',10,5,['biosphere','refinery']);
  town(mars,'belt',5,2,'Ceres',10,6,['smelter','exchangeBelt'],1);
  town(mars,'belt',1,5,'Vesta',6,5,['exchangeBelt','surveyLab']);
  town(mars,'belt',9,5,'Pallas',4,4,['smelter','exchangeBelt']);
  if(s.map.filter(G.city).length!==16)return false;
  const lots=s.map.filter(t=>t.owner>=0&&t.type&&!t.b&&!G.polar(t)).sort((a,b)=>a.style-b.style);
  function improve(key,types,count){
   for(const t of lots)if(!t.b&&types.includes(t.type)){
    t.b=key;
    if(!--count)break
   }
  }
  improve('grid',[1,8],2);improve('farm',[1,8],4);improve('mill',[2,6],3);
  improve('mine',[3,7],3);improve('university',[1,8],3);improve('market',[1,8],3);
  for(const type of [11,12,13,14,15,16,17,18,19,20,21,22])improve(G.improvements[type][0],[type],2);
  return true
 }
 return {create}
})();
if(typeof module!=='undefined'){module.exports=ModernScenario;ModernScenario.Space=SpaceScenario;ModernScenario.Expanse=ExpanseScenario}
