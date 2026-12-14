'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {randomBytes}=require('node:crypto');
const G=require('./engine');
const {Expanse}=require('./modern');
const rooms=new Map(),key=()=>randomBytes(18).toString('hex');
const port=Number(process.env.PORT||8770);
const lan=process.argv.includes('--lan');
const local=Object.values(os.networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address);
const share=lan&&local.length?local[0]:'127.0.0.1';
const hosts=['localhost','127.0.0.1',...(lan?local:[])].map(h=>h+':'+port);
// PLANNED, NOT ENABLED: hosted multiplayer on Lightsail behind CloudFront.
// CloudFront serves the game files and sends only /room and /version here.
// The service file (see infra/multiplayer-setup.sh) sets these variables:
//   PUBLIC_URL     the site players open; invite links are built from it
//   ORIGIN_SECRET  sent by CloudFront as X-Origin-Secret; requests without it
//                  did not come through CloudFront and are refused
//   HOST           0.0.0.0, so CloudFront can reach the server
// const publicURL=process.env.PUBLIC_URL||null;
// const originSecret=process.env.ORIGIN_SECRET||'';
// const {timingSafeEqual}=require('node:crypto');
// const fromCloudFront=req=>{
//  const a=Buffer.from(String(req.headers['x-origin-secret']||'')),b=Buffer.from(originSecret);
//  return b.length>0&&a.length===b.length&&timingSafeEqual(a,b)
// };
const check=b=>{if(!b)throw Error('Invalid request')};
function create({players:roster,mapType=0,pace=15,level=1,era=0,scenario,seat=0}){
 check(G.paces.includes(pace));
 check(Number.isInteger(level)&&G.levels[level]);
 check(rooms.size<100);
 if(scenario==='expanse'){
  check(seat===0||seat===1);
  return openRoom(Expanse.create(undefined,pace,level,seat))
 }
 check(Number.isInteger(mapType)&&G.mapTypes[mapType]);
 check(Number.isInteger(era)&&G.eraStarts[era]);
 check(Array.isArray(roster)&&[2,3,4].includes(roster.length));
 const humans=roster.filter(p=>!p.ai).length;check(humans>=2&&roster.every((p,i)=>!!p.ai===(i>=humans)));
 const names=new Set(),colors=new Set(),caps=new Set();
 const players=roster.map((p,id)=>{
  check(typeof p.name==='string'&&p.name.trim()&&p.name.length<=22&&typeof p.cap==='string'&&p.cap.trim()&&p.cap.length<=20);
  check(!names.has(p.name.toLowerCase())&&!colors.has(p.color)&&Number.isInteger(p.color)&&G.colors[p.color]&&Number.isInteger(p.trait)&&G.traits[p.trait]);
  check(!caps.has(p.cap.toLowerCase()));caps.add(p.cap.toLowerCase());names.add(p.name.toLowerCase());colors.add(p.color);
  return {name:p.name,cap:p.cap,trait:p.trait,culture:Number.isInteger(p.culture)&&p.culture>=0&&p.culture<4?p.culture:undefined,color:p.color,ai:id>=humans};
 });
 return openRoom(G.startEra(G.create(players,undefined,mapType,pace,level),era))
}
function openRoom(s){
 const id=key(),seats=s.players.filter(p=>!p.ai).map(()=>key());
 rooms.set(id,{s,seats,plans:{},seen:Date.now()});
 return {id,seats,base:'http://'+share+':'+port+'/'};
 // PLANNED: return {id,seats,base:publicURL||'http://'+share+':'+port+'/'};
}
function resolve(r){
 const s=r.s,n=r.seats.length;
 // Resolve political choices together, before either side signs a pact or pays
 // for orders. A plan can only add the decision unlocked by this nation's era.
 for(let id=0;id<n;id++){
  const decision=r.plans[id]?.government;
  if(decision)G.adopt(s,s.players[id],decision)
 }
 for(let j=0;j<n&&!s.win;j++){
  const id=(s.round-1+j)%n,p=s.players[id],plan=r.plans[id];
  if(p.out||!plan)continue;
  s.active=id;
  if(G.choices(p).includes(plan.study))p.research=plan.study;
  for(const [cmd,b] of plan.treaties)G.treaty(s,id,b,cmd);
  for(const [cmd,i,f,owner,cityName] of plan.actions){
   if(s.win)break;
   if((cmd!=='project'&&cmd!=='order'&&cmd!=='fund'&&!cmd.startsWith('wonder:')&&s.map[i]?.owner!==owner)||!G.play(s,p,cmd,i,f,cityName)){
    s.news.unshift({r:s.round,msg:'Order cancelled after a map change. No resources spent.',who:id});
   }
  }
  for(const [i,name] of Object.entries(plan.names))G.rename(s,p,+i,name);
 }
 s.active=n-1;G.next(s);r.plans={};
}
function api(data){
 if(data.cmd==='create')return create(data);
 const r=rooms.get(data.id);if(!r)return {expired:true};
 const id=r.seats.indexOf(data.secret);check(id!==-1);r.seen=Date.now();
 const s=r.s,p=s.players[id];
 if(data.cmd==='plan'&&!p.out&&!s.win&&data.round===s.round&&!r.plans[id]){
  const {study,actions,treaties,names={},government=null}=data;
  const options=G.governmentOptions(p);
  check(government===null||options.some(o=>o.id===government));
  check(names&&typeof names==="object"&&Object.keys(names).every(i=>s.map[+i]&&typeof names[i]==="string"&&names[i].length<=22));
  check(Array.isArray(actions)&&actions.length<=Math.max(12,G.orders(p,s)+7)&&actions.every(a=>Array.isArray(a)&&(a.length===4||a.length===5&&(a[4]===null||typeof a[4]==='string'&&a[4].length<=22))&&typeof a[0]==='string'&&Number.isInteger(a[1])&&s.map[a[1]]&&(a[2]===null||Number.isInteger(a[2]))&&Number.isInteger(a[3])));
  check(Array.isArray(treaties)&&treaties.length<=10&&treaties.every(a=>Array.isArray(a)&&['accept','offer','reject'].includes(a[0])&&Number.isInteger(a[1])&&s.players[a[1]]));
  r.plans[id]={actions,treaties,names,government,study:Number.isInteger(study)?study:null};
  if(r.seats.every((_,i)=>s.players[i].out||r.plans[i]))resolve(r);
 }
 const ready=Object.keys(r.plans).map(Number);
 if(data.cmd==='poll'&&data.round===s.round&&!s.win)return {ready,round:s.round};
 // Send only the requesting nation's chart. Scouting becomes visible at resolution.
 const map=s.map.map(t=>{
  if(!G.known(s,p,t.i))return {i:t.i,hidden:true,owner:-1,type:4,troops:0,b:''};
  if(t.resource&&!G.discovered(s,p,t)){
   const {resource,platform,...terrain}=t;
   if(!t.type)delete terrain.ruin;
   return terrain
  }
  return t
 });
 const players=s.players.map(q=>q===p?q:{...q,stock:undefined,chart:undefined,arsenal:undefined,drivers:undefined,legacy:G.score(s,q),capital:G.known(s,p,q.capital)?q.capital:-1});
 // Keep public headlines, but only send detailed replays to the two participants.
 const news=s.news.filter(n=>n.who===undefined||n.who===id).map(n=>{
  const b=n.battle;
  return !b||b.attacker.id===id||b.defender.id===id?n:{r:n.r,msg:n.msg}
 });
 return {id,ready,round:s.round,game:{...s,seed:undefined,masked:true,map,players,flights:s.flights.filter(f=>f.by===id),active:id,news}};
}
const files={'/governments.js':'text/javascript','/modern.js':'text/javascript','/space.js':'text/javascript','/worlds.js':'text/javascript','/combat.js':'text/javascript','/combat-audio.js':'text/javascript','/assets/plants.png':'image/png','/assets/mariner.png':'image/png','/assets/aerial.png':'image/png','/assets/historical.png':'image/png','/assets/future.png':'image/png','/assets/models.png':'image/png','/assets/units.png':'image/png','/assets/cities-transparent.png':'image/png','/assets/estates.png':'image/png','/assets/civic.png':'image/png','/assets/interiors.png':'image/png','/assets/districts.png':'image/png','/assets/skylines.png':'image/png','/assets/mountains.png':'image/png','/assets/jungle.png':'image/png','/assets/ships-early.png':'image/png','/assets/ships-late.png':'image/png','/assets/agents-early.png':'image/png','/assets/agents-late.png':'image/png','/assets/imp-renaissance.png':'image/png','/assets/imp-industrial.png':'image/png','/assets/imp-modern.png':'image/png','/assets/imp-future.png':'image/png','/assets/forts.png':'image/png','/assets/tribes.png':'image/png','/assets/parchment.png':'image/png','/assets/renaissance.png':'image/png','/assets/victorian.png':'image/png','/assets/pieces.js':'text/javascript','/':'text/html','/index.html':'text/html','/app.js':'text/javascript','/map.js':'text/javascript','/engine.js':'text/javascript','/style.css':'text/css','/assets/atlas.png':'image/png','/assets/kingdom.png':'image/png','/assets/Cinzel.ttf':'font/ttf','/assets/OFL.txt':'text/plain','/assets/favicon.svg':'image/svg+xml'};
files['/assets/technology.js']='text/javascript';
for(const name of ['platform','farms','sawmills','mines','ports','markets','deep-mines','earth','ocean','wasteland','ruined-sites','scorched-terrain','planets','planet-variants','asteroids','moon','mars','belt','vehicles','events','landscapes','crest']){
 files['/assets/'+name+'.webp']='image/webp'
}
function serve(req,res){
 const fail=code=>{res.writeHead(code);res.end()};
 if(!hosts.includes(req.headers.host))return fail(403);
 // PLANNED: when hosted, trust the CloudFront secret header instead of the Host list.
 // if(publicURL?!fromCloudFront(req):!hosts.includes(req.headers.host))return fail(403);
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
 if(req.method==='GET'&&req.url==='/version'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({version:4}))}
 if(req.method==='GET'&&req.url==='/assets/pieces.js'){res.writeHead(200,{'Content-Type':'text/javascript'});return res.end('/* Embedded sprites are used for file launches only. */')}
 if(req.method==='GET'&&/^\/assets\/(?:chronicle-[0-7]-[0-3]\.jpg|wonder-[0-7]-[0-3]\.webp)$/.test(req.url)){
  res.setHeader('Content-Type',req.url.endsWith('.webp')?'image/webp':'image/jpeg');res.setHeader('Cache-Control','no-cache');
  return fs.createReadStream(path.join(__dirname,req.url.slice(1))).on('error',()=>fail(404)).pipe(res)
 }
 if(req.method==='GET'&&Object.hasOwn(files,req.url)){
  let file=req.url==='/'?'index.html':req.url.slice(1);
  res.setHeader('Content-Type',files[req.url]);res.setHeader('Cache-Control','no-cache');
  return fs.createReadStream(path.join(__dirname,file)).on('error',()=>fail(404)).pipe(res)
 }
 if(req.url!=='/room'||req.method!=='POST')return fail(404);
 if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return fail(403);
 // PLANNED: when hosted, the browser's Origin is the HTTPS CloudFront site.
 // const allowed=publicURL?new URL(publicURL).origin:'http://'+req.headers.host;
 // if(req.headers.origin&&req.headers.origin!==allowed||req.headers['content-type']!=='application/json')return fail(403);
 let body='';req.setEncoding('utf8');
 req.on('data',chunk=>{body+=chunk;if(body.length>16000)req.destroy()});
 req.on('end',()=>{
  try{
   const result=api(JSON.parse(body));
   res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(result));
  }catch{fail(400)}
 });
}
if(require.main===module){
 setInterval(()=>{for(const [k,r] of rooms)if(Date.now()-r.seen>86400000)rooms.delete(k)},600000).unref();
 // PLANNED: when hosted, listen once on HOST (0.0.0.0) instead of the local addresses.
 // for(const host of process.env.HOST?[process.env.HOST]:[...new Set(['127.0.0.1',...(lan?local:[])])]){
 for(const host of [...new Set(['127.0.0.1',...(lan?local:[])])]){
  http.createServer(serve).on('error',e=>console.error(host,e.message)).listen(port,host,()=>console.log('Crown to Cosmos on http://'+host+':'+port+'/'));
 }
}
module.exports={api};
