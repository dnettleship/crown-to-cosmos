'use strict';
// AI-vs-AI self-play harness. Plays whole campaigns with computer nations only and reports
// how they ended, so AI changes can be measured instead of guessed.
//
//   node selfplay.js                          all seats use the current AI
//   node selfplay.js --off targeting          all seats with a behaviour switched off
//   node selfplay.js --ab targeting           one seat has the behaviour, the rest do not.
//                                             Every seed is played once per seat, so map
//                                             position evens out.
//   node selfplay.js --level hard --player normal
//                                             one seat plays with the Normal AI as a stand-in
//                                             for a capable person, against rivals at --level.
// --set edge=0.15,extra=1 overrides level settings for every seat except the player or test seat.
// --lead 1.4 marks a runaway leader at that multiple of the next score instead of 1.4.
// Options: --level easy|normal|hard (default normal)  --seeds N (default 6)  --players 2-4 (default 4)  --pace quick|standard|epic
//          --map continents|archipelago|inland|pangaea|all (default all)  --seed BASE
const G=require('./engine');

const args=process.argv.slice(2),opt=(k,d)=>{const i=args.indexOf('--'+k);return i<0?d:args[i+1]};
const seeds=+opt('seeds',6),count=+opt('players',4),base=+opt('seed',1000);
const pace=G.paces[['quick','standard','epic'].indexOf(opt('pace','standard'))]??15;
const mapArg=opt('map','all'),maps=mapArg==='all'?[0,1,2,3]:[G.mapTypes.findIndex(m=>m.toLowerCase().startsWith(mapArg))];
const level=['easy','normal','hard'].indexOf(opt('level','normal').toLowerCase());
if(level<0)throw Error('--level must be easy, normal or hard');
const who=opt('player',null),player=who&&['easy','normal','hard'].indexOf(who.toLowerCase());
if(player<0)throw Error('--player must be easy, normal or hard');
const set=Object.fromEntries((opt('set','')||'').split(',').filter(Boolean).map(kv=>{const [k,v]=kv.split('=');return [k,v==='true'?true:v==='false'?false:+v]}));
const lead=opt('lead',null);
const ab=opt('ab',null),off=opt('off',null);
const features=(ab||off||'').split(',').filter(Boolean);
const disabled=Object.fromEntries(features.map(k=>[k,false]));

function play(seed,mapType,test){
 const roster=G.nations.slice(0,count).map(([name,cap,trait],id)=>({name,cap,trait,ai:true,color:id}));
 const s=G.create(roster,seed,mapType,pace,level);
 // Under --ab, seat `test` keeps the default AI and every other seat has the features off.
 // Under --player, seat `test` plays at that level instead, with none of the rivals' bonuses.
 s.selfplay=Object.fromEntries(s.players.map(p=>[p.id,who?(p.id===test?{...G.levels[player]}:set):ab?(p.id===test?{}:{...set,...disabled}):off?{...set,...disabled}:set]));
 if(lead)s.selfplay.lead=+lead;
 s.log=[];
 const t0=Date.now();
 G.aiTurn(s,s.players[0]);G.next(s);
 const battles=s.log.filter(e=>e.battle&&e.battle.kind!=='sea');
 const per=s.players.map(p=>{
  const mine=battles.filter(e=>e.battle.attacker.id===p.id);
  return {id:p.id,score:G.score(s,p),out:!!p.out,
   attacks:mine.length,wins:mine.filter(e=>e.battle.attacker.after>0).length,
   cityAttacks:mine.filter(e=>e.battle.city).length,
   cities:mine.filter(e=>e.battle.city&&e.battle.attacker.after>0).length,
   lost:battles.filter(e=>e.battle.defender.id===p.id&&e.battle.city&&e.battle.attacker.after>0).length,
   capitals:s.log.filter(e=>e.msg?.endsWith(' surrenders to '+p.name+'.')).length}
 });
 const rank=G.ranking(s).map(p=>p.id);
 // The first nation marked as a runaway leader, when, and how long it stayed marked in all.
 const marks=s.log.filter(e=>'united' in e),first=marks.find(e=>e.united!==null);
 let held=0;for(let k=0;k<marks.length;k++)if(marks[k].united!==null)held+=(marks[k+1]?.r??s.round)-marks[k].r;
 const nukes=s.log.filter(e=>e.strike&&!e.strike.driver);
 const surr=s.log.filter(e=>/ surrenders to /.test(e.msg||'')),coll=s.log.filter(e=>/ collapses\. /.test(e.msg||''));
 return {surr:surr.length,coll:coll.length,outRounds:[...surr,...coll].map(e=>e.r),nukes:nukes.length,firstNuke:nukes[0]?.r??null,seed,mapType,test,winner:s.win.id,why:s.win.why,round:s.round,ms:Date.now()-t0,per,rank,runaway:first&&{id:first.united,r:first.r},held};
}

