'use strict';
const G=Game,$=id=>document.getElementById(id),app=$('app'),modal=$('overlay');
// Technology pictures come from assets/technology.js. A server started before that file existed cannot
// serve it, so Research and the guide still work without the pictures.
const techArt=k=>typeof technologyArt==='function'?technologyArt(k):'';
const paths={
 assembly:'M2 8l10-6 10 6H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20',
 circuit:'M6 6h12v12H6zM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4M10 10h4v4h-4z',
 rocket:'M6 13Q9 3 21 3Q21 15 11 18ZM8 9L3 10L2 15L6 13M15 16L14 21L9 22L11 18M5 17L2 20M17 9a2 2 0 1 1-4 0a2 2 0 1 1 4 0',
 ship:'M3 13l9-4 9 4-3 6H6zM12 9V2l6 6h-6M2 21l5-1 5 1 5-1 5 1',
 flag:'M5 22V3m0 1c5-5 9 5 16 0v11c-6 5-11-5-16 0',
 book:'M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 load:'M3 18V5h7l2 3h9v3M3 19l3-8h17l-3 9H3z',
 gear:'M10 2h4l.6 3 2 .9 2.8-1.3 2 3.6-2.2 2 .1 3.1 2.3 2.2-2.2 3.7-3-1.2-2 1-.4 3h-4l-.6-3-2-.9-3 1.1-2-3.7 2.3-2.1v-3L2.4 8.2l2-3.6 3 1.3 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 close:'M5 5l14 14M5 19 19 5',next:'M4 12h16m-7-7 7 7-7 7',
 crown:'M3 6l4 5 5-8 5 8 4-5-2 11H5zM6 20h12',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 star:'M12 2l2.8 6.4 7 .5-5.4 4.7 1.7 7L12 17l-6.1 3.6 1.7-7-5.4-4.7 7-.5z',
 leaf:'M4 16Q0 6 21 3q-1 21-15 15M2 22 15 9',
 tower:'M4 21h16M6 21l1-11-2-2V3h3v3h3V3h2v3h3V3h3v5l-2 2 1 11M7 11h10m-6 10v-5h2v5',
 menu:'M3 5h18M3 12h18M3 19h18',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6l4 6-4 6-4-6z',
 hammer:'M3 20l10-11 3 3L6 23zM8 6l5-4 7 7 1 4-3 1-7-7z',
 science:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10',
 people:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-3a8 6 0 0 1 16 0v3z',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 power:'M14 2 4 14h7l-1 8 10-12h-7z',tick:'M4 12l5 5L20 6',
 focus:'M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
 moon:'M21 14A10 10 0 0 1 10 3 9.5 9.5 0 1 0 21 14zM17 3v6m-3-3h6',
 save:'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8'
};
function icon(k,n=21){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
const crest='<img class="crest" src="assets/crest.webp" alt="">';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(cmd,txt,cls='',disabled=false)=>`<button data-do="${cmd}" class="${cls}" ${disabled?'disabled':''}>${txt}</button>`;
const ib=(cmd,k,title)=>`<button class="icon" aria-label="${title}" title="${title}" data-do="${cmd}">${icon(k)}</button>`;
const rule=t=>'<div class="rule kicker"><i></i>'+t+'<i></i></div>';
const shield=(p,i=-1)=>`<${i<0?'span':'button title="Cycle banner colour" data-do="color '+i+'"'} class="shield" style="--c:${G.colors[p.color]}">${icon(['crown','sun','star','tower','leaf'][(p.slot??p.id)%5],20)}</${i<0?'span':'button'}>`;
const storage={read(k){try{return JSON.parse(localStorage.getItem('ctc.'+k))}catch{return null}},write(k,v){try{localStorage.setItem('ctc.'+k,JSON.stringify(v));return true}catch{return false}}};
let settings={sound:true,music:false,motion:true,confirm:true,...storage.read('options')};
let s=null,draft=null,sel,source=null,undo=[],audioCtx,music,timer,tab='home';
const current=()=>s.players[s.active];
function gameAudio(){
 if(!settings.sound||!window.AudioContext)return;
 audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume();
 return audioCtx
}
function tone(freq,d=.19,amp=.045,delay=0){
 const a=gameAudio();if(!a)return;
 let o=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;
 o.frequency.value=freq;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+Math.min(d*.16,.24));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02);
}
let bar=0;
function soundtrack(){
 if(!settings.music||!settings.sound){clearInterval(music);music=null;return}
 if(music)return;
 function chord(){
 let root=[146.83,116.54,174.61,130.81,146.83,98,116.54,130.81][bar++%8];
 [0.5,1,1.5,2,3].forEach((r,i)=>tone(root*r,5.5,.018,i*.32));
 tone(root*(bar%2?4:3),3,.012,2.5);
 }
 chord();music=setInterval(chord,4600);
}
function notice(t){
 let el=$('toast');(modal.open?modal:document.body).append(el);el.textContent=t;el.className='show';clearTimeout(timer);timer=setTimeout(()=>el.className='',2800);
}
function closeBox(){
 document.body.append($('toast'));modal.close();modal.innerHTML='';tab='';
}
function dismissBox(){
 const follow=tab==='era'||tab==='wonder';
 closeBox();
 if(!s)return;
 if(follow){
  if(s.win||room?.locked)wonderAlert();
  else turnNotices()
 }else if(document.body.classList.contains('playing'))blastAlert()
}
function box(title,content,wide=false,subtitle='Crown to Cosmos',kind=''){
 document.body.append($('toast'));tab=kind;
 modal.className=(wide?'large':'')+(kind==='era'?' era':'');
 modal.innerHTML=`<section class="panel"><header class="row between"><div><div class="kicker">${subtitle}</div><h2>${title}</h2></div>${ib('close','close','Close')}</header>${content}</section>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;Pieces.load();
}
modal.oncancel=e=>{e.preventDefault();dismissBox()};
modal.onclick=e=>{if(e.target===modal)dismissBox()};
$('sparks').innerHTML=Array.from({length:50},()=>`<i style="left:${Math.random()*93}%;top:${60+Math.random()*55}%;animation-delay:-${Math.random()*20}s;animation-duration:${7+Math.random()*15}s"></i>`).join('');
function home(){
 Combat.clear();
 if(room){leaveRoom()}
 closeBox();$('toast').className='';$('toast').textContent='';s=null;document.body.className=settings.motion?'':'still';
 const resume=storage.read('auto')?.players;
 app.innerHTML=`<div class="menubox">${crest}<h1 class="logo" aria-label="Crown to Cosmos"><span>Crown</span><div class="to"><i></i><b>TO</b><i></i></div><span class="cosmos">Cosmos</span></h1>
 <nav class="menu">${[[resume?'resume':'new',resume?'next':'flag',resume?'Continue':'New Game'],resume?['new','flag','New Game']:null,['scenarios','assembly','Scenarios'],['load','load','Load Game'],['help','book','Game Guide'],['settings','gear','Settings']].filter(Boolean).map(([cmd,k,t],i)=>btn(cmd,icon(k)+t,'menu-button'+(!i?' primary':''))).join('')}</nav></div>
 <div class="utilities">${ib('sound',settings.sound?'sound':'mute','Toggle sound')}${ib('fullscreen','expand','Toggle fullscreen')}</div>`;
}
function settingsBox(){
 const items=[['sound','Sound','Game sounds and music'],['music','Ambient music','A quiet, shifting chord progression'],['motion','Embers','Animate the title screen'],['confirm','Turn warning','Confirm before leaving unused orders']];
 box('Settings',items.map(([k,t,d])=>`<div class="settings row between"><div><strong>${t}</strong><p class="sub">${d}</p></div>${btn('toggle '+k,settings[k]?'On':'Off',settings[k]?'chosen':'')}</div>`).join('')+btn('fullscreen',icon('expand')+'Toggle fullscreen','wide'));
}
let library=[],sectionName='Start here';
function help(){
 const live=!!$('map'),p=live?current():{id:0,color:0,tech:[],era:0},pace=live?s.pace:15;
 library=[];
 const page=(category,title,body,action,label,art='')=>library.push({category,title,body,action,label,art});
 const bill=a=>a.g+' gold · '+a.i+' industry · 1 order';
 const fleet=G.force(p,true),army=G.force(p);
 page('Start here','Your first turn','Open Research and choose a discovery. Shipbuilding is useful on islands, Horse breeding improves army movement, Watermills unlock sawmills, and Manuscripts speeds research. Select grassland inside your coloured border to build a farm. Try a mine in the hills and a market town on another tile. Use End Turn or Lock Orders when ready.','research','Choose research');
 page('Start here','Population and growth','Food fills your growth bar. The next person costs 7 food plus twice your current population. Each person contributes 4 legacy. Every 2 people add 1 gold per round. Every 3 add 1 industry and 1 science. For example, growing from 5 to 6 adds 1 gold, 1 industry, 1 science and 4 legacy. Public education and Robotics give extra yields. Select Growth to see the next milestone.','economy','See your growth');
 page('Start here','Research and eras','Choose every project yourself. Each round your science goes to the selected technology. Switching pauses the previous project and preserves its progress. You can revisit earlier discoveries.\nEvery era offers at least six technologies, and up to eight in the Modern era. Complete two technologies from the current era to advance on the era date, or three to advance up to a third of an era early. A nation short of two discoveries stays behind, even after the date passes. Once every open discovery is done, science is banked for the next era, up to the price of one of its discoveries. Any surplus beyond that becomes scholarship. Each discovery’s worth, at your current era’s price, publishes a treatise worth 10 legacy. In the Solar era all surplus science becomes treatises. Existing armies and fleets modernise automatically with their nation. Entering an era opens a chronicle: your culture’s architecture, and what the new era changes.','research','Browse research');
 page('Start here','Marching an army','Select a land tile with soldiers. Choose March army, then click a dashed tile. Friendly and neutral moves happen immediately. Select an enemy tile to see a combat preview before confirming. Movement uses one order. Marching onto neutral ground does not add territory. Use Claim occupied land separately for 4 gold, or 3 with Surveying, even beyond your border.','focus','Find your capital',Pieces.badge(army,p,70));
 page('Start here','Found or rename a city','On Earth you can found cities without troops. For your first landing beyond Earth, see Worlds → Your first space colony. Claim land at least two tiles from another city. Choose Found City and select a highlighted site if asked. Confirm a unique name. The base cost is 18 gold and 16 industry. Surveying lowers both by 6. To rename any city you control, select it and press Rename.','settle','Find city sites');
 page('Start here','Terra Incognita and fog of war','Every nation keeps a separate chart. Territory reveals adjacent hexes. Armies and cities see two hexes away. Fleets see three. Surveying adds one to all these ranges. Move in stages to explore. Charted tiles stay visible, even after you leave. Simultaneous games reveal new tiles when orders resolve.\nThe parchment changes to a maritime chart, a Renaissance atlas, a Victorian survey and then a modern grid. When your nation enters the Digital era, satellites reveal all of Earth. Energy deposits still require their own discoveries.','zoom 0','View chart');
 page('Start here','Improving a city','Select your capital or another city and open City buildings. A Granary, Library and Guildhall come early. Later eras add an Exchange, Hospital, Transit station, Academy, Archive, Climate garden and Orbital spire. City walls add 4 defence, and from the Modern era city defences add 6 more. Each costs one order and adds 4 legacy. The income buildings pay each round. The walls do not.\nCities keep their own population. The capital starts with 3 people and a new city starts with 1. When the nation grows, the new people settle in the smallest city. A granary, hospital or climate garden draws them to that city. The city picture stays the one for your era, and skyline cities do not grow on the map. Captured cities keep their people and buildings.','capital','Find your capital');
 page('Start here','Controls and saved games','Drag the map to pan. Use the wheel or + and − to zoom. The globe shows the current map. The target centres your capital. From the Renaissance, use Earth to jump between regions. The Moon, Mars, the Asteroid Belt and Flights appear in later eras. See Worlds for the unlocks. Escape closes a window or cancels movement.\nSolo and hotseat games autosave in this browser. Open the menu to save a slot or download a file. Load Game can import that file in another browser. Network rooms last only while the host server runs.');
 page('Nation','Choosing nations and opponents','Pick 2 to 4 total nations, then choose how many are human. The map expands with the roster. Real Nations uses presets on a generated world. Custom Nations pre-fills each nation and capital name from its culture, and its new cities take names from that culture too. You can edit all names, capitals, traditions and uniform styles. Changing the culture refreshes any name you have not typed over. Reroll only changes that AI rival. Select a shield to cycle its colour.\nStarting era opens the campaign in any era from Early Medieval to Resilience, on that era\'s date with fewer rounds left. Every nation starts with all earlier discoveries, a larger treasury, extra cities and people, a wider border and farms, sawmills and mines on its open land. Later starts also chart more of the world, nearest first, with every sea and coast charted by the Modern era and no terra incognita from the Digital era. From the Digital era all land on Earth is also divided, the New World and both poles included, and each nation starts with a port city in the New World. The premade 1940, 2030 and 2075 campaigns are under Scenarios on the main menu.');
 page('Nation','Economy and orders','Gold and industry pay for construction and reinforcement. Each round starts with 3 orders. You gain 1 more at 10 and 20 population, 1 on entering the Renaissance, Modern and Resilience eras, and 1 each from State institutions, AI assistants and The Continental Air Terminal. You can also buy up to 3 extra orders each round with gold and industry. Each costs more than the last, and all three cost more in later eras. Every 3 combined points of army and fleet strength cost 1 gold in upkeep. From the Modern era, each point of strength also costs 1 industry per round. Trade pacts earn gold. Each round collects income after every player has acted.','economy','National accounts');
 page('Nation','Land, ruins and overseas claims','Claim an adjacent land tile for 8 gold, or 5 with Surveying. Claim ruins for a one-time return of 12 gold and 6 science. Sea stays unclaimed, even when you build an oil platform. Mountains open in the Industrial era. Shipbuilding and a port let you charter a charted unclaimed coast for 28 gold. A visiting army lets you claim its tile for 4 gold, or 3 with Surveying, even if it is isolated.');
 page('Nation','Mountains','Mountains are impassable until your nation reaches the Industrial era. Then you can claim a mountain bordering your land for 12 gold, or 9 with Surveying. Mountains hold only mountain buildings, never cities, farms or market towns:\n'+Object.keys(G.heights).map(k=>G.buildings[k][0]+' · '+(k in G.obligation?G.tech[G.obligation[k]][0]:G.ages[G.heights[k]]+' era')+' · '+G.buildings[k][3]).join('\n')+'\nThe Missile silo replaces Nuclear deterrence at the capital, and a nation may have only one. Armies cannot enter unclaimed mountains or march through any mountain. A held mountain can be garrisoned, or attacked from a bordering tile, and defends with +3. Capturing a silo transfers its deterrence. Computer rivals claim, build on and attack mountains too.','findclaim','Find claimable land');
 page('Start here','Age of Ideologies · 1940','Choose Scenarios → Modern · 1940. Select one of four nations; the other three become AI rivals. Reroll nations to try another draw. Each nation controls five cities, a fleet and one earlier wonder, and the Old World is fully divided between the four. Both poles and most of the New World are charted; a few New World interiors remain terra incognita. Resources still need the relevant research. Choose your government, start a Modern discovery and open Nations to find a trade partner.');
 page('Start here','Age of Spaceflight · 2030','Choose Scenarios → Space · 2030. Select one of four nations. Compare its Digital government, tradition and wonder, or reroll the entire world. The other three become AI rivals. Every land tile belongs to a nation, including both poles and the New World.\n\nChoose your Resilience government, then build one lunar stage per round. After the third stage, open Flights and send a crew from the capital. Check Assets → Lunar programme to compare landing dates. The earliest settlements share first place if they arrive together. The campaign continues to 2150.');
 page('Start here','The Expanse · 2075','Choose Scenarios → The Expanse. Pick Earth (Western) to govern Earth and the Moon or Mars (Eastern) to govern Mars and the Asteroid Belt. Play hotseat, host a simultaneous game or face one AI rival. Choose your Solar government on your first turn.\n\nAll four worlds are charted and claimed. Use Flights to move between your launchers. In this scenario you can also settle empty land on a rival world, including Earth. Choose suitable terrain at least two hexes from a city. A building or troops will block the landing, even if the ship has already left. The crew then lands on a free site next to it if there is one, or returns home. There are no trade pacts in The Expanse. Lead on legacy in 2150 or take the rival capital to win.');
 page('Nation','Government and ideology','Choose a founding government when you reach Modern. Each era gives one permanent decision at no cost. Democracy favours commerce and science, Communism favours industry and food, and Autocracy grants an order and cheaper upkeep.\n\nIn Digital, develop your tradition or adopt its form of Technocracy. In Resilience you can also adopt Ecologism. In Solar, choose one of two final paths. All previous bonuses remain active. Your latest family determines trade affinity. Government never awards legacy or changes the conditions for victory.\n\nOpen your government above Research to review bonuses. Select a government in Nations for its history.',G.age(p)>=4?'government':null,'Government');
 for(const [key,f] of Object.entries(G.gov.families)){
  const policies=Object.values(G.gov.entries).filter(a=>a.family===key);
  page('Nation',f.name+' · government bonuses',policies.map(a=>a.name+' — '+a.desc).join('\n\n'))
 }
 page('Nation','Trade and diplomacy','Open Nations to propose trade. Human rivals can accept or decline. AI rivals accept automatically. AI rivals favour partners with the same current ideology even across oceans, then neighbours of similar strength. The offer appears in your journal and Nations, and a declined AI waits five rounds before asking again. From the third round of a pact, an AI whose army is at least twice yours, and that can win an attack on your border, may break the pact and attack. It cannot propose again for five rounds. Each partner receives 4 gold immediately and on the next four income collections, plus 3 per payment if they share a government family. Some governments add further trade income. An AI needs three times the strength to break a pact with a partner in its family. Attacks between partners are barred for five rounds.','world','Open Nations');
 page('Nation','Hotseat and simultaneous turns','Hotseat hides the board between players on one device. For simultaneous games, run Play.command on the host Mac. Select at least two humans and choose Simultaneous. Give each guest their own link on the same trusted network. Players plan independently, then lock orders. Priority rotates each round. Invalidated orders cost nothing. Never share your own seat link.');
 page('Nation','Industrial research','From the Industrial era, open Research to turn spare industry into science for your current project. Every 2 industry buys 1 science. You can do this once per round, up to your science income, so research can at most double. It does not use an order.','research','Open Research');
 page('Nation','Climate and energy','Resources appear when you research the corresponding technology and chart their tiles, in either order. Satellites reveal terrain only. Claim marked land or build an oil platform on a marked sea hex. Each site supplies one matching plant on ordinary Earth land you own outside cities. No mine is needed. Military presence alone does not count. Losing the resource idles a plant until supply returns. Look for C (coal), O (oil), U (uranium) and W (wind corridor).\nSteam engines unlock coal plants. Electrification unlocks oil plants and mountain hydro dams. Civil nuclear power unlocks nuclear plants. Networked labs unlock clean sites. Grid storage doubles wind and hydro output. A later plant on an existing plant tile costs half price. Running plants cost gold every round: 2 for coal, 3 for oil and 2 for nuclear. Idle plants, wind and hydro cost nothing.\nPower goes first to cities, 1 each. With Steam engines, each powered city adds 2 Earth industry. Spare power then runs missile and weapon silos (4 each), university towns from the Modern era, deep mines and observatories (1 each). Unpowered buildings produce nothing, unpowered silos give no deterrence or launches, and industrial research needs 1 power per city. From 2030, heat costs 4 food below 8 clean or nuclear power, plus 2 per coal plant and 1 per oil plant. Adaptive cities prevent all heat losses.','power','Locate resources');
 page('Nation','Winning the campaign','Conquer all other nations or lead on legacy in 2150. If all humans lose their capitals, the leading AI wins. The lunar programme opens the Moon for settlement. Colonies, buildings and land across all worlds count towards one national score.\nBase legacy awards 2 per claimed land tile, 4 per building, module or oil platform, 12 extra per city, 4 per person, 10 per discovery or scholarship treatise and 45 per lunar stage. Wonders can raise this score. Ties favour banked science, then gold, then seat order.','world','See standings');
 const flightAction=G.age(p)>=6?'flights':null;
 const ruins=['city','farm','castle','harbour','mine','grid','hydro','platform'].map(key=>
  `<div><canvas class="piece" width="240" height="240" style="width:94px;height:94px" data-fallout="${key==='platform'?'sea':'land'}" data-site="${key}"></canvas><small>${G.buildings[key][0]}</small></div>`
 ).join('');
 page('Worlds','Radioactive wasteland','Ruins show what stood on a tile. Select one to see the former building or city name. Open land keeps the outline of its original terrain around a crater. At sea, a wrecked oil platform appears once you can see the oil field.\n\nFallout reclamation clears the contamination and rubble. You can then rebuild on suitable ground.',null,null,'<div class="uniform-gallery">'+ruins+'</div>');
 page('Worlds','When maps open','Each nation unlocks territory at its own pace. Choose Earth above the map to jump between regions. Selecting a region centres the view. Send a fleet or army to chart it.\n\nRenaissance · Sail south to the New World.\nIndustrial · Explore the North and South Poles.\nDigital · Satellites reveal Earth. Deposits still need their own discoveries.\nResilience · Complete the lunar programme to open the Moon.\nSolar · Mars and the Asteroid Belt open independently of the lunar programme.\n\nYour cities on all four maps contribute to one national legacy score. Conquer your rivals or lead in legacy in 2150.','atlas','View Earth regions');
 const tribeArt='<div class="uniform-gallery">'+[['Koru',2],['Talai',3]].map(([name,guard])=>'<div>'+Pieces.tribeBadge(name,100)+'<small>'+name+' · '+guard+' defence</small></div>').join('')+'</div>';
 page('Worlds','New World','In the Renaissance, choose Earth → New World. Two-nation maps gain one southern continent. Three or four nations get two.\n\nResearch Shipbuilding and sail south. Once you chart a free coast, use Charter coast for 28 gold while one of your fleets is on the water beside it. Alternatively, land troops and choose Claim occupied land. Found a city on suitable ground at least two hexes from any other city.\n\nTwo tribes guard their home hexes. The Koru keep a thatched rainforest village and have 2 defence. The Talai keep a stone highland settlement and have 3. March or land troops with greater attack, then claim the occupied land.\n\nBuild farms on plains, sawmills in jungle and mines in desert. Jungles also give defenders +1 outside cities.','ships','Open Shipyard',tribeArt);
 page('Worlds','Poles and uranium','From the Industrial era, choose Earth → North Pole or South Pole. Explore the pack ice and polar tundra. You can claim these tiles for resources, but cannot found cities or build improvements on them.\n\nResearch Civil nuclear power to reveal uranium (U) and Electrification to reveal oil (O). Uranium is richest near the poles. Oil is most common near the equator, with deposits at both poles too. Temperate regions have smaller amounts of both.\n\nClaim a land deposit to supply one matching plant elsewhere on Earth. Use the lightning bolt on the map to locate charted sites.','power','Locate resources');
 page('Worlds','Offshore oil','1. Research Electrification. Open Energy resources with the lightning bolt and choose Locate sites under Oil plant.\n2. Find an O at sea. Station a fleet on the field or hold coastal land beside the empty sea hex.\n3. Select the sea hex and build an Oil platform. The fleet can now sail away.\n4. Use Show building sites under Oil plant to build on land. Each platform supplies one plant.\n\nTo take a rival platform, station a fleet on its hex and choose Capture platform for 12 gold and one order. A trade pact protects the platform.','power','Energy resources',Pieces.building('platform',p,84));
 page('Worlds','Lunar programme','From Resilience, choose Moon or Assets → Lunar programme. Complete the stages in order, at most one per round. Each costs one order and earns 45 legacy. Power is required capacity and remains available after construction.\n\n'+G.project.map((_,stage)=>{
  const a=G.lunar({...p,stage});
  return (stage+1)+'. '+a.label+' · '+a.g+' gold, '+a.i+' Earth industry, '+a.power+' power'
 }).join('\n')+'\n\nLunar materials cuts stage industry costs by 35%.'+(p.tech.includes(18)?' The prices above include your discount.':'')+' Finishing opens the Moon and gives your capital a launcher and a reusable spaceship. The campaign continues. In simultaneous play the chart appears after orders resolve.','lunar','View programme');
 page('Worlds','Your first space colony','1. Open Flights and select a departure city. Use your capital’s ship after the lunar programme, or build a launcher and spaceship in the city you choose. In the Solar era you can fly straight from Earth to Mars or the Asteroid Belt.\n2. Station at least 2 strength in that city. Keep '+(32+G.settlementPrice(p,28))+' industry on the departure world. The crew spends '+G.settlementPrice(p,28)+' to settle and delivers 32.\n3. Choose a destination. Pick a dashed, unclaimed hex at least two hexes from any city. Lunar habitats need regolith or basalt mare. Martian domes need red plains. Asteroid outposts need rocky asteroids.\n4. Confirm the flight. From Earth, the Moon takes one round, Mars takes two and the Asteroid Belt takes three. Budget 20 gold per round of travel. Each launch uses one order.\n\nOn arrival, select the colony and open City buildings. Your ship docks at its new launcher.',flightAction,'Open Flights');
 page('Worlds','Spaceflight and cargo','Open Flights or select a city and choose Spaceflight. A launcher costs 45 gold and 60 industry. A reusable spaceship costs 32 gold and 46 industry. Each launcher can send one ship per round for one order.\n\nEarth ↔ Moon · 20 gold, one round\nEarth ↔ Mars · 40 gold, two rounds\nMoon ↔ Mars · 40 gold, two rounds\nEarth or Moon ↔ Asteroid Belt · 60 gold, three rounds\nMars ↔ Asteroid Belt · 20 gold, one round\n\nPick a friendly launcher on another world. Transfer units sends up to 5 strength. Ship industry sends 80 industry. Ferry spaceship moves an empty ship. The ship stays at its destination until you send it on another flight.\n\nCheck Flights for arrival rounds. If you lose the landing site, the ship diverts to a friendly city. Flights must arrive by 2150.',flightAction,'Open Flights');
 page('Worlds','Life beyond Earth','Gold, food, science, orders and legacy belong to the whole nation. Each world keeps its own industry. Check the local total above the selected tile. Earth pays for national projects, upkeep and extra orders.\n\nBefore government bonuses, each colony produces 8 local industry, 8 science and 5 gold per round. Open City buildings to add modules. Claim neighbouring tiles for improvements or choose Settle to found another colony. Every colony has a launcher.\n\nColony names combine the destination with your Western, Eastern, Asian or Islamic culture. You might see Luna Aurora or Ares Noor. Select a city and choose Rename to change it.','economy','National accounts');
 const colonies={
  moon:['Moon habitats','Finish the lunar programme in Resilience or later. Settle on regolith or basalt mare. A basalt quarry can supply local industry, while ice works provide food. Research Lunar materials to reduce the industry cost of settling another habitat from 40 to 26.'],
  mars:['Mars domes','Mars opens in the Solar era. Settle on red plains. Claim iron mesas for mines, rift canyons for observatories and Martian ice for glacier works.'],
  belt:['Asteroid Belt outposts','The belt opens in the Solar era. Fly from Earth or the Moon in three rounds, or launch from Mars in one. Land on a grey rocky asteroid. Look for gold-coloured metallic neighbours for nickel-iron mines, blue ice for gardens and purple carbonaceous asteroids for research.\n\nA blue star marks open vacuum. Hoppers can cross these hexes as part of a four-hex move and must stop on an asteroid. You cannot claim, settle or mine vacuum. The space beyond the marked hexes is off the map.\n\nClaim adjacent asteroids and build a rock crusher on spare rocky asteroids. All outposts share Belt industry. Ship surplus industry back from any outpost.']
 };
 for(const world of Worlds.spaceWorlds){
  const [title,details]=colonies[world],canVisit=live&&mapped(world);
  const facilities=G.facilitiesFor({world});
  const modules=facilities.map(a=>a.label+' · '+a.g+' gold, '+a.i+' local industry · '+a.desc).join('\n');
  const gallery='<div class="uniform-gallery">'+[{key:world,label:G.colonyName({world})},...facilities].map(a=>'<div>'+Pieces.building(a.key,p,82)+'<small>'+a.label+'</small></div>').join('')+'</div>';
  page('Worlds',title,details+'\n\nAfter your first landing, use Settle on suitable claimed land at least two hexes from another city. The base cost is 40 gold, 40 local industry and one order.\n\nOpen City buildings to add these modules. Each takes one order, earns 4 legacy and provides its bonus every round.\n'+modules,canVisit?'visit '+world:flightAction,canVisit?'View '+G.worldNames[world]:'Open Flights',gallery);
 }
 page('Military','Army','Reinforce at any Earth city. '+bill(army)+' adds '+army.qty+' strength. Upkeep is 1 gold per 3 strength, plus 1 industry per strength from the Modern era. A nation down to its last one or two cities can reinforce only while its income still pays the new upkeep: gold income must stay at 0 or more, and from the Modern era industry income too. A march moves up to 5 strength, or 8 with Railways. Marching onto a friendly army merges the stacks, and Merge whole army moves an entire stack into an adjacent friendly army. Armies cannot build or settle. Attack and defence each increase by 1 per national era. Horse breeding and Field logistics increase movement. Autonomous flight permits travel over water and mountains. Armies can garrison held mountains and attack enemy mountains from a bordering tile, but cannot cross mountains on foot.','focus','Centre capital',Pieces.badge(army,p,74));
 page('Military','Fleet','Requires Shipbuilding. '+bill(fleet)+'. Begins with 4 strength and moves up to 3 sea tiles. Ocean trade, Steam engines and Autonomous logistics extend range. Sail onto an enemy fleet to fight, or onto your own fleet to merge the two. The fleet that loses a sea battle sinks and the winner always keeps at least 1 strength. Each point of ship carries one point of army. Ships never go ashore, but they can attack an adjacent coastal city or army with naval attack. A captured city is garrisoned by the troops aboard. A destroyed army leaves its land with its owner. A failed attack from the sea sinks the fleet and everyone aboard. Fleets modernise with their nation. The hull follows that nation’s culture and era, and national colours tint the paint.','ships','Open Shipyard',Pieces.badge(fleet,p,74));
 page('Military','How to build ships','1. Research Shipbuilding in the Early Medieval era.\n2. Select owned land next to water and build a Port town for 10 gold and 7 industry. A coastal city already counts as a port.\n3. Open Ships. Choose Build fleet, then click a highlighted water tile. A fleet costs '+bill(fleet)+'.\n4. Select it and choose Sail fleet. Click dashed sea to sail.\n5. To carry troops, select an army next to the fleet, choose March army and click the fleet to embark: one point of army per point of ship. Sail, then select an adjacent shore and choose Land troops. The fleet stays at sea.','ships','Open Shipyard',Pieces.badge(fleet,p,74));
 for(const u of G.units.filter(u=>u.store)){
  const place={moon:'the Moon',mars:'Mars',belt:'the Asteroid Belt'}[u.store];
  page('Military',u.name,'Select a colony '+(u.store==='belt'?'in ':'on ')+place+' and choose Deploy. Spend '+u.g+' gold, '+u.i+' local industry and one order to add '+u.qty+' strength.\n\n'+u.atk+' attack · '+u.def+' defence · '+u.range+' hexes per move\n\nUse Move to travel between neighbouring hexes. To leave '+place+', move to a friendly launcher and choose Flights. Units keep their strength and change equipment on arrival. Earth uses armies, the Moon uses rovers, Mars uses crawlers and the belt uses hoppers.',flightAction,'Open Flights',Pieces.badge(u,p,120))
 }
 for(const [style,name] of Pieces.uniforms.entries()){
  const art='<div class="uniform-gallery">'+G.ages.map((era,i)=>'<div>'+Pieces.badge({...G.unit('recruit'),eraIndex:i},{culture:style,color:p.color},76)+'<small>'+era+'</small></div>').join('')+'</div>';
  page('Military',name+' uniforms','Uniforms show which era a nation has reached. All styles use the same Army rules. National colours identify the owner.',null,null,art)
 }
 for(const [style,name] of Pieces.uniforms.entries()){
  const art='<div class="uniform-gallery">'+G.ages.map((era,i)=>'<div>'+Pieces.badge({...G.unit('fleet'),eraIndex:i},{culture:style,color:p.color},76)+'<small>'+era+'</small></div>').join('')+'</div>';
  page('Military',name+' fleets','Hulls show which era a nation has reached. All styles use the same Fleet rules. National colours tint the paint.',null,null,art)
 }
 page('Military','Combat and defence','Watch the battle at the bottom of the map. The numbers show how much strength each side committed and how much survived. Open Journal and choose Replay battle to watch again.\n\nAttack equals moving strength times the unit’s attack value. Defence equals defending strength times its defence value, plus 4 in cities (6 with Masonry, 9 with Star forts as well), 3 on mountains or 1 on highlands, jungle, crater rims, iron mesas and rift canyons outside cities. City walls and castles each add 4 defence. City defences add 6. These bonuses stack with terrain defence.\n\nTerrain shelters defenders. Troops holding woodland or jungle defend with 25% more strength, and troops holding highlands, mountains, crater rims, iron mesas or rift canyons with 50% more. Armies attacking from highlands or mountains onto lower ground attack with 20% more.\n\nEvery battle has some luck. Each side fights at 80% to 120% of its strength, usually close to 100%. The attack menu shows your chance to win. Even odds give about half, and an attack 20% stronger than the defence wins almost every time. The stronger side on the day wins, and a tie goes to the defender. The losing force is destroyed. The winner loses strength equal to the opposing power divided by its own value, rounded down, but always keeps at least 1, so one side always survives. Losing a capital transfers the defeated nation to its conqueror. A trade pact blocks attacks.');
 page('Military','Fortifications','A castle adds 4 defence to the terrain bonus, even without a garrison. Build one on land you own outside a city. It replaces any existing improvement and produces no income.\n\nOpen City buildings to add City walls for +4 defence. From the Modern era, City defences add another 6. Both stack with the city’s own +4.\n\nAn army on the tile adds its own defence. Captured tiles keep their fortifications.','capital','Find your capital',Pieces.building('castle',p,88)+Pieces.building('defences',p,88,Math.max(4,G.age(p))));
 page('Military','Special agents','Open Assets to review missions. Select an unlocked agent, then choose an eligible foreign city and confirm the order. Only one agent can occupy a city at once. Effects last four income rounds. The host can remove a mission, expel spies or emancipate enslaved people with one order.\n\nCovert networks unlock five spy operations. Sabotage cuts industry. Embezzle moves gold from the host’s treasury to yours. Steal technology copies one technology the host knows and you lack, from your era or earlier, at the next income round. Open the gates strips a city of its own defence bonus, walls and city defences, ready for an attack. Incite unrest costs the host an order each turn and some food. Spies cannot target trade partners, nations with Adaptive cities or governments immune to sabotage.\n\nSpy missions can fail. Spies are caught 20% of the time on arrival, losing the cost, and 10% at each of the host’s income rounds while they stay. From the Modern era, order Counter-intelligence at your capital, or at any city hosting spies, for 30 gold and 12 industry. For four income rounds it raises those chances to 50% and 35%. Cyber defence, a Digital discovery, adds 15 points to each chance at all times.','assets','View assets');
 for(const a of G.agents)page('Military',a.name,'Requires '+G.tech[a.tech][0]+'. '+bill(a)+'. '+G.agentDescription(p,a)+' Open Assets to choose a foreign city.','assets','View assets',Pieces.badge(a.spy?{...a,eraIndex:G.age(p)}:a,p,58));
 for(const [style,name] of Pieces.uniforms.entries()){
  const art='<div class="uniform-gallery">'+G.ages.map((era,i)=>'<div>'+Pieces.badge({...G.agents.find(a=>a.key==='radical'),eraIndex:i},{culture:style,color:p.color},76)+'<small>'+era+'</small></div>').join('')+'</div>';
  page('Military',name+' spies','Spies follow the sending nation’s culture and era. National colours tint their clothes. Every culture has the same operations.',null,null,art)
 }
 page('Military','Nuclear deterrence','A national project unlocked by State institutions. Commission at your capital, or build a Missile silo on a mountain you hold, for 95 gold and 125 industry. A nation can have only one. Attacks on your territory cost rivals an extra 20 gold. A rival who captures your silo takes the deterrence. A weapon silo is a separate building and is what launches a warhead.','assets','View assets');
 page('Military','Nuclear weapons','Research Nuclear weapons in the Modern era. Each fission warhead needs its own uranium deposit, and a nation may hold only three warheads at a time. Assemble one at your capital or at a weapon silo.\n\nBuild a weapon silo on land you own, including mountains, after that discovery. A nation may have three. Or build a nuclear submarine from a port, up to two. Select the silo or the submarine and launch. The blast removes the city, army, fleet or building on that tile and leaves radioactive wasteland. Nothing can be built there until it is reclaimed.\n\nThermonuclear weapons, in the Digital era, use the same stockpile and also have an even chance to glass each neighbouring tile. Fallout reclamation, in the Resilience era, restores a wasteland you own. It is very expensive.\n\nA strike on a capital moves that nation to its largest remaining city. A nation with no city left collapses, and its wonders are lost. Trade partners cannot be targeted until the pact ends. These weapons are used on Earth. The Moon, Mars and the Asteroid Belt are struck by mass driver satellites.','assets','View assets',
  '<div class="uniform-gallery"><div>'+Pieces.building('weaponsilo',p,120)+'<small>Weapon silo</small></div><div>'+Pieces.badge(G.unit('sub'),p,110)+'<small>Nuclear submarine</small></div><div><canvas class="piece" width="240" height="240" style="width:120px;height:120px" data-fallout="land"></canvas><small>Radioactive wasteland</small></div><div><canvas class="piece" width="240" height="240" style="width:120px;height:120px" data-fallout="sea"></canvas><small>Irradiated sea</small></div></div><figure class="blast-plate">'+blastArt(false)+'</figure>');
 page('Military','Mass driver satellites','Nuclear weapons are not used on the Moon, Mars or the Asteroid Belt. The same discovery lets a colony assemble mass driver satellites for that world. Each satellite costs 46 gold and 58 industry from that world, and a world can hold four.\n\nSelect one of your colonies there and launch. The strike destroys the city, army or building on one tile. The ground is not irradiated, so it can be settled and built on again. Because the satellites are cheaper than warheads and are not limited by uranium, a war in space can destroy more.\n\nA satellite orbits only its own world. It cannot strike Earth, and an Earth warhead cannot strike the Moon, Mars or the Belt. Trade partners on that world cannot be targeted until the pact ends.','assets','View assets',
  '<div class="uniform-gallery solo"><div><canvas class="piece" width="240" height="240" style="width:140px;height:140px" data-satellite="1"></canvas><small>Mass driver satellite</small></div></div><figure class="blast-plate">'+driverArt()+'</figure>');
 page('Wonders','How to win a race','Each era has one world wonder. Every nation must complete its required discovery before funding the first stage. Select the requirement in Wonders to find it in Research.\n\nFund one stage of a single wonder per round. Pausing keeps all progress. Each city can hold only one wonder. A new wonder needs a city without one, counting wonders you already have under way. The finished wonder stands in your capital if it is free, otherwise in your most populous city without a wonder. A finished wonder waits if you have no free city left. The first builder to finish at round end wins. A tie goes to the earliest start, then seat priority rotating from player 1 in round 1. Losing builders recover half of each resource spent, rounded down.\n\nEveryone sees the finished wonder in the builder’s architectural style, with the city where it stands. Conquering a capital transfers its wonders but preserves the original artwork. Choose a wonder in this guide to compare all four styles.','wonders','Open wonders');
 for(const [j,w] of G.wonders.entries())page('Wonders',w.name,G.ages[j]+' · Requires '+G.tech[w.tech][0]+'\n'+w.story+'\n'+w.effect+'\n'+w.steps+' rounds minimum. Each stage costs '+bill(w)+'.','wonders '+j,'View race',wonderGallery(j,wonderStyle(j,p)));
 for(const a of G.interiors){
  const marks=a.key==='walls'?[0,1,2,3,4,5,6,7]:a.key==='defences'?[4,5,6,7]:null;
  const gallery=marks?'<div class="uniform-gallery">'+marks.map(e=>'<div>'+Pieces.building(a.key,p,72,e)+'<small>'+G.ages[e]+'</small></div>').join('')+'</div>':Pieces.building(a.key,p,100);
  const cultures=marks?'<div class="uniform-gallery">'+Pieces.uniforms.map((name,culture)=>'<div>'+Pieces.building(a.key,{culture},72,marks[0])+'<small>'+name+'</small></div>').join('')+'</div>':'';
  page('Buildings',a.label,'City building · '+(a.era!==undefined?'Requires the '+G.ages[a.era]+' era. ':'')+(a.tech!==undefined?'Requires '+G.tech[a.tech][0]+'. ':'')+bill(a)+'. '+a.desc+(a.hold?' on this city.':' per round.')+(marks?' The picture follows your nation’s culture and changes with the era.':'')+' Select your city and open City buildings.','capital','Find your capital',cultures+gallery)
 }
 const skyline='<div class="uniform-gallery">'+Pieces.uniforms.map((name,culture)=>'<div>'+Pieces.building('city',{culture},96,7)+'<small>'+name+'</small></div>').join('')+'</div>';
 page('Buildings','Future cities','Resilience and Solar cities have distinct skylines for Western, Eastern, Asian and Islamic cultures. Your city appearance changes automatically when your nation advances.',null,null,skyline);
 const peak=k=>'Mountains'+(k in G.obligation?'':' · '+G.ages[G.heights[k]]+' era');
 const loc={...Object.fromEntries(G.sources.map(k=>[k,'Ordinary Earth land outside cities · Requires one controlled '+G.resources[k].name.toLowerCase()+' site'])),deepmine:peak('deepmine'),observatory:peak('observatory'),hydro:peak('hydro'),skiresort:peak('skiresort'),silo:peak('silo')+' · One per nation',weaponsilo:'Owned land outside cities, including mountains · Up to three · Requires Nuclear weapons',harbour:'Buildable coastal land on Earth',farm:'Grassland or plains',mill:'Woodland or jungle',mine:'Highlands or desert',city:'Buildable Earth land you own at least two tiles from another city',castle:'Buildable Earth land outside cities'};
 const eraMarks={farm:[0,2,3,4,6],mill:[0,2,3,4,6],mine:[0,2,3,4,6],market:[0,2,3,4,6],harbour:[0,2,3,4,6],university:[2,3,4,6],coal:[3,4,6],oil:[4,6],grid:[5,6],deepmine:[3,4,6],observatory:[3,4,6],hydro:[4,6],skiresort:[4,6],silo:[4,6]};
 for(const [key,[name,g,i,desc]] of Object.entries(G.buildings)){
  const site=Object.entries(G.improvements).find(([,a])=>a[0]===key);
  if(site){
   page('Buildings',name,G.worldNames[Worlds.terrainWorld(+site[0])]+' · '+G.land[site[0]]+'. Claim the tile, then build here for '+g+' gold, '+i+' local industry and one order.\n'+desc+' each round.',null,null,Pieces.building(key,p,90));continue
  }
  if(key==='platform'){
   const cultures='<div class="uniform-gallery">'+Pieces.uniforms.map((name,culture)=>'<div>'+Pieces.building(key,{culture},80,3)+'<small>'+name+'</small></div>').join('')+'</div>';
   const cost=live&&p.tech.includes(G.obligation.platform)?'Current cost · '+bill(G.construction(p,key,{})):'Base cost · '+bill({g,i})+'. Prices rise by 30% of the base cost per era.';
   page('Buildings',name,'Research Electrification to reveal offshore oil. Select an oil field at sea with your fleet on it or an empty field beside your coastal territory.\n\n'+cost+'\n\n'+desc+'. The platform stays in operation when the fleet leaves. See Worlds → Offshore oil for the full steps.','power','Energy resources',cultures);continue
  }
  const tech=G.obligation[key],marks=eraMarks[key];
  const gallery=marks?'<div class="uniform-gallery">'+marks.map(e=>'<div>'+Pieces.building(key,p,72,e)+'<small>'+G.ages[e]+'</small></div>').join('')+'</div>':Pieces.building(key,p,100);
  page('Buildings',name,(loc[key]||'Any owned, buildable land outside cities')+'. '+(tech!==undefined?'Requires '+G.tech[tech][0]+'. ':'')+'Base cost · '+bill({g,i})+'. These Earth building costs rise by 30% of the base price per era.\n'+desc+'.'+(marks?' The picture changes with your era.':'')+' Construction replaces any existing improvement.',key==='city'?'settle':key==='harbour'?'ships':tech!==undefined?'research '+tech:null,key==='city'?'Find sites':key==='harbour'?'Open Shipyard':'See research',gallery)
 }
 for(const [j,keys] of G.syllabus.entries())for(const k of keys){
  const unlock=G.unlocks(k);
  page('Technology',G.tech[k][0],G.ages[j]+' · '+G.fee(k,pace)+' science at '+(live?'this':'standard')+' speed.\n'+G.tech[k][1]+(unlock.length?'\nUnlocks '+unlock.join(', ')+'.':''),'research '+k,'View in Research',techArt(k))
 }
 sectionName='Start here';
 box('Game Guide',`<input id="guidequery" type="search" placeholder="Search ships, oil, Moon, Mars, asteroids…" aria-label="Search guide"><div id="categories" class="seg"></div><div class="library"><nav id="topics"></nav><article id="article"></article></div>`,true,'Royal archives','guide');
 guideResults();
 $('guidequery').oninput=guideResults;
}
function guideResults(){
 const query=$('guidequery').value.trim().toLowerCase();
 const sections=[...new Set(library.map(item=>item.category))];
 $('categories').innerHTML=sections.map((name,i)=>btn('category '+i,name,!query&&name===sectionName?'chosen':'')).join('');
 const matches=library.map((a,i)=>({...a,i})).filter(a=>query?query.split(/\s+/).every(word=>(a.title+' '+a.body).toLowerCase().includes(word)):a.category===sectionName);
 if(query)matches.sort((a,b)=>Number(b.title.toLowerCase().includes(query))-Number(a.title.toLowerCase().includes(query)));
 $('topics').innerHTML=matches.map(a=>btn('topic '+a.i,a.title)).join('');
 $('topics').scrollTop=0;
 if(matches.length)guidePage(matches[0].i);else $('article').textContent='No matching articles. Try a shorter phrase.'
}
function guidePage(i){
 const a=library[i];
 for(const el of $('topics').children)el.classList.toggle('chosen',el.dataset.do==='topic '+i);
 $('article').innerHTML=`<div class="kicker">${a.category}</div><h3>${a.title}</h3>${a.art}<p>${esc(a.body)}</p>${a.action&&$('map')?btn(a.action,a.label,'chosen'):''}`;
 $('article').scrollTop=0;Pieces.load()
}
const real=(n,id)=>{const [name,cap,trait]=G.nations[n];return {name,cap,trait,id,color:id,n}};
// Custom nations pre-fill a nation and capital from their culture's name pool.
function fantasy(existing,id,culture=Math.floor(Math.random()*4)){
 const pool=G.cultureNames[culture],free=(list,k)=>list.filter(n=>!existing.some((p,j)=>j!==id&&p[k]===n));
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 return {id,color:id,trait:Math.floor(Math.random()*4),culture,name:pick(free(pool.nations,'name')),cap:pick(free(pool.capitals,'cap'))}
}
function newGame(mode=1){
 draft={mode,era:0,count:1,total:2,online:false,pace:15,level:1,real:[0,2,3,1].map(real),custom:[{name:'Aurelia',cap:'Oris',id:0,color:0,culture:0,trait:0}],mapType:0,edited:{}};
 // Seat 1 is Western; the other three seats take the remaining cultures in a random order.
 const rest=[1,2,3].sort(()=>Math.random()-.5);
 for(let i=1;i<4;i++)draft.custom.push(fantasy(draft.custom,i,rest[i-1]));
 setup()
}
function roster(){
 return (draft.mode?draft.custom:draft.real).slice(0,draft.total).map((p,id)=>({...p,ai:id>=draft.count}))
}
// New Game offers the open campaigns. The premade scenarios have their own menu.
function campaignModes(){
 const modes=draft.mode<2?[0,1]:[2,3,4];
 return '<div class="seg campaign-modes">'+modes.map(i=>
  btn('mode '+i,icon(['world','flag','assembly','rocket','moon'][i])+['Real Nations','Custom Nations','Modern · 1940','Space · 2030','The Expanse'][i],draft.mode===i?'chosen':'')).join('')+'</div>'
}
function scenarioScreen(game,spec){
 const d=draft,p=game.players[0];
 const scroll=tab===spec.tab?modal.scrollTop:0;
 const cards=spec.pick?[...game.players].sort((a,b)=>a.slot-b.slot):game.players;
 const difficulty=`<div><small>AI difficulty</small><div class="seg">${G.levels.map((l,i)=>btn('level '+i,l.name,d.level===i?'chosen':'')).join('')}</div></div>`;
 box('Scenarios',campaignModes()+`
 <div class="modern-scene"><img src="assets/chronicle-${spec.chronicle}-${p.culture}.jpg" alt=""><div><div class="kicker">${spec.kicker}</div><h2>${spec.title}</h2>
 <p>${spec.lead}</p></div></div>
 ${spec.controls||`<div class="row between"><b>${spec.pick?'Choose your nation · Three AI rivals':'Continents · One player and three AI rivals'}</b>${btn('randomize','Reroll nations','plain gold')}</div>`}
 <div class="modern-nations">${cards.map(q=>{
  const info=spec.card?spec.card(q):`${shield(q)}<span><b>${esc(q.name)}${q.ai?'':' · You'}</b><span class="sub">${Pieces.uniforms[q.culture]} · ${esc(q.cap)} · ${G.traits[q.trait][0]}</span>
  ${spec.government(q)}</span>`;
  return spec.pick?`<button class="row nation-pick" data-do="selectNation ${q.slot}" aria-pressed="${q===p}">${info}${q===p?icon('tick',18):''}</button>`:'<div class="row">'+info+'</div>'
 }).join('')}</div>
 <div class="modern-settings"><label>Campaign pace<select data-field="pace">${G.paces.map((v,i)=>`<option value="${v}" ${d.pace===v?'selected':''}>${['Quick','Standard','Epic'][i]} · ${spec.rounds(v)} rounds left</option>`).join('')}</select></label>
 ${spec.setting||difficulty}</div>
 <div id="error" class="error"></div>
 <div class="foot"><small>${spec.foot}</small>${btn(spec.start,spec.begin+' '+icon('next'),'primary')}</div>`,true,'Campaign setup',spec.tab);
 modal.scrollTop=scroll
}
function modernSetup(){
 const d=draft;
 d.scenarioSeed??=Math.floor(Math.random()*1e8);
 const game=ModernScenario.create(d.scenarioSeed,d.pace,d.level,d.modernSeat),p=game.players[0];
 scenarioScreen(game,{
  tab:'modernSetup',pick:true,chronicle:4,kicker:'Solo scenario · 1940 – 2150',title:'Age of Ideologies',
  lead:`Lead ${esc(p.name)} into the Modern era. Choose a government, find trading partners and guide five cities across two continents.`,
  rounds:v=>4*v+1,
  government:q=>q.ai?affiliation(q):'<small class="gold">Choose a government at the start</small>',
  foot:'All of Earth is charted, including the New World and both poles. Each nation has a fleet, a wonder and all discoveries through Industrial.',
  start:'modernStart',begin:'Begin in 1940'
 })
}
function spaceSetup(){
 const d=draft;
 d.scenarioSeed??=Math.floor(Math.random()*1e8);
 const game=SpaceScenario.create(d.scenarioSeed,d.pace,d.level,d.spaceSeat),p=game.players[0];
 const wonder=G.wonders[game.wonders.indexOf(p.id)];
 scenarioScreen(game,{
  tab:'spaceSetup',pick:true,chronicle:6,kicker:'Solo scenario · 2030 – 2150',title:'Age of Spaceflight',
  lead:`Every continent and both poles have borders. Lead ${esc(p.name)} in the race to establish the first settlement on the Moon.`,
  rounds:v=>2*v+1,
  government:q=>affiliation(q,1),
  foot:`<b class="gold">${esc(p.name)} · ${G.owned(game,p).filter(t=>t.type).length} land tiles · ${wonder.name}</b><br>${wonder.effect} Choose a Resilience government on your first turn.`,
  start:'spaceStart',begin:'Begin in 2030'
 })
}
function expanseSetup(){
 const d=draft;
 d.scenarioSeed??=Math.floor(Math.random()*1e8);
 d.expanseMode??='hotseat';
 const solo=d.expanseMode==='solo',online=d.expanseMode==='online';
 const game=ExpanseScenario.create(d.scenarioSeed,d.pace,d.level,d.expanseSeat,solo);
 const modes=[['hotseat','Hotseat'],['online','Simultaneous'],['solo','Solo vs AI']];
 scenarioScreen(game,{
  tab:'expanseSetup',pick:true,chronicle:7,kicker:'Solar era · 2075 – 2150',title:'The Expanse',
  lead:'Earth controls the Moon. Mars controls the Asteroid Belt. All four worlds are open, with ships ready to fly.',
  controls:'<div class="seg">'+modes.map(([key,name])=>btn('expanseMode '+key,name,d.expanseMode===key?'chosen':'')).join('')+'</div>',
  card:q=>`${shield(q)}<span><b>${esc(q.name)} (${Pieces.uniforms[q.culture]})</b>
   <span class="sub">${solo?q.ai?'AI rival':'You':'Player '+(q.id+1)} · ${esc(q.cap)} · ${G.traits[q.trait][0]}</span>
   <small class="gold">${q.slot?'Mars &amp; Asteroid Belt':'Earth &amp; Moon'}</small></span>`,
  setting:solo?'':`<div><small>Two players · ${online?'Separate devices':'One device'}</small><p>Choose ${online?'the host’s':'Player 1’s'} nation above.</p></div>`,
  rounds:v=>v+1,
  foot:'Choose a Solar government on your first turn. Use Flights to settle empty territory on a rival world.',
  start:'expanseStart',begin:online?'Host Game':'Begin in 2075'
 })
}
function setup(){
 if(draft.mode===2)return modernSetup();
 if(draft.mode===3)return spaceSetup();
 if(draft.mode===4)return expanseSetup();
 const scroll=tab==="setup"?modal.scrollTop:0;const d=draft,ps=roster(),ai=d.total-d.count;
 const choice=(k,i,t)=>btn(k+' '+i,t,d[k]===i?'chosen':'');
 const options=(arr,value)=>arr.map(([name],k)=>`<option value="${k}" ${k===value?'selected':''}>${name}</option>`).join('');
 const fields=(p,i)=>`<label>Nation<input aria-label="Nation ${i+1}" data-i="${i}" data-field="name" value="${esc(p.name)}" maxlength="22"></label><label>Capital<input aria-label="Capital ${i+1}" data-i="${i}" data-field="cap" value="${esc(p.cap)}" maxlength="20"></label><label>Tradition<select data-i="${i}" data-field="trait">${options(G.traits,p.trait)}</select></label><label>Culture<select data-i="${i}" data-field="culture">${options(Pieces.uniforms.map(n=>[n]),p.culture)}</select></label>`;
 box('New Game',`${campaignModes()}
 <div class="setupControls"><div><small>Total nations</small><div class="seg">${[2,3,4].map(i=>choice('total',i,i)).join('')}</div></div>
 <div><small>Human players · ${ai} AI</small><div class="seg">${ps.map((_,i)=>choice('count',i+1,i?i+1:'Solo')).join('')}</div></div>
 <label>Campaign pace<select data-field="pace">${G.paces.map((v,i)=>`<option value="${v}" ${d.pace===v?'selected':''}>${['Quick','Standard','Epic'][i]} · ${G.turns(v)-d.era*v} rounds</option>`).join('')}</select></label>
 <label>Starting era<select data-field="era">${G.eraStarts.map((_,j)=>`<option value="${j}" ${d.era===j?'selected':''}>${G.ages[j]} · ${G.dates[j]} AD</option>`).join('')}</select></label></div>
 ${d.count>1?`<div class="seg mode">${btn('local','Hotseat · One device',!d.online?'chosen':'')}${btn('online','Simultaneous · Separate devices',d.online?'chosen':'')}</div>`:''}
 ${ps.map((p,i)=>`<div class="player ${d.mode?'custom':''}">${shield(p,i)}<div><b>${p.ai?'AI rival '+(i-d.count+1):'Player '+(i+1)}</b>${p.ai&&d.mode?btn('reroll '+i,'Reroll','plain gold reroll'):''}</div>
 ${d.mode?fields(p,i):`<select aria-label="${p.ai?'AI rival '+(i-d.count+1):'Nation for player '+(i+1)}" data-i="${i}" data-field="n">${options(G.nations,p.n)}</select><div class="benefit">${p.cap}<div class="sub">${G.traits[p.trait][1]}</div></div>`}</div>`).join('')}
 <div class="row maps"><label class="grow">World map · ${G.sizes[d.total].join(' × ')}<select data-field="mapType">${options(G.mapTypes.map(name=>[name]),d.mapType)}</select></label><small class="grow">${['Two landmasses divided by a navigable sea.','Island nations with short sea crossings.','A great lake surrounded by coastal plains.','One connected continent for overland expansion.'][d.mapType]}</small></div>
 ${ai?`<div class="row maps"><div class="grow"><small>AI difficulty</small><div class="seg">${G.levels.map((l,i)=>choice('level',i,l.name)).join('')}</div></div><small class="grow">${G.levels[d.level].desc}</small></div>`:''}
 <div id="error" class="error"></div><div class="foot"><small>${G.dates[d.era]} AD · ${G.ages[d.era]} · ${G.turns(d.pace)-d.era*d.pace} rounds${d.era?'<br>Each nation starts with every earlier discovery, '+(G.eraStarts[d.era].towns+1+!!G.eraStarts[d.era].overseas)+' cities and '+G.eraStarts[d.era].pop+' people.':''}<br>Click a shield to change its colour.</small>${btn('start',(d.online?'Host Game ':'Begin Game ')+icon('next'),'primary')}</div>`,true,'Campaign setup','setup');
 modal.scrollTop=scroll;Pieces.load()
}
modal.addEventListener('input',e=>{
 const {field,i}=e.target.dataset;if(!field)return;
 const value=e.target.value;
 if(field==='mapType'||field==='pace'||field==='era'){draft[field]=+value;setup();return}
 if(field==='n'){
  const all=draft.real,other=all.find(p=>p.n===+value),old=all[i];
  if(other)Object.assign(other,real(old.n,other.id),{color:other.color});
  all[i]={...real(+value,+i),color:old.color};setup()
 }else if(field==='culture'){
  // A new culture refreshes the names the player has not typed over.
  const p=draft.custom[i],fresh=fantasy(draft.custom,+i,+value);
  p.culture=+value;
  for(const k of ['name','cap'])if(!draft.edited[i+k])p[k]=fresh[k];
  setup()
 }else{
  draft.custom[i][field]=field==='trait'?+value:value;
  if(field==='name'||field==='cap')draft.edited[i+field]=true
 }
});
const date=()=>G.year(s.round,s.pace)+' AD';
function autosave(){if(room)return;if(!storage.write('auto',s))notice('Storage unavailable. Use Save Game to export a file.')}
let targeting=null;
const regionNames={south:'New World',northPole:'North Pole',southPole:'South Pole'};
const residents=t=>(t.pop||1)>1?t.pop+' people':'1 person';
const viewing=()=>G.body(s.map[sel]);
const viewTiles=()=>s.map.filter(t=>G.body(t)===viewing());
const mapped=world=>G.access(current(),world)&&(world==='earth'||G.known(s,current(),s.space[world]?.start));
function drawNavigation(p,era){
 const world=viewing();
 $('worldbar').innerHTML=era<2?'':[
  btn('atlas','<i class="globe earth"></i>Earth ▾',world==='earth'?'chosen':''),
  era>=6?btn(mapped('moon')?'visit moon':'lunar','<i class="globe moon"></i>Moon'+(mapped('moon')?'':' · '+p.stage+'/3'),world==='moon'?'chosen':''):'',
  era===7?btn('visit mars','<i class="globe mars"></i>Mars',world==='mars'?'chosen':''):'',
  era===7?btn('visit belt','<i class="globe belt"></i><span><span class="long-name">Asteroid </span>Belt</span>',world==='belt'?'chosen':''):'',
  era>=6?btn('flights',icon('rocket',17)+'Flights'+(s.flights.some(f=>f.by===p.id)?' · '+s.flights.filter(f=>f.by===p.id).length:'')):''
 ].join('')
}
function atlasBox(){
 const p=current(),era=G.age(p),home=G.body(s.map[p.capital])==='earth';
 const jump=(id,name,hint)=>btn('region '+id,'<b>'+name+'</b><small>'+hint+'</small>','act wide');
 box('Earth',`<div class="stack">
 ${jump('all','Whole Earth','View all accessible latitudes')}
 ${era>=3?jump('northPole','North Pole','Ice and tundra · Oil and uranium'):''}
 ${jump('home',home?'Homeland':'Old World',home?esc(p.cap)+' · Capital':'Northern continents')}
 ${era>=2?jump('south','New World','Sail south to chart the coast and its approaches'):'<small>New World · Opens in the Renaissance</small>'}
 ${era>=3?jump('southPole','South Pole','Ice and tundra · Oil and uranium'):''}
 </div>`,false,'Map regions')
}
function jump(region){
 const p=current();
 closeBox();targeting=null;source=null;
 sel=s.map[p.capital].world?Math.floor(s.homeH/2)*s.w+Math.floor(s.w/2):p.capital;
 render();
 if(region==='all')return Board.adjust(0);
 if(region==='home')return Board.focus(sel);
 const rows=s.map.filter(t=>t.region===region);
 const target=rows[Math.floor(rows.length/2/s.w)*s.w+Math.floor(s.w/(region==='south'&&s.south===2?4:2))];
 if(!target)return;
 if(G.known(s,p,target.i)){sel=target.i;render()}
 Board.focus(target.i);
 if(!G.known(s,p,target.i))notice('Uncharted · Bring a fleet closer to explore.')
}
function visit(world){
 if(!mapped(world))return notice('Chart available after orders resolve.');
 closeBox();targeting=null;source=null;
 const p=current(),cities=G.owned(s,p).filter(t=>G.body(t)===world&&G.city(t));
 sel=G.body(s.map[p.capital])===world?p.capital:cities[0]?.i??s.map.find(t=>G.body(t)===world&&G.canSettle(t)).i;
 render();Board.adjust(0)
}
function flightsBox(id){
 const p=current(),owned=G.owned(s,p).filter(t=>G.city(t)&&mapped(G.body(t)));
 const ports=owned.filter(G.pad),ready=t=>t.ships&&t.launched!==s.round;
 const from=owned.find(t=>t.i===id)||ports.find(t=>t.i===p.capital&&ready(t))||ports.find(ready)||ports[0]||s.map[p.capital];
 const origin=G.body(from),pending=s.flights.filter(f=>f.by===p.id);
 const destinations=Object.keys(G.worldNames).filter(k=>k!==origin&&mapped(k));
 const ships=t=>(t.ships||0)+' ship'+(t.ships===1?'':'s');
 const status=!G.pad(from)?'Build a launcher here.':!from.ships?'Build a spaceship here or fly one in.':from.launched===s.round?'This launcher has sent a ship this round.':'';
 const build=G.portActions(s,p,from)[0];
 box('Spaceflight',`<div class="stack">
 ${!mapped('moon')?btn('lunar','Lunar programme · '+p.stage+'/3','primary'):''}
 ${pending.map(f=>`<div class="entry"><b>${esc(s.map[f.from].name)} → ${G.worldNames[G.body(s.map[f.to])]}</b> · Round ${f.due}<p>${f.key==='expedition'?'New settlement · ':''}${f.crew} strength · ${f.freight} industry</p></div>`).join('')}
 <label>Departure city<select id="origin">${owned.map(t=>`<option value="${t.i}" ${t===from?'selected':''}>${G.worldNames[G.body(t)]} · ${esc(t.name)} · ${G.pad(t)?ships(t):'No launcher'}</option>`).join('')}</select></label>
 <div class="row between"><b class="gold">${ships(from)} · ${from.troops} strength · ${G.stock(p,origin)} industry</b>${btn('border '+from.i,'Locate','plain gold')}</div>
 ${status?'<p>'+status+'</p>':''}
 ${build?btn('portbuild '+from.i,'<div class="row between"><b>'+build.label+'</b>'+price(build)+'</div><small>'+(shortfall(p,build)||build.desc)+'</small>','act wide',!G.affordable(s,p,build)):''}
 ${destinations.length?rule('Destination'):''}
 ${destinations.map(k=>{
   const {g,rounds}=G.flightCost(origin,k),late=s.round+rounds>G.turns(s.pace),valid=s.map.some(t=>G.body(t)===k&&G.flightsTo(s,p,from,t).length);
   return btn('route '+k+'-'+from.i,'<div class="row between"><b>'+G.worldNames[k]+'</b><small>'+rounds+(rounds===1?' round':' rounds')+' · '+g+' gold</small></div><small>'+(late?'Would arrive after 2150':!valid&&!status?'No available landing sites':'Choose a landing site or friendly launcher')+'</small>','act wide',!valid||!!status)
 }).join('')}
 <p>New colonies require 2 strength and ${32+G.settlementPrice(p,28)} industry. Flights between friendly launchers can carry 5 strength or 80 industry. The ship stays at its destination. Each launcher can send one ship per round.</p>
 ${s.scenario==='expanse'?'<p>In The Expanse you can settle vacant rival land, including on Earth. Troops, buildings or an adjacent city block landing. The crew then takes a free site next to it if it can.</p>':''}
 ${G.age(p)<7?'<small>Mars and the Asteroid Belt open in the Solar era.</small>':''}
 </div>`,false,'Logistics · '+p.left+' orders');
 $('origin').onchange=e=>flightsBox(+e.target.value)
}
function chooseLanding(route){
 const [world,id]=route.split('-'),from=s.map[+id];
 const tiles=s.map.filter(t=>G.body(t)===world&&G.flightsTo(s,current(),from,t).length);
 if(!tiles.length)return notice('No available landing sites.');
 targetTiles('flight',tiles,world==='belt'?'Choose a dashed rocky asteroid or friendly launcher.':'Choose a dashed landing site or friendly launcher.');
 targeting.origin=from.i
}
function confirmFlight(origin){
 const f=s.map[origin],t=s.map[sel],p=current(),list=G.flightsTo(s,p,f,t);
 if(!list.length)return cancelFlight();
 box(esc(f.name)+' → '+esc(t.name||G.worldNames[G.body(t)]),`<div class="stack">
 <div class="row between"><b class="gold">${G.land[t.type]} · Arrival in round ${s.round+list[0].rounds}</b><small>1 order</small></div>
 <p>At departure · ${f.troops} strength and ${G.stock(p,f.world)} industry</p>
 ${!t.name?'<p>The crew will establish '+esc(G.nextCity(s,p,t))+' with a launcher and '+G.force(p,false,t.world).name.toLowerCase()+'. You can rename it after landing.</p>':''}
 ${list.map(a=>btn('send '+a.key+'-'+f.i,'<div class="row between"><b>'+a.label+'</b>'+price(a)+'</div><small>'+(a.blocked||shortfall(p,a)||a.desc)+'</small>','act wide',!G.affordable(s,p,a))).join('')}
 ${btn('route '+G.body(t)+'-'+f.i,'Choose another site')}
 </div>`,false,'Confirm launch')
}
function cancelFlight(){source=null;targeting=null;closeBox();render()}

function begin(newTurn=false){
 Combat.clear();
 closeBox();document.body.className='playing';undo=[];source=null;targeting=null;sel=current().capital;s.covered=false;
 app.innerHTML=`<div class="game"><div id="head"></div><div class="maparea"><canvas id="map" aria-label="World map. Click a tile to inspect it."></canvas><div id="maptools">${ib('zoom 1','plus','Zoom in')}${ib('zoom -1','minus','Zoom out')}${ib('zoom 0','world','Whole map')}${ib('focus','focus','Centre capital')}${ib('power','power','Energy resources')}${ib('help','book','Game Guide')}</div><nav id="worldbar" aria-label="Map regions and spaceflight"></nav><div id="maptip"></div></div><aside id="side"></aside></div>`;
 Board.init($('map'),s,pickTile);render();autosave();
 const entered=s.news.some(n=>n.r===s.round&&n.who===s.active&&n.msg.includes('enters the'));
 if(entered)eraBox();else turnNotices();
 // In hotseat, wait until the defender has uncovered their own turn.
 if(newTurn)Combat.show(s.news.filter(n=>n.battle?.defender.id===s.active&&
  n.r===s.round-Number(n.battle.attacker.id>s.active)).reverse().map(n=>n.battle),s.players);
}
function turnNotices(){
 if(wonderAlert())return;
 if(G.governmentOptions(current()).length)return governmentBox();
 const event=s.news.find(n=>n.r===s.round&&n.who===s.active&&n.msg.startsWith('Spaceship arrived'))||s.news.find(n=>n.r===s.round&&n.who===s.active&&(n.msg.includes('survey complete')||n.msg.includes('discovers')));
 const first=s.news.find(n=>n.r===s.round&&n.msg.startsWith('First lunar settlement'));
 if(first||event)notice((first||event).msg);
  warAlert();
  if(!modal.open)blastAlert();
}
const eraBriefs=[
 'Farms, sawmills, mines and market towns supply the capital, and a castle can hold a border. Watermills, manuscripts and horse breeding deepen the early economy. Shipbuilding opens port towns and the first fleets.',
 'Guilds, fields and heavier armour. Mills and mines produce more under guild charters, crop rotation fills the farms, and the royal ledger fills the treasury. Plate armour makes each soldier harder to break.',
 'Print, charts and ocean trade. The printing press speeds discovery. Coastal cities grow richer, and surveying cheapens claims and new cities while pushing back the fog. A chartered company can open a branch abroad once a trade pact is in place. Sail south: a New World waits across the sea.',
 'Steam, rail and the opening of the high places. Cities produce more, armies march farther, and public sanitation feeds them and ends slavery. A professional army strikes harder. Spare industry can be spent on the current discovery. You can claim mountains and send fleets to survey both poles.',
 'Electricity, schooling and the state. Oil plants and mountain dams come online, science grows with the population, and field logistics stretch the march. State institutions add an order and unlock nuclear deterrence, and city defences can ring a city. Civil nuclear power needs a uranium deposit. Nuclear weapons assemble a few fission warheads from uranium and launch them from a weapon silo or nuclear submarine. They are not used on the Moon, Mars or the Belt. Every point of army and fleet strength now costs industry each round.',
 'Networks, precision and a chart of the whole Earth. University towns and clean power accelerate research. Farms earn more, and robotics turns population into industry. Spies can sabotage, embezzle, steal technology, open city gates or incite unrest in rivals who are not trade partners. Satellites reveal every land and sea tile on Earth. Energy deposits stay hidden until their own discoveries. Thermonuclear weapons can glass the target and neighbouring tiles.',
 'Heat, stored power and cities that adapt. Grid storage doubles clean and hydro sites. Adaptive cities cancel heat losses and add food, and climate gardens can be raised. AI assistants add science and an order. Powered suits lengthen the march. Fallout reclamation can restore radioactive wasteland at great cost. From 2030, coal and oil burn food unless clean or nuclear power is enough. The lunar programme opens: three stages, one per round, and enough power to finish them. Completing it opens the Moon.',
 'Mars and the Asteroid Belt are open. Lunar materials cheapen work on the Moon, autonomous logistics fill the workshops, and orbital solar strengthens the first clean site. Autonomous flight carries armies over sea and mountains. Mars is one round from the belt. Mine metal there and ship industry home. The campaign ends in 2150. Mass driver satellites orbit those worlds, four to a world. A strike destroys one tile, costs less than a warhead, and leaves the ground fit to settle, so a war in space can destroy more.'
];
function eraBox(){
 const p=current(),era=G.age(p),land=G.force(p),navy=G.force(p,true);
 const order=era%2===0&&era<=6,when=G.year(s.round,s.pace);
 const wonder=G.wonders[era],techs=G.syllabus[era].map(k=>G.tech[k][0]);
 const pct=Math.round(G.inflation(p)*100);
 tone(349,.5,.04);tone(440,.62,.03,.16);tone(523,.8,.026,.32);
 box(G.ages[era],`<figure class="era-stage">${Pieces.chronicle(p,era)}</figure>
 <div class="era-copy"><p>${esc(eraBriefs[era])}</p>
 <p class="era-strength">Armies now have <b>${land.atk}</b> attack and <b>${land.def}</b> defence per strength. Fleets have <b>${navy.atk}</b> attack and defence.${order?' One extra order each turn.':''}</p>
 <p>Discoveries: ${esc(techs.join(', '))}. Research <b>${esc(G.tech[wonder.tech][0])}</b> to start ${esc(wonder.name)}. ${esc(wonder.effect)}</p>
 ${wonderPlate(era,wonderStyle(era,p))}</div>
 <div class="foot"><small>${era?'Buildings, armies and fleets now cost '+pct+'% of their 800 AD price.':''}</small>${btn('close','Continue','primary')}</div>`,true,esc(p.name)+' · '+when+' AD · '+Pieces.uniforms[Pieces.culture(p)],'era');
}
// A rival that broke its pact with this player during the last round. Shown once per turn and seat.
let warned='';
function warAlert(){
 const p=current(),mark=s.seed+':'+s.round+':'+p.id;
 const breaks=s.news.filter(n=>n.r>=s.round-1&&n.who===p.id&&n.msg.includes('has broken your trade pact'));
 const rivals=s.players.filter(q=>breaks.some(n=>n.msg.startsWith(q.name+' has broken')));
 if(!rivals.length||warned===mark)return;
 warned=mark;
 // The player's own tile facing the largest enemy army along each broken border.
 const front=q=>{
  let best=null,most=-1;
  for(const t of G.owned(s,p))if(t.type&&!t.fleet)for(const u of G.around(s,t.i))if(u.owner===q.id&&u.troops>most){most=u.troops;best=t}
  return best?{tile:best.i,troops:most}:null
 };
 const rows=rivals.map(q=>{
  const f=front(q);
  return `<div class="entry row">${shield(q)}<div class="grow"><strong>${esc(q.name)}</strong><div class="sub">${f?'Largest army on your border: '+f.troops+' strength':'No army on your border yet'}</div></div>${f?btn('border '+f.tile,'Show border'):''}</div>`
 }).join('');
 const names=rivals.map(q=>esc(q.name)).join(' and ');
 box('Pact broken',`<p>${names} ${rivals.length>1?'have':'has'} broken ${rivals.length>1?'their trade pacts':'its trade pact'} with you. Trade income has stopped and ${rivals.length>1?'their':'its'} armies may now cross your border. Garrison your frontier.</p><div class="stack" style="margin:18px 0">${rows}</div>${btn('close','To arms','primary wide')}`,false,'War footing');
 tone(196,.5,.05);tone(147,.7,.05,.32);
}
const price=a=>`<small class="row">${a.g?icon('coin',16)+a.g:''}${a.i?icon('hammer',16)+a.i:''}${a.power?icon('power',16)+a.power:''}</small>`;
const stat=(k,t,v,add)=>`<span class="stat" title="${t}">${icon(k,22)}<span><small>${t}</small><b>${v}</b> ${add===undefined?'':'<em>'+(add>=0?'+':'')+add+'</em>'}</span></span>`;
// A plant's gold upkeep, shown on its build button even when the button is disabled.
// Upgrading a plant charges the difference. Only running plants pay upkeep.
function plantUpkeep(p,v,a,t){
 if(!G.sources.includes(a.key))return '';
 const was=G.sources.includes(t.b)?G.resources[t.b].cost:0,more=G.resources[a.key].cost-was;
 if(!more)return '<small class="upkeep">No gold upkeep'+(was?' change':'')+'</small>';
 const sign=x=>(x>=0?'+':'')+x;
 return '<small class="upkeep'+(v.gold-more<0?' short':'')+'">Upkeep −'+more+' gold per round · Gold income '+sign(v.gold)+' → '+sign(v.gold-more)+'</small>'
}
// Power in the header: supply against what cities and powered buildings ask for, opening Energy resources.
function powerStat(p,v){
 // Before any power technology there is nothing to build, so point to the first one instead of a shortage.
 if(!v.power&&!G.sources.some(k=>p.tech.includes(G.obligation[k]))&&!p.tech.includes(G.obligation.hydro)){
  const tip='No power yet · Steam engines unlocks coal plants · Open Energy resources';
  return `<button data-do="power" class="plain power-stat locked" title="${tip}" aria-label="${tip}"><span class="stat">${icon('power',22)}<span><small>Power</small><b>–</b> <em class="dim">Steam engines</em></span></span></button>`
 }
 const need=v.cities+Object.values(v.demand).reduce((n,d)=>n+d.total*d.need,0),gap=need-v.power;
 const note=!need&&!v.power?'':gap>0?'<em class="short">'+gap+'<span class="word"> short</span></em>':'<em>'+(v.power-need)+'<span class="word"> spare</span></em>';
 const tip='Power '+v.power+' of '+need+' needed · '+v.powered+'/'+v.cities+' cities supplied'+(gap>0?' · Some cities or buildings are unpowered':'')+(v.fuel?' · Plants cost '+v.fuel+' gold per round':'')+' · Open Energy resources';
 return `<button data-do="power" class="plain power-stat${gap>0?' shortage':''}" title="${tip}" aria-label="${tip}"><span class="stat">${icon('power',22)}<span><small>Power</small><b>${v.power} / ${need}</b> ${note}</span></span></button>`
}
const barHTML=(v,total)=>`<div class="bar"><div style="width:${Math.min(100,100*v/total)}%"></div></div>`;
const seenBlasts=new Set();
function blastArt(thermo){
 return `<canvas class="blast" width="640" height="360" data-blast="${thermo?'thermo':'fission'}" aria-label="${thermo?'Thermonuclear':'Nuclear'} detonation"></canvas>`
}
function driverArt(){
 return `<canvas class="blast" width="640" height="360" data-strike="1" aria-label="Mass driver strike"></canvas>`
}
function blastKey(n){return (s.seed||0)+':'+n.r+':'+n.msg+':'+current().id}
function blastBox(n){
 const st=n.strike,thermo=!!st.thermo,driver=!!st.driver;
 if(settings.sound)driver?(tone(880,.08,.04),tone(140,.32,.07,.06),tone(52,.7,.06,.16)):(tone(46,.95,.08),tone(78,.42,.05,.06),tone(34,1.4,.055,.2));
 const show=st.hits.find(h=>G.known(s,current(),h.i));
 const title=driver?'Mass driver strike':thermo?'Thermonuclear detonation':'Nuclear detonation';
 box(title,`<figure class="blast-plate${settings.motion?'':' calm'}">${driver?driverArt():blastArt(thermo)}</figure>
  <p>${esc(n.msg)}</p><ul class="blast-hits">${st.hits.map(h=>'<li>'+esc(h.label)+'</li>').join('')}</ul>
  <div class="foot">${show?btn('border '+show.i,driver?'Show the strike':'Show the blast'):''}${btn('close','Continue','primary')}</div>`,true,G.year(n.r,s.pace)+' AD · '+esc(s.players[st.by]?.name||''))
}
function blastAlert(){
 if(!s||s.covered||!current()||current().ai||modal.open)return;
 const found=s.news.find(n=>n.strike&&n.r>=s.round-1&&!seenBlasts.has(blastKey(n)));
 if(!found)return;
 seenBlasts.add(blastKey(found));
 blastBox(found)
}
function confirmStrike(){
 const t=s.map[sel],q=t.owner>=0?s.players[t.owner]:null,thermo=targeting?.warhead==='thermo',driver=targeting?.key==='driver';
 const title=driver?'Release mass driver':thermo?'Release thermonuclear weapon':'Release nuclear weapon';
 const harm=driver?'The strike destroys everything on that tile. The ground is not irradiated, so it can be settled again.':thermo?'The blast destroys everything on that tile and has an even chance to glass each neighbouring tile into radioactive wasteland.':'The blast destroys everything on that tile and leaves radioactive wasteland.';
 box(title,`<figure class="blast-plate${settings.motion?'':' calm'}">${driver?driverArt():blastArt(thermo)}</figure>
  <p>Target · ${esc(G.land[t.type])}${t.name?' · '+esc(t.name):''} · ${q?esc(q.name):'unclaimed'}.</p>
  <p>${harm}</p>
  <div class="foot">${btn('cancelstrike','Abort')}${btn('fire','Launch','primary')}</div>`,true,'Weapon release')
}
function pickTile(i){
 if(!G.known(s,current(),i))return notice('Terra Incognita · Move an army or fleet closer, or claim nearby land.'+(room?' New charts arrive after orders resolve.':''));
 if(targeting){
  if(!targeting.tiles.includes(i))return notice('Select a highlighted tile or cancel.');
  sel=i;
  if(targeting.key==='strike'||targeting.key==='driver'){source=targeting.origin;render();return confirmStrike()}
  const {key,origin}=targeting;targeting=null;source=null;render();
  if(key==='flight')return confirmFlight(origin);
  if(key==='city')nameBox(false);
  if(key==='fleet')execute('fleet');
  return
 }
 const t=s.map[i],p=current(),f=s.map[source];
 if(f){
  if(i===source){source=null;render();return}
  if(Worlds.vacuum(t))return notice('Hoppers can cross open vacuum. Choose a highlighted asteroid to stop on.');
  const options=G.actions(s,p,t,f).filter(a=>['move','sail','merge','embark','land'].includes(a.key)),a=options[0];
  if(!a)return notice('Choose a dashed tile within range and outside a trade pact.');
  sel=i;
  if(options.length===1&&!t.tribe&&(t.owner===p.id||t.owner===-1)&&!(f.fleet&&t.type)&&G.affordable(s,p,a))return execute(a.key);
 }else sel=i;
 render()
}
function targetTiles(key,tiles,label){
 if(!tiles.length)return notice('No available sites.');
 closeBox();source=null;targeting={key,tiles:tiles.map(t=>t.i),label};
 if(G.body(tiles[0])!==viewing())sel=tiles[0].i;
 render();Board.adjust(0)
}
function shortfall(p,a){
 const parts=[];
 if(!p.left)parts.push('1 order');
 if(p.gold<a.g)parts.push((a.g-p.gold)+' gold');
 const ind=G.stock(p,a.store);
 if(ind<a.i)parts.push((a.i-ind)+(a.store?' local':'')+' industry');
 return parts.length?'Need '+parts.join(' and ')+' more':''
}
function beltKey(){
 return '<div class="belt-key">'+[19,20,21,22].map(k=>{
  const [key]=G.improvements[k];
  return '<div class="row"><i style="background:'+Survey.colors[k]+'"></i>'+G.land[k].split(' ')[0]+'<small>'+(k===19?'Landing site':G.buildings[key][3])+'</small></div>'
 }).join('')+'<div class="row"><span style="color:'+Survey.colors[24]+'">✦</span> Open vacuum<small>Cross only</small></div></div>'
}
function render(){
 const p=current(),inc=G.income(s,p),era=G.age(p),t=s.map[sel],q=s.players[t.owner],f=s.map[source],mine=t.owner===p.id;
 const colonies=t.world?G.owned(s,p).filter(u=>G.body(u)===t.world&&G.city(u)).length:0;
 const planet=viewing(),place=t.world&&G.worldNames[t.world]!==q?.name?G.worldNames[t.world]:regionNames[t.region]||'';
 const rig=t.platform!==undefined&&G.discovered(s,p,t)?s.players[t.platform]:null;
 const seaOil=!t.type&&G.discovered(s,p,t);
 const ruin=t.fallout&&(t.type||seaOil)?t.ruin:null;
 const former=ruin&&(ruin.key==='tribe'?ruin.name+' village':ruin.name||G.buildings[ruin.key][0]);
 const town=G.construction(p,'city',t);
 drawNavigation(p,era);
 const k=p.research,need=k===null&&G.choices(p).length,cost=k===null?0:G.fee(k,s.pace),pts=(p.progress[k]||0)+p.science;
 const target=k===null?(need?'Choose research':era===7?'Research complete':'Next era in '+G.dates[era+1]+' AD'):G.tech[k][0];
 const turns=k===null?'':Math.max(1,Math.ceil((cost-pts)/inc.science));
 $('head').innerHTML=`<div class="identity row">${shield(p)}<div><div class="kicker">${room?'Planning · ':''}Player ${p.id+1}</div><h3>${esc(p.name)}</h3></div></div>
 <div class="resources grow">${btn('economy',stat('coin','Gold',p.gold,inc.gold)+stat('hammer',era>=6?'Earth industry':'Industry',p.ind,inc.ind)+stat('science','Science',pts,inc.science)+stat('people','Population',p.pop),'plain stats')}${powerStat(p,inc)}</div>
 <div class="year"><h3>${date()}</h3><small>Round ${s.round} / ${G.turns(s.pace)}</small></div>${ib('pause','menu','Game menu')}`;
 const atPort=mine&&!t.camp&&t.type&&G.coast(s,t)&&(G.city(t)||t.b==='harbour');
 const held=(t.inside||[]).flatMap(k=>{const a=G.interiors.find(x=>x.key===k);return a?.hold?[a.label]:[]});
 const fort=t.b==='castle';
 const inbound=s.flights.find(f=>f.to===t.i&&f.by===p.id&&f.key==='expedition');
 const desc=t.fallout?(t.type?'Radioactive wasteland. Nothing can be built here until Fallout reclamation, a Resilience discovery, restores it at great cost.':'Irradiated water. An oil platform cannot be built until this sea is reclaimed.'):t.tribe?esc(t.tribe)+' defenders · '+t.guard+' defence. March here or land troops to dislodge them.':
 inbound?'Your expedition arrives in round '+inbound.due+'.':
 Worlds.vacuum(t)?'Hoppers can cross this hex but must stop on an asteroid. Vacuum cannot be claimed, mined or settled.':
 G.landingSite(s,t,p)?'Suitable landing site. Send an expedition from Flights.':
 t.world&&!q?G.buildings[G.improvements[t.type][0]][0]+' site · Expand from a nearby colony.':
 G.polar(t)&&!t.camp?'Polar territory · Claim to control discovered resources. Cities and improvements are unavailable.':
 t.camp?'Occupied land · Claim it at a discount.':!t.type?t.fleet?'Fleet · '+G.defense(t,s)+' defence · '+(t.cargo?t.cargo+' of '+t.troops+' troop places filled':t.troops+' troop places free'):'Select Ships for ports and construction.':t.type===4&&!mine&&!q?(G.age(p)>=3?'Mountains · Claim from bordering land.':'Impassable mountains. Claimable from the Industrial era.'):mine?G.city(t)?(p.capital===sel?'Capital':G.colonyName(t))+' · '+residents(t)+(held.length?' · '+held.join(', '):'')+' · '+G.defense(t,s)+' defence':t.b?G.buildings[t.b][0]+' · '+(fort?G.defense(t,s)+' defence':t.b==='grid'&&p.tech.includes(15)?'+12 power · No upkeep':G.buildings[t.b][3]):'Choose an improvement.':q?'Defence '+G.defense(t,s)+(G.pact(s,p.id,q.id)?' · Trade pact active':''):'Claim land through your nation.';
 const available=G.actions(s,p,t,f).filter(a=>f?['move','sail','merge','embark','land'].includes(a.key):a.key!=='city'&&!G.interior(a));
 const tile=t.fallout?(t.type?'Radioactive wasteland':'Irradiated sea'):t.vessel==='sub'?'Nuclear submarine':t.fleet?'Fleet':rig?'Oil platform':t.name||G.buildings[t.b]?.[0]||G.land[t.type];
 const pending=s.offers.filter(([a,b])=>b===p.id&&!s.players[a].out).length;
 const u=t.troops&&q?(t.vessel==='sub'?{...G.force(q,true,t.world),key:'sub',name:'Nuclear submarine'}:G.force(q,!!t.fleet,t.world)):null;
 const stock=p.arsenal||[],fissionN=stock.filter(k=>k==='fission').length,thermoN=stock.filter(k=>k==='thermo').length;
 const padLaunch=!f&&mine&&G.launches(t,s);
 const unpowered=mine&&!t.world&&G.needsPower(p,t.b)&&!G.grid(s,p).on.has(t.i);
 const orbit=!f&&mine&&t.world&&G.city(t)&&p.tech.includes(33),ready=orbit?p.drivers?.[t.world]||0:0;
 const ins=targeting?.label||(f?'Choose a dashed tile. Friendly moves happen immediately.':'');
 const selected=`<div class="row between"><h3>${esc(tile)}</h3>${mine&&G.city(t)?btn('rename','Rename','plain gold'):''}</div>
 <div class="owner" style="color:${q?G.colors[q.color]:'var(--gold)'}">${q?esc(q.name)+' · ':''}${place?place+' · ':''}${G.land[t.type]}${G.around(s,t.i).some(n=>G.known(s,p,n.i)&&!n.type)&&t.type?' · Coast':''}</div><p class="sub">${desc}</p>
 ${unpowered?'<p class="gold">Unpowered · Needs '+G.powerNeeds[t.b]+' spare power. '+(t.b==='silo'?'No deterrence until powered.':t.b==='weaponsilo'?'Cannot launch until powered.':'Produces nothing until powered.')+'</p>':''}
 ${former?`<p class="gold">Former site · ${esc(former)}</p>`:''}
 ${rig?`<div class="row force" style="border-color:${G.colors[rig.color]}">${Pieces.building('platform',rig,56)}<div><b>${esc(rig.name)}</b><div class="sub">Oil platform · Supplies one oil plant</div></div></div>`:seaOil&&!t.fallout?'<p class="sub">Build an oil platform here from adjacent territory or a fleet on this field.</p>':''}
 ${G.pad(t)&&mine?'<small class="gold">Launcher · '+(t.ships||0)+' docked</small>':''}
 ${G.discovered(s,p,t)?btn('power',icon('power',15)+G.resources[t.resource].name+' · '+(G.controls(p,t)?'Controlled':'Resource site'),'plain gold'):''}
 ${u?`<div class="row force">${Pieces.badge(u,q,54)}<div><b>${u.name} · ${t.troops} strength${t.cargo?' · '+t.cargo+' troops aboard':''}</b><div class="sub">${u.atk} attack · ${u.def} defence · ${u.range} range</div></div></div>`:''}
 ${t.agent?'<p class="gold">'+G.agents.find(a=>a.key===t.agent.key).name+' · '+(t.agent.until-s.round-1)+' income rounds left</p>':''}
 <div class="actions stack">
 ${!f&&mine&&G.city(t)&&era>=6?btn('flights '+t.i,icon('rocket',17)+'Spaceflight','chosen'):''}
 ${!f&&mine&&G.city(t)?btn('interiors',icon('tower',18)+'City buildings · '+(t.inside?.length||0)+'/'+G.facilitiesFor(t).length,'chosen'):''}
 ${!f&&atPort?btn('ships','Build ships','chosen'):''}
 ${!f&&mine&&t.troops?btn('march',icon('flag',18)+(t.vessel==='sub'?'Sail submarine':t.fleet?'Sail fleet':t.world?'Move '+u.name.toLowerCase():'March army'),'chosen',!p.left):''}
 ${padLaunch&&p.tech.includes(33)?btn('arm fission',`<div class="row between"><b>Launch nuclear weapon</b></div><small>${fissionN?fissionN+' fission warhead'+(fissionN>1?'s':'')+' ready · 1 order':'Assemble a fission warhead first'}</small>`,'act',!fissionN||!p.left):''}
 ${padLaunch&&p.tech.includes(34)?btn('arm thermo',`<div class="row between"><b>Launch thermonuclear weapon</b></div><small>${thermoN?thermoN+' thermonuclear warhead'+(thermoN>1?'s':'')+' ready · neighbouring tiles may be glassed':'Assemble a thermonuclear warhead first'}</small>`,'act',!thermoN||!p.left):''}
 ${orbit?btn('arm driver',`<div class="row between"><b>Mass driver strike</b></div><small>${ready?ready+' satellite'+(ready>1?'s':'')+' over '+G.worldNames[t.world]+' · destroys one tile · 1 order':'Assemble a mass driver satellite first'}</small>`,'act',!ready||!p.left):''}
 ${(p.tech.includes(33)||stock.length)&&!f&&!t.world&&(G.city(t)||G.launches(t,s))?'<small class="gold">Warheads '+stock.length+' / '+G.nuclear.warheads+(thermoN?' · '+thermoN+' thermonuclear':'')+'</small>':''}
 ${available.map(a=>btn('act '+a.key,`<div class="row between"><b>${a.label}</b>${price(a)}</div><small>${a.blocked||shortfall(p,a)||(G.sources.includes(a.key)?a.desc.replace(/ · (\d+ gold|No) upkeep/,''):a.desc)}</small>${plantUpkeep(p,inc,a,t)}`,'act',!G.affordable(s,p,a))).join('')}
 ${!f&&mine&&G.canSettle(t)&&!t.world&&!t.camp&&!G.city(t)&&!p.tech.includes(24)&&G.coast(s,t)?btn('research 24','Port town requires Shipbuilding','plain gold'):''}
 ${!f&&mine&&t.b&&!G.city(t)&&(!t.world||G.canSettle(t))?'<small>'+(['coal','oil','nuclear'].includes(t.b)?'Upgrade this plant at half price. '+(!p.tech.includes(12)?'Research Networked labs for clean power.':''):'New construction replaces this building.')+'</small>':''}</div>`;
 $('side').innerHTML=`<div class="sidebody">
 ${room?btn('room',icon('people',17)+'Multiplayer · '+room.ready.length+'/'+room.count+' ready','wide roomBar'):''}
 <div class="kicker">${G.ages[era]} era</div>
 ${era>=4?btn('government',G.governmentOptions(p).length?icon('assembly',17)+'Choose government':affiliation(p)+icon('next',15),'wide govt-link'+(G.governmentOptions(p).length?' chosen':'')):''}
 ${btn('research',`<div class="row between"><span>${icon('science',18)} Research</span><small>${k!==null?pts+' / '+cost:G.countEra(p,era)+' / '+G.syllabus[era].length}</small></div><b>${target}${turns?' · '+turns+'r':''}</b>${k!==null?barHTML(pts,cost):''}`,'research wide'+(need?' chosen':''))}
 <div class="shortcuts">${btn('world',icon('world')+'Nations'+(pending?' ('+pending+')':''))}${btn('ships',icon('ship')+'Ships')}${btn('assets',icon('star')+'Assets')}${btn('log',icon('book')+'Journal')}</div>
 <div class="national">${btn('settle','<span class="row">'+(t.world?'Settle':'Found City')+' '+price(town)+'</span>','',!p.left)}${btn('wonders','Wonders')}${btn('economy','Growth')}</div>
 ${t.world?'<div class="local-stock row between"><b>'+G.worldNames[planet]+' industry</b><span>'+G.stock(p,planet)+' · +'+inc.production[planet]+' / round</span></div>':''}
 ${rule(ins?'Orders':'Selected tile')}
 ${ins?'<p class="gold">'+ins+'</p>'+btn('cancelmove',targeting?'Cancel selection':'Cancel movement','wide'):''}
 ${targeting?'':selected}
 ${planet==='belt'&&(!q||targeting?.key==='flight')?beltKey():''}
 </div><div class="turn"><div class="row between"><span class="kicker">${p.left} of ${G.orders(p,s)} orders</span>${btn('undo','Undo','plain gold',!undo.length)}</div>${buyOrder(p)}${btn('end',(room?'Lock Orders ':'End Turn ')+icon('next'),'primary wide')}</div>`;
 $('maptip').textContent=ins||(need?'Choose a research project before ending your turn.':s.round===1&&p.left===3?'Select nearby grassland to build a farm.':p.left===0?'All orders used · End your turn':inc.heat?'Heat losses · −'+inc.heat+' food':(t.world?G.worldNames[planet]+' · '+colonies+(colonies===1?' colony':' colonies'):Board.chartNames[Math.min(5,era)]+' · '+p.chart.slice(0,s.w*s.h).filter(Boolean).length+' / '+(s.w*G.layout(s,p).h)+' charted')+' · '+G.score(s,p)+' legacy');
 Board.update(s,sel,source,null,targeting?.tiles);Pieces.load();
}
// Spare gold and industry can buy up to three extra orders per round.
function buyOrder(p){
 const a=G.extraOrder(s,p);if(!a)return '';
 const short=p.gold<a.g||p.ind<a.i;
 return btn('act order',`<div class="row between"><b>+1 order</b>${price(a)}</div><small>${short?shortfall({...p,left:1},a):a.desc}</small>`,'act wide',short)
}
const cityCost=p=>{const {g,i,store}=G.construction(p,'city',s.map[sel]);return g+' gold · '+i+(store?' local':'')+' industry'};
function settlement(){
 closeBox();source=null;targeting=null;
 const p=current(),sites=G.citySites(s,p,viewing()),a=G.construction(p,'city',s.map[sel]);
 if((a.store||s.scenario==='expanse')&&!G.owned(s,p).some(t=>G.body(t)===viewing()))return flightsBox();
 if(!sites.length||shortfall(p,a)){
  const land=viewTiles().filter(t=>G.canSettle(t)&&G.claimCost(s,p,t)&&!G.around(s,t.i).some(G.city));
  return box('Found a city',`<p>One order costs ${cityCost(p)}. Choose owned land at least two tiles away from any city. No army is required.</p><p class="gold">${shortfall(p,a)||'Claim territory farther from existing cities first.'}</p>${!sites.length&&land.length?btn('findclaim','Show land to claim','wide primary'):''}`)
 }
 if(sites.includes(s.map[sel]))return nameBox(false);
 targetTiles('city',sites,'Select a highlighted site for your new city. Cost · '+cityCost(p)+' · 1 order.')
}
function shipyard(){
 source=null;targeting=null;render();
 const p=current(),u=G.force(p,true),t=s.map[sel],known=p.tech.includes(24);
 const ports=G.owned(s,p).filter(t=>G.coast(s,t)&&(G.city(t)||t.b==='harbour'));
 const water=t=>G.around(s,t.i).filter(n=>!n.type&&n.owner===-1);
 const dock=ports.includes(t)?t:ports.find(t=>water(t).length)||ports[0];
 const coast=G.owned(s,p).filter(t=>t.type&&t.type!==4&&!t.camp&&!G.city(t)&&!G.polar(t)&&G.coast(s,t));
 const pending=p.research===24;
 box('Shipyard',`<div class="row">${Pieces.badge(u,p,86)}<div><h3>Fleet</h3><p>${u.g} gold · ${u.i} industry · 1 order</p><small>${u.qty} strength · Range ${u.range}</small></div></div>
 <div class="stack guide">
 <h3>1. Research Shipbuilding</h3><p>${known?'Completed.':pending?'Research underway.':'Select Shipbuilding in Early Medieval research.'}</p>
 <h3>2. Establish a port</h3><p>${dock?'Port available at '+esc(dock.name||'your port town')+'.':'Build a Port town on owned coastal land for 10 gold and 7 industry. A coastal city also works.'}</p>
 <h3>3. Launch the fleet</h3><p>Choose Build fleet, then click a highlighted sea tile to launch. Select your ship and press Sail fleet to move.</p>
 ${p.tech.includes(33)?'<h3>Nuclear submarine</h3><p>After Nuclear weapons, build up to two from a port. A submarine launches warheads and does not merge with other fleets.</p>':''}
 ${!known?btn('research 24',pending?'View research':'Choose Shipbuilding','primary'):!dock?btn('coast',coast.length?'Show port town sites':'Find coastal land','primary'):!water(dock).length?'Move the fleet blocking this port.':btn('launch '+dock.i,shortfall(p,u)||'Build fleet','primary',!!shortfall(p,u))}
 ${ports.length>1?btn('ports','Choose another port'):''}</div>`,false,'Naval orders');
}
function interiorBox(){
 const p=current(),t=s.map[sel];
 if(!G.city(t)||t.owner!==p.id)return;
 const built=t.inside||[],facilities=G.facilitiesFor(t);
 box('City buildings',`<div class="row">${Pieces.building(t.world||'city',p,92,G.age(p))}<div><h3>${esc(t.name)}</h3><p>${built.length} of ${facilities.length} built · ${residents(t)} · ${Pieces.uniforms[Pieces.culture(p)]} architecture</p></div></div>
 ${t.world?'<p>'+G.colonyName(t)+' · '+G.stock(p,t.world)+' local industry. Each module costs one order and adds 4 legacy.</p>':`<p>These buildings share the city tile. Each costs one order and earns 4 legacy. The city picture stays the one for your era. Granaries, hospitals and climate gardens attract the next people when the nation grows. City walls and city defences add defence instead of income.</p>`}
 <div class="stack">${facilities.map(base=>t.world?{...base,store:t.world}:G.inflate(p,base)).map(a=>{
  const done=built.includes(a.key),locked=!G.unlocked(p,a);
  const need=a.tech!==undefined?'Requires '+G.tech[a.tech][0]:'Requires the '+G.ages[a.era]+' era';
  return `<div class="entry row">${Pieces.building(a.key,p,62)}<div class="grow"><b>${a.label}</b><div class="sub">${a.desc}${a.hold?'':' per round'}</div>
  ${done?'<span class="gold">Built</span>':price(a)+(locked?(a.tech!==undefined?btn('research '+a.tech,need,'plain gold'):'<small>'+need+'</small>'):btn('act '+a.key,shortfall(p,a)||'Build '+a.label,'wide',!G.affordable(s,p,a)))}</div></div>`
 }).join('')}</div>`,false,esc(p.name))
}
function wonderStyle(k,p){
 const owner=s?.wonders[k];
 return G.culture(owner==null?p:s.players[s.wonderOrigins[k]?.by??owner])
}
function wonderPlate(k,style){
 return `<img class="wonder-plate" src="assets/wonder-${k}-${style}.webp" alt="${esc(G.wonders[k].name)} · ${Pieces.uniforms[style]}">`
}
function wonderGallery(k,style){
 return `<div id="wonder-gallery">${wonderPlate(k,style)}<div class="seg">${Pieces.uniforms.map((name,i)=>btn('wonderart '+(k*4+i),name,i===style?'chosen':'')).join('')}</div></div>`
}
function wonderAlert(){
 // Keep acknowledgements per hotseat player or on this device for network play.
 const viewer=room||current();
 const pending=G.wonders.map((_,k)=>k).filter(k=>{
  const entry=s.wonderOrigins[k];
  return entry?.r&&(entry.r===s.round-1||s.win&&entry.r===s.round)&&viewer.wonderSeen?.[k]!==entry.r
 });
 if(!pending.length)return false;
 const k=pending[0],w=G.wonders[k],{by,r,city}=s.wonderOrigins[k],builder=s.players[by],style=G.culture(builder);
 (viewer.wonderSeen??={})[k]=r;
 autosave();
 const refund=s.news.find(n=>n.r===r&&n.who===s.active&&n.msg.startsWith(w.name+' lost. '));
 tone(392,.5,.035);tone(494,.5,.03,.14);tone(587,.6,.03,.28);tone(784,.85,.025,.42);
 box(esc(w.name),`<div class="unveiling">
  ${wonderPlate(k,style)}
  <div class="row">${shield(builder)}<div><h3>Built by ${esc(builder.name)}${city?' in '+esc(city):''}</h3><small>${Pieces.uniforms[style]} · ${G.ages[k]}</small></div></div>
  <p>${esc(w.story)}</p>
  ${refund?'<small>'+esc(refund.msg.slice(w.name.length+7))+'</small>':''}
  <div class="foot"><b class="gold">${esc(w.effect)}</b>${btn('close',pending.length>1?'Next wonder':'Continue','primary')}</div>
 </div>`,true,'World wonder completed · '+G.year(r,s.pace)+' AD','wonder');
 return true
}
function wondersBox(focus){
 const p=current();
 box('World wonders',`<div class="row between"><span class="gold">${esc(p.name)} · ${p.left} orders</span>${price({g:p.gold,i:p.ind})}</div>
 <p>Fund one stage per round across all wonders. Each city can hold one wonder, so starting a wonder needs a city without one. The first nation to finish wins at round end. Other builders recover half their spending. Ties favour the earliest start, then rotating seat priority.</p>
 <div class="wonders">${G.wonders.map((a,k)=>{
  const owner=s.players[s.wonders[k]],work=p.works[k],done=work?.done||0;
  const rivals=s.players.filter(q=>!q.out&&q.works[k]).sort((a,b)=>b.works[k].done-a.works[k].done);
  const locked=!work&&!G.unlocked(p,a);
  const free=G.wonderSites(s,p).length;
  const reason=done===a.steps?(free?'Awaiting round end':'Needs a city without a wonder'):p.funded===s.round?'Next stage available next round':
   !work&&free<=Object.keys(p.works).length?'Needs a city without a wonder':shortfall(p,a);
  const site=s.map.find(t=>t.wonder===k&&G.city(t));
  return `<section class="entry" id="wonder${k}">${wonderPlate(k,wonderStyle(k,p))}<div class="kicker">${G.ages[k]} · ${a.steps} stages</div>
   <h3>${icon(['leaf','ship','science','hammer','people','book','power','sun'][k],17)} ${a.name}</h3><small>${a.story}</small><p class="gold">${a.effect}</p>
   ${owner?'<b style="color:'+G.colors[owner.color]+'">Held by '+esc(owner.name)+(site?.name?' · '+esc(site.name):'')+'</b>':`<div class="sub">${a.g*a.steps} gold · ${a.i*a.steps} industry in total</div>
    ${rivals.map(q=>`<div class="race" style="--banner:${G.colors[q.color]}"><div class="row between"><b>${esc(q.name)}</b><span>${q.works[k].done}/${a.steps}</span></div>${barHTML(q.works[k].done,a.steps)}</div>`).join('')}
    ${locked?btn('research '+a.tech,'Requires '+G.tech[a.tech][0],'wide gold'):btn('act '+a.key,reason||'Fund stage '+(done+1)+' '+price(a),'wide'+(!reason?' chosen':''),!!reason)}`}
   </section>`
 }).join('')}</div>`,true,'One of each in the world');
 if(focus!==undefined)$('wonder'+focus)?.scrollIntoView({block:'nearest'})
}
function assetsBox(){
 const p=current();
 box('Strategic assets',`<div class="stack">${btn('lunar',icon('moon')+'Lunar programme · '+p.stage+'/3','primary')}
 <div class="entry"><h3>Nuclear deterrence</h3><p>Rivals pay 20 extra gold to attack your territory. Research State institutions, then commission the project at your capital or build a Missile silo on a mountain, for 95 gold and 125 industry.</p>${p.deterrence?'Active':btn(p.tech.includes(11)?'capital':'research 11',p.tech.includes(11)?'Go to capital':'View research')}</div>
 <div class="entry"><h3>Nuclear weapons</h3><p>${(p.arsenal||[]).length} of ${G.nuclear.warheads} warheads held${(p.arsenal||[]).includes('thermo')?' · thermonuclear ready':''}. Each warhead needs its own uranium deposit. Launch from a weapon silo or a nuclear submarine. Earth only.</p>${p.tech.includes(33)?btn('capital','Assemble at the capital'):btn('research 33','Research Nuclear weapons')}</div>
 <div class="entry"><h3>Mass driver satellites</h3><p>${G.worldNames.moon} ${p.drivers?.moon||0} · ${G.worldNames.mars} ${p.drivers?.mars||0} · ${G.worldNames.belt} ${p.drivers?.belt||0}, of ${G.drivers.ready} each. A colony on that world launches them. They destroy one tile and leave no fallout.</p>${p.tech.includes(33)?'':btn('research 33','Research Nuclear weapons')}</div>
 <p>Choose an agent and select a highlighted foreign city to review its mission. Missions last four income rounds, except Steal technology, which ends once it strikes. The host can remove an agent or expel spies for one order. Spies may be caught on arrival or while in place, more often against Counter-intelligence.</p>
 ${G.agents.map(a=>{
 const count=s.map.filter(t=>G.eligible(s,p,t,a)).length;
 return `<div class="entry"><div class="row">${Pieces.badge(a.spy?{...a,eraIndex:G.age(p)}:a,p)}<b>${a.name}</b>${price(a)}</div><p>${G.agentDescription(p,a)}</p>${!G.unlocked(p,a)?btn('research '+a.tech,'Requires '+G.tech[a.tech][0],'plain gold'):btn('mission '+a.key,count?'Choose city':'No eligible cities','wide',!count)}</div>`
 }).join('')}</div>`,false,esc(p.name))
}
function nameBox(rename){
 const name=rename?s.map[sel].name:G.nextCity(s,current(),s.map[sel]);
 box(rename?'Rename city':'Found a city',`${rename?'':'<p>Cost · '+cityCost(current())+' · 1 order.</p>'}<label>City name<input id="cityName" maxlength="22" value="${esc(name)}" autocomplete="off"></label><div id="error" class="error"></div><div class="foot">${btn('close','Cancel')}${btn(rename?'saveName':'found',rename?'Rename':'Found City','primary')}</div>`,false,esc(current().name));
 $('cityName').select();
 $('cityName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();modal.querySelector('.primary').click()}};
}
function execute(key,cityName=null){
 if(G.governmentOptions(current()).length)return governmentBox();
 const prior=JSON.stringify(s),previous=s.news[0],defenders=s.map[sel]?.tribe;
 if(G.play(s,current(),key,sel,source,cityName)){
  // A capital capture may also add surrender and victory entries.
  let entry;
  for(const n of s.news){
   if(n===previous)break;
   if(n.battle){entry=n;break}
  }
  if(room&&entry)delete entry.battle;
  if(room)room.actions.push([key,sel,source,JSON.parse(prior).map[sel].owner,cityName]);
  undo.push(prior);source=null;
  if(!entry||room){tone(440,.36,.038,.06);tone(659,.46,.02,.15)}
  closeBox();autosave();
  if(s.win&&!room)finish();else render();
  const struck=s.news.find(n=>n!==previous&&n.strike);
  if(struck){
   if(room)notice(struck.strike.driver?'Strike planned · It resolves when orders lock':'Launch planned · The blast resolves when orders lock');
   else blastAlert();
   return
  }
  if(entry){
   if(room)notice('Attack planned · Battle resolves when orders lock');
   else Combat.show([entry.battle],s.players);
   return
  }
  if(s.win&&!room)return;
  if(key==='project')lunarBox();
  else if(key==='fund'){research();notice('Industry put into research')}
  else if(key.startsWith('wonder:'))wondersBox(+key.at(-1));
  else if(G.facilitiesFor(s.map[sel]).some(a=>a.key===key))interiorBox();
  else if(['expedition','freight','transport','ferry'].includes(key))notice(s.news[0].msg);
  else if(defenders&&['move','land'].includes(key))notice(s.map[sel].tribe?defenders+' repelled the expedition.':defenders+' defeated. Claim the occupied tile to settle here.');
  else if(key==='platform'||key==='captureRig')notice('Oil platform secured · Supplies one oil plant');
  else if(['claim','move','merge','sail','fleet','embark','land'].includes(key))notice(key==='claim'?(s.map[sel].world==='belt'?'Asteroid claimed':'Land claimed'):key==='fleet'?'Fleet launched':key==='merge'?'Armies merged':key==='embark'?'Troops embarked':'Movement complete');
 }
}
function handover(){
 Combat.clear();
 closeBox();$('toast').textContent='';$('toast').className='';document.body.className=settings.motion?'':'still';s.covered=true;autosave();
 const p=current();
 app.innerHTML=`<section class="handoff panel">${shield(p)}<div class="kicker">Round ${s.round} · ${date()}</div><h2>Player ${p.id+1}</h2><h3 class="gold">${esc(p.name)}</h3><p>Pass the device to Player ${p.id+1}.</p>${btn('ready','Begin Turn '+icon('next'),'primary wide')}${btn('home','Main Menu','plain')}</section>`
}
function end(){
 if(room)return lockPlan();
 const round=s.round;
 G.next(s);autosave();
 if(s.win){
  finish();
  Combat.show(s.news.filter(n=>n.r===round&&n.battle&&s.players[n.battle.attacker.id].ai&&!s.players[n.battle.defender.id].ai).reverse().map(n=>n.battle),s.players)
 }else if(s.players.filter(q=>!q.ai&&!q.out).length===1)begin(true);else handover()
}
function finish(){
 Combat.clear();
 closeBox();$('toast').textContent='';$('toast').className='';document.body.className=settings.motion?'':'still';
 let winner=s.players[s.win.id];
 app.innerHTML=`<section class="handoff panel">${shield(winner)}<div class="kicker">Victory · ${date()}</div><h2>${esc(winner.name)}</h2><p>Wins by ${esc(s.win.why)}.</p>
 <div class="stack wide">${G.ranking(s).map(q=>`<div class="row between"><b>${esc(q.name)}</b><span class="gold">${G.score(s,q)} legacy</span></div>`).join('')}</div>
 ${btn('new','New Game','primary wide')}${btn('home','Main Menu','plain')}</section>`;
 wonderAlert()
}
function research(focus){
 const p=current(),era=G.age(p),keys=G.choices(p),rate=G.income(s,p).science;
 const card=k=>{
  const done=p.tech.includes(k),on=p.research===k,open=keys.includes(k),cost=G.fee(k,s.pace),pts=(p.progress[k]||0)+p.science;
  const tier=G.techEra(k);
  const txt=done?'Discovered':on?'Researching':open?'Available':'Not yet';
  const unlocked=G.unlocks(k);
  return btn('study '+k,`<span class="tech-title">${techArt(k)}<span><span class="kicker">${txt}</span><b>${G.tech[k][0]}</b></span></span><small>${G.tech[k][1]}</small>
  ${unlocked.length?'<small class="gold">Unlocks '+unlocked.join(' · ')+'</small>':''}
  ${open&&!done?'<small>'+pts+' / '+cost+' science · '+Math.max(1,Math.ceil((cost-pts)/rate))+' rounds</small>'+barHTML(pts,cost):''}
  ${!open&&!done?'<small>Opens with the '+G.ages[tier]+' era</small>':''}`,on?'chosen':done?'done':open?(focus===k?'wanted':''):'closed',!open)
 };
 const contents=G.ages.map((name,j)=>{
  const meta=j>era?'Not yet available · '+G.dates[j]+' AD':(j===era?'Now · ':'')+G.dates[j]+' AD · '+G.countEra(p,j)+' of '+G.syllabus[j].length;
  return `<section class="era ${j===era?'active':j>era?'future':''}" id="tier${j}"><div class="row between"><h3>${name}</h3><small>${meta}</small></div><div class="techs">${G.syllabus[j].map(card).join('')}</div></section>`
 }).join('');
 const early=G.year(era*s.pace+1+Math.ceil(s.pace*2/3),s.pace);
 const lab=G.industrialResearch(s,p);
 const labNote=era<3?'':lab?btn('act fund',`<div class="row between"><b>Industrial research</b>${price(lab)}</div><small>${lab.desc} · once per round</small>`,'act wide'):'<small>Industrial research · '+(p.research===null?'Choose a project to fund it with industry.':p.labRound===s.round?'Already funded this round.':G.income(s,p).power<G.income(s,p).cities?'Needs power for every city.':'Not enough industry.')+'</small>';
 const unit=G.fee(G.syllabus[era][0],s.pace),bank=era<7?G.fee(G.syllabus[era+1][0],s.pace):0;
 const surplus=keys.length?(p.scholarship?'<small>Scholarship · '+p.scholarship+' treatises · +'+10*p.scholarship+' legacy</small>':''):
  '<div class="entry"><b>Scholarship</b><small>'+(era<7?'Every discovery open to you is done. Science is banked for the '+G.ages[era+1]+' era, up to one discovery. ':'Every discovery is done. ')+'Surplus science becomes treatises: each '+unit+' science earns 10 legacy.</small>'
  +(era<7?'<small>Banked · '+p.science+' / '+bank+' science</small>'+barHTML(p.science,bank):'')
  +'<small>Next treatise · '+(p.studied||0)+' / '+unit+' science'+(p.scholarship?' · '+p.scholarship+' published, +'+10*p.scholarship+' legacy':'')+'</small>'+barHTML(p.studied||0,unit)+'</div>';
 box('Research',`<p class="gold">${rate} science per round · ${p.research===null?'No active project':G.tech[p.research][0]}</p>${labNote}${surplus}
 <p>${era===7?'Mars and the Asteroid Belt are open. Choose Flights to send an expedition.':'Discover two '+G.ages[era]+' technologies to advance in '+G.dates[era+1]+' AD, or three to advance from '+early+' AD. Later eras stay closed until you advance.'} Switching saves progress on each project. Earlier choices remain available.</p>${contents}`,true,'Academy · '+G.ages[era]);
 const j=Number.isInteger(focus)?G.techEra(focus):era;
 if(j>0)modal.scrollTop=$('tier'+j).offsetTop-48
}
function powerBox(){
 const p=current(),v=G.income(s,p);
 const gap=v.cities-v.power,hot=s.round>6*s.pace,lowCarbon=v.clean+9*v.supplyByType.nuclear.running,steam=p.tech.includes(6);
 const names={silo:'Missile silos',weaponsilo:'Weapon silos',university:'University towns',deepmine:'Deep mines',observatory:'Observatories'};
 const queue=Object.entries(v.demand).filter(([,d])=>d.total).map(([k,d])=>'<div class="row between"><span>'+names[k]+' · '+d.need+' each</span><span class="'+(d.running<d.total?'gold':'')+'">'+d.running+' / '+d.total+' powered</span></div>').join('');
 box('Energy resources',`<p class="gold">${v.power} power · ${v.powered} of ${v.cities} cities supplied · +${v.powerInd} industry · ${v.fuel} gold upkeep</p>
 ${rule('What power does')}<div class="stack">
 <div><b>Power order</b> · Power goes first to cities (1 each), then silos (4 each), then university towns from the Modern era, deep mines and observatories (1 each). A building that gets no power produces nothing. <span class="gold">${v.spare} spare power.</span></div>
 ${queue?'<div class="stack">'+queue+'</div>':''}
 <div><b>Cities</b> · ${steam?'Each':'With Steam engines, each'} supplied city adds 2 industry per round. <span class="gold">${gap>0?'Add '+gap+' more power to supply '+(v.cities===1?'your city.':'all '+v.cities+' cities.'):v.cities?'All cities supplied.':'Found a city to use power.'}</span></div>
 <div><b>Industrial research</b> · Turning industry into science needs at least 1 power per city.</div>
 <div><b>Silos</b> · An unpowered missile silo gives no deterrence, and an unpowered weapon silo cannot launch.</div>
 <div><b>Lunar programme</b> · From Resilience, the three stages need ${G.project.map(x=>x[3]).join(', ')} power in total. The game checks this total but doesn't use it up.</div>
 <div><b>Climate</b> · From ${G.dates[6]} AD, you lose 4 food per round with under 8 clean or nuclear power, plus 2 per coal plant and 1 per oil plant. Adaptive cities prevent these losses. <span class="gold">${hot?'Heat currently costs '+v.heat+' food per round.':'You have '+lowCarbon+' clean or nuclear power.'}</span></div>
 <div><b>Upkeep</b> · Each running coal plant costs 2 gold per round, oil 3 and nuclear 2. Idle plants, wind and hydro cost nothing. <span class="gold">${v.fuel?'Your plants cost '+v.fuel+' gold per round, already taken from your gold income.':'You pay no plant upkeep.'}</span></div>
 </div>${rule('Sources')}
 <p>Research reveals resources on explored land, including places you already own. Claim land deposits or build a platform on offshore oil from a fleet or adjacent land. Each site supplies one matching plant. Oil clusters near the equator, uranium near the poles.</p>
 <div class="wonders">${G.sources.map(key=>{
 const a=G.resources[key],b=G.buildings[key],supply=v.supplyByType[key],tech=G.obligation[key];
 const seen=s.map.filter(t=>t.resource===key&&G.discovered(s,p,t)).length;
 const ready=p.tech.includes(tech);
 return `<section class="entry">
 <div class="row">${Pieces.building(key,p,74)}<div><h3>${b[0]}</h3><b style="color:${a.color}">${a.symbol} · ${a.name}</b></div></div>
 <small>${key==='grid'?G.renewablePower(p):a.power} power · ${a.cost} gold upkeep per plant</small>
 ${ready?`<div>${supply.sites} sites held · ${supply.running}/${supply.plants} plants running${a.cost&&supply.running?' · −'+a.cost*supply.running+' gold per round':''}</div>
 ${supply.running<supply.plants?'<small class="gold">Supply shortage · Claim more sites.</small>':''}
 ${btn('resource '+key,seen?'Locate sites · '+seen+' charted':'No sites charted','wide',!seen)}
 ${btn('plant '+key,'Show building sites','chosen',supply.sites<=supply.plants)}`:btn('research '+tech,'Reveal with '+G.tech[tech][0],'wide')}
 </section>`
 }).join('')}</div>
 <p>Mountain hydro dams supply ${v.hydro} power. Build them on owned mountains after Electrification.</p>`,true,'National accounts')
}
function economy(){
 const p=current(),v=G.income(s,p),n=p.pop;
 const add=x=>[Math.floor(x/2),Math.floor(x/3)+Math.floor(x/2)*p.tech.includes(14),Math.floor(x/3)+Math.floor(x/2)*p.tech.includes(10),(G.owns(s,p,5)?8:4)*x];
 const now=add(n),next=add(n+1),labels=['gold','industry','science','legacy'];
 const summary=(vals,base)=>vals.map((x,j)=>x-base[j]?'+'+(x-base[j])+' '+labels[j]:'').filter(Boolean).join(' · ');
 box('Population & income',`<h3>${n} population</h3><p>Population currently contributes</p><p class="gold">${summary(now,[0,0,0,0])}</p>
 ${barHTML(p.food,G.growth(p))}<p>${p.food} / ${G.growth(p)} food · ${v.food?Math.ceil((G.growth(p)-p.food)/v.food)+' rounds to growth':'Build farms to grow'}</p>
 <p>At ${n+1} population · ${summary(next,now)}</p>
 <p class="sub">Every 2 people add 1 gold. Every 3 add 1 industry and 1 science. Each person adds ${G.owns(s,p,5)?8:4} legacy. Public education and Robotics increase these yields.</p>
 ${rule('Per round')}<div class="stack">${[['Gold',v.gold],['Industry',v.ind],['Science',v.science],['Food',v.food]].map(([t,i])=>'<div class="row between"><b>'+t+'</b><span class="gold">'+(i>=0?'+':'')+i+'</span></div>').join('')}
 <small>${G.traits[p.trait].join(' · ')}<br>Trade +${v.trade} gold · Army upkeep −${v.upkeep} gold${v.fuel?' · Plant upkeep −'+v.fuel+' gold':''}${v.armsIndustry?' · Military upkeep −'+v.armsIndustry+' industry':''} · Heat −${v.heat} food<br>Agent effects · ${v.missionGold} gold · ${v.missionIndustry} industry · ${v.missionScience} science</small>
 ${G.wonders.map((w,k)=>G.owns(s,p,k)?'<small>'+w.name+' · '+w.effect+'</small>':'').join('')}
 <p>${v.cities} cities · ${v.troops} total strength</p>
 ${Worlds.spaceWorlds.filter(mapped).map(k=>'<div class="row between"><b>'+G.worldNames[k]+' industry</b><span class="gold">'+G.stock(p,k)+' · +'+v.production[k]+' per round</span></div>').join('')}
 ${rule('Power supply')}
 <p>${v.powered} of ${v.cities} cities powered · +${v.powerInd} industry</p>
 <small>Coal ${3*v.supplyByType.coal.running} · Oil ${5*v.supplyByType.oil.running} · Nuclear ${9*v.supplyByType.nuclear.running} · Clean ${v.clean} · Fuel −${v.fuel} gold</small>
 ${btn('power','Energy resources','wide')}
 <small>Upgrade an existing plant for half price. Electrification unlocks oil and Networked labs unlocks clean power.</small></div>`,false,esc(p.name))
}
function lunarStandings(){
 const first=Math.min(...s.lunarLandings.filter(Boolean));
 const rows=s.players.map(q=>{
  const landed=s.lunarLandings[q.id],flight=s.flights.find(f=>f.by===q.id&&f.key==='expedition'&&s.map[f.to].world==='moon');
  const progress=landed?5:flight?4:q.stage;
  const status=landed?(first===landed?'First · ':'Landed · ')+G.year(landed,s.pace):q.out?'Eliminated':flight?'Arriving '+G.year(flight.due,s.pace):q.stage===3?'Ready to fly':q.stage+' / 3 stages';
  return {q,progress,status,landed}
 }).sort((a,b)=>b.progress-a.progress||a.landed-b.landed);
 return rule('Race to the Moon')+'<div class="moon-standings">'+rows.map(({q,status,progress,landed})=>
  `<div style="--nation:${G.colors[q.color]}"><b>${esc(q.name)}${q.ai?'':' · You'}</b><span class="race-track" aria-hidden="true">${[1,2,3,4,5].map(i=>'<i class="'+(progress>=i?'done':'')+'"></i>').join('')}</span><small class="${landed===first?'gold':''}">${status}</small></div>`
 ).join('')+'</div>'
}
function lunarBox(){
 const p=current(),a=G.lunar(p),power=G.income(s,p).power;
 const wait=G.age(p)<6?'Requires Resilience':p.stageRound===s.round?'Next stage available next round':a&&power<a.power?'Need '+(a.power-power)+' more power':a?shortfall(p,a):'';
 box('The Lunar Programme',`<p>Complete one stage per round for 45 legacy each. The third gives your capital a launcher and a ship. Use Flights to send 2 strength and ${32+G.settlementPrice(p,28)} industry to a landing site for 20 gold.</p>
 ${rule(p.stage+' / 3 stages · '+power+' power')}
 <div class="stack">${G.project.map(([label,g,i,power],j)=>`<div class="entry row between"><b>${j+1}. ${label}</b>${p.stage>j?icon('tick'):price({g,i:Math.ceil(i*(p.tech.includes(18)?.65:1)),power})}</div>`).join('')}
 <small>Power is a capacity requirement. It stays available after construction.</small>
 ${!a?(mapped('moon')?btn('visit moon','View Moon')+btn('flights','Plan a flight','primary'):'The lunar chart arrives when orders resolve.'):btn('act project',wait||'Build '+a.label,'primary',!G.affordable(s,p,a))}</div>
 ${s.lunarLandings?lunarStandings():''}`,!!s.lunarLandings)
}
function affiliation(p,step=-1){
 const entry=G.gov.entries[p.governments.at(step)];
 if(!entry)return '';
 const family=G.gov.families[entry.family];
 return `<span class="affiliation" style="color:${family.color}">${icon(family.icon,16)}${entry.name}</span>`
}
function governmentHistory(p){
 return p.governments.map((id,i)=>{
  const entry=G.gov.entries[id],f=G.gov.families[entry.family];
  return `<div class="policy-history" style="--family:${f.color}">${icon(f.icon,23)}<div><small>${G.ages[4+i]} · ${f.name}</small><b>${entry.name}</b><p>${entry.desc}</p></div></div>`
 }).join('')
}
function governmentBox(selection,seat=s.active){
 const p=s.players[seat],path=p.governments,era=path.length+4,options=seat===s.active?G.governmentOptions(p):[];
 const subtitle=esc(p.name)+' · '+date(),history=governmentHistory(p);
 if(!options.length){
  const next=G.gov.branches(path);
  return box('Government',`<div class="stack">${history}</div>
   ${next.length?rule('Next decision · '+G.ages[era])+'<p>'+next.map(id=>G.gov.entries[id].name).join(' · ')+'</p>':''}
   <div class="foot"><small>All adopted bonuses remain active.</small>${btn('world','Nations '+icon('next'))}</div>`,false,subtitle)
 }
 const selected=options.find(a=>a.id===selection);
 const intro=[
  'Choose your founding tradition. Your nation will develop it over the next three eras.',
  'Develop your founding tradition or turn to Technocracy. Your first choice shapes the form it takes.',
  'Adapt your government to a changing climate or adopt Ecologism in the tradition of your current family.',
  'Choose how your nation will govern its worlds and settlements.'
 ][era-4];
 const emphasis={democracy:'Commerce & science',communism:'Industry & growth',autocracy:'Orders & upkeep'};
 const cards=options.map(a=>{
  const f=G.gov.families[a.family],friends=s.players.filter(q=>!q.out&&q!==p&&G.gov.family(q)===a.family);
  return `<button class="policy" style="--family:${f.color}" data-do="policy ${a.id}" aria-pressed="${a===selected}">
   <span class="policy-seal">${icon(f.icon,30)}</span><small>${emphasis[a.id]||f.name}</small>
   <b class="serif">${a.name}</b><span class="policy-effects">${a.desc.split(' · ').join('<br>')}</span>
   ${friends.length?'<small class="partners">Shared with '+friends.map(q=>esc(q.name)).join(', ')+'</small>':''}
   </button>`
 }).join('');
 const next=selected&&G.gov.branches([...path,selected.id]);
 box('Choose government',`<p>${intro} Every choice is permanent and costs no orders.</p>
  ${history?'<details class="policy-past"><summary>Retained bonuses · '+G.gov.entries[path.at(-1)].name+'</summary>'+history+'</details>':''}
  <div class="policies">${cards}</div>
  ${next?.length?'<p class="policy-next"><b>'+G.ages[era+1]+' choices</b> · '+next.map(id=>G.gov.entries[id].name).join(' · ')+'</p>':''}
  <div class="foot"><small>Trade partners sharing a family each earn 3 extra gold per payment. All earlier bonuses carry forward.</small>
  ${btn('adopt '+selection,selected?'Adopt '+selected.name:'Select a government','primary',!selected)}</div>`,true,G.ages[era]+' era · '+subtitle,'government');
 if(selected)modal.querySelector('.primary').scrollIntoView({block:'nearest'})
}
function world(){
 const p=current();
 box('Nations',`${s.scenario==='expanse'?'<p>There are no trade pacts in The Expanse. Earth and Mars compete for every world.</p>':`<p>Trade pays 4 gold per round, plus 3 for a shared ideology. The first payment is immediate. Pacts prevent attacks for five rounds. AI rivals accept offers and favour partners in their own family. A much stronger rival may break a pact.</p>`}<div class="stack" style="margin-top:18px">${G.ranking(s).map(q=>{
 const remaining=G.pact(s,p.id,q.id),offered=s.offers.some(([a,b])=>a===q.id&&b===p.id),sent=s.offers.some(([a,b])=>b===q.id&&a===p.id);
 const family=G.gov.families[G.gov.family(q)];
 return `<div class="entry row">${shield(q)}<div class="grow"><strong>${esc(q.name)} · ${q.ai?'AI':'P'+(q.id+1)}</strong><div class="sub">${q.out?'Eliminated':G.ages[G.age(q)]+' · '+G.score(s,q)+' legacy · '+q.stage+'/3 lunar stages'}</div>
 ${family?btn('history '+q.id,affiliation(q)+'<small>'+(q.governments.length===1?'History':family.name)+' ›</small>','plain history-link'):''}
 ${q!==p&&!q.out?'<div class="sub">'+(G.gov.aligned(p,q)?'Shared ideology · ':'')+'Trade income for you · +'+G.gov.payment(p,q)+' gold</div>':''}</div>
 ${p===q||q.out||s.scenario==='expanse'?'':remaining?'<small>Trade · '+remaining+' rounds</small>':sent?'Offered':offered?btn('accept '+q.id,'Accept')+btn('reject '+q.id,'Decline'):btn('offer '+q.id,'Offer trade')}</div>`
 }).join('')}</div>`,true,'Legacy standings')
}
function journal(){
 box('Royal Journal','<div class="stack">'+s.news.map((n,i)=>{
  if(n.who!==undefined&&n.who!==s.active)return '';
  const b=n.battle,replay=b&&(b.attacker.id===s.active||b.defender.id===s.active);
  return `<div><span class="gold">${G.year(n.r,s.pace)} AD</span> · ${esc(n.msg)} ${replay?btn('replay '+i,'Replay battle','plain gold'):''}${n.strike?btn('blast '+i,n.strike.driver?'View strike':'View blast','plain gold'):''}</div>`
 }).join('')+'</div>')
}
function pause(){
 if(room)return box('Game Menu',`<div class="stack">${btn('close','Resume','primary')}${btn('room','Multiplayer room')}${btn('help','Game Guide')}${btn('settings','Settings')}${btn('home','Leave to menu')}<small>Keep your own seat link to rejoin. Unlocked orders are previews and will be lost if you leave.</small></div>`);
 box('Game Menu',`<div class="stack">${btn('close','Resume','primary')}${btn('save',icon('save')+'Save Game')}${btn('load',icon('load')+'Load Game')}${btn('help',icon('book')+'Game Guide')}${btn('settings',icon('gear')+'Settings')}${btn('home','Main Menu')}<small>Progress autosaves after every order on this device.</small></div>`)
}
function saves(write){
 let list=(write?['1','2','3']:['auto','1','2','3']).map(k=>{
 const saved=storage.read(k);
 return btn((write?'store ':'read ')+k,`<div class="grow"><b>${k==='auto'?'Autosave':'Slot '+k}</b><div class="sub">${saved?G.year(saved.round,saved.pace??5)+' AD · '+saved.players.map(p=>esc(p.name)).join(', '):'Empty'}</div></div>${icon(write?'save':'next')}`,'entry',!write&&!saved)
 }).join('');
 const rejoin=!write&&!s&&storage.read('lastRoom')?btn('rejoin',icon('people')+'Rejoin last network game'):'';
 box(write?'Save Game':'Load Game','<div class="stack save">'+rejoin+list+(write?btn('export','Download save file','primary'):'<label>Import a game file<input type="file" id="import" accept=".json"></label>')+'</div>')
}
function validateSave(game){
 const number=(n,lo=0,hi=1e7)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi;
 const text=(v,len=48)=>typeof v==='string'&&v.length<=len;
 const fail=()=>{throw Error('Invalid game')};
 if(!game||game.version!==2||!Array.isArray(game.map)||game.masked||![5,10,15,25].includes(game.pace)||!Object.values(G.sizes).some(([w,h])=>game.w===w&&game.homeH===h)||!Array.isArray(game.players)||![2,3,4,5].includes(game.players.length))fail();
 const {players,map,win}=game,seat=v=>number(v,0,players.length-1);
 if(game.lunarLandings!==undefined&&(!Array.isArray(game.lunarLandings)||game.lunarLandings.length!==players.length||!game.lunarLandings.every(r=>r===null||number(r,1,game.round))))fail();
 const earth=game.w*game.h;
 if(game.h!==game.homeH+(game.south?Worlds.height(game.w):0)+(game.poles?4:0))fail();
 let size=earth;
 for(const key of Worlds.spaceWorlds){
  const area=game.space[key];if(!area)continue;
  const [w,h]=Worlds.dimensions(game.w,key);
  if(area.start!==size||area.w!==w||area.h!==h)fail();
  size+=w*h
 }
 if(map.length!==size||!Array.isArray(game.flights))fail();
 for(const f of game.flights){
  if(!seat(f.by)||!number(f.from,0,size-1)||!number(f.to,0,size-1)||
   !['expedition','freight','transport','ferry'].includes(f.key)||!number(f.crew,0,5)||!number(f.freight,0,80))fail();
  const from=map[f.from],to=map[f.to],origin=G.body(from),destination=G.body(to);
  // Ownership may change in flight. Check the terrain and route, not the current owner.
  if(origin===destination||Worlds.emptySpace(from)||Worlds.emptySpace(to))fail();
  if(f.key==='expedition'&&((!to.world&&game.scenario!=='expanse')||!G.canSettle(to)))fail();
  const latest=Math.min(G.turns(game.pace),game.round+G.flightCost(origin,destination).rounds);
  if(!number(f.due,game.round+1,latest))fail()
 }
 const side=u=>u&&seat(u.id)&&number(u.era,0,7)&&number(u.before)&&number(u.after,0,u.before);
 if(!Array.isArray(game.wonders)||game.wonders.length!==8||game.wonders.some(id=>id!==null&&!seat(id)))fail();
 if(!Array.isArray(game.wonderOrigins)||game.wonderOrigins.length!==G.wonders.length||game.wonderOrigins.some(o=>o!==null&&(!seat(o.by)||!number(o.r,0,game.round)||o.at!==undefined&&!number(o.at,0,map.length-1)||o.city!==undefined&&!text(o.city))))fail();
 const sites=map.filter(t=>t.wonder!==undefined).map(t=>t.wonder);
 if(!sites.every(k=>number(k,0,G.wonders.length-1))||new Set(sites).size!==sites.length)fail();
 if(!seat(game.active)||!number(game.round,1,G.turns(game.pace))||!number(game.mapType??0,0,3)||!number(game.level??1,0,G.levels.length-1)||game.united!==undefined&&!seat(game.united))fail();
 if(!Array.isArray(game.news)||!game.news.every(n=>number(n.r,1,G.turns(game.pace))&&text(n.msg,256)&&(!n.strike||seat(n.strike.by)&&typeof n.strike.thermo==='boolean'&&(n.strike.driver===undefined||typeof n.strike.driver==='boolean')&&Array.isArray(n.strike.hits)&&n.strike.hits.length>=1&&n.strike.hits.length<=7&&n.strike.hits.every(h=>h&&number(h.i,0,map.length-1)&&number(h.owner,-1,players.length-1)&&text(h.label,120))))||!Array.isArray(game.offers)||!game.offers.every(a=>Array.isArray(a)&&a.length===2&&a.every(seat))||!game.pacts||!Object.values(game.pacts).every(v=>number(v))||game.refused!==undefined&&(!game.refused||!Object.values(game.refused).every(v=>number(v))))fail();
 if(win&&(!seat(win.id)||!text(win.why)))fail();
 for(const {battle:b} of game.news)if(b&&(!side(b.attacker)||!side(b.defender)||b.world!==undefined&&!Worlds.spaceWorlds.includes(b.world)||!['land','sea','coast','landing'].includes(b.kind)||
  !['','castle'].includes(b.fort)||!text(b.city)||!number(b.attack,1,1e9)||!number(b.defence,1,1e9)))fail();
 for(const [i,p] of players.entries()){
  if(p.slot!==undefined&&!seat(p.slot))fail();
  if(p.wonderSeen!==undefined&&(!p.wonderSeen||typeof p.wonderSeen!=='object'||!Object.entries(p.wonderSeen).every(([k,r])=>/^[0-7]$/.test(k)&&number(r,1,game.round))))fail();
  if(!Array.isArray(p.chart)||p.chart.length!==map.length||!p.chart.every(v=>typeof v==='boolean')||!p.works||!Object.entries(p.works).every(([k,a])=>/^[0-7]$/.test(k)&&number(a.start,1,game.round)&&number(a.done,1,G.wonders[k].steps)))fail();
  if(!G.gov.valid(p.governments,G.age(p))||!p.progress||!Object.values(p.progress).every(v=>number(v))||p.culture!==undefined&&!number(p.culture,0,3))fail();
  if(i!==p.id||(p.ai&&!i)||(i>0&&players[i-1].ai&&!p.ai)||!text(p.name)||!text(p.cap)||!number(p.capital,0,map.length-1)||!number(p.color,0,7)||!number(p.trait,0,3)||!number(p.stage,0,3)||!number(p.era,0,7)||!number(p.left,0,18)||p.bought!==undefined&&!number(p.bought,0,3)||p.scholarship!==undefined&&!number(p.scholarship,0,1e6)||p.studied!==undefined&&!number(p.studied,0,1e6)||p.labRound!==undefined&&!number(p.labRound,1,G.turns(game.pace))||p.boughtRound!==undefined&&!number(p.boughtRound,1,G.turns(game.pace)))fail();
  if(![p.pop,p.food,p.gold,p.ind,p.science,...Worlds.spaceWorlds.map(k=>p.stock[k])].every(v=>number(v))||!Array.isArray(p.tech)||p.tech.length>G.tech.length||!p.tech.every(v=>number(v,0,G.tech.length-1))||p.research!==null&&!G.choices(p).includes(p.research))fail();
  if(p.lastStrike!==undefined&&!number(p.lastStrike,1,game.round))fail();
  if(!Array.isArray(p.arsenal)||p.arsenal.length>G.nuclear.warheads||p.arsenal.some(v=>v!=='fission'&&v!=='thermo'))fail();
  if(!p.drivers||!Worlds.spaceWorlds.every(k=>number(p.drivers[k],0,G.drivers.ready)))fail()
 }
 if(!win&&(players[game.active].out||players[game.active].ai))fail();
 for(const [i,t] of map.entries()){
  const area=i<earth?undefined:Worlds.spaceWorlds.find(k=>{
   const a=game.space[k];return a&&i>=a.start&&i<a.start+a.w*a.h
  });
  if(t.world!==area||!number(t.type,0,G.land.length-1)||Worlds.terrainWorld(t.type)!==G.body(t))fail();
  if(Worlds.emptySpace(t)&&(t.owner!==-1||t.troops||t.b||t.camp||t.launcher)||area&&G.city(t)&&!G.canSettle(t))fail();
  if(area&&t.b&&!G.city(t)&&t.b!==G.improvements[t.type][0])fail();
  if(t.tribe!==undefined&&(!['Koru','Talai'].includes(t.tribe)||!number(t.guard,1,3)||t.owner!==-1))fail();
  if(t.ships!==undefined&&(!G.pad(t)||!number(t.ships))||t.launched!==undefined&&!number(t.launched,1,game.round))fail();
  if(t.platform!==undefined&&(t.type||t.resource!=='oil'||!seat(t.platform)))fail();
  if(t.resource!==undefined&&(!G.sources.includes(t.resource)||!t.type&&t.resource!=='oil'||t.type===4||area))fail();
  if(t.inside&&(!G.city(t)||!Array.isArray(t.inside)||new Set(t.inside).size!==t.inside.length||!t.inside.every(k=>G.facilitiesFor(t).some(a=>a.key===k))))fail();
  if(t.pop!==undefined&&(!G.city(t)||!number(t.pop,1,9999)))fail();
  if(t.agent&&(!seat(t.agent.by)||!number(t.agent.until)||!G.agents.some(a=>a.key===t.agent.key)))fail();
  if(t.fallout!==undefined&&t.fallout!==true)fail();
  if(t.ruin!==undefined){
   if(!t.fallout||area||!t.ruin||typeof t.ruin.key!=='string')fail();
   const {key,name,era}=t.ruin;
   if(key==='platform'?t.type||t.resource!=='oil':!t.type||key!=='tribe'&&!Object.hasOwn(G.buildings,key))fail();
   if(key==='tribe'?!['Koru','Talai'].includes(name):name!==undefined&&(key!=='city'||!text(name)))fail();
   if(era!==undefined&&(key!=='city'||!number(era,0,7)))fail()
  }
  if(t.vessel!==undefined&&t.vessel!=='fleet'&&t.vessel!=='sub')fail();
  if(t.i!==i||!number(t.troops)||t.cargo!==undefined&&(!t.fleet||!number(t.cargo,1,t.troops))||!Number.isFinite(t.style)||!number(t.owner,-1,players.length-1)||typeof t.b!=='string'||(t.b&&!Object.hasOwn(G.buildings,t.b))||t.name!==undefined&&!text(t.name))fail()
 }
}
function resume(game){
 G.upgrade(game);validateSave(game);
 
 const old=s;
 try{
  s=game;
  if(s.win)finish();else if(s.covered)handover();else begin()
 }catch(e){s=old;if(old)begin();else home();throw e}
}
modal.addEventListener('change',async e=>{
 if(e.target.id==='import'&&e.target.files[0]){
  try{resume(JSON.parse(await e.target.files[0].text()))}catch{notice('Could not load that save file.')}
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const [cmd,k]=b.dataset.do.split(' '),n=+k;
 tone(293.66,.13,.033);soundtrack();
 switch(cmd){
 case 'new':if(room)leaveRoom();newGame();break;
 case 'scenarios':if(room)leaveRoom();newGame(2);break;
 case 'room':roomBox();break;
 case 'copy':copyLink(n);break;
 case 'rejoin':{
  const link=storage.read('lastRoom');
  if(link){closeBox();history.replaceState(null,'','#'+link.id+'.'+link.secret);join(link.id,link.secret)}
  break;
 }
 case 'reroll':{
  // Reroll to a culture no other seat in play uses, or to any culture when all are taken.
  const taken=draft.custom.slice(0,draft.total).filter((_,j)=>j!==n).map(p=>p.culture),open=[0,1,2,3].filter(c=>!taken.includes(c));
  const pick=open.length?open[Math.floor(Math.random()*open.length)]:undefined;
  draft.custom[n]={...fantasy(draft.custom,n,pick),color:draft.custom[n].color};
  delete draft.edited[n+'name'];delete draft.edited[n+'cap'];setup();break;
 }
 case 'total':draft.total=n;draft.count=Math.min(draft.count,n);if(draft.count===1)draft.online=false;setup();break;
 case 'mode':case 'count':case 'level':{
  const previous=draft.mode;
  draft[cmd]=n;if(draft.count===1)draft.online=false;
  try{setup()}catch(err){if(cmd==='mode')draft.mode=previous;notice('That setup could not be opened. Reload the page and try again.');console.error(err)}
  break;
 }
 case 'local':case 'online':draft.online=cmd==='online';setup();break;
 
 case 'color':{
   const people=draft.mode?draft.custom:draft.real;
   let color=people[n].color;
   do{color=(color+1)%G.colors.length}while(people.some(p=>p.color===color));
   people[n].color=color;setup();break;
 }
 case 'expanseMode':draft.expanseMode=k;expanseSetup();break;
 case 'selectNation':
  if(draft.mode===4)draft.expanseSeat=n;
  else if(draft.mode===2)draft.modernSeat=n;
  else draft.spaceSeat=n;
  setup();break;
 case 'randomize':delete draft.scenarioSeed;delete draft.spaceSeat;delete draft.modernSeat;setup();break;
 case 'modernStart':
  if(storage.read('auto')&&!confirm('Start the 1940 scenario and replace the autosave? Manual saves will stay available.'))break;
  s=ModernScenario.create(draft.scenarioSeed,draft.pace,draft.level,draft.modernSeat);draft=null;begin();break;
 case 'spaceStart':
  if(storage.read('auto')&&!confirm('Start the 2030 scenario and replace the autosave? Manual saves will stay available.'))break;
  s=SpaceScenario.create(draft.scenarioSeed,draft.pace,draft.level,draft.spaceSeat);
  draft=null;begin();Board.adjust(0);break;
 case 'expanseStart':
  if(draft.expanseMode==='online'){hostRoom({scenario:'expanse',seat:draft.expanseSeat},b);break}
  if(storage.read('auto')&&!confirm('Start The Expanse and replace the autosave? Manual saves will stay available.'))break;
  s=ExpanseScenario.create(draft.scenarioSeed,draft.pace,draft.level,draft.expanseSeat,draft.expanseMode==='solo');
  draft=null;begin();break;
 case 'start':{
  const ps=roster().map(p=>({...p,name:p.name.trim(),cap:p.cap.trim()}));
  if(new Set(ps.map(p=>p.cap.toLowerCase())).size!==ps.length||ps.some(p=>!p.name||!p.cap)||new Set(ps.map(p=>p.name.toLowerCase())).size!==ps.length){$('error').textContent='Give each nation and each capital a unique name.';break}
  if(draft.online){hostRoom({players:ps,mapType:draft.mapType,era:draft.era},b);break}
  if(storage.read('auto')&&!confirm('Start a new campaign and replace the autosave? Manual saves will stay available.'))break;
  s=G.startEra(G.create(ps,undefined,draft.mapType,draft.pace,draft.level),draft.era);begin();break;
 }
 case 'resume':try{resume(storage.read('auto'))}catch{notice('Cannot read the autosave. Try a manual save.')}break;
 case 'home':home();break;
 case 'help':help();break;
 case 'category':sectionName=[...new Set(library.map(a=>a.category))][n];$('guidequery').value='';guideResults();break;
 case 'topic':guidePage(n);break;
 case 'wonderart':$('wonder-gallery').outerHTML=wonderGallery(Math.floor(n/4),n%4);$('wonder-gallery').querySelector('.chosen').focus();break;
 case 'settings':settingsBox();break;
 case 'sound':case 'toggle':{
  const key=k||'sound';settings[key]=!settings[key];storage.write('options',settings);soundtrack();
  if(!s)home();
  if(cmd==='toggle')settingsBox();break;
 }
 case 'fullscreen':
  if(document.fullscreenElement)document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notice('Fullscreen unavailable in this browser.'));
  else notice('Fullscreen unavailable in this browser.');break;
 case 'close':dismissBox();break;
 case 'atlas':atlasBox();break;
 case 'region':jump(k);break;
 case 'visit':visit(k);break;
 case 'flights':source=null;targeting=null;render();flightsBox(n);break;
 case 'route':chooseLanding(k);break;
 case 'send':{
  const [key,id]=k.split('-');source=+id;execute(key);source=null;break
 }
 case 'portbuild':{
  const a=G.portActions(s,current(),s.map[n])[0];
  sel=n;source=null;execute(a.key);flightsBox(n);break
 }
 case 'zoom':closeBox();Board.adjust(n>0?1.28:n<0?1/1.28:0);break;
 case 'border':closeBox();targeting=null;source=null;sel=n;Board.focus(n);render();break;
 case 'focus':closeBox();targeting=null;sel=current().capital;source=null;Board.focus(sel);render();break;
 case 'research':research(n);break;
 case 'ships':shipyard();break;
 case 'wonders':source=null;targeting=null;render();wondersBox(Number.isInteger(n)?n:undefined);break;
 case 'interiors':interiorBox();break;
 case 'assets':source=null;targeting=null;render();assetsBox();break;
 case 'capital':closeBox();sel=current().capital;Board.focus(sel);source=null;targeting=null;render();break;
 case 'mission':targetTiles('agent',s.map.filter(t=>G.eligible(s,current(),t,G.agents.find(a=>a.key===k))),'Select a highlighted city to inspect missions.');break;
 case 'settle':settlement();render();break;
 case 'findclaim':targetTiles('claim',viewTiles().filter(t=>G.canSettle(t)&&G.claimCost(s,current(),t)&&!G.around(s,t.i).some(G.city)),'Select a tile, then claim it.');break;
 case 'ports':targetTiles('port',G.owned(s,current()).filter(t=>G.coast(s,t)&&(G.city(t)||t.b==='harbour')),'Select a port, then choose Build ships.');break;
 case 'launch':targetTiles('fleet',G.around(s,n).filter(t=>!t.type&&t.owner===-1),'Click highlighted water to build your fleet.');break;
 case 'coast':{
  const owned=G.owned(s,current()).filter(t=>t.type&&t.type!==4&&!G.polar(t)&&!t.camp&&G.coast(s,t)&&!G.city(t));
  const frontier=s.map.filter(t=>!t.world&&!G.polar(t)&&G.claimCost(s,current(),t));
  if(!owned.length&&!frontier.length){notice('No reachable coast. Expand toward the sea.');break}
  targetTiles('coast',owned.length?owned:frontier,owned.length?'Select a coastal tile and build a Port town.':'Claim highlighted land toward the nearest coast.');break
 }
 case 'study':if(G.choices(current()).includes(n)){current().research=n;closeBox();render();autosave();notice('Researching '+G.tech[n][0])}break;
 case 'power':powerBox();break;
 case 'resource':targetTiles('resource',s.map.filter(t=>t.resource===k&&G.discovered(s,current(),t)),'Select a highlighted '+G.resources[k].name.toLowerCase()+' site.');break;
 case 'plant':{
  const tiles=G.owned(s,current()).filter(t=>G.actions(s,current(),t).some(a=>a.key===k&&!a.blocked));
  if(tiles.length)targetTiles('plant',tiles,'Choose land, then select '+G.buildings[k][0]+'. Building replaces the current improvement.');
  else notice('Claim more land outside your cities first.');
  break
 }
 case 'economy':economy();break;
 case 'lunar':lunarBox();break;
 case 'government':case 'policy':governmentBox(k);break;
 case 'history':governmentBox(null,n);break;
 case 'adopt':
  if(G.adopt(s,current(),k)){
   if(room)room.government=k;
   undo=[];source=null;targeting=null;closeBox();autosave();render();
   if(G.governmentOptions(current()).length)governmentBox();
   else if(s.scenario==='space'&&s.round===6*s.pace+1&&!current().stage)lunarBox();
   else{turnNotices();if(!modal.open)notice(G.gov.entries[k].name+' adopted')}
  }
  break;
 case 'world':world();break;
 case 'offer':case 'accept':case 'reject':
  if(G.governmentOptions(current()).length)return governmentBox();
  if(room)room.treaties.push([cmd,n]);G.treaty(s,s.active,n,cmd);undo=[];autosave();render();world();break;
 case 'log':journal();break;
 case 'replay':closeBox();Combat.clear();Combat.show([s.news[n].battle],s.players);break;
 case 'pause':pause();break;
 case 'act':if(k==='city')nameBox(false);else execute(k);break;
 case 'rename':nameBox(true);break;
 case 'saveName':case 'found':{
  const name=$('cityName').value.trim();
  if(cmd==='saveName'&&name===s.map[sel].name){closeBox();break}
  if(!G.nameFree(s,name)){$('error').textContent='Choose a name that is not already on the map.';break}
  if(cmd==='found')execute('city',name);
  else if(G.rename(s,current(),sel,name)){
   for(const prior of undo){const old=JSON.parse(prior);if(G.city(old.map[sel])&&old.map[sel].owner===s.active){G.rename(old,old.players[s.active],sel,name);undo[undo.indexOf(prior)]=JSON.stringify(old)}}
   if(room)room.names[sel]=name;
   closeBox();render();autosave()
  }
  break;
 }
 case 'march':source=sel;render();break;
 case 'arm':{
  if(k==='driver'){
   const world=G.body(s.map[sel]),tiles=G.driverTargets(s,current(),world);
   if(!(current().drivers?.[world]>0))return notice('No mass driver satellite is in orbit.');
   if(!tiles.length)return notice('No charted target on this world outside your land and trade pacts.');
   source=sel;targeting={key:'driver',origin:sel,tiles:tiles.map(t=>t.i),label:'Select a tile. The strike destroys everything there.'};
   closeBox();render();break
  }
  const tiles=G.strikeTargets(s,current()),kind=k==='thermo'?'thermo':'fission';
  if(!(current().arsenal||[]).includes(kind))return notice('No warhead of that type is ready.');
  if(!tiles.length)return notice('No charted target outside your land and trade pacts.');
  source=sel;targeting={key:'strike',warhead:kind,origin:sel,tiles:tiles.map(t=>t.i),label:kind==='thermo'?'Select a tile. Neighbouring tiles may also be destroyed.':'Select a tile. The blast destroys everything there.'};
  closeBox();render();break
 }
 case 'fire':{
  if(!targeting||targeting.key!=='strike'&&targeting.key!=='driver')break;
  const key=targeting.key==='driver'?'driver':targeting.warhead==='thermo'?'fusion':'strike';
  targeting=null;closeBox();execute(key);break
 }
 case 'cancelstrike':targeting=null;source=null;closeBox();render();break;
 case 'blast':if(s.news[n]?.strike){seenBlasts.add(blastKey(s.news[n]));blastBox(s.news[n])}break;
 case 'cancelmove':targeting=null;source=null;render();break;
 case 'undo':targeting=null;seenBlasts.clear();closeBox();if(undo.length){Combat.clear();if(room){const [cmd,i]=room.actions.pop();if(cmd==='city')delete room.names[i]}const research=current().research;s=JSON.parse(undo.pop());current().research=research;source=null;if(!G.known(s,current(),sel))sel=current().capital;render();autosave()}break;
 case 'end':if(G.governmentOptions(current()).length)return governmentBox();if(current().research===null&&G.choices(current()).length)return research();if(room)return box('Lock your orders?',`<p>Your plan is final for this round. Once all players are ready, orders resolve in rotating player order. Contested tiles may change hands. Cancelled orders cost nothing.</p><div class="foot">${btn('close','Keep planning')}${btn('pass','Lock Orders','primary')}</div>`);if(current().left&&settings.confirm)box('End your turn?',`<p>You have ${current().left} unused orders. They expire at the end of your turn.</p><div class="foot">${btn('close','Keep playing')}${btn('pass',room?'Lock Orders':'End Turn','primary')}</div>`);else end();break;
 case 'pass':end();break;
 case 'ready':begin(true);tone(587,.38,.035,.16);break;
 case 'save':saves(true);break;
 case 'load':saves(false);break;
 case 'store':
  if(storage.read(k)&&!confirm('Overwrite this saved game?'))break;
  if(storage.write(k,s)){closeBox();notice('Game saved to slot '+k)}else notice('Storage unavailable. Download a save file instead.');break;
 case 'read':try{resume(storage.read(k))}catch{notice('Could not read that save.')}break;
 case 'export':{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='crown-to-cosmos-'+G.year(s.round,s.pace)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break;
 }
 }
});
document.addEventListener('keydown',e=>{
 if(!modal.open&&e.key==='Escape'&&$('map')){e.preventDefault();if(source!==null||targeting){targeting=null;source=null;render()}else pause()}
});
let room=null,refresh;
async function post(data){
 const res=await fetch('/room',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw Error('Server unavailable');
 return res.json()
}
function leaveRoom(){
 clearInterval(refresh);room=null;
 if(location.hash)history.replaceState(null,'',location.pathname);
}
async function hostRoom(config,b){
 b.disabled=true;
 try{
  if(location.protocol==='file:')throw Error('Local file');
  const host=await fetch('/version');
  if(config.scenario==='expanse'&&(!host.ok||(await host.json()).version<4)){
   $('error').textContent='This host predates The Expanse. After any active network games finish, restart Play.command to host this scenario.';
   return
  }
  if(!host.ok){
   $('error').innerHTML='This host runs older rules. <a class="gold" href="http://127.0.0.1:8770/">Open the updated host</a> for a new network room.';
   return
  }
  const info=await post({cmd:'create',...config,pace:draft.pace,level:draft.level});
  if(!b.isConnected)return;
  storage.write('host.'+info.id,info);
  history.replaceState(null,'','#'+info.id+'.'+info.seats[0]);
  await join(info.id,info.seats[0],info)
 }catch{
  if($('error'))$('error').textContent='For separate devices, open Play.command in the Civ folder on the host Mac and create the game in the browser it opens.';
  // PLANNED: on the hosted site the server is always online, so point players at a retry, not Play.command.
  // const hosted=location.protocol==='https:';
  // if($('error'))$('error').textContent=hosted?'The multiplayer server is unavailable. Try again in a minute.':'For separate devices, open Play.command in the Civ folder on the host Mac and create the game in the browser it opens.';
 }finally{b.disabled=false}
}
const seatURL=i=>room.host.base+'#'+room.id+'.'+room.host.seats[i];
async function copyLink(i){
 const el=$('seat'+i);el.select();
 try{await navigator.clipboard.writeText(el.value);notice('Seat link copied')}
 catch{if(!document.execCommand('copy'))notice('Link selected. Copy it with your device controls.');else notice('Seat link copied')}
}
function roomBox(){
 const players=s.players.filter(p=>!p.ai),first=players[(s.round-1)%players.length];
 box('Simultaneous play',`<p>Plan on separate devices, then lock your orders. Player ${first.id+1} has first priority this round. Priority rotates. Each AI acts after all human plans resolve.</p>
 ${rule('Round '+s.round+' · '+room.ready.length+' ready')}
 <div class="stack">${players.map(p=>`<div class="row">${shield(p)}<b class="grow">${esc(p.name)} ${p.id===room.seat?'(you)':''}</b><small>${p.out?'Eliminated':room.ready.includes(p.id)?'Locked':'Planning'}</small></div>
 ${room.host&&p.id!==0?`<div class="row"><input id="seat${p.id}" readonly aria-label="Player ${p.id+1} invite link" value="${esc(seatURL(p.id))}">${btn('copy '+p.id,'Copy link')}</div>`:''}`).join('')}</div>
 <p style="margin-top:18px" class="sub">${room.host?'Send each player their own link on trusted Wi-Fi. Each link controls one seat. Keep the host server running.':'Keep this private link to rejoin your seat. Stay on the same network as the host.'} Only locked orders survive a refresh. Rooms expire after 24 hours of inactivity.</p>
 <div class="foot">${btn('home','Leave to menu')}${btn('close','Return to game','primary')}</div>`,false,'Local network')
}
async function join(id,secret,host=storage.read('host.'+id)){
 room={id,secret,host:host?.seats[0]===secret?host:null,actions:[],treaties:[],ready:[],round:0};
 await syncRoom();
 if(room?.host&&s&&!s.win&&s.round===(s.scenario==='expanse'?7*s.pace+1:1)&&!room.locked)roomBox();
 if(room&&!s?.win)refresh=setInterval(()=>{if(room)syncRoom()},1600)
}
function waiting(){
 Combat.clear();
 closeBox();document.body.className=settings.motion?'':'still';$('toast').className='';
 const names=s.players.filter(p=>!p.ai&&!p.out&&!room.ready.includes(p.id)).map(p=>esc(p.name));
 app.innerHTML=`<section class="handoff panel">${shield(current())}<div class="kicker">Round ${s.round} · ${date()}</div><h2>${current().out?'Eliminated':'Orders locked'}</h2><p>Waiting for ${names.join(', ')}.</p>${btn('room','Multiplayer room','primary wide')}${btn('home','Leave to menu','plain')}<div id="network"></div></section>`
}
async function syncRoom(plan){
 const r=room;if(!r)return;if(r.busy){if(plan)r.pending=plan;return}
 r.busy=true;
 try{
  const data=await post({id:r.id,secret:r.secret,cmd:plan?'plan':r.round?'poll':'join',round:r.round,...plan});
  if(room!==r)return;
  if(data.expired){storage.write('lastRoom',null);home();notice('This room has expired. Start a new game.');return}
  const changed=data.ready.join()!==r.ready.join();r.ready=data.ready;
  if(!data.game){
   if(changed&&r.locked&&!modal.open)waiting();
   else if(changed&&!r.locked&&!modal.open)render();if($('network'))$('network').textContent='';return}
  const resolved=r.round;
  s=G.upgrade(data.game);storage.write('lastRoom',s.win?null:{id:r.id,secret:r.secret});r.round=s.round;r.seat=data.id;r.count=s.players.filter(p=>!p.ai).length;r.actions=[];r.treaties=[];r.names={};
  r.government=null;
  r.locked=s.players[data.id].out||r.ready.includes(data.id);
  if(s.win){clearInterval(refresh);finish()}else if(r.locked){waiting();wonderAlert()}else begin();
  if(resolved&&(s.win||resolved!==s.round))Combat.show(s.news.filter(n=>n.r===resolved&&n.battle).reverse().map(n=>n.battle),s.players)
 }catch{
  if(room!==r)return;
  if(!r.round){home();notice('Could not join. Check the seat link and host server.')}
  else if($('network'))$('network').textContent='Reconnecting to host…';
  else{closeBox();notice('Connection interrupted. Try locking again.')}
 }finally{r.busy=false;if(r.pending&&room===r&&!r.locked){const pending=r.pending;delete r.pending;syncRoom(pending)}}
}
function lockPlan(){return syncRoom({names:room.names,study:current().research,government:room.government,actions:room.actions,treaties:room.treaties})}
const invitation=location.hash.match(/^#([a-f0-9]{36})\.([a-f0-9]{36})$/);
if(invitation)join(invitation[1],invitation[2]);else home();
