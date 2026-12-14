'use strict';
// A save stores just the four decisions, in era order. Everything else, including
// diplomatic alignment, follows from that path. A change of family keeps old bonuses.
const Governments=(()=>{
 const families={
  democracy:{name:'Democracy',icon:'assembly',color:'#86c3ff'},
  communism:{name:'Communism',icon:'star',color:'#ff9387'},
  autocracy:{name:'Autocracy',icon:'tower',color:'#ced4dd'},
  technocracy:{name:'Technocracy',icon:'circuit',color:'#c5a4ff'},
  ecologism:{name:'Ecologism',icon:'leaf',color:'#81dbac'}
 };
 const labels={
  gold:'+% gold',ind:'+% Earth industry',science:'+% science',food:'+% food',
  upkeep:'−% military upkeep',orders:'extra order per turn',trade:'gold per pact payment',
  pactScience:'science per trade partner',build:'−% Earth building costs',recruit:'−% army and fleet costs',
  renew:'power per wind site and dam',energy:'−% power plant and dam costs',heat:'−% heat losses',
  cleanGold:'gold per wind site and dam',cleanInd:'industry per wind site and dam',cleanScience:'science per wind site and dam',
  colonyGold:'gold per space colony',colonyInd:'local industry per space colony',colonyFood:'food per space colony',
  settlement:'−% space settlement costs',espionage:'extra industry lost to your spies',immune:'Immunity to sabotage'
 };
 function describe(bonus){
  return Object.entries(bonus).map(([key,n])=>{
   const label=labels[key];
   return key==='immune'?label:label.includes('%')?label.replace('%',n+'%'):'+'+n+' '+label
  }).join(' · ')
 }
 const entries={};
 function add(id,name,family,bonus){
  entries[id]={id,name,family,bonus,desc:describe(bonus)};
  return id
 }
 const founders=[
  add('democracy','Liberal Democracy','democracy',{gold:20,science:10}),
  add('communism','Communism','communism',{ind:20,food:15}),
  add('autocracy','Autocracy','autocracy',{orders:1,upkeep:20,ind:10})
 ];
 // The last Digital option and last Resilience option change family.
 const digital={
  democracy:[
   add('social','Social Democracy','democracy',{food:25,science:5}),
   add('market','Market Liberalism','democracy',{gold:15,trade:4}),
   add('civic','Civic Technocracy','technocracy',{science:15,pactScience:6})],
  communism:[
   add('mixed','Market Socialism','communism',{gold:15,trade:3}),
   add('planning','Central Planning','communism',{ind:10,build:15}),
   add('cybernetic','Cybernetic Socialism','technocracy',{science:15,ind:10})],
  autocracy:[
   add('national','Nationalist State','autocracy',{recruit:25,upkeep:10}),
   add('capital','State Capitalism','autocracy',{gold:15,ind:10}),
   add('directorate','Technocratic Directorate','technocracy',{science:15,orders:1})]
 };
 const green={renew:3,heat:50};
 const resilience={
  democracy:[
   add('green','Green Democracy','democracy',{renew:4,food:15}),
   add('innovation','Innovation Economy','democracy',{science:25}),
   add('commonwealth','Green Commonwealth','ecologism',{...green,cleanGold:8,trade:3})],
  communism:[
   add('eco','Eco-Socialism','communism',{energy:35,food:20}),
   add('automated','Automated Socialism','communism',{ind:25}),
   add('collective','Ecological Collective','ecologism',{...green,cleanInd:6,food:10})],
  autocracy:[
   add('surveillance','Surveillance State','autocracy',{immune:1,espionage:8,science:10}),
   add('command','Command Economy','autocracy',{ind:15,build:15}),
   add('environment','Environmental Directorate','ecologism',{...green,energy:45,build:10})],
  technocracy:[
   add('ai','AI Administration','technocracy',{orders:1,upkeep:15}),
   add('engineering','Planetary Engineering','technocracy',{renew:6,heat:100,ind:10}),
   add('gaian','Gaian Technocracy','ecologism',{...green,cleanScience:6,cleanInd:4})]
 };
 const solar={
  democracy:[
   add('federation','Interplanetary Federation','democracy',{settlement:40,colonyInd:8}),
   add('corporate','Corporate Commonwealth','democracy',{colonyGold:18,trade:5})],
  communism:[
   add('union','Union of Planetary Republics','communism',{colonyInd:14,colonyFood:10}),
   add('abundance','Post-Scarcity Communism','communism',{build:35,ind:10})],
  autocracy:[
   add('empire','Solar Empire','autocracy',{settlement:35,colonyInd:6,upkeep:10}),
   add('dominion','Eternal Dominion','autocracy',{orders:1,upkeep:25})],
  technocracy:[
   add('posthuman','Post-Human Civilization','technocracy',{science:30,food:25}),
   add('machine','Machine Intelligence','technocracy',{build:20,colonyInd:12,ind:10})],
  ecologism:[
   add('stewardship','Planetary Stewardship','ecologism',{food:30,renew:6,cleanInd:8}),
   add('biosphere','Biosphere Expansion','ecologism',{settlement:40,colonyInd:10,colonyFood:8})]
 };
 const family=p=>entries[p.governments?.at(-1)]?.family;
 function branches(path){
  if(!path.length)return founders;
  return [null,digital,resilience,solar][path.length]?.[entries[path.at(-1)]?.family]||[]
 }
 function valid(path,era){
  return Array.isArray(path)&&path.length<=Math.max(0,era-3)&&
   path.every((id,i)=>branches(path.slice(0,i)).includes(id))
 }
 function options(p,era){
  const path=p.governments||[];
  return !p.out&&era>=4+path.length?branches(path).map(id=>entries[id]):[]
 }
 const cache=new WeakMap(),none={};
 function effects(p){
  const path=p.governments;
  if(!path?.length)return none;
  let result=cache.get(path);
  if(!result){
   result={};
   for(const id of path)for(const [k,v] of Object.entries(entries[id].bonus))result[k]=(result[k]||0)+v;
   cache.set(path,result)
  }
  return result
 }
 const aligned=(p,q)=>p.id!==q.id&&!!family(p)&&family(p)===family(q);
 const payment=(p,q)=>4+(aligned(p,q)?3:0)+(effects(p).trade||0);
 // Stable preferences per nation and era, with a bias towards its traditions and needs.
 function preference(s,p,choices,inc){
  let seed=s.seed^Math.imul(p.id+1,0x45d9f3b)^Math.imul(p.governments.length+1,0x27d4eb2d);
  let best,high=-1;
  for(const option of choices){
   const b=option.bonus;
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   let value=seed/4294967296;
   if(b[['gold','science','ind','food'][p.trait]])value+=.28;
   if(inc.ind<15&&(b.ind||b.upkeep))value+=.35;
   if(inc.heat&&b.heat)value+=.25;
   if(inc.trade&&(b.trade||b.pactScience))value+=.2;
   if(inc.troops>=25&&(b.recruit||b.upkeep))value+=.2;
   if(value>high){high=value;best=option}
  }
  return best.id
 }
 return {families,entries,options,branches,valid,effects,family,aligned,payment,preference};
})();
if(typeof module!=='undefined')module.exports=Governments;