const games=[];
for(let i=0;i<seeds;i++)for(const m of maps){
 const seed=base+i;
 for(const test of ab||who?[...Array(count).keys()]:[null]){
  const g=play(seed,m,test);games.push(g);
  process.stderr.write(`seed ${seed} ${G.mapTypes[m]}${ab||who?' test seat '+test:''}: winner ${g.winner} by ${g.why} in round ${g.round} (${(g.ms/1000).toFixed(1)}s)\n`);
 }
}

const sum=f=>games.reduce((n,g)=>n+f(g),0),avg=f=>sum(f)/games.length,pct=x=>(100*x).toFixed(0)+'%';
const all=f=>sum(g=>g.per.reduce((n,p)=>n+f(p),0));
console.log(`\n${games.length} games · ${count} nations · pace ${pace} · ${G.levels[level].name}${lead?' runaway at '+lead+'x':''}${Object.keys(set).length?' '+JSON.stringify(set):''} · ${who?'player seat at '+G.levels[player].name:ab?'A/B on '+ab:off?'off: '+off:'current AI'}`);
const why={};for(const g of games)why[g.why]=(why[g.why]||0)+1;
console.log('Victories:',Object.entries(why).map(([k,v])=>k+' '+v).join(', '));
console.log('Average length:',avg(g=>g.round).toFixed(1),'rounds of',G.turns(pace));
console.log('Land attacks per game:',(all(p=>p.attacks)/games.length).toFixed(1),'· won',pct(all(p=>p.wins)/Math.max(1,all(p=>p.attacks))));
console.log('City attacks per game:',(all(p=>p.cityAttacks)/games.length).toFixed(1),'· cities taken per game',(all(p=>p.cities)/games.length).toFixed(2));
const ran=games.filter(g=>g.runaway);
console.log('Runaway leader in',ran.length,'of',games.length,'games · first marked in round',(ran.reduce((n,g)=>n+g.runaway.r,0)/Math.max(1,ran.length)).toFixed(0),'on average · it went on to win',pct(ran.filter(g=>g.winner===g.runaway.id).length/Math.max(1,ran.length)),'· rounds with a runaway per game',avg(g=>g.held).toFixed(1));
const nuked=games.filter(g=>g.nukes);
console.log('Nuclear strikes per game:',avg(g=>g.nukes).toFixed(2),'· games with any',nuked.length,'of',games.length,'· first in round',(nuked.reduce((n,g)=>n+g.firstNuke,0)/Math.max(1,nuked.length)).toFixed(0),'on average');
console.log('Nations eliminated per game:',(sum(g=>g.per.filter(p=>p.out).length)/games.length).toFixed(2),'· by surrender',(sum(g=>g.surr)/games.length).toFixed(2),'· by collapse',(sum(g=>g.coll)/games.length).toFixed(2),'· rounds',games.flatMap(g=>g.outRounds).sort((a,b)=>a-b).join(' '));
if(ab||who){
 const me=g=>g.per[g.test];
 const wins=games.filter(g=>g.winner===g.test).length;
 console.log(who?`\nPlayer seat (${G.levels[player].name} AI, no bonuses) vs ${count-1} ${G.levels[level].name} rivals:`:`\nTest seat (${ab} on) vs ${count-1} seats (${ab} off):`);
 console.log(' Win rate',pct(wins/games.length),'(even would be',pct(1/count)+')');
 console.log(' Average rank',avg(g=>g.rank.indexOf(g.test)+1).toFixed(2),'(even would be',((count+1)/2).toFixed(2)+')');
 console.log(' Score share',pct(avg(g=>me(g).score/Math.max(1,g.per.reduce((n,p)=>n+p.score,0)))));
 console.log(' Cities taken per game',avg(g=>me(g).cities).toFixed(2),'vs',(avg(g=>g.per.reduce((n,p)=>n+(p.id===g.test?0:p.cities),0))/(count-1)).toFixed(2),'per other seat');
 console.log(' Cities lost per game',avg(g=>me(g).lost).toFixed(2),'vs',(avg(g=>g.per.reduce((n,p)=>n+(p.id===g.test?0:p.lost),0))/(count-1)).toFixed(2),'per other seat');
 console.log(' Eliminated in',pct(avg(g=>me(g).out?1:0)),'of games, others',pct(avg(g=>g.per.filter(p=>p.id!==g.test&&p.out).length)/(count-1)));
}
