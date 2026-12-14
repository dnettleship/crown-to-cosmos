'use strict';
// Tile IDs are permanent. Earth grows at both ends without shifting anyone's
// capital, chart or orders. The northern rows are stored after the southern cap.
const Worlds=(()=>{
 const names={earth:'Earth',moon:'Moon',mars:'Mars',belt:'Asteroid Belt'};
 // Append new destinations in save order so existing tile IDs never move.
 const spaceWorlds=Object.keys(names).filter(k=>k!=='earth');
 const terrain=['Sea','Grassland','Woodland','Highlands','Mountains','Ancient ruins',
  'Jungle','Desert','Plains','Pack ice','Polar tundra',
  'Regolith','Basalt mare','Crater rim','Lunar ice',
  'Red plains','Iron mesas','Rift canyon','Martian ice',
  'Rocky asteroid','Metallic asteroid','Icy asteroid','Carbonaceous asteroid','Open space','Open vacuum'];
 const terrainWorld=type=>type<11?'earth':type<15?'moon':type<19?'mars':'belt';
 // Gaps are off the map. Vacuum is a visible hex that hoppers can cross.
 const gap=t=>t.type===23;
 const vacuum=t=>t.type===24;
 const emptySpace=t=>gap(t)||vacuum(t);
 const body=t=>t?.world||'earth';
 const polar=t=>t.type===9||t.type===10;
 const canSettle=t=>[1,2,3,5,6,7,8,11,12,15,19].includes(t.type)&&!t.tribe;
 const open=(p,era,world)=>world==='earth'||(world==='moon'?era>=6&&p.stage>=3:(world==='mars'||world==='belt')&&era>=7);
 const height=w=>w>=23?13:11;
 const dimensions=(w,world)=>world==='moon'?[Math.ceil(w*.55),7]:[Math.ceil(w*(world==='belt'?.68:.72)),9];
 function layout(s,era,world='earth'){
  if(world!=='earth')return {...s.space[world],offset:0};
  const offset=era>=3&&s.poles?2:0;
  const h=s.homeH+(era>=2&&s.south?height(s.w):0)+2*offset;
  return {start:0,w:s.w,h,offset}
 }
 // The offset is even, keeping the stagger of all pre-existing hex rows intact.
 const graphs=new WeakMap();
 function adjacent(i,s={}){
  if(!s.map)return neighbours(i,s);
  let graph=graphs.get(s);
  if(!graph||graph.length!==s.map.length){
   graph=Array(s.map.length);graphs.set(s,graph)
  }
  return graph[i]??=neighbours(i,s)
 }
 function neighbours(i,s){
  const space=i>=s.w*s.h,world=space&&s.map[i]?.world,area=space?s.space?.[world]:s;
  if(!area||world==='belt'&&gap(s.map[i]))return [];
  const {w=19,h=13,start=0}=area,offset=!space&&s.poles?2:0;
  const x=(i-start)%w,y=(Math.floor((i-start)/w)+offset)%h,d=y%2;
  const ids=[];
  for(const [a,b] of [[x-1,y],[x+1,y],[x-1+d,y-1],[x+d,y-1],[x-1+d,y+1],[x+d,y+1]])
   if(a>=0&&a<w&&b>=0&&b<h)ids.push(start+(b-offset+h)%h*w+a);
  return world==='belt'?ids.filter(j=>!gap(s.map[j])):ids
 }
 function randomStream(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 }
 function add(s,type,random,extra){
  const tile={i:s.map.length,type,owner:-1,b:'',troops:0,style:random(),...extra};
  s.map.push(tile);return tile
 }
 function southern(s){
  const w=s.w,h=height(w),random=randomStream(s.seed^0x37561);
  const span=w<19?[[1,w-2]]:[[1,Math.floor(w/2)-2],[Math.floor(w/2)+1,w-2]];
  const plates=span.map(([lo,hi])=>({lo,hi,ridge:lo+Math.floor((hi-lo)*(.35+random()*.3)),wet:random()<.5?1:-1,phase:random()*6}));
  // Leave an ocean crossing, then taper each coast around a winding spine.
  // A wet tropical flank gives way to a dry rain shadow and cooler woods.
  for(let y=0;y<h;y++){
   const lat=(y-h/2)/(h/2-1);
   const rows=plates.map(({lo,hi,ridge,wet,phase})=>{
    const inset=(hi-lo)*.36*lat**2;
    return {lo:lo+Math.floor(inset+random()*1.45),hi:hi-Math.floor(inset+random()*1.45),
     ridge:ridge+Math.round(Math.sin(y*.72+phase)),wet}
   });
   for(let x=0;x<w;x++){
    const row=y>=2&&y<h-1&&rows.find(r=>x>=r.lo&&x<=r.hi);
    let type=0;
    if(row){
     const side=(x-row.ridge)*row.wet,v=random();
     if(!side&&Math.abs(lat)<.7)type=y===4||v<.48?4:3;
     else if(side>0&&lat<.1)type=v<.82?6:1;
     else if(side<0&&Math.abs(lat)<.48)type=v<.8?7:8;
     else if(lat>.42)type=v<.52?2:v<.8?1:3;
     else type=v<.45?8:v<.85?1:3;
    }
    const t=add(s,type,random,{region:'south'});
    if(type&&type!==4&&random()<.07)t.resource='grid';
   }
  }
  s.south=span.length;s.h+=h;
  const land=s.map.filter(t=>t.region==='south'&&canSettle(t));
  const tropics=t=>Math.floor(t.i/w)<=s.homeH+Math.floor(h*.5);
  const place=(pool,key,count)=>{
   for(let i=0;i<count&&pool.length;i++){
    const [t]=pool.splice(Math.floor(random()*pool.length),1);t.resource=key
   }
  };
  const low=land.filter(t=>tropics(t)&&!t.resource);
  place(low,'oil',s.players.length+2);
  place(land.filter(t=>!tropics(t)&&!t.resource),'nuclear',1);
  place(s.map.filter(t=>t.region==='south'&&!t.type&&tropics(t)),'oil',s.players.length+1);
  for(const [j,home] of [.25,.75].entries()){
   const dist=t=>Math.hypot(t.i%w-w*home,Math.floor(t.i/w)-s.homeH-h*.5);
   const sites=land.filter(t=>!t.tribe&&!t.resource).sort((a,b)=>dist(a)-dist(b));
   const t=sites[Math.floor(random()*Math.min(4,sites.length))];
   t.tribe=['Koru','Talai'][j];t.guard=2+j
  }
 }
 function poles(s){
  const random=randomStream(s.seed^0x5c241);
  for(const region of ['southPole','northPole']){
   const shelf=[];
   for(let y=0;y<2;y++)for(let x=0;x<s.w;x++){
    const edge=region==='northPole'?y===1:y===0;
    const type=edge&&random()<.22?0:edge&&random()<.76?10:9;
    const t=add(s,type,random,{region});
    if(type)shelf.push(t)
   }
   for(const key of ['oil','nuclear','nuclear','nuclear']){
    const [t]=shelf.splice(Math.floor(random()*shelf.length),1);
    t.resource=key
   }
  }
  s.h+=4;s.poles=true
 }
 function planet(s,world){
  const moon=world==='moon',random=randomStream(s.seed^(moon?0xac987:0x7b9f));
  const [w,h]=dimensions(s.w,world);
  s.space[world]={start:s.map.length,w,h};
  const phase=random()*5;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const edge=y===0||y===h-1;
   const v=random(),dist=Math.hypot(x-w*.37,y-h*.48);
   let type;
   if(moon)type=edge&&v<.45?14:v<.2?13:dist<h*.38||v<.32?12:11;
   else type=edge&&v<.65?18:Math.abs(y-h*.5-Math.sin(x*.72+phase)*1.4)<.62?17:v<.33?16:15;
   add(s,type,random,{world})
  }
 }
 // The arc includes rocky landing sites, metal deposits and open vacuum.
 function belt(s){
  const random=randomStream(s.seed^0xb317),[w,h]=dimensions(s.w,'belt');
  s.space.belt={start:s.map.length,w,h};
  const columns=[];
  for(let x=0;x<w;x++){
   const centre=2+3.6*(2*x/(w-1)-1)**2;
   const top=Math.max(0,Math.round(centre-1-random()*1.5));
   const bottom=Math.min(h-1,Math.round(centre+1.5+random()*1.5));
   const rocks=[19,20,x%2?21:22,19];
   while(rocks.length<=bottom-top)rocks.push(19+Math.floor(random()*4));
   for(let i=rocks.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [rocks[i],rocks[j]]=[rocks[j],rocks[i]]
   }
   columns.push({top,rocks})
  }
  const grid=Array.from({length:h},(_,y)=>columns.map(({top,rocks})=>rocks[y-top]??23));
  openSpace(s,grid,w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)add(s,grid[y][x],random,{world:'belt'})
 }
 // Open up a third of the arc while keeping a continuous chain for claims.
 // Every column keeps a landing site and metal, with ice and carbon along the arc.
 function openSpace(s,grid,w,h){
  const random=randomStream(s.seed^0xbe17),rock=(x,y)=>grid[y]?.[x]<23;
  const near=(x,y)=>{const d=y%2;return [[x-1,y],[x+1,y],[x-1+d,y-1],[x+d,y-1],[x-1+d,y+1],[x+d,y+1]].filter(([a,b])=>rock(a,b))};
  const cells=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(rock(x,y))cells.push([x,y]);
  const whole=()=>{
   const first=cells.find(([x,y])=>rock(x,y)),seen=new Set([first+'']),queue=[first];
   for(let k=0;k<queue.length;k++)for(const c of near(...queue[k]))if(!seen.has(c+'')){seen.add(c+'');queue.push(c)}
   return seen.size===cells.filter(([x,y])=>rock(x,y)).length
  };
  const remaining=grid.flat().filter(type=>type<23);
  const counts=remaining.reduce((n,type)=>{n[type]=(n[type]||0)+1;return n},{});
  let left=Math.round(cells.length/3);
  for(let i=cells.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]]}
  for(const [x,y] of cells){
   if(!left)break;
   const type=grid[y][x];
   if(type===19||type===20){
    if(!grid.some((row,j)=>j!==y&&row[x]===type))continue
   }else if(counts[type]<=Math.floor(w/3))continue;
   grid[y][x]=24;
   if(whole()){left--;counts[type]--}else grid[y][x]=type
  }
 }
 function expand(s,era){
  if(s.masked)return;
  const start=s.map.length;
  if(era>=2&&!s.south)southern(s);
  if(era>=3&&!s.poles)poles(s);
  if(era>=6&&!s.space.moon)planet(s,'moon');
  if(era>=7&&!s.space.mars)planet(s,'mars');
  if(era>=7&&!s.space.belt)belt(s);
  if(s.map.length!==start)for(const q of s.players)if(q.chart)
   q.chart.push(...Array(s.map.length-start).fill(false));
 }
 return {body,names,spaceWorlds,terrain,terrainWorld,gap,vacuum,emptySpace,polar,canSettle,open,adjacent,expand,layout,height,dimensions};
})();
if(typeof module!=='undefined')module.exports=Worlds;
