'use strict';
const Game = (() => {
const W=19,H=13;
const geo=typeof module!=='undefined'?require('./worlds'):Worlds;
const gov=typeof module!=='undefined'?require('./governments'):Governments;
const {adjacent,body,polar,canSettle,spaceWorlds,terrain:land,names:worldNames}=geo;
const access=(p,world)=>geo.open(p,age(p),world);
const layout=(s,p,world)=>geo.layout(s,age(p),world);
const nations=[
 ['England','London',0],['France','Paris',1],['Japan','Kyoto',2],['Egypt','Cairo',3],
 ['China','Beijing',1],['Spain','Madrid',0],['India','Delhi',3],['Ghana','Accra',2],
 ['Scotland','Edinburgh',2],['Korea','Seoul',1],['Italy','Rome',0],['Morocco','Rabat',3],
 ['Mexico','Mexico City',0],['Brazil','Brasília',3],['Türkiye','Ankara',2],['Ethiopia','Addis Ababa',1],
 ['Germany','Berlin',2],['Portugal','Lisbon',0],['Sweden','Stockholm',1],['Indonesia','Jakarta',3],['Poland','Warsaw',2],['Ukraine','Kyiv',3]
];
const cityLists=[
 'York Bristol Canterbury Winchester Oxford Norwich Chester Durham Lincoln Exeter Leeds Dover',
 'Lyon Marseille Nantes Bordeaux Lille Toulouse Rouen Nice Strasbourg Tours Dijon Reims',
 'Osaka Nara Tokyo Nagoya Sapporo Kobe Sendai Yokohama Hiroshima Nagasaki Kanazawa Fukuoka',
 'Alexandria Luxor Aswan Giza Memphis Damietta Mansoura Rosetta Tanta Suez Thebes Abydos',
 'Shanghai Nanjing Hangzhou Guangzhou Chengdu Suzhou Wuhan Shenzhen Chongqing Kaifeng Luoyang Kunming',
 'Barcelona Seville Granada Toledo Valencia Córdoba Zaragoza Salamanca Bilbao Cádiz Burgos Málaga',
 'Mumbai Kolkata Chennai Hyderabad Jaipur Agra Varanasi Pune Ahmedabad Bengaluru Kochi Lucknow',
 'Kumasi Tamale Takoradi Cape-Coast Tema Ho Koforidua Wa Sunyani Elmina Bolgatanga Obuasi',
 'Glasgow Aberdeen Stirling Dundee Inverness Perth Dunfermline Paisley Ayr Elgin Falkirk Dumfries',
 'Busan Incheon Daegu Daejeon Gwangju Ulsan Suwon Jeonju Gyeongju Jeju Andong Pohang',
 'Florence Venice Milan Naples Turin Pisa Genoa Verona Bologna Palermo Ravenna Siena',
 'Fez Marrakesh Tangier Casablanca Agadir Meknes Essaouira Oujda Tetouan Safi Salé Chefchaouen',
 'Guadalajara Monterrey Puebla Oaxaca Mérida Veracruz Tijuana León Cancún Querétaro Toluca Acapulco',
 'Salvador Recife Manaus Curitiba Fortaleza Belém São-Paulo Campinas Natal Santos Goiânia Vitória',
 'Istanbul İzmir Bursa Antalya Konya Adana Trabzon Kayseri Edirne Samsun Erzurum Gaziantep',
 'Gondar Aksum Harar Lalibela Mekelle Adama Hawassa Jimma Dessie Shashamane Bishoftu Dire-Dawa',
 'Hamburg Munich Cologne Frankfurt Dresden Bremen Stuttgart Leipzig Heidelberg Mainz Aachen Lübeck',
 'Porto Coimbra Braga Faro Évora Aveiro Viseu Setúbal Lagos Guimarães Sintra Leiria',
 'Gothenburg Malmö Uppsala Lund Västerås Örebro Visby Linköping Helsingborg Kalmar Kiruna Umeå',
 'Surabaya Bandung Medan Semarang Makassar Palembang Yogyakarta Denpasar Malang Padang Bogor Solo',
 'Kraków Gdańsk Poznań Wrocław Łódź Lublin Toruń Szczecin Gdynia Katowice Rzeszów Białystok',
 'Lviv Odesa Kharkiv Dnipro Poltava Chernihiv Vinnytsia Uzhhorod Sumy Lutsk Rivne Mykolaiv'
];
// Name pools for custom nations, by culture: Western, Eastern, Asian, Islamic.
// The setup screen draws a nation and capital from these, and new cities follow the city list,
// then fall back to culture-flavoured compounds.
const cultureNames=[
 {nations:['Aurelia','Valmont','Caldoria','Westmarch','Ardenne','Brennia','Estmere','Halvaria','Montaigne','Rhosland','Corvania','Avalor'],
  capitals:['Oris','Kingsbridge','Valcourt','Ashford','Montclair','Wexham','Saint-Aubin','Rosenburg','Highmoor','Belcastle','Lindenhall','Carrow'],
  cities:['Thornbury','Clairmont','Fairhaven','Briarcliff','Marlow','Haverford','Brightwater','Duncaster','Eastwick','Rochefort','Greywater','Ravensholm','Kingsmere','Aldermoor','Beaumont','Valfleur','Oakhurst','Stonebridge','Larkhaven','Marchfield','Saltcombe','Sainte-Lune'],
  first:['Stone','High','River','Grey','West','North','Oak','Iron','Gold','Ash','Wolf','Elm'],last:['ford','haven','gate','bridge','port','ton','field','wood','dale','bury','mouth','well']},
 {nations:['Volgaria','Zoryana','Belogora','Krasnovia','Velemiria','Dravia','Lesnoria','Sokolia','Bielavia','Zarovia','Rusvenia','Dobrava'],
  capitals:['Svetograd','Zlatograd','Krasnodol','Volodar','Yaroslavl','Sokolnik','Zorgrad','Bogdanovo','Yasnograd','Radomir','Velikiy Dvor','Mirovets'],
  cities:['Kamenka','Lesnograd','Gorodnya','Belovar','Ozerna','Dubrava','Volnograd','Sosnovka','Bystritsa','Krasnoye','Zaryansk','Medvedka','Novosel','Rybnitsa','Stolbovo','Vyshgora','Polonka','Zelenets','Yasnaya','Borovets','Lipovets','Gorodok'],
  first:['Novo','Belo','Krasno','Zlato','Velo','Staro','Svetlo','Dobro','Zeleno','Kameno','Vysho','Yasno'],last:['grad','gorod','dol','selsk','polye','gorsk','mir','slavl','dar','voda','les','yar']},
 {nations:['Shinkai','Tenzan','Qinghe','Yamakawa','Haneul','Lianhua','Asahina','Jinhai','Ryokai','Longmen','Seoryeong','Kaigen'],
  capitals:['Kyomon','Tianjing','Hanyang','Shiragane','Jinling','Seokseong','Kumoyama','Yunzhou','Hoshimiya','Baiyun','Gyeongdo','Ryuto'],
  cities:['Akatsuki','Minato','Hoshino','Kawagishi','Lianzhou','Qingshan','Baihe','Namhae','Fujimori','Shuiyuan','Wolmyeong','Sakurai','Hwaseong','Takamura','Jinshan','Mizuho','Donghae','Huangling','Yukiyama','Songak','Taiyuan','Isegawa'],
  first:['Shin','Tai','Jin','Han','Kawa','Long','Bai','Yama','Dong','Ryu','Seo','Qing'],last:['shan','zhou','yama','gawa','do','ling','hai','ji','men','cheon','saki','ning']},
 {nations:['Zahiria','Qamaran','Al-Andara','Hilalia','Samarqa','Jaziran','Sahelia','Qadira','Rashidun','Nurestan','Bahrayn','Al-Mansura'],
  capitals:['Madinat al-Nur','Qasr Zahra','Al-Hilal','Baytara','Zahirabad','Najmabad','Sharafa','Rashidiya','Qamarabad','Al-Falak','Marjan','Dar al-Amal'],
  cities:['Al-Wadi','Ras Hamra','Bab al-Bahr','Nurabad','Khairabad','Al-Jazira','Zahran','Qasr Amin','Shamsiya','Bahrabad','Ain Zarqa','Al-Manar','Kufaya','Dar Ayyub','Hisn Kamil','Mansuriya','Rawdah','Suq Tamr','Ain Safra','Al-Qubba','Tal Nakhil','Wadi Sabr'],
  first:['Qasr ','Ain ','Bab ','Ras ','Dar ','Tal ','Wadi ','Hisn ','Suq ','Bir ','Jabal ','Madinat '],last:['Nur','Khair','Shams','Qamar','Najm','Zahr','Bahr','Rashid','Amin','Falak','Salam','Hilal']}
];
const mapTypes=['Continents','Archipelago','Inland Sea','Pangaea'];
function nameFree(s,name){
 return typeof name==='string'&&name.trim().length>0&&name.trim().length<=22&&!s.map.some(t=>t.name&&t.name.toLowerCase()===name.trim().toLowerCase());
}
function rename(s,p,i,name){
 const t=s.map[i];
 if(!t||t.owner!==p.id||!city(t)||!nameFree(s,name))return false;
 t.name=name.trim();
 if(p.capital===i)p.cap=t.name;
 return true;
}
function culture(p){
 if(p.culture!==undefined)return p.culture;
 const j=nations.findIndex(n=>n[0]===p.name);
 return [0,0,2,3,2,0,3,3,0,2,0,3,0,0,3,3,0,0,0,2,1,1][j]??(p.id%4)
}
function nextCity(s,p,t){
 if(t?.world){
  const roots=['Aurora Meridian Dawn Vesper Sterling Albion Solstice Lyra','Zorya Iskra Mir Zvezda Vesna Sokol Lada Volya','Hikari Jade Sakura Tianlong Hana Ren Sora Seiun','Noor Qamar Hilal Zahra Najm Falak Shams Amal'][culture(p)].split(' ');
  const bases={
   moon:['Luna','Mare','Moonbase','Selene','Lunar Bay'],
   mars:['Ares','Mars','Phobos','Red Dunes','Olympus'],
   belt:['Ceres','Vesta','Pallas','Hygiea','Juno']
  }[t.world];
  for(let j=0;;j++){
   const root=roots[(j+p.id*3)%roots.length],prefix=bases[Math.floor(j/roots.length)%bases.length];
   const n=prefix+' '+root+(j>=40?' '+Math.floor(j/40):'');
   if(nameFree(s,n))return n
  }
 }
 // Custom nations carry a culture and draw from its pool. Real nations keep their own city lists.
 // Nations sharing a culture deal its cities and compound prefixes between them by seat, so each
 // keeps a list of its own. A nation that has used its share then borrows from the rest.
 const pool=p.culture!==undefined?cultureNames[p.culture]:null;
 const kin=pool?s.players.filter(q=>q.culture===p.culture):[p],rank=Math.max(0,kin.findIndex(q=>q.id===p.id));
 const share=list=>[...list.filter((_,j)=>j%kin.length===rank),...list.filter((_,j)=>j%kin.length!==rank)];
 const names=pool?share(pool.cities):(cityLists[nations.findIndex(n=>n[0]===p.name)]||'Aster Glenhaven Solstice Windmere Bellhaven Larkspur Hallowell Thornbay Rivermark Silverwood Ashford Rainfall').split(' ').map(n=>n.replaceAll('-',' '));
 for(const n of names)if(nameFree(s,n))return n;
 for(const a of pool?share(pool.first):['Stone','High','River','Grey','West','North','Sun','Red','White','Clear','Gold','Oak','New','Iron','East','Spring'])for(const b of pool?.last||['ford','haven','gate','bridge','port','ton','mouth','field','wood','hill','vale','dale','wall','bay','crest','well'])if(nameFree(s,a+b))return a+b;
 for(let j=2;;j++)if(nameFree(s,names[0]+' '+j))return names[0]+' '+j;
}
const traits=[['Merchants','+3 gold per round'],['Scholars','+2 science per round'],['Artisans','+2 industry per round'],['Growers','+4 food per round']];
const colors=['#ed665b','#5ba8ff','#f3bf48','#55d09f','#c693f3','#fe9651','#53d9e6','#f38eb4'];
const ages=['Early Medieval','High Medieval','Renaissance','Industrial','Modern','Digital','Resilience','Solar'];
// AI difficulty. Easy rivals never plan wars: they attack only when one march wins outright, and they
// ignore a runaway leader. Normal rivals pick a war target, gather armies, besiege cities and unite
// against a nation running away with the game. Hard rivals plan the same way
// and also collect a quarter more gold, industry and science and get one extra order each round.
const levels=[
 {name:'Easy',desc:'Rivals attack only when one march wins. They never gather armies, besiege cities, reinforce cities in danger or unite against a runaway leader.',targeting:false,rivalry:false,defence:false,edge:0,extra:0},
 {name:'Normal',desc:'Rivals pick a war target, gather their armies and besiege cities. They also invade by sea, attack colonies in space and unite against a runaway leader. They reinforce, recruit in and wall any city a rival could take.',targeting:true,rivalry:true,defence:true,edge:0,extra:0},
 {name:'Hard',desc:'Rivals plan wars like Normal and collect 25% more gold, industry and science, with 1 extra order a round.',targeting:true,rivalry:true,defence:true,edge:.25,extra:1}
];
// A computer nation's settings. The self-play harness may override single behaviours per seat.
const brain=(s,p)=>p.ai||s.selfplay?{...levels[s.level??1],...s.selfplay?.[p.id]}:{};
const paces=[10,15,25],limit=121,dates=[800,1100,1450,1760,1940,2000,2030,2075,2150];
const turns=(pace=15)=>8*pace+1;
function year(r,pace=15){
 const i=Math.min(7,Math.floor((r-1)/pace));
 return Math.round(dates[i]+(dates[i+1]-dates[i])*(r-1-i*pace)/pace);
}
// Discoveries cost far more each era, so research fills an era instead of finishing a few rounds in.
const costs=[24,75,150,260,390,540,720,800];
// Every era offers at least six discoveries. Two of them move a nation into the next era.
const syllabus=[[21,22,23,24,36,37],[0,1,2,25,38,39],[3,4,5,26,40,41],[6,7,8,27,42,43],[9,10,11,28,32,33,44,45],[12,13,14,29,34,46,47],[15,16,17,30,35,48,49],[18,19,20,31,50,51]];
const tech=[
 ['Guild charters','Mills and mines each produce 1 more industry.'],
 ['Crop rotation','Each farm yields 2 extra food.'],
 ['Royal ledger','Collect 4 more gold each round.'],
 ['Printing press','Gain 4 science each round.'],
 ['Ocean trade','Coastal cities earn 4 extra gold.'],
 ['Surveying','Claims cost 3 less gold. Cities cost 6 less gold and industry.'],
 ['Steam engines','Each city yields 3 extra industry. Each powered city adds 2 more.'],
 ['Railways','March up to 8 soldiers per order instead of 5.'],
 ['Public sanitation','Each city supplies 4 extra food. Ends slavery in your nation.'],
 ['Electrification','Mills and mines each produce 2 more industry. Convert coal to oil at half price.'],
 ['Public education','Gain 1 science per 2 population.'],
 ['State institutions','Gain 1 extra order each turn. Unlock nuclear deterrence at the capital.'],
 ['Networked labs','Each university town yields 4 extra science. Convert fossil plants to clean power at half price.'],
 ['Precision farming','Each farm earns 3 gold and 2 extra food.'],
 ['Robotics','Gain 1 industry per 2 population.'],
 ['Grid storage','Double the output of clean power sites.'],
 ['Adaptive cities','Prevent heat losses and gain 3 food per city.'],
 ['AI assistants','Gain 12 science and 1 order per turn.'],
 ['Lunar materials','Reduce industry costs of lunar stages and new lunar habitats by 35%.'],
 ['Autonomous logistics','Gain 16 extra industry per round.'],
 ['Orbital solar','Add 12 power to your first active clean power site.'],
 ['Watermills','Gain 2 extra industry per round.'],
 ['Manuscripts','Gain 2 extra science per round.'],
 ['Horse breeding','Gain 3 extra food each round.'],
 ['Shipbuilding','Found port towns and sail from coastal settlements.'],
 ['Plate armour','Better protection improves army defence.'],
 ['Chartered trade','Open branches in other nations.'],
 ['Professional army','Professional training increases your army’s attack.'],
 ['Field logistics','Mobile supply lines let armies travel farther.'],
 ['Covert networks','Send spies abroad to sabotage industry, embezzle gold, steal technology, open city gates or incite unrest.'],
 ['Powered suits','Equip expeditionary teams for long marches.'],
 ['Autonomous flight','Cross sea and mountains with air transports.'],
 ['Civil nuclear power','Generate 9 power per nuclear plant. Each requires a uranium deposit.'],
 ['Nuclear weapons','Assemble fission warheads from uranium. A nation may hold three. On Earth, launch them from a weapon silo or a nuclear submarine. The blast removes everything on the tile and leaves radioactive wasteland. On the Moon, Mars and the Asteroid Belt, assemble mass driver satellites instead.'],
 ['Thermonuclear weapons','Fusion warheads destroy the target and may also glass neighbouring tiles into radioactive wasteland.'],
 ['Fallout reclamation','Spend a great sum of gold and industry to restore radioactive wasteland so it can be built on again.'],
 ['Masonry','Stone walls give every city 2 extra defence.'],
 ['Market fairs','Each market town earns 2 extra gold.'],
 ['Cathedral schools','Each Earth city yields 1 extra science.'],
 ['Toll roads','Each Earth city earns 2 extra gold.'],
 ['Double-entry banking','Gain 1 gold per 3 population.'],
 ['Star forts','Angled bastions give every city 3 extra defence.'],
 ['Canals','Each port town earns 4 extra gold and 2 extra industry.'],
 ['Telegraph','Each Earth city yields 2 extra science.'],
 ['Mass production','Earth buildings and city buildings cost 10% less.'],
 ['Radar','Fleets gain 1 attack and 1 defence.'],
 ['Online commerce','Each Earth city earns 3 extra gold.'],
 ['Cyber defence','Raise the chance of catching spies by 15 percentage points on arrival and each income round.'],
 ['Vertical farms','Each Earth city supplies 4 extra food.'],
 ['Smart grids','Each powered city yields 2 extra science.'],
 ['Space foundries','Each colony on the Moon, Mars or the Asteroid Belt produces 6 extra local industry.'],
 ['Fusion reactors','Each Earth city yields 4 extra industry.']
];
// IDs are stable across save files. Each technology only unlocks its own entries.
const units=[
 {key:'recruit',name:'Army',qty:3,g:8,i:8,art:4},
 {key:'rover',name:'Lunar rovers',qty:3,g:22,i:24,store:'moon',era:6,range:3,atk:8,def:8},
 {key:'crawler',name:'Mars crawlers',qty:4,g:27,i:32,store:'mars',era:7,range:2,atk:10,def:11},
 {key:'hopper',name:'Belt hoppers',qty:3,g:26,i:30,store:'belt',era:7,range:4,atk:10,def:8},
 {key:'fleet',name:'Fleet',qty:4,g:15,i:14,tech:24,art:6,old:true,ship:true},
 {key:'sub',name:'Nuclear submarine',qty:3,g:42,i:48,tech:33,art:6,ship:true,nuclear:true}
];
// A nation keeps only a few warheads, launch silos and nuclear submarines.
const nuclear={warheads:3,silos:3,subs:2};
// Off Earth, mass driver satellites replace nuclear weapons. They are cheaper, and each world keeps its own magazine.
const drivers={ready:4,g:46,i:58};
const doctrines={
 23:'Army movement +1',25:'Army defence +1',27:'Army attack +1',28:'Army movement +1',
 14:'Army defence +1',30:'Army attack +1',31:'Air transport over mountains and water',
 4:'Fleet movement +1',6:'Fleet movement +1',19:'Fleet movement +2',11:'Nuclear deterrence project',
 36:'City defence +2',41:'City defence +3',45:'Fleet attack and defence +1'
};
const agents=[
 {key:'slaver',name:'Slaver',tech:2,g:22,i:8,art:12,desc:'Transfers 5 industry per round from a foreign city. Resistance costs you 4 gold per round. Ends with emancipation or the Modern era.'},
 {key:'company',name:'Corporation',tech:26,g:26,i:8,art:13,desc:'Earn 9 gold per round from a foreign branch. Its host gains 2 industry. Requires an active trade pact to open.'},
 // Spy operations share one portrait and the same rules for who can be targeted: never a trade partner,
 // and never a nation with Adaptive cities or a government immune to sabotage.
 {key:'radical',spy:true,name:'Spies · Sabotage',tech:29,g:35,i:12,art:14,desc:'Sabotage cuts the host’s industry by 8 per round.'},
 {key:'heist',spy:true,name:'Spies · Embezzle',tech:29,g:30,i:10,art:14,desc:'Move 7 gold per round from the host’s treasury to yours.'},
 {key:'theft',spy:true,name:'Spies · Steal technology',tech:29,g:45,i:14,art:14,desc:'At the next income round, copy one technology the host knows and you lack, from your era or earlier. The mission then ends.'},
 {key:'subvert',spy:true,name:'Spies · Open the gates',tech:29,g:30,i:10,art:14,desc:'The city loses its own defence bonus and its walls and city defences while the spies stay. Castles and terrain still count.'},
 {key:'unrest',spy:true,name:'Spies · Incite unrest',tech:29,g:32,i:10,art:14,desc:'The host has 1 order fewer each turn and loses 3 food per round. A nation always keeps at least 1 order.'},
 {key:'analyst',name:'Data envoy',tech:12,g:30,i:10,art:15,desc:'Gain 8 science per round from a partner city. Your partner gains 2 science. Requires a trade pact to start.'}
];
const obligation={platform:9,harbour:24,university:3,coal:6,oil:9,nuclear:32,grid:12,mill:21,hydro:9,silo:11,weaponsilo:33};
// Mountains open up in the Industrial era. Each mountain building needs this era (and any obligation tech).
const heights={deepmine:3,observatory:3,hydro:3,skiresort:4,silo:3};
const highland=p=>age(p)>=3;
const unlocked=(p,u)=>(u.tech===undefined||p.tech.includes(u.tech))&&(u.era===undefined||age(p)>=u.era);
const unit=k=>units.find(u=>u.key===k);
// Construction, city buildings and units cost 30% more per era reached, so prices keep pace with income.
// Wonders, lunar stages, claims and agents already have their own era-specific prices.
const inflation=p=>1+.3*age(p);
function inflate(p,a){
 const b=gov.effects(p),discount=unit(a.key)?b.recruit:(b.build||0)+(buildings[a.key]||interiors.some(x=>x.key===a.key)?10*has(p,44):0)+
  (sources.includes(a.key)||a.key==='hydro'?b.energy||0:0);
 const price=x=>Math.round(Math.round(x*inflation(p))*(100-(discount||0))/100);
 return {...a,g:price(a.g),i:price(a.i)}
}
const interior=a=>!!a&&(interiors.some(x=>x.key===a.key)||!!a.facility);
// Gold and industry sink: buy up to three extra orders each round. Industry costs twice the gold. Each costs more than the last and more in later eras.
function extraOrder(s,p){
 const n=p.boughtRound===s.round?p.bought:0;
 if(p.out||n>=3)return null;
 const c=20*(age(p)+1)*(n+1);
 return {key:'order',label:'Commission an extra order',g:c,i:2*c,desc:(3-n)+' of 3 left this round'};
}
// Industry sink: from the Industrial era, turn spare industry into science for the current project.
// 2 industry buys 1 science, once per round, up to the nation's own science income, so research at most doubles.
function industrialResearch(s,p,keep=0){
 if(p.out||age(p)<3||p.research===null||p.labRound===s.round)return null;
 const v=income(s,p);if(v.power<v.cities)return null;
 const sci=Math.min(v.science,Math.floor(Math.max(0,p.ind-keep)/2));
 if(sci<1)return null;
 return {key:'fund',label:'Industrial research',g:0,i:2*sci,science:sci,desc:'Turn '+2*sci+' industry into '+sci+' science for '+tech[p.research][0]};
}
function fundResearch(s,p,keep=0){
 const a=industrialResearch(s,p,keep);if(!a)return false;
 p.ind-=a.i;p.progress[p.research]=(p.progress[p.research]||0)+a.science;p.labRound=s.round;
 return true
}
function force(p,naval=false,world){
 const j=age(p);
 if(world&&world!=='earth')return {...units.find(u=>u.store===world),eraIndex:j};
 const u=unit(naval?'fleet':'recruit');
 const [art,old]=(naval?[[6,1],[6,1],[7,1],[8,1],[8,1],[11,0],[11,0],[11,0]]:
  [[4,0],[1,1],[2,1],[0,0],[4,1],[8,0],[9,0],[10,0]])[j];
 const base=j+1;
 return inflate(p,{...u,eraIndex:j,art,old:!!old,atk:base+(naval?has(p,45):has(p,27)+has(p,30)),def:base+(naval?has(p,45):has(p,25)+has(p,14)),
  range:naval?3+has(p,4)+has(p,6)+2*has(p,19):1+has(p,23)+has(p,28)+2*has(p,31)})
}
function power(s,t){
 const p=s.players[t.owner];return p?force(p,!!t.fleet,t.world):{atk:1,def:1}
}
const techEra=k=>syllabus.findIndex(row=>row.includes(k));
const fee=(k,pace=15)=>Math.ceil(costs[techEra(k)]*pace/15);
const countEra=(p,j)=>syllabus[j].filter(k=>p.tech.includes(k)).length;
const turnAges=new WeakMap();
function age(p){
 const current=turnAges.get(p);if(current!==undefined)return current;
 let j=0;
 while(j<7&&countEra(p,j)>=2&&(j<p.era||j===p.era&&p.early&&countEra(p,j)>=3))j++;
 return j
}
const governmentOptions=p=>gov.options(p,age(p));
function adopt(s,p,id){
 const option=governmentOptions(p).find(x=>x.id===id);
 if(!option||s.win)return false;
 p.governments=[...p.governments,id];
 p.left+=option.bonus.orders||0;
 note(s,p.name+' adopts '+option.name+' ('+gov.families[option.family].name+').');
 return true
}
function aiGovernment(s,p){
 while(!s.win){
  const options=governmentOptions(p);
  if(!options.length)break;
  adopt(s,p,gov.preference(s,p,options,income(s,p)))
 }
}
function modernize(s,p){
 const frontier={2:'The New World lies across the southern sea. Sail south to chart the coast.',3:'Both poles are accessible. Send a fleet to survey the ice.',6:'The lunar programme is open. Complete three stages to reach the Moon.',7:'Mars and the Asteroid Belt are open. Send an expedition from any launcher.'}[age(p)];
 if(frontier)note(s,frontier,p.id);
 const land=force(p),navy=force(p,true);
 note(s,p.name+' enters the '+ages[age(p)]+' era. Armies now have '+land.atk+' attack and '+land.def+' defence per strength. Fleets have '+navy.atk+' attack and defence.'+(age(p)%2===0&&age(p)<=6?' Gain 1 extra order each turn.':''),p.id)
}
function choices(p){return syllabus.slice(0,age(p)+1).reverse().flat().filter(k=>!p.tech.includes(k))}
function unlocks(k){
 return [...sources.filter(key=>obligation[key]===k).map(key=>resources[key].name+(key==='oil'?' on charted land and at sea':' on explored land')),...interiors.filter(a=>a.tech===k).map(a=>a.label),...(k===5?["All sight ranges +1"]:[]),...(k===33?['Mass driver satellite']:[]),...(doctrines[k]?[doctrines[k]]:[]), ...[...units,...agents,...wonders].filter(u=>u.tech===k).map(u=>u.name).concat(Object.keys(obligation).filter(b=>obligation[b]===k).map(b=>buildings[b][0]))];
}
// Rough ground shelters its defenders: woodland and jungle add a quarter to the defence of the troops
// holding them, and highlands, mountains and broken ground on other worlds add a half.
const cover=t=>({2:1.25,6:1.25,3:1.5,4:1.5,13:1.5,16:1.5,17:1.5})[t?.type]||1;
// Troops attacking down from highlands or mountains onto lower ground fight a fifth harder.
const highGround=(from,t)=>!!from&&from.type!==0&&cover(from)>=1.5&&cover(t)<1.5?1.2:1;
function defense(t,s){
 if(t.tribe)return t.guard;
 const o=s?.players[t.owner];
 let bonus=city(t)?(opened(t)?0:4+(o?2*has(o,36)+3*has(o,41):0)):t.type===4?3:[3,6,13,16,17].includes(t.type)?1:0;
 if(t.b==='castle')bonus+=castleDefence;
 if(!opened(t))for(const a of interiors)if(a.hold&&t.inside?.includes(a.key))bonus+=a.hold;
 return Math.round(t.troops*(s?power(s,t).def:1)*cover(t))+bonus
}
// Fortune of battle. Each side's strength on the day is 80% to 120% of its paper strength, most often
// close to 100%: the sum of two even rolls. The rolls come from the campaign seed and a battle counter,
// so every player of a network game, and a reloaded save, sees the same result.
const spread=.2;
function fortune(s){
 let h=Math.imul((s.seed|0)^0x5bd1e995,0x9E3779B1)+Math.imul(s.fights=(s.fights||0)+1,0x85EBCA6B);
 const draw=()=>{h=Math.imul(h^h>>>15,0x2C1B3C6D);h=Math.imul(h^h>>>12,0x297A2D39);return ((h^h>>>15)>>>0)/4294967296};
 return 1+spread*(draw()+draw()-1)
}
// Chance that an attack of the given strength beats a defence, with both sides rolling as above.
function odds(attack,defence){
 if(defence<=0)return 1;if(attack<=0)return 0;
 const n=24,f=k=>{const x=(k+.5)/n;return 1+spread*(x<.5?Math.sqrt(2*x)-1:1-Math.sqrt(2*(1-x)))};
 let won=0;for(let a=0;a<n;a++)for(let d=0;d<n;d++)won+=attack*f(a)>defence*f(d);
 return won/n/n
}
// The computer attacks only when it wins at least three times in four.
const favoured=(attack,defence)=>odds(attack,defence)>=.75;
const chance=(attack,defence)=>Math.round(100*odds(attack,defence))+'% to win';
function marchSize(p,t){return Math.min(t.troops,has(p,7)?8:5)}
function landRoutes(s,p,f,u=force(p,false,f.world)){
 const reach=new Set(),queue=[[f.i,0]],seen=new Set([f.i]);
 for(const [i,d] of queue)for(const dest of around(s,i)){
  if(!known(s,p,dest.i)||seen.has(dest.i))continue;
  seen.add(dest.i);
  const land=dest.type&&dest.type!==4;
  // Held mountains can be garrisoned or attacked from a bordering tile, never crossed.
  const peak=dest.type===4&&dest.owner>=0&&(d===0||has(p,31));
  // A hopper spends one hex of range crossing vacuum and must stop on rock.
  if((land||peak)&&!geo.vacuum(dest)&&!pact(s,p.id,dest.owner))reach.add(dest.i);
  if(d+1<u.range&&(!f.world&&has(p,31)||land&&!dest.tribe&&(dest.owner===-1||dest.owner===p.id)))queue.push([dest.i,d+1]);
 }
 return [...reach]
}
const spyNote=' Spies are caught 20% of the time on arrival and 10% each income round after, more against counter-intelligence or Cyber defence. Adaptive cities and governments immune to sabotage block spies. Trade partners are protected.';
// Chance that spies are caught: on arrival, or at each of the host's income rounds while in place.
// Counter-intelligence raises both for four income rounds.
const watching=(s,q)=>(q?.watch||0)>s.round;
// Cyber defence adds 15 points to both chances.
const capture=(s,q,arrival)=>(arrival?(watching(s,q)?.5:.2):(watching(s,q)?.35:.1))+(q&&has(q,47)?.15:0);
// Spy rolls use their own seeded counter, so network players and reloaded saves agree and battles are unaffected.
function spyRoll(s){
 let h=Math.imul((s.seed|0)^0x2f6b1c3d,0x9E3779B1)+Math.imul(s.spyRolls=(s.spyRolls||0)+1,0x85EBCA6B);
 h=Math.imul(h^h>>>15,0x2C1B3C6D);h=Math.imul(h^h>>>12,0x297A2D39);return ((h^h>>>15)>>>0)/4294967296
}
const counterIntel={key:'counterintel',label:'Counter-intelligence',g:30,i:12,desc:'For four income rounds, spies sent against you are caught 50% of the time on arrival and 35% each income round after, up from 20% and 10%.'};
function agentDescription(p,a){
 const desc=a.key==='radical'&&gov.effects(p).espionage?a.desc.replace('by 8','by '+(8+gov.effects(p).espionage)):a.desc;
 return a.spy?desc+spyNote:desc
}
// Technologies spies could take from q: ones q knows and p lacks, from p's era or earlier, oldest first.
function stealable(p,q){
 return q.tech.filter(k=>!p.tech.includes(k)&&techEra(k)<=age(p)).sort((a,b)=>techEra(a)-techEra(b)||a-b)
}
// Spies opening the gates strip a city of its own defence bonus and its walls.
const opened=t=>t.agent?.key==='subvert';
function eligible(s,p,t,a){
 if(!a||!t||t.world||!known(s,p,t.i)||!city(t)||t.owner<0||t.owner===p.id||t.agent||!unlocked(p,a))return false;
 const q=s.players[t.owner],partner=pact(s,p.id,q.id)>0;
 if(a.key==='slaver')return !partner&&p.era<4&&!has(p,8)&&!has(q,8);
 if(a.spy)return !partner&&!has(q,16)&&!gov.effects(q).immune&&(a.key!=='theft'||stealable(p,q).length>0);
 return partner
}
function mission(s,p,t){
 if(!t.agent)return null;
 const {key,by,until}=t.agent,a=agents.find(a=>a.key===key);
 if(!a||until<=s.round||s.players[by].out||by===t.owner)return null;
 // Judge the mission by its sender and host, never by the player whose income is being counted.
 const host=s.players[t.owner],sender=s.players[by];
 if(key==='slaver'&&(sender.era>=4||has(host,8)||has(sender,8))||a.spy&&(has(host,16)||gov.effects(host).immune))return null;
 return a
}
// Flat defence added on top of the tile's terrain. A garrison's own defence is counted separately.
const castleDefence=4;
const buildings={
 platform:['Oil platform',24,28,'Supplies one oil plant from an offshore field'],
 harbour:['Port town',10,7,'+3 gold · Launch fleets on adjacent water',11],farm:['Farm',5,3,'+5 food',8],mill:['Sawmill',6,4,'+4 industry',9],mine:['Mine',7,4,'+5 industry',10],
 market:['Market town',8,5,'+5 gold',11],university:['University town',12,12,'+5 science',14],
 castle:['Castle',18,16,'+'+castleDefence+' defence',0],
 coal:['Coal plant',14,14,'+3 power · 2 gold upkeep',10],
 oil:['Oil plant',22,24,'+5 power · 3 gold upkeep',9],
 nuclear:['Nuclear plant',48,54,'+9 power · 2 gold upkeep',13],
 grid:['Clean power',32,36,'+6 power · No upkeep',13],
 deepmine:['Deep mine',16,14,'+8 industry · Needs 1 power',10],observatory:['Observatory',16,16,'+6 science · Sight +2 · Needs 1 power',14],
 hydro:['Hydro dam',30,32,'+6 clean power · No upkeep',13],skiresort:['Ski resort',20,18,'+7 gold',11],
 silo:['Missile silo',95,125,'Nuclear deterrence: rivals pay 20 extra gold to attack you · Needs 4 power',10],
 weaponsilo:['Weapon silo',74,92,'Launches one nuclear weapon. Up to three per nation · Needs 4 power'],
 city:['City',18,16,'+2 gold, industry and science. Recruit here.',0]
};
const resources={
 coal:{name:'Coal',symbol:'C',color:'#dbdae0',power:3,cost:2,heat:2},
 oil:{name:'Oil',symbol:'O',color:'#ffb368',power:5,cost:3,heat:1},
 nuclear:{name:'Uranium',symbol:'U',color:'#d6ec73',power:9,cost:2,heat:0},
 grid:{name:'Wind corridor',symbol:'W',color:'#8deaff',power:6,cost:0,heat:0}
};
const sources=Object.keys(resources);
// Discovery depends on the viewer, never on the year or the owner of the land.
const discovered=(s,p,t)=>!!t?.resource&&has(p,obligation[t.resource])&&known(s,p,t.i);
function distribute(s){
 // Deposit locations are stable when importing an earlier save.
 let n=(s.seed||17)^0x6ac2d;
 const random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const sites=s.map.filter(t=>!t.world&&!t.region&&t.type&&t.type!==4&&!city(t));
 for(const t of sites)if(sources.includes(t.b))t.resource=t.b;
 function place(key,tiles){
  const pool=tiles.filter(t=>!t.resource);
  if(!pool.length)return;
  const t=pool[Math.floor(random()*pool.length)];t.resource=key;return t
 }
 for(const p of s.players){
  const home=around(s,p.capital).flatMap(t=>around(s,t.i)).filter(t=>sites.includes(t)&&t.owner===-1);
  place('coal',home);place('grid',home)
 }
 for(let i=0;i<s.players.length;i++)for(const key of ['grid','coal','oil',...(i===0?['nuclear']:[])]){
  const possible=sites.filter(t=>!t.resource&&(key==='grid'?coast(s,t):key==='oil'?t.i>=s.w*s.homeH*.55:t.type===3));
  const t=place(key,possible.length?possible:sites);
  if(t&&key!=='nuclear'&&key!=='oil'&&random()<.5)place(key,around(s,t.i).filter(u=>sites.includes(u)))
 }
 s.deposits=true
}
function offshore(s){
 let n=(s.seed||17)^0x7a144;
 const water=s.map.filter(t=>!t.region&&!t.world&&!t.type&&!t.resource);
 for(const band of [0,1,1]){
  const sites=water.filter(t=>!t.resource&&(t.i>=s.w*s.homeH*.73)===!!band);
  if(sites.length)sites[(n=Math.imul(n,1664525)+1013904223>>>0)%sites.length].resource='oil'
 }
 s.offshore=true
}
const controls=(p,t)=>t.type?t.owner===p.id&&!t.camp:t.platform===p.id;
function supply(s,p){
 const result=Object.fromEntries(sources.map(k=>[k,{sites:0,plants:0}]));
 for(const t of s.map){
  if(!controls(p,t))continue;
  if(discovered(s,p,t))result[t.resource].sites++;
  if(sources.includes(t.b))result[t.b].plants++
 }
 for(const v of Object.values(result))v.running=Math.min(v.plants,v.sites);
 return result
}
const interiors=[
 {key:'granary',label:'Granary',g:10,i:9,desc:'+4 food',food:4,pull:3},
 {key:'library',label:'Library',g:18,i:16,tech:22,desc:'+4 science',science:4},
 {key:'guild',label:'Guildhall',g:22,i:20,tech:0,desc:'+5 industry',ind:5},
 {key:'exchange',label:'Exchange',g:24,i:16,tech:4,desc:'+5 gold',gold:5},
 {key:'station',label:'Transit station',g:42,i:45,tech:7,desc:'+6 gold and +3 industry',gold:6,ind:3},
 {key:'hospital',label:'Hospital',g:30,i:26,tech:8,desc:'+6 food',food:6,pull:3},
 {key:'academy',label:'Academy',g:40,i:36,tech:10,desc:'+6 science',science:6},
 {key:'archive',label:'Archive',g:48,i:44,tech:12,desc:'+8 science',science:8},
 {key:'gardens',label:'Climate garden',g:44,i:32,tech:16,desc:'+4 food and +4 gold',food:4,gold:4,pull:2},
 {key:'spire',label:'Orbital spire',g:58,i:52,tech:20,desc:'+6 science and +4 industry',science:6,ind:4},
 {key:'walls',label:'City walls',g:14,i:12,hold:4},
 {key:'defences',label:'City defences',g:22,i:24,era:4,hold:6}
];
for(const a of interiors)if(a.hold)a.desc='+'+a.hold+' defence';
function cityOptions(p,t){
 return !t||!city(t)||t.owner!==p.id?[]:facilitiesFor(t).filter(a=>unlocked(p,a)&&!t.inside?.includes(a.key)).map(a=>t.world?{...a,store:t.world,facility:true}:inflate(p,a))
}
const project=[['Orbital shipyard',55,90,4],['Lunar power station',75,130,8],['Lunar landing systems',95,175,12]];
// Gold and research are national. Physical industry stays on the world
// where it was produced until a spaceship carries it to another launcher.
const stock=(p,world)=>!world||world==='earth'?p.ind:p.stock[world];
function deposit(p,world,n){
 if(!world||world==='earth')p.ind+=n;
 else p.stock[world]+=n
}
const colonyName=t=>({moon:'Lunar habitat',mars:'Martian dome',belt:'Asteroid outpost'})[t.world]||'City';
const facilities={
 moon:[
  {key:'greenhouse',label:'Hydroponic bays',g:26,i:28,food:8,desc:'+8 food'},
  {key:'lab',label:'Far-side array',g:38,i:36,science:14,desc:'+14 science'},
  {key:'foundry',label:'Vacuum foundry',g:28,i:30,ind:12,desc:'+12 lunar industry'}
 ],
 mars:[
  {key:'biosphere',label:'Biosphere',g:32,i:34,food:12,desc:'+12 food'},
  {key:'institute',label:'Astrobiology lab',g:44,i:40,science:18,desc:'+18 science'},
  {key:'refinery',label:'Iron refinery',g:36,i:36,ind:16,desc:'+16 Martian industry'}
 ],
 belt:[
  {key:'smelter',label:'Orbital smelter',g:32,i:32,ind:18,desc:'+18 Belt industry'},
  {key:'exchangeBelt',label:'Ore exchange',g:38,i:40,gold:14,desc:'+14 gold'},
  {key:'surveyLab',label:'Sample laboratory',g:40,i:38,science:16,desc:'+16 science'}
 ]
};
const improvements={
 11:['array','Solar array',18,22,0,6,0],12:['quarry','Basalt quarry',24,28,12,0,0],
 13:['telescope','Crater telescope',30,28,0,12,0],14:['iceworks','Ice works',20,24,0,0,10],
 15:['greenbelt','Pressurised farm',28,28,0,0,12],16:['pit','Iron mine',25,28,15,0,0],
 17:['stationMars','Rift observatory',32,36,0,16,0],18:['glacier','Glacier works',30,32,8,0,8],
 19:['rockMill','Rock crusher',20,22,10,0,0],20:['oreMine','Nickel-iron mine',28,30,22,0,0],
 21:['iceFarm','Ice garden',24,26,0,0,14],22:['carbonLab','Carbon laboratory',30,32,0,18,0]
};
for(const [key,label,g,i,ind,science,food] of Object.values(improvements)){
 const desc=[ind&&'+'+ind+' local industry',science&&'+'+science+' science',food&&'+'+food+' food'].filter(Boolean).join(' · ');
 buildings[key]=[label,g,i,desc]
}
const facilitiesFor=t=>t.world?facilities[t.world]:interiors;
const pad=t=>city(t)&&!!(t.world||t.launcher);
function portActions(s,p,t){
 if(!city(t)||age(p)<6)return [];
 if(!pad(t))return [{key:'launcher',label:'Build launcher',g:45,i:60,desc:'Launch and receive spaceships here'}];
 return [{key:'spaceship',label:'Build spaceship',g:32,i:46,store:t.world,desc:'Reusable · One flight per launcher per round'}]
}
function landingSite(s,t,p=s.players[s.active]){
 // The Expanse starts with every world claimed. An expedition can establish
 // a foothold on vacant rival territory, subject to the usual city spacing.
 if(s.scenario==='expanse'){
  if(t.b||t.troops||t.camp||t.fallout||t.owner===p.id||pact(s,p.id,t.owner))return false
 }else if(!t.world||t.owner!==-1)return false;
 return canSettle(t)&&!around(s,t.i).some(city)
}
function flightCost(origin,destination){
 const mars=origin==='mars'||destination==='mars',belt=origin==='belt'||destination==='belt';
 const rounds=belt?(mars?1:3):mars?2:1;
 return {rounds,g:20*rounds}
}
const settlementPrice=(p,cost)=>Math.ceil(cost*(100-(gov.effects(p).settlement||0))/100);
function flightsTo(s,p,from,t){
 if(!from||from.owner!==p.id||!pad(from)||!from.ships||from.launched===s.round||!known(s,p,from.i)||
    !known(s,p,t.i)||body(from)===body(t))return [];
 const colony=landingSite(s,t,p);
 if(!colony&&!(pad(t)&&t.owner===p.id))return [];
 if(colony&&s.flights.some(f=>f.key==='expedition'&&(f.to===t.i||adjacent(t.i,s).includes(f.to))))return [];
 const route={...flightCost(body(from),body(t)),store:from.world};
 if(s.round+route.rounds>turns(s.pace))return [];
 if(colony){
  const cost=settlementPrice(p,28);
  return [{...route,key:'expedition',label:'Found '+colonyName(t).toLowerCase(),crew:2,i:cost+32,freight:32,
   blocked:from.troops<2?'Station 2 strength at this launcher':null,desc:'2 strength · '+cost+' industry to settle and 32 delivered'}]
 }
 const crew=Math.min(5,from.troops);
 return [
  {...route,key:'transport',label:'Transfer units',crew,i:0,freight:0,blocked:crew?null:'Station units here first',desc:crew+' strength · Re-equipped on arrival'},
  {...route,key:'freight',label:'Ship industry',crew:0,i:80,freight:80,desc:'Deliver 80 industry to '+worldNames[body(t)]},
  {...route,key:'ferry',label:'Ferry spaceship',crew:0,i:0,freight:0,desc:'Move the ship without cargo'}
 ]
}
function dispatch(s,p,from,t,a){
 from.launched=s.round;from.ships--;from.troops-=a.crew;
 s.flights.push({by:p.id,from:from.i,to:t.i,due:s.round+a.rounds,key:a.key,crew:a.crew,freight:a.freight});
 note(s,p.name+' launches from '+from.name+' to '+(t.world==='belt'?'the ':'')+worldNames[body(t)]+'. Arrival in round '+(s.round+a.rounds)+'.',p.id)
}
function found(s,p,t,name){
 t.owner=p.id;t.b='city';t.pop=1;t.name=nameFree(s,name)?name.trim():nextCity(s,p,t);
 note(s,p.name+' founds '+t.name+(t.world==='belt'?' in the Asteroid Belt':t.world?' on '+worldNames[t.world]:'')+'.')
}
function arrivals(s){
 for(const f of s.flights){
  if(f.due>s.round)continue;
  const p=s.players[f.by],origin=s.map[f.from];
  if(p.out)continue;
  let t=s.map[f.to];
  if(s.scenario==='expanse'&&f.key==='expedition'&&!landingSite(s,t,p)){
   // In The Expanse the crew sets down on a free site beside the planned one before turning back.
   const spare=around(s,t.i).filter(u=>landingSite(s,u,p)&&!s.flights.some(g=>g!==f&&g.key==='expedition'&&g.due>s.round&&(g.to===u.i||adjacent(u.i,s).includes(g.to))));
   if(spare.length){
    t=spare.reduce((a,b)=>b.style>a.style?b:a);
    note(s,'Landing site taken. The crew sets down on the next free site.',p.id)
   }
  }
  if(f.key==='expedition'&&landingSite(s,t,p)){
   found(s,p,t);
   if(!t.world)t.launcher=true;
   if(s.lunarLandings&&t.world==='moon'&&s.lunarLandings[p.id]===null)s.lunarLandings[p.id]=s.round
  }
  else if(!pad(t)||t.owner!==p.id||f.key==='expedition'){
   t=origin.owner===p.id?origin:owned(s,p).find(pad)||s.map[p.capital];
   if(!pad(t))t.launcher=true;
   note(s,'Landing site lost. Ship diverted to '+t.name+'.',p.id)
  }
  t.ships=(t.ships||0)+1;t.troops+=f.crew;
  deposit(p,t.world,f.freight);
  note(s,'Spaceship arrived at '+t.name+' with '+f.crew+' strength and '+f.freight+' industry.',p.id)
 }
 s.flights=s.flights.filter(f=>f.due>s.round&&!s.players[f.by].out);
 // Resolve the entire round before announcing a winner, regardless of turn order.
 if(s.lunarLandings&&Math.min(...s.lunarLandings.filter(Boolean))===s.round){
  const leaders=s.players.filter(p=>s.lunarLandings[p.id]===s.round);
  note(s,'First lunar settlement · '+leaders.map(p=>p.name).join(' & '))
 }
}
function surfaceActions(s,p,t){
 const store=t.world;
 if(city(t)){
  const unit=force(p,false,store);
  return [...cityOptions(p,t),...portActions(s,p,t),{...unit,label:'Deploy '+unit.name.toLowerCase()+' +'+unit.qty,desc:unit.atk+' attack · '+unit.def+' defence · '+unit.range+' range'},...driverOffer(s,p,t)]
 }
 const [key]=improvements[t.type],actions=[];
 if(!t.b)actions.push(construction(p,key,t));
 if(canSettle(t)&&!around(s,t.i).some(city))actions.push(construction(p,'city',t));
 return actions
}
const has=(p,k)=>p.tech.includes(k);
const alive=p=>!p.out;
// Orders scale with nation size and era: +1 at 10 and 20 population, +1 at Renaissance, Modern and Resilience.
const popOrders=p=>Math.min(2,Math.floor((p.pop||0)/10));
const eraOrders=p=>Math.min(3,Math.floor(age(p)/2));
const orders=(p,s)=>3+popOrders(p)+eraOrders(p)+has(p,11)+has(p,17)+!!(s&&owns(s,p,4))+(gov.effects(p).orders||0);
const sizes={2:[15,11],3:[19,13],4:[23,17],5:[19,13]};
const around=(s,i)=>adjacent(i,s).map(j=>s.map[j]);
const owned=(s,p)=>s.map.filter(t=>t.owner===p.id);
const city=t=>t.b==='city';
const coast=(s,t)=>around(s,t.i).some(n=>!n.type);
function note(s,msg,who,battle){
 const entry={r:s.round,msg,who};
 if(battle?.defence)entry.battle=battle;
 s.news.unshift(entry);s.news.length=Math.min(s.news.length,160);
 s.log?.push(entry);
}
// Charts belong to nations. Once charted a hex stays visible, even after withdrawal.
function known(s,p,i){
 const t=s.map[i];
 return !!p.chart?.[i]&&!!t&&!t.hidden&&(!t.world||access(p,t.world))&&(!t.region||age(p)>=(t.region==='south'?2:3))
}
function explore(s,p){
 const era=age(p);
 geo.expand(s,era);
 if(!p.chart)p.chart=Array(s.map.length).fill(false);
 if(era>=5){
  const earth=s.w*s.h;
  if(!s.masked&&p.chart.slice(0,earth).includes(false))note(s,'Satellite coverage reveals all of Earth.',p.id);
  for(const t of s.map)if(!t.hidden&&geo.open(p,era,body(t)))p.chart[t.i]=true;
  return
 }
 const radius=has(p,5)?1:0;
 const queue=owned(s,p).map(t=>[t.i,(t.fleet||t.b==='observatory'?3:city(t)||t.troops?2:1)+radius]);
 const reached=[];
 for(const [i,r] of queue){
  const tile=s.map[i];
  if(reached[i]>=r||tile.hidden||tile.world||tile.region&&era<(tile.region==='south'?2:3))continue;
  reached[i]=r;p.chart[i]=true;
  if(r)for(const j of adjacent(i,s))queue.push([j,r-1])
 }
}
const wonders=[
 ['The Great Waterwheels',21,14,10,3,'The river turns huge timber wheels that lift water into stone channels, irrigating fields high above the banks.','+6 food each round and +3 food per farm.'],
 ['The Bridge of Guilds',39,22,18,4,'A street of shops spans the river between two toll gates. Barges unload cloth and spices at the steps below.','+6 gold per city and port town each round.'],
 ['The Navigators’ College',4,30,28,4,'Returning crews bring their logbooks to the chart room. Each voyage adds new soundings and currents to the next edition of the sea charts.','+50% science each round.'],
 ['The Great Divide Railway',7,44,40,5,'An iron viaduct carries freight trains across the gorge. Ore that once took a week to reach the mills now arrives before noon.','+50% industry each round.'],
 ['The Continental Air Terminal',45,56,50,5,'From the glass tower, controllers guide flights through low cloud. A morning courier can reach the farthest province by nightfall.','One additional order every turn.'],
 ['The Archive of Lives',12,70,60,5,'Families bring photographs, letters and recorded memories to the reading room. Archivists preserve a digital copy for future generations.','Each citizen earns 8 legacy instead of 4.'],
 ['The Delta Gates',16,82,75,6,'Steel gates keep storm tides out of the delta’s irrigation canals. Turbines draw power from the ebb tide.','Double food production and +16 power with an active clean site.'],
 ['The Orbital Power Station',20,90,85,4,'Vast solar arrays collect sunlight in orbit. A microwave transmitter sends the energy to a field of receiving antennas on Earth.','+200 legacy and +20 power with an active clean site.']
].map(([name,tech,g,i,steps,story,effect],k)=>({name,tech,era:k,g,i,steps,story,effect,key:'wonder:'+k}));
const owns=(s,p,k)=>s.wonders[k]===p.id;
// Each city hosts at most one wonder: the capital first, then the most populous free city.
function wonderSites(s,p){
 return owned(s,p).filter(t=>city(t)&&t.wonder===undefined)
  .sort((a,b)=>(b.i===p.capital)-(a.i===p.capital)||(b.pop||0)-(a.pop||0)||a.i-b.i)
}
// Scenario grants and older saves place each held wonder in a free city of its holder.
function placeWonders(s){
 for(const [k,id] of s.wonders.entries()){
  if(id===null||id===undefined||s.map.some(t=>t.wonder===k))continue;
  const host=wonderSites(s,s.players[id])[0];
  if(host)host.wonder=k
 }
}
function wonderAction(s,p,k){
 const w=wonders[k];
 if(!w||s.wonders[k]!==null||p.funded===s.round||p.out)return null;
 // Only the first stage needs research. Keep projects begun in older saves playable.
 // A new project also needs a free city for it and for every wonder already under way.
 if(!p.works[k]&&(!unlocked(p,w)||wonderSites(s,p).length<=Object.keys(p.works).length))return null;
 return w
}
function finishWonders(s){
 for(const [k,w] of wonders.entries()){
  if(s.wonders[k]!==null)continue;
  const priority=p=>(p.id-(s.round-1)%s.players.length+s.players.length)%s.players.length;
  const builders=s.players.filter(p=>alive(p)&&p.works[k]);
  // A finished wonder waits until its builder holds a city without one.
  const winner=builders.filter(p=>p.works[k].done>=w.steps&&wonderSites(s,p).length)
   .sort((a,b)=>a.works[k].start-b.works[k].start||priority(a)-priority(b))[0];
  if(!winner)continue;
  // A wonder rebuilt after its holder collapsed replaces the old site.
  for(const t of s.map)if(t.wonder===k)delete t.wonder;
  const host=wonderSites(s,winner)[0];
  host.wonder=k;
  s.wonders[k]=winner.id;
  s.wonderOrigins[k]={by:winner.id,r:s.round,at:host.i,city:host.name};
  note(s,winner.name+' completes '+w.name+' in '+host.name+'. '+w.effect);
  for(const p of builders){
   if(p!==winner){
    const g=Math.floor(p.works[k].done*w.g/2),i=Math.floor(p.works[k].done*w.i/2);
    p.gold+=g;p.ind+=i;
    note(s,w.name+' lost. Recovered '+g+' gold and '+i+' industry.',p.id)
   }
   delete p.works[k]
  }
 }
}
function create(players,seed=Math.floor(Math.random()*1e8),mapType=0,pace=15,level=1){
 let n=seed;const random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
 const [W,H]=sizes[players.length],mx=(W-1)/2,my=(H-1)/2,right=W-5,bottom=H-4;
 const s={version:2,pace,level,w:W,h:H,round:1,active:0,players:[],map:[],news:[],pacts:{},offers:[],seed,mapType};
 const starts=players.length===2?[[3,my],[W-4,my]]:players.length===3?[[4,my],[right,3],[right,bottom]]:[[4,3],[right,bottom],[right,3],[4,bottom]];
 if(players.length===5)starts.splice(0,5,[3,3],[15,3],[7,9],[3,9],[15,9]);
 if(mapType===2&&players.length===3)starts[0]=[3,my];
 const islands=[...starts,[mx,2],[mx,H-3],[mx,my],[3,my],[W-4,my]];
 for(let i=0;i<W*H;i++){
   const x=i%W,y=Math.floor(i/W),v=random(),edge=Math.min(x,W-1-x,y,H-1-y);
   let sea=!edge||edge===1&&random()<.46||random()<.045;
   if(mapType===0)sea=sea||x===mx||x===mx+1||((x===mx-1||x===mx+2)&&random()<.35);
   if(mapType===1){
    sea=!edge||!islands.some(([cx,cy],j)=>Math.hypot((x-cx)*.86,y-cy)<(j<players.length?1.8:1)+random()*.57);
    if(x===mx-2||x===mx+2||players.length>=4&&(y===my-2||y===my+2))sea=true
   }
   if(mapType===2)sea=sea||Math.hypot((x-mx)*.73,y-my)<my*.53+random()*.65;
   s.map.push({i,type:sea?0:v<.43?1:v<.70?2:v<.88?3:v<.96?4:5,owner:-1,b:'',troops:0,style:random()});
 }
 players.forEach((a,id)=>{
   const [x,y]=starts[id],capital=y*W+x;
   const p={...a,id,capital,gold:32,ind:20,pop:3,food:0,science:0,scholarship:0,studied:0,tech:[],era:0,research:null,progress:{},stage:0,left:3};
   s.players.push(p);
   const t=s.map[capital];Object.assign(t,{type:1,owner:id,b:'city',troops:3,name:p.cap,pop:p.pop});
   around(s,capital).forEach((u,k)=>Object.assign(u,{owner:id,type:[1,2,1,3,2,1][k]}));
   around(s,capital)[0].troops=2;
   note(s,p.name+' establishes its capital at '+p.cap+'.');
 });
 // Provide each island with a passable coast and a coastal route out of the capital.
 if(mapType===0||mapType===1){
  for(const p of s.players){
   const x=p.capital%W,step=x<=mx?1:-1;
   let i=p.capital+step;
   while(s.map[i].type){
    if(s.map[i].type===4)s.map[i].type=1;
    i+=step;
   }
  }
 }
 if(mapType===3){
  const reached=new Set([s.players[0].capital]);
  for(const i of reached)for(const u of around(s,i))if(u.type&&u.type!==4)reached.add(u.i);
  if(s.players.some(p=>!reached.has(p.capital)))return create(players,seed+1,mapType,pace);
 }
 return upgrade(s);
}
// A campaign can open in a later era. The calendar jumps to that era's date and each nation
// gets every earlier discovery, a larger treasury and a settled heartland of towns and works.
const eraStarts=[
 {gold:32,ind:20,ring:1,towns:0,pop:3},{gold:60,ind:45,ring:2,towns:1,pop:6},
 {gold:100,ind:80,ring:2,towns:2,pop:10},{gold:150,ind:130,ring:2,towns:2,pop:15},
 {gold:220,ind:200,ring:2,towns:3,pop:21},{gold:290,ind:240,ring:3,towns:3,pop:28,overseas:true},
 {gold:360,ind:280,ring:3,towns:4,pop:36,overseas:true}
];
// By the Digital era all land on Earth is divided. Each nation holds a port city on the New World
// coast nearest its capital, and borders spread from home and from those ports until every hex
// has an owner, overland first and then across the sea to islands and the poles.
function divideEarth(s){
 geo.expand(s,3);
 const land=t=>t.region==='south'&&t.type&&!t.world&&!t.hidden;
 const ports=[];
 for(const p of s.players){
  const steps=new Map([[p.capital,0]]);
  for(const [i,d] of steps)for(const k of adjacent(i,s))if(!steps.has(k)&&!s.map[k].world)steps.set(k,d+1);
  const site=s.map.filter(t=>land(t)&&canSettle(t)&&coast(s,t)&&t.owner===-1&&!around(s,t.i).some(u=>city(u)||u.owner>=0)&&steps.has(t.i))
   .sort((a,b)=>steps.get(a.i)-steps.get(b.i)||a.i-b.i)[0];
  if(!site)continue;
  Object.assign(site,{owner:p.id,b:'city',troops:3,name:nextCity(s,p,site)});
  delete site.tribe;delete site.guard;ports.push(site)
 }
 const earth=t=>t.type&&!t.world&&!t.hidden;
 const spread=(passable)=>{
  let front=s.map.filter(t=>earth(t)&&t.owner>=0).map(t=>[t,t.owner]);
  const reached=new Set(front.map(([t])=>t.i));
  while(front.length){
   const next=[];
   for(const [t,owner] of front)for(const u of around(s,t.i))if(!reached.has(u.i)&&passable(u)){
    reached.add(u.i);if(earth(u)&&u.owner===-1)u.owner=owner;next.push([u,owner])
   }
   front=next
  }
 };
 spread(earth);
 spread(t=>!t.world&&!t.hidden);
 // Independent tribes have long joined a nation. Their villages become market towns.
 for(const t of s.map)if(earth(t)){
  if(t.tribe){delete t.tribe;delete t.guard;if(!t.b)t.b='market'}
  if(t.type===5)t.type=1
 }
}
function startEra(s,j){
 j=Math.max(0,Math.min(eraStarts.length-1,j|0));
 if(!j)return s;
 const plan=eraStarts[j],work={1:'farm',2:'mill',3:'mine'};
 s.round=j*s.pace+1;s.startEra=j;
 // Claim outward ring by ring, taking turns so neighbours share the land between them.
 for(let r=1;r<plan.ring;r++)for(const p of s.players){
  for(const t of owned(s,p).filter(t=>!t.world))for(const u of around(s,t.i))if(u.owner===-1&&u.type&&u.type!==5&&!u.tribe&&!u.region&&!u.world)u.owner=p.id
 }
 // Towns and works stay in the heartland claimed above, even where a nation's borders reach further.
 const heart=new Set(s.map.filter(t=>t.owner>=0).map(t=>t.i));
 if(plan.overseas)divideEarth(s);
 for(const p of s.players){
  Object.assign(p,{tech:syllabus.slice(0,j).flat(),era:j,gold:plan.gold,ind:plan.ind});
  const capital=s.map[p.capital],cities=[capital,...owned(s,p).filter(t=>city(t)&&t!==capital)];
  for(let k=0;k<plan.towns;k++){
   const sites=owned(s,p).filter(t=>heart.has(t.i)&&canSettle(t)&&!t.b&&!city(t)&&!around(s,t.i).some(city))
    .sort((a,b)=>around(s,b.i).filter(u=>u.owner===p.id).length-around(s,a.i).filter(u=>u.owner===p.id).length||a.i-b.i);
   if(!sites.length)break;
   const t=sites[0];
   Object.assign(t,{b:'city',troops:2,name:nextCity(s,p,t)});cities.push(t)
  }
  // Spread the population, capital first, and put the open land to work.
  const extra=Math.floor(plan.pop/4);
  for(const t of cities)t.pop=1;
  capital.pop+=extra;
  for(let n=cities.length+extra;n<plan.pop;n++)cities[n%cities.length].pop++;
  p.pop=cities.reduce((n,t)=>n+t.pop,0);
  capital.troops=3+j;
  for(const t of owned(s,p))if(!t.b&&heart.has(t.i)&&work[t.type])t.b=work[t.type];
  p.left=orders(p,s)+(p.ai?levels[s.level??1].extra:0);
 }
 // Earlier explorers have charted the world, nearest land and sea first. Each later era starts with
 // more of Earth charted, every sea and coast by the Modern era and all of it from the Digital era.
 const share=[0,.25,.4,.55,.75][j];
 for(const p of s.players){
  explore(s,p);
  if(j>=5)continue;
  const earth=s.map.filter(t=>!t.world&&!t.hidden),seen=new Set(owned(s,p).filter(t=>!t.world).map(t=>t.i));
  if(j>=4)for(const t of earth)if(!t.type||around(s,t.i).some(u=>!u.type))p.chart[t.i]=true;
  let charted=earth.filter(t=>p.chart[t.i]).length;
  for(const i of seen){
   if(charted>=share*earth.length)break;
   if(!p.chart[i]){p.chart[i]=true;charted++}
   for(const k of adjacent(i,s))if(!s.map[k].hidden&&!s.map[k].world)seen.add(k)
  }
 }
 note(s,'The campaign opens in '+year(s.round,s.pace)+' AD, in the '+ages[j]+' era.');
 return s
}
// Older saves only recorded destroyed sites in the journal. Read the newest
// report per tile and leave ambiguous or missing entries as bare terrain.
function recoverRuins(s){
 const seen=new Set();
 for(const {strike} of s.news??[]){
  if(!Array.isArray(strike?.hits)||strike.driver)continue;
  for(const {i,owner,label} of strike.hits){
   const t=s.map[i];
   if(!t?.fallout||t.ruin||seen.has(i))continue;
   seen.add(i);
   const prefix=(owner<0?'Unclaimed':s.players[owner]?.name)+' · ';
   if(typeof label!=='string'||!label.startsWith(prefix))continue;
   const site=label.slice(prefix.length);
   const town=site.match(/^(.{1,48}) · city of \d+(?:, |$)/);
   if(!t.type){
    if(t.resource==='oil'&&site.endsWith('oil platform'))t.ruin={key:'platform'}
   }else if(town)t.ruin={key:'city',name:town[1]};
   else if(/^(Koru|Talai) defenders$/.test(site))t.ruin={key:'tribe',name:site.split(' ')[0]};
   else{
    const last=site.split(', ').at(-1);
    const key=Object.keys(buildings).find(k=>buildings[k][0]===last);
    if(key)t.ruin={key}
   }
  }
 }
}
function upgrade(s){
 if(s.version===2&&!s.w){s.w=19;s.h=13}
 if(s.version===1){
  s.version=2;s.w=19;s.h=13;s.pace=5;
  for(const p of s.players){p.progress={};p.research=null}
  for(const t of s.map)if(t.fleet)t.vessel='fleet'
 }
 s.homeH??=s.h;s.space??={};s.flights??=[];
 // Expanse saves from before pacts were removed lose any pact or offer still open.
 if(s.scenario==='expanse'){s.pacts={};s.offers=[]}
 // Games saved before difficulty levels play on Normal.
 s.level??=1;s.fights??=0;s.spyRolls??=0;
 // Keep fort sites in older saves and the recorded outcomes of their battles.
 for(const t of s.map)if(t.b==='trench')t.b='castle';
 for(const entry of s.news??[])if(entry.battle?.fort==='trench')entry.battle.fort='castle';
 if(!s.masked)recoverRuins(s);
 if(!s.deposits)distribute(s);
 if(!s.offshore&&!s.masked)offshore(s);
 // Reject malformed dimensions before attempting to generate extra rows on import.
 if(!Object.values(sizes).some(([w,h])=>s.w===w&&s.homeH===h))throw Error('Invalid map dimensions');
 if(!s.masked)geo.expand(s,Math.max(...s.players.map(age)));
 s.wonders??=Array(wonders.length).fill(null);
 s.wonderOrigins??=Array(wonders.length).fill(null);
 if(!s.masked)placeWonders(s);
 for(const p of s.players){
  p.works??={};
  p.wonderSeen??={};
  // Saves from before scholarship have no surplus science on record.
  p.scholarship??=0;p.studied??=0;
  p.governments??=[];
  p.arsenal??=[];
  if(!p.drivers||typeof p.drivers.moon!=='number')p.drivers={moon:0,mars:0,belt:0};
  p.stock??={};
  for(const world of spaceWorlds)p.stock[world]??=0;
  if(!s.masked)explore(s,p);
  const cities=s.map.filter(t=>t.owner===p.id&&city(t));
  for(const t of cities)if(!t.pop)t.pop=t.i===p.capital?Math.max(1,(p.pop||1)-(cities.length-1)):1
 }
 return s
}
function pair(a,b){return [a,b].sort().join('-')}
const pact=(s,a,b)=>Math.max(0,(s.pacts[pair(a,b)]||0)-s.round);
const renewablePower=p=>(has(p,15)?12:6)+(gov.effects(p).renew||0);
const upkeepCost=(p,n)=>n-Math.floor(n*(gov.effects(p).upkeep||0)/100);
// Power is shared in a fixed order. Each city takes 1, then each missile or weapon silo 4,
// then from the Modern era each university 1, then each deep mine 1, then each observatory 1.
// Buildings without power produce nothing. Lunar stages only check total capacity.
const powerNeeds={silo:4,weaponsilo:4,university:1,deepmine:1,observatory:1},powerOrder=['silo','weaponsilo','university','deepmine','observatory'];
const needsPower=(p,k)=>k in powerNeeds&&(k!=='university'||age(p)>=4);
function grid(s,p){
 const own=owned(s,p),sup=supply(s,p),renewable=renewablePower(p),{coal,oil,nuclear,grid:wind}=sup;
 const hydro=own.filter(t=>!t.world&&t.b==='hydro').length*renewable;
 const clean=hydro+wind.running*renewable+(wind.running?12*has(p,20)+16*owns(s,p,6)+20*owns(s,p,7):0);
 const power=clean+coal.running*3+oil.running*5+nuclear.running*9;
 const cities=own.filter(city).length,powered=Math.min(cities,power);
 let left=power-powered;
 const on=new Set(),demand={};
 for(const k of powerOrder){
  if(!needsPower(p,k))continue;
  const list=own.filter(t=>!t.world&&t.b===k);
  demand[k]={need:powerNeeds[k],total:list.length,running:0};
  for(const t of list)if(left>=powerNeeds[k]){left-=powerNeeds[k];on.add(t.i);demand[k].running++}
 }
 return {power,clean,hydro,cities,powered,spare:left,on,demand,supplyByType:sup}
}
const runs=(s,p,t,g)=>!needsPower(p,t.b)||(g||grid(s,p)).on.has(t.i);
// Deterrence from a missile silo needs that silo powered. Deterrence commissioned at the capital needs no silo.
function deterred(s,q){
 if(!q?.deterrence)return false;
 const silos=owned(s,q).filter(t=>t.b==='silo');
 if(!silos.length)return true;
 const g=grid(s,q);return silos.some(t=>g.on.has(t.i))
}
function income(s,p){
 const b=gov.effects(p),renewable=renewablePower(p),g=grid(s,p);
 const boost=(v,percent)=>v+Math.floor(Math.max(0,v)*(percent||0)/100);
 const production={moon:0,mars:0,belt:0};
 let gold=5+Math.floor(p.pop/2)+3*(p.trait===0)+4*has(p,2),ind=3+2*has(p,21)+Math.floor(p.pop/3)+2*(p.trait===2),
 science=2+2*has(p,22)+Math.floor(p.pop/3)+2*(p.trait===1)+4*has(p,3)+12*has(p,17),food=2+3*has(p,23)+4*(p.trait===3),
 hydro=0,cities=0,troops=0;
 for(const t of owned(s,p)){
  troops+=t.troops+(t.cargo||0);
  if(t.world){
   if(city(t)){
    cities++;gold+=5+(b.colonyGold||0);science+=8;production[t.world]+=8+6*has(p,50)+(b.colonyInd||0);food+=b.colonyFood||0;
    for(const a of facilitiesFor(t))if(t.inside?.includes(a.key)){
     production[t.world]+=a.ind||0;science+=a.science||0;food+=a.food||0;gold+=a.gold||0
    }
   }else if(t.b){
    const [, , , ,industry,research,harvest]=improvements[t.type];
    production[t.world]+=industry;science+=research;food+=harvest
   }
   continue
  }
  if(city(t)){cities++;gold+=2+4*(has(p,4)&&coast(s,t))+2*has(p,39)+3*has(p,46);ind+=2+3*has(p,6)+4*has(p,51);science+=2+has(p,38)+2*has(p,43);food+=4*has(p,8)+3*has(p,16)+4*has(p,48)}
  for(const a of interiors)if(t.inside?.includes(a.key)){
   food+=a.food||0;science+=a.science||0;ind+=a.ind||0;gold+=a.gold||0
  }
  if(t.b==='market')gold+=5+2*has(p,37);
  if(t.b==='harbour'){gold+=3+4*has(p,42);ind+=2*has(p,42)}
  if(t.b==='farm'){food+=5+2*has(p,1)+2*has(p,13);gold+=3*has(p,13)}
  if(t.b==='mill'||t.b==='mine')ind+=(t.b==='mine'?5:4)+has(p,0)+2*has(p,9);
  if(t.b==='university'&&runs(s,p,t,g))science+=5+4*has(p,12);
  if(t.b==='hydro')hydro+=renewable;
  if(t.b==='deepmine'&&runs(s,p,t,g))ind+=8+has(p,0)+2*has(p,9);
  if(t.b==='observatory'&&runs(s,p,t,g))science+=6;
  if(t.b==='skiresort')gold+=7;
 }
 const partners=s.players.filter(q=>!q.out&&pact(s,p.id,q.id));
 const trade=partners.reduce((sum,q)=>sum+gov.payment(p,q),0);
 let missionGold=0,missionIndustry=0,missionScience=0,missionFood=0;
 for(const t of s.map){
  if(!t.agent||!mission(s,p,t))continue;
  const {key,by}=t.agent;
  if(by===p.id){
   if(key==='company')missionGold+=9;
   if(key==='slaver'){missionIndustry+=5;missionGold-=4}
   if(key==='analyst')missionScience+=8;
   if(key==='heist')missionGold+=7
  }
  if(t.owner===p.id){
   if(key==='company')missionIndustry+=2;
   if(key==='slaver')missionIndustry-=5;
   if(key==='radical')missionIndustry-=8+(gov.effects(s.players[by]).espionage||0);
   if(key==='analyst')missionScience+=2;
   if(key==='heist')missionGold-=7;
   if(key==='unrest')missionFood-=3
  }
 }
 gold+=missionGold;ind=Math.max(0,ind+missionIndustry);science+=missionScience;food+=missionFood;
 if(owns(s,p,0))food+=6+3*owned(s,p).filter(t=>t.b==='farm').length;
 if(owns(s,p,1))gold+=6*(cities+owned(s,p).filter(t=>t.b==='harbour').length);
 const {supplyByType,clean,power,powered,spare,demand}=g;
 const {coal,oil,nuclear,grid:wind}=supplyByType;
 const cleanSites=hydro/renewable+wind.running;
 if(owns(s,p,6))food*=2;
 const fuel=sources.reduce((sum,k)=>sum+resources[k].cost*supplyByType[k].running,0);
 const powerInd=2*powered*has(p,6);
 ind+=powerInd;gold-=fuel;
 const losses=s.round>6*s.pace&&!has(p,16)?(clean+9*nuclear.running<8?4:0)+2*coal.running+oil.running:0;
 const heat=Math.floor(losses*(100-(b.heat||0))/100);
 ind+=Math.floor(p.pop/2)*has(p,14)+16*has(p,19);science+=Math.floor(p.pop/2)*has(p,10)+2*powered*has(p,49);gold+=Math.floor(p.pop/3)*has(p,40);
 if(owns(s,p,2))science+=Math.floor(science/2);
 if(owns(s,p,3))ind+=Math.floor(ind/2);
 // Government percentages add together. Flat pact and renewable bonuses
 // follow percentage changes, so the amounts shown in Nations stay exact.
 gold=boost(gold,b.gold)+trade+cleanSites*(b.cleanGold||0);
 ind=boost(ind,b.ind)+cleanSites*(b.cleanInd||0);
 science=boost(science,b.science)+partners.length*(b.pactScience||0)+cleanSites*(b.cleanScience||0);
 food=boost(food,b.food);
 // Base upkeep is 1 gold per 3 strength and, from Modern, 1 industry per strength.
 const upkeep=upkeepCost(p,Math.floor(troops/3)),armsIndustry=age(p)>=4?upkeepCost(p,troops):0;
 return {production,gold:gold-upkeep,ind:ind-armsIndustry,armsIndustry,food:Math.max(0,food-heat),science,power,clean,hydro,supplyByType,fuel,powered,powerInd,spare,demand,cities,troops,trade,heat,upkeep,missionGold,missionIndustry,missionScience,missionFood};
}
const growth=p=>7+2*p.pop;
// How packed a city looks. Population and city buildings each step the skyline up.
function cityDense(t){
 if(!t||!city(t))return 0;
 const people=t.pop||1,n=t.inside?.length||0;
 return (people>=5||n>=2?1:0)+(people>=11||n>=4?1:0);
}
// Each new person settles in the smallest city. Granaries, hospitals and climate gardens draw them in.
function growCity(s,p){
 const cities=owned(s,p).filter(city);
 if(!cities.length)return null;
 const pull=t=>interiors.reduce((n,a)=>n+(t.inside?.includes(a.key)?a.pull||0:0),0);
 let best=cities[0],score=Infinity,weight=-1;
 for(const t of cities){
  if(!t.pop)t.pop=t.i===p.capital?Math.max(1,(p.pop||1)-(cities.length-1)):1;
  const w=pull(t),n=t.pop-w;
  if(n<score||n===score&&w>weight){best=t;score=n;weight=w}
 }
 best.pop++;
 return best;
}
function score(s,p){
 if(p.out)return 0;
 if(s.masked&&p.id!==s.active)return p.legacy;
 const tiles=owned(s,p).filter(t=>!t.camp&&!t.fleet);
 return s.map.filter(t=>t.platform===p.id).length*4+tiles.length*2+tiles.reduce((n,t)=>n+(t.b?1:0)+(t.inside?.length||0),0)*4+p.pop*(owns(s,p,5)?8:4)+200*owns(s,p,7)+(p.tech.length+(p.scholarship||0))*10+p.stage*45+income(s,p).cities*12;
}
function ranking(s){return [...s.players].sort((a,b)=>score(s,b)-score(s,a)||b.science-a.science||b.gold-a.gold)}
function victory(s,p,why){s.win={id:p.id,why};note(s,p.name+' wins by '+why+'.')}
// Spies stealing technology act at their sender's next income round, then leave.
function stealTech(s,p){
 for(const t of s.map){
  if(t.agent?.by!==p.id||t.agent.key!=='theft'||!mission(s,p,t))continue;
  const q=s.players[t.owner],[k]=stealable(p,q);
  delete t.agent;
  if(k===undefined){note(s,p.name+'’s spies in '+t.name+' find nothing worth stealing.',p.id);continue}
  p.tech.push(k);delete p.progress[k];if(p.research===k)p.research=null;
  note(s,p.name+' steals '+tech[k][0]+' from '+q.name+'. '+(unlocks(k).length?'Unlocked '+unlocks(k).join(', ')+'.':tech[k][1]))
 }
}
// At p's income round, spies in its cities may be caught. Spies sent last round have just faced their arrival roll, since the round advances before income.
function sweep(s,p){
 for(const t of s.map){
  if(t.owner!==p.id||!t.agent||t.agent.until>=s.round+4||!agents.find(a=>a.key===t.agent.key)?.spy||!mission(s,p,t))continue;
  if(spyRoll(s)<capture(s,p,false)){
   note(s,p.name+' catches '+s.players[t.agent.by].name+'’s spies in '+t.name+'.');delete t.agent
  }
 }
}
// Each city of p where spies incite unrest costs p one order.
const unrest=(s,p)=>s.map.filter(t=>t.owner===p.id&&t.agent?.key==='unrest'&&mission(s,p,t)).length;
// A nation with every discovery of its era open to it researched keeps its science. It banks up to one
// next-era discovery, ready for the era date. The rest becomes scholarship: each discovery's worth of
// surplus at the current era's price earns 10 legacy, the same as a discovery. In Solar all of it does.
function scholarship(s,p,points){
 const j=age(p),bank=j<7?fee(syllabus[j+1][0],s.pace):0;
 p.science=Math.min(points,bank);
 p.studied=(p.studied||0)+points-p.science;
 const unit=fee(syllabus[j][0],s.pace),works=Math.floor(p.studied/unit);
 if(!works)return;
 p.studied-=works*unit;p.scholarship=(p.scholarship||0)+works;
 note(s,p.name+'’s scholars publish '+(works===1?'a treatise':works+' treatises')+' from surplus science. +'+10*works+' legacy.',p.id)
}
function collect(s,p){
 const before=age(p);
 p.era=Math.min(7,Math.floor((s.round-1)/s.pace));p.early=(s.round-1)%s.pace>=Math.ceil(s.pace*2/3);
 for(const t of s.map)if(t.agent&&!mission(s,p,t))delete t.agent;
 sweep(s,p);
 stealTech(s,p);
 const inc=income(s,p),edge=brain(s,p).edge||0;
 // Hard computer rivals collect a share more of each positive yield.
 if(edge)for(const k of ['gold','ind','science'])if(inc[k]>0)inc[k]+=Math.floor(inc[k]*edge);
 for(const world of spaceWorlds)deposit(p,world,inc.production[world]);
 p.gold=Math.max(0,p.gold+inc.gold);p.ind=Math.max(0,p.ind+inc.ind);p.food+=inc.food;
 while(p.food>=growth(p)){
  p.food-=growth(p);const had=popOrders(p),town=growCity(s,p);p.pop++;
  note(s,p.name+' grows to '+p.pop+' population.'+(town?' '+town.name+' now has '+town.pop+(town.pop===1?' person.':' people.'):'')+(popOrders(p)>had?' Gain 1 extra order each turn.':''),p.id)
 }
 const k=p.research;
 if(k!==null){
  const cost=fee(k,s.pace),points=(p.progress[k]||0)+p.science+inc.science;
  p.science=0;
  if(points>=cost){
   p.science=Math.min(points-cost,Math.floor(cost/2));delete p.progress[k];
   p.tech.push(k);p.research=null;
   note(s,p.name+' discovers '+tech[k][0]+'. '+(unlocks(k).length?'Unlocked '+unlocks(k).join(', ')+'.':tech[k][1]),p.id)
  }else p.progress[k]=points;
 }else if(!choices(p).length)scholarship(s,p,p.science+inc.science);
 if(age(p)>before)modernize(s,p);
 if(owned(s,p).some(t=>t.b==='silo'))p.deterrence=true;
 p.left=Math.max(Math.min(1,orders(p,s)),orders(p,s)+(brain(s,p).extra||0)-unrest(s,p));explore(s,p);
 const found=k!==null&&p.research===null&&sources.find(key=>obligation[key]===k);
 if(found){
  const seen=s.map.filter(t=>t.resource===found&&discovered(s,p,t));
  const held=seen.filter(t=>controls(p,t));
  note(s,resources[found].name+' survey complete. '+seen.length+(seen.length===1?' site charted, ':' sites charted, ')+held.length+' controlled. Open Energy resources to locate them.',p.id)
 }
}
function construction(p,key,t){
 if(t.world){
  if(key==='city'){
   const b=gov.effects(p);
   return {key,store:t.world,label:colonyName(t),g:settlementPrice(p,40),i:settlementPrice(p,t.world==='moon'&&has(p,18)?26:40),
    desc:'Launcher · +'+(8+(b.colonyInd||0))+' local industry · +8 science · +'+(5+(b.colonyGold||0))+' gold'+(b.colonyFood?' · +'+b.colonyFood+' food':'')}
  }
  const [label,g,i,desc]=buildings[key];
  return {key,label,g,i,desc,store:t.world}
 }
 const [label,g,i,baseDesc]=buildings[key];
 const desc=key==='grid'||key==='hydro'?'+'+renewablePower(p)+' clean power · No upkeep':baseDesc;
 if(sources.includes(t.b)&&sources.indexOf(key)>sources.indexOf(t.b)){
  return inflate(p,{key,label:'Upgrade to '+label,g:Math.ceil(g/2),i:Math.ceil(i/2),desc})
 }
 const discount=key==='city'&&has(p,5)?6:0;
 return inflate(p,{key,label,g:g-discount,i:i-discount,desc});
}
function lunar(p){
 let x=project[p.stage];if(!x)return null;
 return {key:'project',label:x[0],g:x[1],i:Math.ceil(x[2]*(has(p,18)?.65:1)),power:x[3],desc:'Stage '+(p.stage+1)+' of 3'};
}
function routes(s,f){
 const reach=new Set(),queue=[[f.i,0]];
 for(const [i,d] of queue){
  for(const u of around(s,i)){
   if(!known(s,s.players[f.owner],u.i)||u.i===f.i||reach.has(u.i)||u.type===4||pact(s,f.owner,u.owner))continue;
   if(u.type&&d>0)continue;
   if(!u.type&&u.owner===f.owner){if(u.fleet)reach.add(u.i);continue}
   reach.add(u.i);
   if(!u.type&&u.owner===-1&&d+1<force(s.players[f.owner],true).range)queue.push([u.i,d+1]);
  }
 }
 return [...reach];
}
function claimCost(s,p,t){
 if(t.tribe||geo.emptySpace(t)||!known(s,p,t.i)||!(t.owner===-1||t.owner===p.id&&t.camp)||!t.type)return 0;
 if(t.type===4)return highland(p)&&around(s,t.i).some(n=>n.type&&!n.camp&&n.owner===p.id)?12-3*has(p,5):0;
 if(t.camp&&t.owner===p.id&&t.troops)return has(p,5)?3:4;
 if(around(s,t.i).some(n=>n.type&&!n.camp&&n.owner===p.id))return 8-3*has(p,5);
 // Charter a coast only from one of your fleets on the water beside it.
 if(!t.world&&has(p,24)&&around(s,t.i).some(n=>!n.type&&n.fleet&&n.owner===p.id))return 28;
 return 0
}
function citySites(s,p,world='earth'){return owned(s,p).filter(t=>body(t)===world&&known(s,p,t.i)&&canSettle(t)&&!t.fallout&&!t.camp&&!city(t)&&!around(s,t.i).some(city))}
const launches=(t,s)=>!!t&&(t.b==='weaponsilo'&&!t.fallout&&(!s||t.owner<0||runs(s,s.players[t.owner],t))||t.vessel==='sub'&&t.fleet&&t.troops>0);
function uraniumRoom(s,p){return supply(s,p).nuclear.sites>(p.arsenal||[]).length}
function warheadActions(s,p,t){
 if(!has(p,33)||t.fallout||t.i!==p.capital&&t.b!=='weaponsilo')return [];
 const held=p.arsenal||[],room=held.length<nuclear.warheads,spare=uraniumRoom(s,p);
 const limit=room?spare?null:'Each warhead needs its own uranium deposit':nuclear.warheads+' warheads is the limit';
 const list=[inflate(p,{key:'warhead',label:'Assemble fission warhead',g:64,i:82,desc:'Destroys one tile. '+held.filter(k=>k==='fission').length+' fission held.'})];
 if(has(p,34))list.push(inflate(p,{key:'fusionhead',label:'Assemble thermonuclear warhead',g:88,i:114,desc:'May also glass neighbouring tiles. '+held.filter(k=>k==='thermo').length+' thermonuclear held.'}));
 if(limit)for(const a of list)a.blocked=limit;
 return list
}
function reclaimAction(p){
 return inflate(p,{key:'reclaim',label:'Reclaim wasteland',g:150,i:190,desc:'Restore this radioactive ground so it can be built on. Very costly.'})
}
function siloOffer(s,p,t){
 const a=construction(p,'weaponsilo',t);
 const n=owned(s,p).filter(u=>u.b==='weaponsilo').length;
 if(n>=nuclear.silos)a.blocked=nuclear.silos+' weapon silos is the limit';
 return a
}
// Even chance, stable for a given campaign, round and tile, so a blast does not reroll on reload.
function splashRoll(s,origin,n){
 let h=Math.imul((s.seed|0)+origin*13+n*17+s.round*29,0x9E3779B1);
 h=Math.imul(h^h>>>16,0x85EBCA6B);
 return ((h^h>>>13)>>>0)%2===0
}
function nuclearSplash(s,i){return around(s,i).filter(n=>!geo.gap(n)&&splashRoll(s,i,n.i)).map(n=>n.i)}
// Nuclear restraint for computer nations. A first strike is taboo. A nation launches only at a rival
// that has already used nuclear weapons, or as a last resort at an unarmed rival that has taken one
// of its Earth cities within the last era's worth of rounds. In The Expanse, an unarmed rival's colony
// on the Earth that this nation governs counts the same way. Each nation launches at most once in that time.
function nuclearCause(s,p,q){
 if(!q||q.out||q===p)return false;
 if(q.lastStrike!==undefined)return true;
 if((q.arsenal||[]).length)return false;
 if(s.scenario==='expanse'&&!s.map[p.capital]?.world&&s.map[q.capital]?.world&&s.map.some(t=>!t.world&&city(t)&&t.owner===q.id))return true;
 return s.news.some(e=>e.r>=s.round-s.pace&&e.battle?.city&&!e.battle.world&&e.battle.attacker.id===q.id&&e.battle.defender.id===p.id&&e.battle.attacker.after>0)
}
const nuclearReady=(s,p)=>p.lastStrike===undefined||s.round-p.lastStrike>=s.pace;
// A computer nation keeps one warhead as a deterrent, and arms further only once a rival has launched or out-arms it.
function armsRace(s,p){
 const held=(p.arsenal||[]).length;
 return !held||s.players.some(q=>q!==p&&!q.out&&(q.lastStrike!==undefined||(q.arsenal||[]).length>held))
}
function strikeTargets(s,p){
 return s.map.filter(t=>!t.world&&!t.hidden&&!geo.gap(t)&&known(s,p,t.i)&&t.owner!==p.id&&!(t.owner>=0&&pact(s,p.id,t.owner)))
}
function driverHeld(p,world){return p.drivers?.[world]||0}
function worldPhrase(world){return world==='belt'?'the Asteroid Belt':world==='moon'?'the Moon':worldNames[world]}
function driverOffer(s,p,t){
 if(!has(p,33)||!t.world||!city(t))return [];
 const n=driverHeld(p,t.world),where=worldPhrase(t.world);
 const a={key:'satellite',label:'Assemble mass driver satellite',g:drivers.g,i:drivers.i,store:t.world,
  desc:'Destroys one tile on '+where+'. Cheaper than a warhead, and leaves no fallout. '+n+' of '+drivers.ready+' in orbit.'};
 if(n>=drivers.ready)a.blocked=drivers.ready+' satellites is the limit for this world';
 return [a]
}
function driverTargets(s,p,world){
 if(!spaceWorlds.includes(world))return [];
 return s.map.filter(t=>t.world===world&&!t.hidden&&!geo.emptySpace(t)&&known(s,p,t.i)&&t.owner!==p.id&&!(t.owner>=0&&pact(s,p.id,t.owner)))
}
function actions(s,p,t,from,energySupply,reach){
 let list=[];
 if(!t||geo.emptySpace(t)||!known(s,p,t.i)||t.type===4&&!highland(p)&&!(t.owner>=0&&from))return list;
 if(from&&body(from)!==body(t))return flightsTo(s,p,from,t);
 if(from?.fleet&&from.owner===p.id){
   if(!(reach||routes(s,from)).includes(t.i)||pact(s,p.id,t.owner))return list;
   const enemy=t.owner>=0&&t.owner!==p.id,cargo=from.cargo||0;
   if(t.fleet&&t.owner===p.id){
    if(from.vessel==='sub'||t.vessel==='sub')return [];
    return [{key:'sail',label:'Merge fleets',g:0,i:0,desc:'Combine into one fleet of '+(from.troops+t.troops)+' strength'+(cargo+(t.cargo||0)?' carrying '+(cargo+(t.cargo||0))+' troops':'')}];
   }
   if(!t.type)return [{key:'sail',label:enemy?'Engage fleet':'Sail here',g:0,i:0,desc:enemy?(t.troops?from.troops*force(p,true).atk+' attack vs '+defense(t,s)+' defence · '+chance(from.troops*force(p,true).atk,defense(t,s)):'Defence '+defense(t,s)):'Move up to '+force(p,true).range+' sea tiles'+(cargo?' with '+cargo+' troops aboard':'')}];
   // Ships fight from the sea: they attack coastal cities and armies but never go ashore.
   const fee=enemy?4+(deterred(s,s.players[t.owner])&&!t.camp?20:0):0;
   if(enemy&&(city(t)||t.troops)){
    const attack=from.troops*force(p,true).atk,d=defense(t,s);
    list.push({key:'sail',label:city(t)?'Assault city':'Attack army',g:fee,i:0,desc:attack+' naval attack vs '+d+' defence · '+chance(attack,d)+' · '+(city(t)?'Capture'+(cargo?' and land up to '+cargo+' troops':' with no garrison'):'Destroy army')});
   }
   if(cargo){
    const attack=cargo*force(p).atk;
    list.push({key:'land',label:t.tribe?'Challenge '+t.tribe:enemy?'Land '+cargo+' to attack':'Land '+cargo+' troops',g:fee,i:0,desc:enemy||t.tribe?attack+' attack vs '+defense(t,s)+' defence · '+chance(attack,defense(t,s)):'The fleet stays at sea'});
   }
   return list;
 }
 if(!t.type){
   if(t.fallout){
    if(has(p,35)&&(t.owner===p.id&&t.fleet||around(s,t.i).some(n=>n.type&&n.owner===p.id&&!n.camp)))list.push(reclaimAction(p));
    return list
   }
   if(!from&&t.resource==='oil'&&discovered(s,p,t)){
    const near=around(s,t.i).some(n=>n.type&&n.owner===p.id&&!n.camp);
    const stationed=t.owner===p.id&&t.fleet;
    if(t.platform===undefined&&(stationed||t.owner===-1&&near))list.push(construction(p,'platform',t));
    if(t.platform!==undefined&&t.platform!==p.id&&stationed&&!pact(s,p.id,t.platform))
     list.push({key:'captureRig',label:'Capture platform',g:12,i:0,desc:'Take over the offshore oil field'})
   }
   if(from&&!from.fleet&&from.owner===p.id&&from.troops&&t.fleet&&t.owner===p.id&&around(s,from.i).includes(t)&&(t.cargo||0)<t.troops){
    const n=Math.min(from.troops,t.troops-(t.cargo||0));
    return [{key:'embark',label:'Embark '+n,g:0,i:0,desc:'Board the fleet · '+((t.cargo||0)+n)+' of '+t.troops+' places filled'}];
   }
   if(t.owner===-1&&around(s,t.i).some(u=>(city(u)||u.b==='harbour')&&u.owner===p.id&&(!from||u.i===from.i))){
    if(has(p,24)){const u=force(p,true);list.push({...u,label:'Build '+u.name,desc:u.qty+' crew · '+u.range+' sea tiles per order'})}
    if(has(p,33)){
     const u=inflate(p,unit('sub')),n=s.map.filter(tile=>tile.vessel==='sub'&&tile.owner===p.id).length;
     const a={...u,label:'Build '+u.name,desc:'Launches nuclear weapons · '+u.qty+' crew · '+n+' of '+nuclear.subs};
     if(n>=nuclear.subs)a.blocked=nuclear.subs+' nuclear submarines is the limit';
     list.push(a)
    }
   }
   return list;
 }
 if(from&&from.owner===p.id&&from.troops){
   const u=force(p,false,t.world);
   if(!(reach||landRoutes(s,p,from)).includes(t.i))return [];
   const count=marchSize(p,from),attack=count*u.atk,enemy=t.owner!==-1&&t.owner!==p.id;
   if(t.owner===p.id&&t.troops&&!t.fleet&&from.troops>count&&around(s,from.i).includes(t))
    list.push({key:'merge',label:'Merge whole army',g:0,i:0,desc:'Move all '+from.troops+' strength to the adjacent army · '+(from.troops+t.troops)+' total'});
   list.push({key:'move',label:t.tribe?'Challenge '+t.tribe:t.owner===p.id&&t.troops&&!t.fleet?'Merge '+count+' into army':enemy?'Attack with '+count:'March '+count+' here',g:enemy?4+(deterred(s,s.players[t.owner])&&!t.camp?20:0):0,i:0,desc:enemy||t.tribe?Math.round(attack*highGround(from,t))+' attack'+(highGround(from,t)>1?' from high ground':'')+' vs '+defense(t,s)+' defence · '+chance(attack*highGround(from,t),defense(t,s)):u.name+(t.owner===-1?' · Neutral ground':' · Reinforce')});
 }else if(claimCost(s,p,t)){
  list.push({key:'claim',label:t.world==='belt'?'Claim asteroid':claimCost(s,p,t)===28?'Charter coast':t.camp?'Claim occupied land':t.type===4?'Claim mountains':'Claim land',g:claimCost(s,p,t),i:0,desc:t.type===5?'Recover 12 gold and 6 science':t.type===4?'Mountain land for mines, observatories, dams, resorts and silos':'Extend your borders'});
 }else if(t.owner===p.id&&!t.camp){
  if(t.world)return surfaceActions(s,p,t);
  if(t.fallout)return has(p,35)?[reclaimAction(p)]:[];
  if(polar(t))return [];
  const heads=warheadActions(s,p,t);
  if(city(t)){
   list.push(...heads,...cityOptions(p,t),...portActions(s,p,t));
   if(age(p)>=4&&!watching(s,p)&&(t.i===p.capital||agents.find(a=>a.key===t.agent?.key)?.spy))list.push({...counterIntel});
   if(t.agent)list.push({key:'dismiss',label:t.agent.key==='slaver'?'Emancipate':agents.find(a=>a.key===t.agent.key)?.spy?'Expel spies':'Remove agent',g:0,i:0,desc:'Immediately end the foreign mission'});
   const u=force(p),stand=lastStand(s,p,u);
   list.push({...u,label:'Reinforce army +'+u.qty,desc:u.atk+' attack · '+u.def+' defence · '+u.range+' range',...(stand?{blocked:stand}:{})});
   if(t.i===p.capital&&has(p,11)&&!p.deterrence&&!owned(s,p).some(u=>u.b==='silo'))list.push({key:'deterrence',label:'Nuclear deterrence',g:95,i:125,desc:'Rivals pay 20 extra gold to attack your territory.'});
  }
  else if(t.type===4){
   for(const k of Object.keys(heights))
    if(t.b!==k&&age(p)>=heights[k]&&(!(k in obligation)||has(p,obligation[k]))&&!(k==='silo'&&(p.deterrence||owned(s,p).some(u=>u.b==='silo'))))list.push(construction(p,k,t));
   if(has(p,33)&&t.b!=='weaponsilo')list.push(siloOffer(s,p,t));
   list.push(...heads);
  }
  else {
   let opts=[null,'farm','mill','mine',null,null,'mill','mine','farm'][t.type];
   let keys=[opts,'market','city'];if(coast(s,t))keys.splice(1,0,'harbour');
   keys.push('university','castle',...sources);
   if(has(p,33))keys.push('weaponsilo');
   list.push(...heads);
   for(let k of keys)if(k&&(!(k in obligation)||has(p,obligation[k]))&&t.b!==k&&(k!=='city'||!around(s,t.i).some(city))){
    const a=k==='weaponsilo'?siloOffer(s,p,t):construction(p,k,t);
    if(sources.includes(k)){
     const v=(energySupply??=supply(s,p))[k];
     if(v.plants>=v.sites)a.blocked='Claim another '+resources[k].name.toLowerCase()+' site';
    }
    list.push(a)
   }
  }
 }else if(city(t)){
  const q=s.players[t.owner];
  for(const a of agents)if(eligible(s,p,t,a))list.push({...a,label:'Send '+a.name,desc:agentDescription(p,a)+(a.spy?' '+Math.round(capture(s,q,true)*100)+'% chance of capture on arrival here'+(watching(s,q)?' while '+q.name+' runs counter-intelligence':'')+'.':'')})
 }
 return list;
}
function affordable(s,p,a){return !!a&&!a.blocked&&p.left>0&&p.gold>=a.g&&stock(p,a.store)>=a.i&&(!a.power||(p.stageRound!==s.round&&age(p)>=6&&income(s,p).power>=a.power))}
// Resolve once, before either tile changes. Only the marching force (or landing party) fights.
// Each side rolls its fortune, the stronger on the day wins, and a tie goes to the defender. The loser's
// force is destroyed. The winner loses troops in proportion to the strength it overcame but always keeps
// at least one, so a battle never ends with both sides wiped out.
function engage(s,p,t,kind,count,u,from){
 const q=s.players[t.owner],hit=u.atk*highGround(from,t),hold=power(s,t).def*cover(t);
 const attack=count*hit*fortune(s),defence=defense(t,s)*fortune(s),won=attack>defence;
 return {
  kind,attack:Math.max(1,Math.round(attack)),defence:Math.max(1,Math.round(defence)),...(t.world?{world:t.world}:{}),city:city(t)?t.name:'',fort:t.b==='castle'?t.b:'',
  attacker:{id:p.id,era:u.eraIndex,before:count,after:won?Math.max(1,count-Math.floor(defence/hit)):0},
  defender:{id:q.id,era:age(q),before:t.troops,after:won?0:Math.max(Math.min(1,t.troops),t.troops-Math.floor(attack/hold))}
 }
}
function hitLabel(s,t){
 const who=t.owner>=0?s.players[t.owner].name:'Unclaimed';
 const parts=[];
 if(city(t))parts.push((t.name||'City')+' · city of '+(t.pop||1));
 else if(t.name)parts.push(t.name);
 if(t.troops)parts.push((t.fleet?t.vessel==='sub'?'nuclear submarine':'fleet':'army')+' of '+t.troops+(t.cargo?' · '+t.cargo+' troops aboard':''));
 if(t.b&&t.b!=='city'&&buildings[t.b])parts.push(buildings[t.b][0]);
 if(t.tribe)parts.push(t.tribe+' defenders');
 if(t.platform!==undefined)parts.push('oil platform');
 if(!parts.length)parts.push(t.type?'empty '+land[t.type].toLowerCase():'empty sea');
 const text=who+' · '+parts.join(', ');
 return text.length>100?text.slice(0,97)+'…':text
}
function glass(s,t,poison=true){
 const owner=t.owner,label=hitLabel(s,t),camp=!!t.camp;
 // Preserve a visual record independently of working buildings and ownership.
 if(poison&&!t.fallout){
  if(city(t))t.ruin={key:'city',name:t.name,era:owner>=0?age(s.players[owner]):undefined};
  else if(t.b)t.ruin={key:t.b};
  else if(t.tribe)t.ruin={key:'tribe',name:t.tribe};
  else if(t.platform!==undefined)t.ruin={key:'platform'};
  t.fallout=true
 }
 if(owner>=0&&city(t))s.players[owner].pop=Math.max(0,s.players[owner].pop-(t.pop||1));
 if(t.b==='silo'&&owner>=0)s.players[owner].deterrence=owned(s,s.players[owner]).some(u=>u!==t&&u.b==='silo');
 t.troops=0;t.fleet=false;t.b='';
 delete t.cargo;delete t.vessel;delete t.agent;delete t.tribe;delete t.guard;
 delete t.inside;delete t.pop;delete t.launcher;delete t.ships;delete t.camp;delete t.platform;delete t.name;delete t.moved;
 if(!t.type||camp)t.owner=-1;
 return {i:t.i,owner,label}
}
function collapse(s,q,by){
 q.out=true;q.pop=0;q.deterrence=false;
 s.wonders=s.wonders.map(id=>id===q.id?null:id);
 for(const u of s.map){
  if(u.owner===q.id){u.owner=-1;u.troops=0;u.fleet=false;delete u.camp;delete u.cargo;delete u.vessel;delete u.agent}
  if(u.platform===q.id)delete u.platform
 }
 note(s,q.name+' collapses. No city survives.');
 const left=s.players.filter(alive);
 if(left.length===1)victory(s,left[0],'conquest');
 else if(!left.length)victory(s,by,'conquest')
}
function settleCapitals(s,ids,by){
 for(const id of ids){
  const q=s.players[id];if(!q||q.out)continue;
  const cities=s.map.filter(t=>t.owner===id&&city(t));
  if(cities.length)q.pop=Math.max(cities.length,q.pop);
  if(city(s.map[q.capital]))continue;
  if(!cities.length)collapse(s,q,by);
  else{
   const next=cities.sort((a,b)=>(b.pop||0)-(a.pop||0)||a.i-b.i)[0];
   q.capital=next.i;q.cap=next.name;
   if(!owned(s,q).some(t=>t.b==='silo'))q.deterrence=false;
   note(s,q.name+' moves its capital to '+next.name+'.')
  }
 }
}
function detonate(s,p,thermo,t,from){
 const kind=thermo?'thermo':'fission';
 if(!t||!from||from.owner!==p.id||!launches(from,s)||p.left<1)return false;
 if(thermo&&!has(p,34)||!has(p,33))return false;
 const held=p.arsenal||[],at=held.indexOf(kind);
 if(at<0||!strikeTargets(s,p).some(u=>u.i===t.i))return false;
 p.left--;held.splice(at,1);p.arsenal=held;p.lastStrike=s.round;
 const tiles=[t,...(thermo?nuclearSplash(s,t.i):[]).map(i=>s.map[i])];
 const hits=[],harmed=new Set();
 for(const tile of tiles){
  if(tile.owner>=0)harmed.add(tile.owner);
  hits.push(glass(s,tile));
  p.chart[tile.i]=true
 }
 settleCapitals(s,harmed,p);
 const extra=hits.length-1;
 let msg=p.name+' detonates a '+(thermo?'thermonuclear':'nuclear')+' weapon. '+hits[0].label;
 if(extra===1)msg+=' A neighbouring tile is also glassed.';
 else if(extra>1)msg+=' '+extra+' neighbouring tiles are also glassed.';
 if(msg.length>240)msg=p.name+' detonates a '+(thermo?'thermonuclear':'nuclear')+' weapon. '+hits.length+' tiles are glassed.';
 const entry={r:s.round,msg,strike:{by:p.id,thermo:!!thermo,hits}};
 s.news.unshift(entry);s.news.length=Math.min(s.news.length,160);s.log?.push(entry);
 return true
}
function impact(s,p,t,from){
 const world=t?.world;
 if(!world||!from||from.owner!==p.id||!city(from)||from.world!==world||p.left<1||!has(p,33))return false;
 if(!driverHeld(p,world)||!driverTargets(s,p,world).some(u=>u.i===t.i))return false;
 p.left--;p.drivers[world]--;
 const hit=glass(s,t,false);
 p.chart[t.i]=true;
 if(hit.owner>=0)settleCapitals(s,[hit.owner],p);
 const entry={r:s.round,msg:p.name+' fires a mass driver satellite. '+hit.label+'.',strike:{by:p.id,thermo:false,driver:true,hits:[hit]}};
 s.news.unshift(entry);s.news.length=Math.min(s.news.length,160);s.log?.push(entry);
 return true
}
function play(s,p,key,i,source,cityName){
 if(s.win||p.out||p.id!==s.active||typeof key!=="string")return false;
 // Industrial research never uses an order.
 if(key==='fund')return fundResearch(s,p);
 if(key==='order'){
  // Buying an order never uses one, so it works with no orders left.
  const a=extraOrder(s,p);
  if(!a||p.gold<a.g||p.ind<a.i)return false;
  p.gold-=a.g;p.ind-=a.i;p.bought=(p.boughtRound===s.round?p.bought:0)+1;p.boughtRound=s.round;p.left++;
  return true
 }
 const t=s.map[i],f=s.map[source];
 if(key==='strike'||key==='fusion')return detonate(s,p,key==='fusion',t,f);
 if(key==='driver')return impact(s,p,t,f);
 const k=/^wonder:[0-7]$/.test(key)?+key.at(-1):-1;
 const a=k>=0?wonderAction(s,p,k):key==='project'?lunar(p):actions(s,p,t,f).find(o=>o.key===key);
 if(!affordable(s,p,a))return false;
 p.left--;p.gold-=a.g;deposit(p,a.store,-a.i);
 if(k>=0){
   const work=p.works[k]??={start:s.round,done:0};
   work.done++;p.funded=s.round;
   if(work.done===1)note(s,p.name+' begins '+a.name+'.')
 }else if(key==='project'){
   p.stage++;p.stageRound=s.round;note(s,p.name+' completes the '+a.label+'.');
   if(p.stage===3){
    const base=s.map[p.capital];
    base.launcher=true;base.ships=(base.ships||0)+1;
    explore(s,p);
    note(s,'The Moon is open. A launcher and spaceship are ready at '+base.name+'.',p.id)
   }
   
 }else if(a.rounds){dispatch(s,p,f,t,a)}
 else if(key==='platform'||key==='captureRig'){t.platform=p.id;note(s,p.name+' secures an offshore oil field.',p.id)}
 else if(key==='launcher'){t.launcher=true}
 else if(key==='spaceship'){t.ships=(t.ships||0)+1}
 else if(interior(a)){
   (t.inside??=[]).push(key);
   note(s,t.name+' completes its '+a.label+'. '+a.desc+(a.hold?' while the city stands.':' each round.'),p.id)
 }else if(key==='dismiss'){delete t.agent}
 else if(key==='counterintel'){p.watch=s.round+5;note(s,p.name+' starts a counter-intelligence campaign.',p.id)}
 else if(a.spy&&spyRoll(s)<capture(s,s.players[t.owner],true)){
  note(s,s.players[t.owner].name+' catches '+p.name+'’s spies entering '+t.name+'. The mission fails.')
 }else if(agents.some(x=>x.key===key)){
  t.agent={key,by:p.id,until:s.round+5};note(s,a.spy?p.name+' sends spies to '+t.name+'.':p.name+' sends a '+a.name+' to '+t.name+'.')
 }else if(a.ship){t.fleet=true;t.vessel=key;t.troops=a.qty;t.owner=p.id}
 else if(unit(key))t.troops+=a.qty;
 else if(key==='deterrence')p.deterrence=true;
 else if(key==='warhead'||key==='fusionhead'){
  (p.arsenal??=[]).push(key==='fusionhead'?'thermo':'fission');
  note(s,p.name+' assembles a '+(key==='fusionhead'?'thermonuclear':'fission')+' warhead. '+p.arsenal.length+' of '+nuclear.warheads+' held.',p.id)
 }else if(key==='satellite'){
  p.drivers[t.world]++;
  note(s,p.name+' places a mass driver satellite over '+worldPhrase(t.world)+'. '+p.drivers[t.world]+' of '+drivers.ready+' in orbit.',p.id)
 }else if(key==='reclaim'){delete t.fallout;delete t.ruin;note(s,p.name+' reclaims radioactive wasteland.',p.id)}
 else if(key==='merge'){
   t.troops+=f.troops;f.troops=0;
   if(f.camp){f.owner=-1;delete f.camp}
 }else if(key==='embark'){
   const n=Math.min(f.troops,t.troops-(t.cargo||0));
   f.troops-=n;t.cargo=(t.cargo||0)+n;
   if(f.camp&&!f.troops){f.owner=-1;delete f.camp}
 }else if(key==='sail'&&t.type){
   // A fleet attacks a coastal city or army from the sea and stays afloat if it wins.
   const q=s.players[t.owner],battle=engage(s,p,t,'coast',f.troops,force(p,true));
   f.troops=battle.attacker.after;
   if(!f.troops){
    t.troops=battle.defender.after;
    if(t.camp&&!t.troops){t.owner=-1;delete t.camp}
    f.owner=-1;f.fleet=false;delete f.cargo;
    note(s,q.name+' sinks a fleet of '+p.name+' attacking from the sea.',undefined,battle);
   }else{
    const garrison=Math.min(f.cargo||0,f.troops);delete f.cargo;
    if(city(t)){seize(s,p,t,q,battle);t.troops=garrison;t.owner=p.id;delete t.camp}
    else{
     t.troops=0;if(t.camp){t.owner=-1;delete t.camp}
     note(s,'A fleet of '+p.name+' destroys an army of '+q.name+'.',undefined,battle);
    }
   }
 }else if(key==='claim'||key==='move'||key==='sail'||key==='land'){
   if(key!=='claim'){
    const neutral=t.type&&(t.owner===-1||t.camp);
    // 'sail' moves a whole fleet with its cargo; 'land' sends only the troops aboard ashore.
    const water=key==='sail',u=force(p,water,t.world);
    let count=key==='land'?f.cargo:water?f.troops:marchSize(p,f);
    const cargo=water?f.cargo||0:0;
    if(key==='land')delete f.cargo;else f.troops-=count;
    if(water||f.camp&&!f.troops){f.owner=-1;f.fleet=false;delete f.camp;delete f.cargo}
    if(t.tribe){
     const attack=count*u.atk*fortune(s),guard=t.guard*fortune(s),won=attack>guard;
     note(s,won?p.name+' defeats the '+t.tribe+' defenders.':t.tribe+' defenders repel '+p.name+'.');
     if(!won){t.guard=Math.max(1,t.guard-Math.floor(attack));return true}
     count=Math.max(1,count-Math.floor(guard/u.atk));
     delete t.tribe;delete t.guard;
    }
    if(t.owner!==-1&&t.owner!==p.id){
     const q=s.players[t.owner],battle=engage(s,p,t,water?'sea':key==='land'?'landing':'land',count,u,key==='move'?f:null);
     count=battle.attacker.after;
     if(!count){
      t.troops=battle.defender.after;
      if(t.cargo>t.troops)t.cargo=t.troops;
      if((t.fleet||t.camp)&&!t.troops){t.fleet=false;t.owner=-1;delete t.camp;delete t.cargo}
      const msg=q.name+' repels an attack by '+p.name+'.';
      note(s,msg,undefined,battle);return true
     }
     seize(s,p,t,q,battle);
    }
    if(t.type){t.troops+=count;t.camp=!!neutral}
    else{
     const mine=t.fleet&&t.owner===p.id;
     t.cargo=Math.min((mine?t.cargo||0:0)+cargo,(mine?t.troops:0)+count);
     t.troops=(mine?t.troops:0)+count;t.fleet=true;t.moved=s.round;
     if(!t.cargo)delete t.cargo;
    }
   }
   t.owner=p.id;
   if(key==='claim')delete t.camp;
   if(t.type===5&&key==='claim'){t.type=1;p.gold+=12;p.science+=6;note(s,p.name+' finds 12 gold and 6 science in ancient ruins.',p.id)}
 }else{
   if(t.b==='silo'&&key!=='silo')p.deterrence=owned(s,p).some(u=>u!==t&&u.b==='silo');
   t.b=key;
   if(key==='silo'){p.deterrence=true;note(s,p.name+' completes a missile silo in the mountains.')}
   if(key==='weaponsilo')note(s,p.name+' completes a weapon silo.',p.id)
   if(city(t))found(s,p,t,cityName);
 }
 if(['move','merge','claim','sail','land','embark','fleet','city','recruit'].includes(key))explore(s,p);
 return true;
}
// Taking an enemy tile clears its defenders; taking a capital ends that nation.
function seize(s,p,t,q,battle){
 t.troops=0;delete t.agent;
 if(t.b==='silo'){q.deterrence=false;note(s,p.name+' seizes the missile silo of '+q.name+'.')}
 note(s,battle.kind==='sea'?p.name+' sinks a fleet of '+q.name+'.':p.name+' takes '+(t.name||'land')+' from '+q.name+'.',undefined,battle);
 if(q.capital===t.i){
  for(const u of s.map)if(u.platform===q.id)u.platform=p.id;
  q.out=true;
  for(const [k,id] of s.wonders.entries())if(id===q.id){
   // Scenario grants and older saves have no completion record.
   s.wonderOrigins[k]??={by:q.id,r:0};
   s.wonders[k]=p.id
  }
  owned(s,q).forEach(u=>u.owner=p.id);note(s,q.name+' surrenders to '+p.name+'.');
  if(s.players.filter(alive).length===1)victory(s,p,'conquest');
 }
}
// Tiles an army can reach this order: land within its range, plus adjacent fleets of its own with room aboard.
function armyTargets(s,p,f){
 return [...landRoutes(s,p,f),...around(s,f.i).filter(t=>t.fleet&&t.owner===p.id&&(t.cargo||0)<t.troops&&known(s,p,t.i)).map(t=>t.i)]
}
function treaty(s,a,b,mode){
 // The Expanse is a straight contest between two worlds. Neither side can sign a pact.
 if(s.scenario==='expanse')return;
 if(a===b||s.players[a].out||s.players[b].out||pact(s,a,b))return;
 const idx=s.offers.findIndex(o=>o[0]===b&&o[1]===a);
 if(mode==='offer'){
  if(s.offers.some(o=>pair(...o)===pair(a,b)))return;
  if(!s.players[b].ai){
   s.offers.push([a,b]);
   note(s,s.players[a].name+' proposes a five-round trade pact. Answer in Nations.',b);
   return
  }
 }else if(idx<0)return;
 else s.offers.splice(idx,1);
 if(mode==='reject'){(s.refused??={})[pair(a,b)]=s.round;return}
 s.pacts[pair(a,b)]=s.round+5;
 const left=s.players[a],right=s.players[b];
 left.gold+=gov.payment(left,right);right.gold+=gov.payment(right,left);
 note(s,s.players[a].name+' and '+s.players[b].name+' sign a five-round trade pact.');
}
// Shared ideologies take priority even across oceans. Other partners need a
// shared border and a score from 1 to 1.4 times the proposing nation's score.
// Other AI nations accept automatically. A person decides in the Nations
// panel. After a pact lapses, the AI waits three rounds before proposing
// again, which leaves room for conflict. A person who declines is not asked again for five rounds.
// A computer nation at twice a partner's strength (three times for a shared ideology) breaks the pact
// if one of its armies could take a bordering tile of that partner. A pact holds for its first two
// rounds. After a break, neither side may propose again for five rounds.
const military=(s,p)=>owned(s,p).reduce((n,t)=>n+t.troops+(t.cargo||0),0)*force(p).atk;
// A nation running away with the game: once armies may attack, the legacy leader holds at least 1.4 times
// the score of the next nation. A leader already marked stays marked until its lead falls 0.1 below that,
// so the coalition against it does not form and dissolve every other round. The self-play harness may
// try another threshold.
function runaway(s){
 if(s.round<=s.pace*2)return null;
 const [a,b]=s.players.filter(alive).map(q=>[q,score(s,q)]).sort((x,y)=>y[1]-x[1]),lead=s.selfplay?.lead??1.4;
 return b&&a[1]>=(a[0].id===s.united?lead-.1:lead)*Math.max(1,b[1])?a[0]:null
}
// The journal tells everyone when computer rivals unite against a runaway leader, and when they stop.
function unite(s){
 const q=runaway(s),id=q?q.id:null,was=s.united??null;
 if(id===was)return;
 const allies=r=>r.ai&&!r.out&&r!==q&&brain(s,r).rivalry;
 if(id!==null&&s.players.some(allies))note(s,'Rivals unite against '+q.name+', which leads in legacy. Computer nations refuse its pacts and aim their armies at its cities.');
 else if(was!==null&&id===null)note(s,'The coalition against '+s.players[was].name+' dissolves.');
 if(id===null)delete s.united;else s.united=id;
 s.log?.push({r:s.round,united:id});
}
// Against a runaway leader (foe), a computer nation proposes no pact, breaks an old pact once its army
// matches the leader's, and signs pacts with every other neighbour regardless of score.
function aiDiplomacy(s,p,foe=null){
 if(s.scenario==='expanse')return;
 if(s.round<=Math.ceil(s.pace*.6))return;
 const mine=score(s,p),own=owned(s,p);
 const key=q=>pair(p.id,q.id);
 if(s.round>s.pace*2){
  const army=military(s,p);
  const ratio=q=>q===foe?1:foe?Infinity:gov.aligned(p,q)?3:2;
  const victim=s.players.find(q=>!q.out&&q.id!==p.id&&pact(s,p.id,q.id)&&pact(s,p.id,q.id)<=3&&army>=ratio(q)*Math.max(1,military(s,q))&&p.gold>=4+(deterred(s,q)?20:0)
   &&own.some(f=>f.troops&&!f.fleet&&around(s,f.i).some(t=>t.owner===q.id&&t.type!==4&&favoured(marchSize(p,f)*force(p).atk,defense(t,s)))));
  if(victim){breakPact(s,p.id,victim.id);return}
 }
 const rivals=s.players.filter(q=>!q.out&&q.id!==p.id&&!pact(s,p.id,q.id)&&s.round>=(s.pacts[key(q)]||-3)+3&&s.round>=(s.refused?.[key(q)]||-5)+5
  &&q!==foe&&(gov.aligned(p,q)||own.some(t=>around(s,t.i).some(u=>u.owner===q.id))));
 const q=rivals.filter(q=>foe||gov.aligned(p,q)||score(s,q)>=mine&&score(s,q)<=mine*1.4)
  .sort((a,b)=>Number(gov.aligned(p,b))-Number(gov.aligned(p,a))||score(s,b)-score(s,a))[0];
 if(q)treaty(s,p.id,q.id,'offer');
}
function breakPact(s,a,b){
 if(!pact(s,a,b))return false;
 s.pacts[pair(a,b)]=s.round;
 (s.refused??={})[pair(a,b)]=s.round;
 note(s,s.players[a].name+' breaks its trade pact with '+s.players[b].name+'.');
 if(!s.players[b].ai)note(s,s.players[a].name+' has broken your trade pact. Its armies may now cross your border.',b);
 return true;
}
// The AI recruits only when the new troops' upkeep is affordable: gold income stays at +5 or more and,
// from the Modern era, industry income stays at +10 or more. A city with enemy troops next to it recruits anyway.
// Last stand. A nation down to one or two cities raises troops only while it can pay for them: after the
// new troops' upkeep, gold income must stay at 0 or more and, from the Modern era, industry income too.
// Returns the reason recruiting is blocked, or null.
function lastStand(s,p,u){
 let n=0;for(const t of s.map)if(t.owner===p.id&&city(t)&&++n>2)return null;
 const inc=income(s,p),gold=upkeepCost(p,Math.floor((inc.troops+u.qty)/3))-upkeepCost(p,Math.floor(inc.troops/3));
 const ind=age(p)>=4?upkeepCost(p,inc.troops+u.qty)-upkeepCost(p,inc.troops):0;
 if(inc.gold-gold<0)return 'With '+n+' cit'+(n>1?'ies':'y')+' left, gold income cannot pay for more troops';
 if(inc.ind-ind<0)return 'With '+n+' cit'+(n>1?'ies':'y')+' left, industry income cannot pay for more troops';
 return null
}
function affordsUpkeep(s,p,a,inc=income(s,p)){
 return inc.gold-Math.ceil(a.qty/3)>=5&&(age(p)<4||inc.ind-a.qty>=10)
}
// War planning. Distances to a goal over land an army could cross: its own and unclaimed land cost 1,
// enemy land costs 3 because it must be taken first. Mountains, pact partners and uncharted hexes block.
// Each world's map is separate, so a goal only reaches armies on that world.
function warPaths(s,p,goal){
 const dist=new Array(s.map.length).fill(Infinity),queue=[goal];dist[goal]=0;
 while(queue.length){
  const i=queue.shift();
  for(const u of around(s,i)){
   if(!u.type||u.type===4||!known(s,p,u.i)||u.owner>=0&&u.owner!==p.id&&pact(s,p.id,u.owner))continue;
   const d=dist[i]+(u.owner>=0&&u.owner!==p.id||u.tribe?3:1);
   if(d<dist[u.i]){dist[u.i]=d;queue.push(u.i)}
  }
 }
 return dist
}
// Plays out marches from the adjacent stacks against tile t, strongest first. A lost attack still kills
// defenders, so several marches can take a city that no single march could. The chain counts once its strikes
// together take the tile with at least the chance `sure`: three times in four for an attack. Returns how many orders
// the capture takes, or 0 if the orders, gold or troops at hand are not enough.
// A war of attrition in the last four eras. A nation with twice the army of a rival keeps marching on that
// rival's capital, or on any city of a rival down to its last four, even when it cannot take it this round.
// Each march must kill at least half its own number of defenders.
function wear(s,p,t,stacks,armies){
 if(s.round<=turns(s.pace)-4*s.pace||t.world)return false;
 const q=s.players[t.owner],u=force(p,false,t.world),d=power(s,t).def*cover(t),m=Math.max(...stacks.map(f=>marchSize(p,f)));
 if(Math.floor(m*u.atk/d)<Math.max(1,m/2))return false;
 if(t.i!==q.capital&&s.map.filter(c=>c.owner===q.id&&city(c)).length>4)return false;
 const mine=armies.reduce((n,f)=>n+f.troops,0)*u.atk,theirs=military(s,q);
 return mine>=2*theirs&&p.gold>=4*(4+(deterred(s,q)&&!t.camp?20:0))
}
function siege(s,p,t,stacks){
 return chain(s,p,t,stacks.map(f=>f.troops),t.troops,p.left,p.gold)
}
// A strike is an army's strength, which marches in groups of at most 5 (8 with the right discovery), or
// {n,atk} for a sea strike that goes in whole: a fleet's assault or the troops it lands. The strongest
// strike goes first.
function chain(s,p,t,sizes,held,orders,gold,sure=.75){
 const u=force(p,false,t.world),d=power(s,t).def*cover(t),bonus=defense(t,s)-Math.round(t.troops*d);
 const fee=4+(deterred(s,s.players[t.owner])&&!t.camp?20:0),cap=has(p,7)?8:5;
 const left=sizes.map(x=>typeof x==='number'?{n:x,atk:u.atk,cap}:{n:x.n,atk:x.atk,cap:Infinity}).sort((a,b)=>b.n*b.atk-a.n*a.atk);
 let miss=1;
 for(let k=1;k<=orders;k++){
  const x=left.find(x=>x.n>0);
  if(!x||gold<fee)return 0;
  const m=Math.min(x.n,x.cap),attack=m*x.atk;
  miss*=1-odds(attack,Math.round(held*d)+bonus);
  if(1-miss>=sure)return k;
  // Plan for the strike failing. A garrison that holds always keeps at least one strength.
  held=Math.max(Math.min(1,held),held-Math.floor(attack/d));x.n-=m;gold-=fee;
 }
 return 0
}
// City defence. For each of the nation's cities that an enemy army could reach within two marches next
// round, the smallest garrison that no single rival can take more than one time in four. Each rival's armies attack in turn with its
// gold, as a computer rival would besiege it. An army one march away uses all the rival's orders. An army
// two marches away must first march to the city, taking a hex on the way if need be, so the rival keeps
// about half its orders for attacks. A fleet near a coastal city can assault it with the whole fleet or
// land all its troops at once, but counts only if that one strike would take the city outright: computer
// rivals never strike from the sea to wear a city down, since a failed assault sinks the fleet. Rivals do
// not combine their forces.
function dangers(s,p){
 const threats=new Map(),sea=new Map();
 const naval=(j,q,x)=>{const l=sea.get(j)||[];l.push([q,x]);sea.set(j,l);if(!threats.has(j))threats.set(j,new Map())};
 const add=(j,q,n,far)=>{
  const by=threats.get(j)||new Map(),x=by.get(q)||{near:[],far:[]};
  x[far?'far':'near'].push(n);by.set(q,x);threats.set(j,by);
 };
 for(const f of s.map){
  if(!f.troops||f.owner<0||f.owner===p.id||pact(s,p.id,f.owner))continue;
  const q=s.players[f.owner];
  // Computer rivals hold back their armies until round pace*2. A person may attack at any time.
  if(q.ai&&s.round+1<=s.pace*2)continue;
  if(f.fleet){
   const strikes=[{n:f.troops,atk:force(q,true).atk},...(f.cargo?[{n:f.cargo,atk:force(q).atk}]:[])];
   const reach=routes(s,f),near=new Set();
   for(const j of reach){
    const t=s.map[j];if(t.owner===p.id&&city(t)){near.add(j);for(const x of strikes)naval(j,q,x)}
   }
   for(const j of reach){
    if(s.map[j].type)continue;
    for(const t of around(s,j))if(t.owner===p.id&&city(t)&&!near.has(t.i)){near.add(t.i);for(const x of strikes)naval(t.i,q,x)}
   }
   continue;
  }
  const first=landRoutes(s,q,f),near=new Set();
  for(const j of first){
   const t=s.map[j];if(t.owner===p.id&&city(t)){add(j,q,f.troops,false);near.add(j)}
  }
  const far=new Set();
  for(const j of first){
   const step=s.map[j];
   if(!step.type||step.type===4||city(step))continue;
   for(const k of landRoutes(s,q,{i:j,world:f.world})){
    const t=s.map[k];
    if(t.owner===p.id&&city(t)&&!near.has(k)&&!far.has(k)){far.add(k);add(k,q,f.troops,true)}
   }
  }
 }
 const need=new Map();
 for(const [j,by] of threats){
  const t=s.map[j];let most=0;
  for(const [q,{near,far}] of by){
   const n=orders(q,s),takes=(sizes,k)=>h=>sizes.length&&chain(s,q,t,sizes,h,k,q.gold,.25);
   const tests=[takes(near,n),takes([...near,...far],Math.floor(n/2))];
   let h=0;
   while(h<t.troops+24&&tests.some(x=>x(h)))h++;
   most=Math.max(most,h);
  }
  for(const [q,x] of sea.get(j)||[]){
   let h=0;
   while(h<t.troops+24&&chain(s,q,t,[x],h,1,q.gold,.25))h++;
   most=Math.max(most,h);
  }
  need.set(j,most);
 }
 return need
}
// Choose one enemy city per world to aim at: close to the nation's armies on that world, lightly held,
// and preferably a capital, whose fall knocks its nation out, or a city of the legacy leader. Against a runaway
// leader its cities come well ahead of any other nation's. The previous
// choice gets a small bonus so armies do not turn back and forth.
// On Earth, a coastal city that no army can reach over land becomes the sea target instead: the one
// nearest the nation's own coast. Fleets carry troops there and land them beside it.
const aims=new WeakMap();
function warTarget(s,p,stacks,world='earth',foe=null){
 const memory=aims.get(p)||{},last=memory[world],here=stacks.filter(f=>body(f)===world);
 const u=force(p,false,world),leader=ranking(s).find(q=>!q.out)?.id;
 // In the last four eras, wars aim to end nations: capitals draw armies, and so does a rival down to its last few cities.
 const late=s.round>turns(s.pace)-4*s.pace,cities=new Map();
 if(late)for(const t of s.map)if(t.owner>=0&&city(t))cities.set(t.owner,(cities.get(t.owner)||0)+1);
 const finish=t=>late?(t.i===s.players[t.owner].capital?8:0)+Math.max(0,4-(cities.get(t.owner)||0))*3:0;
 const value=t=>defense(t,s)/u.atk-(t.i===s.players[t.owner].capital?4:0)-finish(t)-(foe?(t.owner===foe.id?10:-6):t.owner===leader?5:0);
 let best=null,cost=Infinity,sea=null,far=Infinity;
 const ports=world==='earth'&&has(p,24)?owned(s,p).filter(t=>(city(t)||t.b==='harbour')&&coast(s,t)):[];
 if(!here.length&&!ports.length){delete memory[world];return null}
 for(const t of s.map){
  if(!city(t)||body(t)!==world||t.owner<0||t.owner===p.id||!known(s,p,t.i)||pact(s,p.id,t.owner))continue;
  const dist=here.length?warPaths(s,p,t.i):null,near=dist?Math.min(...here.map(f=>dist[f.i])):Infinity;
  if(near<Infinity){
   const c=near*3+value(t)-(t.i===last?4:0);
   if(c<cost){cost=c;best={tile:t,dist}}
  }else if(ports.length&&coast(s,t)){
   const c=Math.min(...ports.map(o=>Math.hypot(o.i%s.w-t.i%s.w,Math.floor(o.i/s.w)-Math.floor(t.i/s.w))))*2+value(t)-(t.i===memory.sea?4:0);
   if(c<far){far=c;sea=t}
  }
 }
 memory[world]=best?.tile.i;
 if(world==='earth')memory.sea=sea?.i;
 aims.set(p,memory);
 if(best&&sea)best.sea=sea;
 if(best)best.finish=finish(best.tile)>0;
 return best||(sea?{sea}:null)
}
// Sea distance from every charted water hex to the water beside a target, for fleets on their way.
function seaPaths(s,p,goal){
 const dist=new Array(s.map.length).fill(Infinity),queue=[];
 for(const g of [goal].flat())for(const u of around(s,g))if(!u.type&&known(s,p,u.i)&&dist[u.i]){dist[u.i]=0;queue.push(u.i)}
 for(let k=0;k<queue.length;k++){
  const i=queue[k];
  for(const u of around(s,i))if(!u.type&&known(s,p,u.i)&&dist[u.i]===Infinity){dist[u.i]=dist[i]+1;queue.push(u.i)}
 }
 return dist
}
function aiExpeditions(s,p,own,weigh){
 const expanse=s.scenario==='expanse';
 const destinations=expanse?Object.keys(worldNames):spaceWorlds;
 for(const world of destinations){
  // In The Expanse a rival world takes a second foothold, so one lost colony does not end the invasion.
  const held=own.filter(t=>body(t)===world&&city(t)).length,front=expanse&&frontier(s,p,world);
  if(!access(p,world)||held>=(front?2:1)||
     s.flights.some(f=>f.by===p.id&&body(s.map[f.to])===world))continue;
  const sites=s.map.filter(t=>body(t)===world&&landingSite(s,t,p));
  if(!sites.length)continue;
  const price=32+settlementPrice(p,28);
  // Use the short route if a Martian colony can spare a ship and crew.
  const relay=world==='belt'&&p.stock.mars>=price&&
   own.find(t=>t.world==='mars'&&pad(t)&&t.ships&&t.launched!==s.round&&t.troops>=4);
  // In The Expanse any launcher with a ship, a crew and the freight may go, the shortest flight first.
  const ready=expanse&&own.filter(t=>pad(t)&&body(t)!==world&&t.ships&&t.launched!==s.round&&t.troops>=4&&stock(p,t.world)>=price)
   .sort((a,b)=>flightCost(body(a),world).rounds-flightCost(body(b),world).rounds)[0];
  const base=relay||ready||s.map[p.capital];
  if(s.round+flightCost(body(base),world).rounds>turns(s.pace))continue;
  if(!pad(base)||!base.ships){weigh(portActions(s,p,base)[0],base,110);continue}
  if(base.troops<2){weigh(force(p,false,base.world),base,110);continue}
  if(base.launched===s.round)continue;
  // On a rival world, land two or three hexes from a rival city, where the colony can strike quickly,
  // and next to other free sites, so a crew can still set down if the planned site is taken.
  const reach=front?cityDistance(s,p,world):null;
  for(const t of sites){
   const richness=around(s,t.i).filter(u=>u.type===12||u.type===16||u.type===20).length;
   const spare=expanse?around(s,t.i).filter(u=>landingSite(s,u,p)).length:0;
   const close=reach?Math.max(0,6-reach[t.i]):0;
   // Prefer the shorter trip to Mars before sending another ship to the Belt. A second wave comes after other plans.
   weigh(flightsTo(s,p,base,t)[0],t,(world==='belt'?118:125)-(held?30:0)+richness+2*spare+2*close+t.style,base)
  }
 }
}
// The Expanse. A world is a front for a nation while rival cities there outnumber its own.
function frontier(s,p,world){
 let mine=0,theirs=0;
 for(const t of s.map)if(body(t)===world&&city(t)){
  if(t.owner===p.id)mine++;
  else if(t.owner>=0&&!pact(s,p.id,t.owner))theirs++
 }
 return theirs>mine
}
// Hexes from the nearest rival city on one world, ignoring terrain.
function cityDistance(s,p,world){
 const dist=new Array(s.map.length).fill(Infinity),queue=[];
 for(const t of s.map)if(body(t)===world&&city(t)&&t.owner>=0&&t.owner!==p.id){dist[t.i]=0;queue.push(t.i)}
 for(let k=0;k<queue.length;k++)for(const j of adjacent(queue[k],s))if(dist[j]===Infinity){dist[j]=dist[queue[k]]+1;queue.push(j)}
 return dist
}
// The Expanse. Ships carry spare troops from home launchers to colonies on a front world, then fly back
// empty for the next load. Home launchers recruit and build ships to keep the airlift going.
function aiAirlift(s,p,own,weigh,safe,endangered,sustain){
 if(s.scenario!=='expanse'||s.round<=s.pace*2)return;
 const pads=own.filter(pad),fronts=new Set(Object.keys(worldNames).filter(w=>frontier(s,p,w)));
 const targets=pads.filter(t=>fronts.has(body(t)));
 if(!targets.length)return;
 const late=(a,b)=>s.round+flightCost(body(a),body(b)).rounds>turns(s.pace);
 const keep=t=>Math.max(t.i===p.capital?6:3,safe(t));
 for(const from of pads){
  if(fronts.has(body(from))){
   // An empty ship at the front returns to the home launcher with the most troops to spare.
   if(!from.ships||from.launched===s.round)continue;
   const home=pads.filter(t=>!fronts.has(body(t))&&!t.ships&&t.troops-keep(t)>=3&&!late(from,t))
    .sort((a,b)=>b.troops-keep(b)-(a.troops-keep(a)))[0];
   const a=home&&flightsTo(s,p,from,home).find(a=>a.key==='ferry');
   if(a)weigh(a,home,40,from);
   continue
  }
  const open=targets.filter(t=>!late(from,t));
  if(!open.length)continue;
  if(!from.ships){weigh(portActions(s,p,from)[0],from,44);continue}
  // Fill the next load: five strength on top of the garrison.
  if(from.troops-5<keep(from)){
   const unit=force(p,false,from.world);
   if(sustain(unit))weigh(unit,from,50);
   continue
  }
  if(from.launched===s.round)continue;
  for(const t of open){
   const a=flightsTo(s,p,from,t).find(a=>a.key==='transport');
   // The colony in danger first, then the shorter flight.
   if(a)weigh(a,t,(endangered(t)?72:64)-2*flightCost(body(from),body(t)).rounds,from)
  }
 }
}
function aiTurn(s,p,cfg=brain(s,p)){
 // Discoveries only resolve between rounds. Avoid re-scanning the research tree per hex.
 for(const q of s.players)turnAges.set(q,age(q));
 try{planTurn(s,p,cfg)}finally{for(const q of s.players)turnAges.delete(q)}
}
function planTurn(s,p,cfg){
 aiGovernment(s,p);
 const W=s.w;
 const pref=p.trait===1?[22,24,25,0,3,4,7,27,9,10,11,12,14,17,30,18,20]:[24,23,25,0,3,4,6,27,9,11,28,14,12,15,30,18,19];
 if(p.research===null){
  const available=choices(p),tier=age(p);
  p.research=pref.find(k=>available.includes(k)&&techEra(k)===tier)??available[0]??null;
 }
 // A rival running away with the game becomes the common enemy, unless this nation is the leader.
 const foe=cfg.rivalry===false?null:runaway(s),common=foe===p?null:foe;
 aiDiplomacy(s,p,common);
 while(!s.win){
  // Once its own orders are spent, buy an extra one if it can keep a reserve of twice the price.
  if(!p.left){const a=extraOrder(s,p);if(!a||p.gold<2*a.g||p.ind<2*a.i||!play(s,p,'order'))break}
  let best=null,val=-1,inc=income(s,p),own=owned(s,p);
  // Plants come before the buildings that need them: idle powered buildings, or a shortage of spare power
  // once mountain buildings are available, make plants urgent while an unused resource site allows one.
  const unmet=Object.values(inc.demand).reduce((n,d)=>n+(d.total-d.running)*d.need,0);
  const canPlant=sources.some(k=>has(p,obligation[k])&&inc.supplyByType[k].sites>inc.supplyByType[k].plants);
  const wantPower=unmet>0||age(p)>=3&&inc.spare<4;
  const castles=own.filter(u=>u.b==='castle').length;
  const sustain=a=>affordsUpkeep(s,p,a,inc);
  // The army cap grows by 5 strength per era from the Modern era, while upkeep stays affordable.
  const troopCap=27+5*Math.max(0,age(p)-3);
  const threatened=t=>around(s,t.i).some(u=>u.owner>=0&&u.owner!==p.id&&u.troops&&!pact(s,p.id,u.owner));
  // A built-up nation may swap a building whose output it has to spare for one it lacks.
  const spare={farm:inc.food>=12,mill:inc.ind>=40,mine:inc.ind>=40,market:inc.gold>=40};
  // One foreign mission at a time, plus one more for every four cities.
  const missions=s.map.filter(u=>u.agent?.by===p.id).length<1+Math.floor(inc.cities/4);
  // Counter-intelligence pays when spies are already at work, or now and then when rivals can send them.
  const spied=own.some(u=>agents.find(a=>a.key===u.agent?.key)?.spy);
  const spyRivals=s.players.some(q=>!q.out&&q.id!==p.id&&has(q,29)&&!pact(s,p.id,q.id));
  // Spies pick the operation that suits the moment: open the gates of a city about to be attacked,
  // steal a technology the host has and we lack, rob a rich treasury, otherwise sabotage or stir unrest now and then.
  const spyValue=(a,t)=>{
   const q=s.players[t.owner],often=s.round%6===0;
   if(a.key==='subvert')return aimOn(t)?.tile===t?48:0;
   if(a.key==='theft')return often?30:8;
   if(a.key==='heist')return q.gold>=80?(often?27:6):0;
   if(a.key==='unrest')return often&&q.capital===t.i?25:2;
   return often?24:3
  };
  const weigh=(a,t,v,f)=>{if(v>val&&affordable(s,p,a)){val=v;best=[a.key,t?.i,f?.i]}};
  weigh(lunar(p),null,200);
  // From the round armies may attack, pick a war target on each world where the nation has armies,
  // and on Earth a sea target that fleets must carry troops to.
  const war=s.round>s.pace*2&&cfg.targeting!==false;
  // The safe garrison of each city an enemy could reach. A city below it is endangered and gets troops
  // first. No march may take a city below it.
  const hold=cfg.defence===false?new Map():dangers(s,p),safe=t=>hold.get(t.i)||0;
  const endangered=t=>safe(t)>t.troops,short=t=>safe(t)-t.troops,free=f=>f.troops-marchSize(p,f)>=safe(f);
  const armies=own.filter(f=>f.troops&&!f.fleet),stacks=armies.filter(f=>f.troops>=3&&free(f));
  // In The Expanse a small colony on Earth counts too, so it can become the staging point of an invasion.
  const expanse=s.scenario==='expanse';
  const aims=war?{earth:warTarget(s,p,expanse?armies:stacks,'earth',common)}:{};
  if(war)for(const w of spaceWorlds)if(access(p,w))aims[w]=warTarget(s,p,armies,w,common);
  const aimOn=t=>aims[body(t)]?.dist?aims[body(t)]:null;
  // Use the colony nearest the target as the staging point.
  for(const w of expanse?Object.keys(worldNames):spaceWorlds)if(aims[w]?.dist)aims[w].stage=own.filter(u=>city(u)&&u.world===w).reduce((a,u)=>aims[w].dist[u.i]<(a?aims[w].dist[a.i]:Infinity)?u:a,null);
  const target=aims.earth?.sea,sea=target&&seaPaths(s,p,target.i);
  const fleets=own.filter(u=>u.fleet);
  // Troops that can board for a sea invasion while their city keeps its garrison.
  const pickup=sea?own.filter(u=>u.type&&!u.fleet&&u.troops-(city(u)?(u.i===p.capital?6:3):0)>=2):[];
  const tier=age(p),overseas=tier>=2&&!own.some(t=>t.region==='south'&&city(t));
  if(war&&(p.arsenal||[]).length&&nuclearReady(s,p)){
   const launcher=own.find(t=>t.b==='weaponsilo'&&launches(t,s))||own.find(t=>t.vessel==='sub'&&t.fleet);
   const thermo=(p.arsenal||[]).includes('thermo');
   if(launcher&&(!thermo||has(p,34))&&((p.arsenal||[]).includes(thermo?'thermo':'fission'))){
    let aim=null,worth=-1;
    for(const t of strikeTargets(s,p)){
     if(!city(t)||!nuclearCause(s,p,s.players[t.owner]))continue;
     const spill=thermo&&around(s,t.i).some(n=>n.owner===p.id&&city(n));
     const score=(t.pop||1)+(t.i===s.players[t.owner].capital?8:0)+(s.players[t.owner].lastStrike!==undefined?10:0)+(common&&t.owner===common.id?6:0)-(spill?30:0);
     if(score>worth){worth=score;aim=t}
    }
    if(aim)weigh({key:thermo?'fusion':'strike',g:0,i:0},aim,94,launcher)
   }
  }
  if(war&&has(p,33))for(const w of spaceWorlds){
   if(!driverHeld(p,w))continue;
   const launcher=own.find(t=>city(t)&&t.world===w);
   if(!launcher)continue;
   let aim=null,worth=-1;
   for(const t of driverTargets(s,p,w)){
    if(!city(t)&&!t.troops)continue;
    const score=(city(t)?(t.pop||1)+8:0)+(t.troops||0)/4;
    if(score>worth){worth=score;aim=t}
   }
   if(aim)weigh({key:'driver',g:0,i:0},aim,96,launcher)
  }
  // Polar coast with a known resource can only be chartered from a fleet beside it,
  // so the empty fleet nearest such a coast sails there while the treasury can pay.
  const shelves=has(p,24)&&p.gold>=28?s.map.filter(t=>polar(t)&&t.type&&t.owner===-1&&!t.tribe&&discovered(s,p,t)&&coast(s,t)).map(t=>t.i):[];
  const polarSea=shelves.length?seaPaths(s,p,shelves):null;
  const idle=polarSea&&fleets.filter(f=>!f.cargo&&polarSea[f.i]<Infinity);
  const surveyor=idle?.length?idle.reduce((a,f)=>polarSea[f.i]<polarSea[a.i]?f:a):null;
  if(tier>=6)aiExpeditions(s,p,own,weigh);
  if(war)aiAirlift(s,p,own,weigh,safe,endangered,sustain);
  if(s.round>2&&inc.ind>=9&&inc.gold>=10)for(const [k,w] of wonders.entries()){
   // Stop funding a wonder that a rival will finish first: fewer stages left, or as few and started earlier.
   const mine=p.works[k],left=w.steps-(mine?.done||0);
   if(cfg.rivalry!==false&&s.players.some(q=>q!==p&&alive(q)&&q.works[k]&&(w.steps-q.works[k].done<left||w.steps-q.works[k].done===left&&q.works[k].start<(mine?.start??s.round))))continue;
   weigh(wonderAction(s,p,k),null,p.works[k]?72:28+k+(p.trait===k%4?5:0))
  }
  for(let t of s.map){
   if(!known(s,p,t.i))continue;
   const options=actions(s,p,t,undefined,inc.supplyByType);
   if(!options.length)continue;
   const exposed=around(s,t.i).some(u=>u.owner>=0&&u.owner!==p.id&&!pact(s,p.id,u.owner))||threatened(t);
   for(let a of options){
    if(t.world){
     if(a.key==='spaceship')continue;
     if(a.key==='satellite'){
      if(cfg.targeting!==false&&war&&driverTargets(s,p,t.world).some(u=>city(u)||u.troops))weigh(a,t,driverHeld(p,t.world)?30:62);
      continue
     }
     if(unit(a.key)){
      // A full march has to leave the safe garrison behind, or the army will never step off the colony.
      const garrison=Math.max(city(t)?(t.i===p.capital?6:3):0,safe(t));
      const aim=aimOn(t),march=has(p,7)?8:5;
      const need=aim?.stage===t?Math.min(24,march+garrison):Math.max(4,safe(t));
      if(t.troops<need&&endangered(t))weigh(a,t,60+Math.min(10,short(t)));
      else if(t.troops<need&&aim?.stage===t&&sustain(a))weigh(a,t,58);
      else if(t.troops<need&&sustain(a))weigh(a,t,need>4?46:32);
      continue
     }
     const priority=a.key==='city'?44:a.key==='claim'?18:a.ind?52:36;
     weigh(a,t,priority+t.style);continue
    }
    if(overseas&&t.region==='south'&&(a.key==='claim'||a.key==='city')&&canSettle(t))weigh(a,t,(a.key==='city'?62:42)+t.style);
    if(polar(t)&&a.key==='claim'&&discovered(s,p,t))weigh(a,t,35);
    if(agents.some(x=>x.key===a.key)){if(missions)weigh(a,t,spyValue(a,t));continue}
    if(a.key==='warhead'||a.key==='fusionhead'){if(cfg.targeting!==false&&armsRace(s,p))weigh(a,t,a.key==='fusionhead'?52:46);continue}
    if(a.key==='reclaim'){if(p.gold>a.g*2&&stock(p,a.store)>a.i*2)weigh(a,t,22);continue}
    if(unit(a.key)){if(a.ship){
      if(a.key==='sub'){if(cfg.targeting!==false&&own.filter(u=>u.vessel==='sub').length<nuclear.subs)weigh(a,t,40);continue}
      if(!fleets.length&&sustain(a))weigh(a,t,18+a.range);
      // A sea invasion needs transports: up to two fleets, built on water that leads to the target.
      else if(sea&&fleets.length<2&&sea[t.i]<Infinity&&sustain(a))weigh(a,t,30)
     // An endangered city recruits whatever the upkeep or army size, the capital first.
     }else if(endangered(t))weigh(a,t,60+(t.i===p.capital?12:0)+Math.min(10,short(t)));
     // An Expanse colony on a rival's Earth gathers a full march on top of its garrison.
     else if(expanse&&aimOn(t)?.stage===t&&frontier(s,p,'earth')&&t.troops<Math.min(24,(has(p,7)?8:5)+Math.max(3,safe(t)))&&sustain(a))weigh(a,t,58);
     else if(t.troops<(t.i===p.capital?9:6)&&inc.troops<troopCap&&(sustain(a)||threatened(t)))weigh(a,t,14+a.atk+a.def);continue}
    if(interior(a)){weigh(a,t,{granary:inc.food<7?48:12,library:27,guild:31,exchange:inc.gold<24?26:13,station:25,hospital:inc.food<14?34:11,academy:inc.science<costs[age(p)]*.45?30:12,archive:22,gardens:inc.food<12?24:13,spire:18,walls:endangered(t)?66:threatened(t)?58:(t.i===p.capital?24:10),defences:endangered(t)?62:threatened(t)?46:14}[a.key]||16);continue}
    if(sources.includes(a.key)){
     const upgrade=sources.includes(t.b)&&sources.indexOf(a.key)>sources.indexOf(t.b);
     if(upgrade||((!t.b||t.b==='market')&&(inc.power<Math.max(inc.cities+unmet,age(p)>=5?12:0)||wantPower)))weigh(a,t,({coal:26,oil:33,nuclear:45,grid:69})[a.key]+10*upgrade+(wantPower?30:0));
     continue
    }
    // A nation's single silo may replace another mountain building.
    // From the Industrial era, once land runs out, a new city may replace a building on a valid site.
    const swap=!!spare[t.b]&&['farm','mill','mine','market','university'].includes(a.key);
    if(t.b&&!city(t)&&!swap&&a.key!=='harbour'&&!(a.key==='silo'&&t.type===4&&t.b!=='hydro')&&!(a.key==='city'&&age(p)>=3))continue;
    let v=({platform:34,captureRig:36,dismiss:50,deterrence:38,counterintel:spied?30:spyRivals&&p.gold>150&&s.round%8===0?18:0,harbour:!own.some(u=>u.b==='harbour'||city(u)&&coast(s,u))?34:0,claim:t.type===5?90:discovered(s,p,t)&&!inc.supplyByType[t.resource].sites?31:t.type===4?24:12,farm:inc.food<7?60:5,mine:inc.ind<14?58:18,mill:inc.ind<11?50:14,
     market:inc.gold<(s.round>=17?28:16)||p.ind>4*p.gold+200?39:10,city:inc.cities<3?35:12,university:inc.science<costs[age(p)]*.46&&p.tech.length<tech.length?47:8,
     recruit:t.troops<6&&inc.troops<21?16:0,
     deepmine:inc.ind<24?44:17,observatory:inc.science<costs[age(p)]*.5?40:12,skiresort:inc.gold<60?38:20,
     hydro:inc.power<Math.max(inc.cities+unmet,8)||wantPower?62:14,silo:46,
     weaponsilo:cfg.targeting===false?0:own.filter(u=>u.b==='weaponsilo').length?16:50,
     castle:exposed?Math.max(0,32-16*castles):0})[a.key];
    // A building the grid cannot power waits for a plant. Without a site for one it is worth little.
    if(v>0&&needsPower(p,a.key)&&inc.spare<powerNeeds[a.key])v=canPlant?0:Math.floor(v/3);
    // Spread mountain buildings across types instead of repeating the first good one.
    if(a.key in heights)v-=11*own.filter(u=>u.b===a.key).length;
    // A swap only beats other plans when the new building meets a real shortage.
    if(swap)v-=30;
    if(v>0)weigh(a,t,v+t.style);
   }
  }
  // Judge sieges against bordering enemy cities on every map.
  if(war)for(const t of s.map){
   if(!city(t)||t.owner<0||t.owner===p.id||pact(s,p.id,t.owner)||!known(s,p,t.i))continue;
   const stacks=armies.filter(f=>free(f)&&around(s,f.i).includes(t)&&landRoutes(s,p,f).includes(t.i));
   if(!stacks.length)continue;
   if(!siege(s,p,t,stacks)){
    if(wear(s,p,t,stacks,armies)){
     const f=stacks.reduce((a,b)=>marchSize(p,b)>marchSize(p,a)?b:a),a=actions(s,p,t,f).find(a=>a.key==='move');
     if(a)weigh(a,t,64,f)
    }
    continue
   }
   // Open with the stack that marches the most troops. A capital's fall ends its nation.
   const f=stacks.reduce((a,b)=>marchSize(p,b)>marchSize(p,a)?b:a);
   const a=actions(s,p,t,f).find(a=>a.key==='move');
   if(a)weigh(a,t,t.i===s.players[t.owner].capital?80:72+(aims[body(t)]?.tile===t?3:0),f);
  }
  if(s.round>Math.ceil(s.pace*.6))for(let f of own.filter(t=>t.troops)){
    if(f.fleet){
     const cargo=f.cargo||0,war=s.round>s.pace*2;
     const reach=routes(s,f);
     for(const j of reach){
      const t=s.map[j];if(t.owner===p.id)continue;
      for(const a of actions(s,p,t,f,undefined,reach)){
       if(a.key==='sail'&&t.type){
        // Assault a coastal city or destroy a coastal army that the fleet can beat.
        if(war&&favoured(f.troops*force(p,true).atk,defense(t,s)))weigh(a,t,city(t)?70+cargo:30,f);
       }else if(a.key==='land'){
        // Land troops on unclaimed shore away from home, or attack where they can win.
        // Beside the sea target, put the invasion force ashore as a beachhead for a siege.
        const beach=target&&cargo>=2&&around(s,target.i).includes(t);
        if(t.owner===-1){if(beach)weigh(a,t,50,f);else if(!around(s,j).some(u=>u.owner===p.id&&u.type))weigh(a,t,36,f)}
        else if(war&&favoured(cargo*force(p).atk,defense(t,s)))weigh(a,t,city(t)?75:beach?52:34,f);
       }else if(a.key==='sail'){
        if(t.owner>=0&&(!favoured(f.troops*force(p,true).atk,defense(t,s))||!war))continue;
        // A loaded transport heads for the sea target. An empty one waits beside troops to board.
        if(target&&cargo>=2&&sea[j]<sea[f.i]){if(t.owner>=0||f.moved!==s.round)weigh(a,t,34+Math.min(10,3*(sea[f.i]-sea[j])),f);continue}
        if(target&&!cargo){
         // An empty transport waits beside spare troops, or sails to the nearest of them.
         if(pickup.some(u=>around(s,f.i).includes(u)))continue;
         const gap=i=>Math.min(Infinity,...pickup.map(u=>Math.hypot(i%W-u.i%W,Math.floor(i/W)-Math.floor(u.i/W))));
         if(pickup.length&&f.moved!==s.round&&t.owner<0&&gap(j)<gap(f.i)){weigh(a,t,around(s,j).some(u=>pickup.includes(u))?32:28,f);continue}
        }
        const dist=Math.min(...s.players.filter(q=>!q.out&&q.id!==p.id&&known(s,p,q.capital)).map(q=>Math.hypot(j%W-q.capital%W,Math.floor(j/W)-Math.floor(q.capital/W))),around(s,j).some(u=>!known(s,p,u.i))?4:12);
        if(f===surveyor&&polarSea[f.i]>0&&t.owner<0&&f.moved!==s.round&&polarSea[j]<polarSea[f.i]){weigh(a,t,polarSea[j]?31+Math.min(6,polarSea[f.i]-polarSea[j]):37,f);continue}
        if(t.owner>=0||f.moved!==s.round){
         const south=overseas&&t.region!=='northPole'&&Math.floor(j/W)>Math.floor(f.i/W)&&Math.floor(j/W)<s.homeH+5;
         weigh(a,t,south?33+j/W*.1:25-dist*.4,f)
        }
       }
      }
     }
     continue;
    }
    const reach=landRoutes(s,p,f);
    // Reinforce an endangered city, the capital first. An army away from cities moves whole when it is
    // next to the city. A city sends troops only while it keeps its own garrison and safe garrison.
    if(hold.size&&free(f)){
     const keep=city(f)?(f.i===p.capital?6:3):0;
     for(const j of reach){
      const c=s.map[j];
      if(!endangered(c)||f.troops-marchSize(p,f)<keep)continue;
      const merge=!city(f)&&c.troops&&around(s,f.i).includes(c)&&actions(s,p,c,f).find(a=>a.key==='merge');
      const a=merge||actions(s,p,c,f,undefined,reach).find(a=>a.key==='move');
      if(a)weigh(a,c,56+(c.i===p.capital?10:0)+Math.min(8,short(c)),f);
     }
    }
    // Troops stay where a march would leave the hex below its safe garrison.
    if(!free(f))continue;
    for(let t of around(s,f.i)){
     // A spare army boards an adjacent fleet with room, unless an enemy is next to it.
     if(t.fleet&&t.owner===p.id){
      const a=actions(s,p,t,f).find(a=>a.key==='embark');
      if(!a||threatened(f))continue;
      // Board for a sea invasion while leaving the garrison behind: 6 in the capital, 3 in other cities.
      const left=f.troops-Math.min(f.troops,t.troops-(t.cargo||0)),keep=city(f)?(f.i===p.capital?6:3):0;
      if(sea&&sea[t.i]<Infinity&&f.troops>=2&&left>=keep)weigh(a,t,40,f);
      else if(f.troops>=3&&(!city(f)||f.troops>5))weigh(a,t,20,f);
      continue;
     }
     let a=actions(s,p,t,f,undefined,reach).find(a=>a.key==='move');
     if(!a)continue;
     if(t.owner===p.id){
      if(city(f)&&f.troops>5&&s.round>s.pace*2&&!t.troops&&around(s,t.i).some(u=>u.owner>=0&&u.owner!==p.id&&!pact(s,p.id,u.owner)))weigh(a,t,22,f);
      continue;
     }
     if(t.owner>=0&&s.round>s.pace*2&&favoured(marchSize(p,f)*force(p,false,t.world).atk*highGround(f,t),defense(t,s)))weigh(a,t,city(t)?75:32,f);
     else if(t.owner===-1&&f.troops>=3&&(!city(f)||f.troops>5))weigh(a,t,15+t.style,f);
    }
    // March spare troops toward the war target. A city keeps a garrison: 6 in the capital, 3 elsewhere,
    // and a hex with enemy troops beside it keeps its army. Troops away from cities move as a whole army.
    const aim=aimOn(f);
    if(aim&&f.troops>=2&&aim.dist[f.i]>1&&aim.dist[f.i]<Infinity&&!threatened(f)){
     const keep=city(f)?(f.i===p.capital?6:3):0;
     if(f.troops-marchSize(p,f)<keep)continue;
     for(const j of landRoutes(s,p,f)){
      const t=s.map[j],gain=aim.dist[f.i]-aim.dist[j];
      if(gain<=0||t.owner>=0&&t.owner!==p.id||t.type===4||t.tribe)continue;
      const merge=!city(f)&&t.troops&&t.owner===p.id&&around(s,f.i).includes(t)&&actions(s,p,t,f).find(a=>a.key==='merge');
      const a=merge||actions(s,p,t,f,undefined,[j]).find(a=>a.key==='move');
      // Off Earth, closing on an enemy colony comes ahead of mills and colony industry.
      // Late wars that can end a nation march ahead of most building.
      if(a)weigh(a,t,Math.min(36,18+4*gain)+(f.world?36:0)+(aim.dist[j]===1?4:0)+(aim.finish?24:0),f);
     }
    }
  }
  if(tier>=6&&p.stage<3&&p.stageRound!==s.round&&inc.power>=lunar(p).power&&val<75)break;
  if(!best||!play(s,p,...best))break;
 }
 // Put leftover industry into research, keeping a reserve for later eras' prices.
 if(!s.win)fundResearch(s,p,60*(age(p)+1));
}
function next(s){
 if(s.win)return;
 do{
  if(++s.active===s.players.length){
   s.active=0;finishWonders(s);
   if(s.round===turns(s.pace)){victory(s,ranking(s)[0],'legacy');return}
   s.round++;arrivals(s);if(s.round===1+6*s.pace)note(s,'Heat costs 4 food below 8 nuclear or clean power, plus 2 per coal plant and 1 per oil plant. Adaptive cities prevent losses.');
   s.players.filter(alive).forEach(p=>collect(s,p));
   for(const q of s.players)if(q.ai&&!q.out)aiGovernment(s,q);
   unite(s);
  }
  const p=s.players[s.active];
  if(!p.out&&!p.ai)return;
  if(!p.out)aiTurn(s,p);
  if(!s.win&&!s.selfplay&&!s.players.some(q=>!q.ai&&!q.out))victory(s,ranking(s)[0],'human elimination');
 }while(!s.win)
}
return {collect,stealable,unrest,capture,watching,spyRoll,cover,highGround,odds,favoured,fortune,startEra,eraStarts,lastStand,grid,powerNeeds,needsPower,deterred,agentDescription,gov,governmentOptions,adopt,renewablePower,settlementPrice,cultureNames,controls,facilitiesFor,colonyName,portActions,pad,landingSite,flightCost,flightsTo,stock,improvements,culture,body,access,layout,canSettle,polar,worldNames,discovered,resources,sources,supply,industrialResearch,fundResearch,scholarship,armyTargets,affordsUpkeep,construction,breakPact,inflation,inflate,interior,extraOrder,heights,interiors,cityOptions,cityDense,known,explore,wonders,wonderAction,wonderSites,placeWonders,owns,W,H,claimCost,citySites,sizes,upgrade,limit,force,unit,units,unlocked,agents,mission,eligible,landRoutes,syllabus,unlocks,obligation,dates,techEra,fee,countEra,paces,turns,mapTypes,rename,nameFree,nextCity,routes,nations,traits,colors,ages,costs,tech,land,buildings,project,age,orders,year,adjacent,around,owned,city,coast,choices,create,pact,income,growth,score,ranking,actions,affordable,play,treaty,next,aiTurn,lunar,defense,marchSize,levels,runaway,dangers,nuclear,drivers,launches,strikeTargets,driverTargets,nuclearSplash};
})();
if(typeof module!=='undefined')module.exports=Game;
