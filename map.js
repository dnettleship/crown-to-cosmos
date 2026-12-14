// Boards, guide entries and replays share the same cropped paintings. Keep
// each cell separate so neighbours never bleed into it when zooming out.
const Artwork=(()=>{
 const frames=new Map();
 function sheet(name,cols,keys,inset=1){
  const img=new Image(),rows=keys.length/cols;
  keys.forEach((key,i)=>{if(key!==null)frames.set(key,{img,cols,rows,i,inset})});
  img.onload=()=>{Pieces.load();Board.refresh()};
  img.src='assets/'+name+'.webp'
 }
 // Numeric keys are terrain IDs. The three meadows vary with the map seed.
 sheet('earth',4,['sea','shoal','meadow0','meadow1','meadow2',2,3,4,5,6,7,8,9,10,null,'slick'],3);
 sheet('wasteland',2,['ruin-city','ruin-coal','ruin-market','ruin-tower'],3);
 sheet('ruined-sites',4,[
  'farm','mill','mine','harbour','university','castle','oil','nuclear',
  'grid','deepmine','observatory','hydro','skiresort','silo','tribe','platform'
 ].map(key=>'ruin-'+key),3);
 sheet('scorched-terrain',4,[
  'scorched1','scorched2','scorched3','scorched4','scorched5','scorched6',
  'scorched7','scorched8','scorched9','scorched10','ruin-oldTown','ruin-skyline'
 ],3);
 sheet('ocean',1,['ocean'],0);
 sheet('planets',4,[11,12,13,14,15,16,17,18],3);
 sheet('planet-variants',4,[
  '11a','12a','13a','14a','11b','12b','13b','14b',
  '15a','16a','17a','18a','15b','16b','17b','18b'
 ],3);
 sheet('asteroids',4,[19,20,21,22,'rock19','rock20','rock21','rock22']);
 sheet('platform',2,['platform0','platform1','platform2','platform3']);
 // Four cultures per row. Deep mines start with the Industrial look (row 2).
 for(const [name,key,first=0] of [
  ['farms','farm'],['sawmills','mill'],['mines','mine'],
  ['ports','harbour'],['markets','market'],['deep-mines','deepmine',2]
 ]){
  sheet(name,4,Array.from({length:4*(5-first)},(_,i)=>key+'-'+(4*first+i)))
 }
 sheet('moon',4,['moon','greenhouse','lab','foundry','array','quarry','telescope','iceworks']);
 sheet('mars',4,['mars','biosphere','institute','refinery','greenbelt','pit','stationMars','glacier']);
 sheet('belt',4,['belt','smelter','exchangeBelt','surveyLab','rockMill','oreMine','iceFarm','carbonLab']);
 sheet('vehicles',3,['rover','crawler','hopper','satellite','sub','weaponsilo']);
 sheet('events',1,['fission','thermo','strike'],4);
 sheet('landscapes',1,['scene-land','scene-sea','scene-coast','scene-moon','scene-mars','scene-belt'],4);
 function get(key){
  const frame=frames.get(key);
  if(!frame?.img.naturalWidth)return null;
  if(!frame.tile){
   const {img,i,cols,rows,inset}=frame,w=img.naturalWidth/cols,h=img.naturalHeight/rows;
   const tile=document.createElement('canvas');
   tile.width=Math.round(w)-2*inset;tile.height=Math.round(h)-2*inset;
   tile.getContext('2d').drawImage(img,i%cols*w+inset,Math.floor(i/cols)*h+inset,
    w-2*inset,h-2*inset,0,0,tile.width,tile.height);
   frame.tile=tile
  }
  return frame.tile
 }
 function draw(c,key,x,y,w,h=w){
  const tile=get(key);
  if(!tile)return false;
  c.drawImage(tile,x-w/2,y-h/2,w,h);
  return true
 }
 return {get,draw}
})();

// Small survey illustrations in hex coordinates double as loading fallbacks.
const Survey=(()=>{
 const colors=['','','','','','','#4e7a45','#e3b76c','#c5bb71','#c2e3ed','#98b7b9',
 '#a6abb5','#717e91','#8e929e','#c5dceb','#cd784b','#a84b34','#853d32','#e0b9a6',
 '#bcbcc2','#f5b856','#74dfff','#b594e5','','#81b4d4'];
 function brush(c){
  const oval=(x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()};
  const shape=(path,fill,stroke,width=1.5)=>{
   const p=new Path2D(path);
   if(fill){c.fillStyle=fill;c.fill(p)}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  };
  const shade=(top,bottom,y=-30,h=55)=>{
   const g=c.createLinearGradient(-6,y,5,y+h);g.addColorStop(0,top);g.addColorStop(1,bottom);return g
  };
  return {oval,shape,shade}
 }
 // A small glint marks a traversable hex against the outer star field.
 const glint=new Path2D('M0 -7L1 -1L5 0L1 1L0 7L-1 1L-5 0L-1 -1Z');
 function vacuum(c,t,path){
  c.fillStyle='#050f20c9';c.fill(path);
  c.strokeStyle='#81b4d467';c.lineWidth=1.5;c.setLineDash([3,6]);c.stroke(path);
  const v=t.style;
  for(let j=1;j<=5;j++){
   c.fillStyle=j%2?'#b9ebff99':'#81b4d477';
   c.fillRect(32*Math.sin(74*v+j*6.8),24*Math.cos(81*v+j*2),1.6,1.6)
  }
  c.translate((v-.5)*24,Math.sin(16*v)*10);
  c.fillStyle='#b5e5ffbf';c.fill(glint)
 }
 // A ragged sunlit face and a shadowed rim, with a stable silhouette for each rock.
 function asteroid(c,t){
  const {oval,shape,shade}=brush(c),v=t.style,k=t.type;
  const [light,mid,dark]={
   19:['#fff5e2','#918b86','#282a3d'],20:['#ffedb4','#bc703a','#492834'],
   21:['#edffff','#429fc4','#183256'],22:['#d6bdec','#74618e','#241d38']
  }[k];
  const r=k===19?37:25+7*v;
  c.save();c.translate((v-.5)*9,Math.sin(v*34)*4);
  const rock=Artwork.get(v<.5?k:'rock'+k);
  if(rock){
   c.rotate((v-.5)*.6);
   c.drawImage(rock,-r,-r,2*r,2*r);
   c.restore();return
  }
  c.rotate((v-.5)*1.3);c.scale(r/36,r/36*(.72+.2*Math.sin(58*v)));
  const rim=new Path2D(),face=new Path2D();
  for(let j=0;j<12;j++){
   const angle=j*Math.PI/6,rad=32+5*Math.sin(12*j+v*71)+3*Math.cos(3*j+v*22);
   const x=rad*Math.cos(angle),y=rad*Math.sin(angle);
   rim.lineTo(x,y);face.lineTo(x*.81-4,y*.79-6)
  }
  rim.closePath();face.closePath();
  const stone=c.createLinearGradient(-18,-29,13,26);
  stone.addColorStop(0,light);stone.addColorStop(.45,mid);stone.addColorStop(1,dark);
  c.fillStyle=stone;c.fill(rim);c.lineWidth=1.4;c.strokeStyle=colors[k];c.stroke(rim);
  c.clip(rim);c.fillStyle=shade(light,mid,-35,47);c.fill(face);
  shape('M-33 2L-17 -7L-9 4L11 9L21 -5L37 -12L20 42L-21 40Z','#100f294d');
  shape('M-22 -23L-1 -38L20 -25L6 -16L-9 -20L-17 -7Z','#fff8ea3b');
  for(let i=0;i<11;i++){
   const x=-4+Math.cos(v*10+i*7)*19,y=-3+Math.sin(i*5+v*16)*17,a=i===0?8:i===1?5:1.2+i%3;
   oval(x,y+1.4,a,.73*a,'#ffffff55');oval(x,y,a,.72*a,'#15142966');
   oval(x+1,y+1,a*.7,a*.4,'#ffffff24')
  }
  if(k===20||k===21){
   shape('M-27 7L-14 -4L-5 -2L9 -16L20 -18M-5 -2L3 6L15 5',null,dark,5);
   shape('M-27 6L-14 -5L-5 -3L9 -17L20 -19M-5 -3L3 5L15 4',null,colors[k],3);
   shape('M9 -24L11 -18L17 -16L11 -14L9 -7L7 -14L1 -16L7 -18Z',light)
  }
  c.restore()
 }
 function trefoil(c,x,y,r,fill,ink){
  c.save();c.translate(x,y);c.scale(r,r);
  c.fillStyle=fill;c.strokeStyle=ink;c.lineWidth=1.6;
  c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fill();c.stroke();
  c.fillStyle=ink;
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,9,0,-Math.PI/3,true);
   c.arc(0,0,3.1,-Math.PI/3,0);c.closePath();c.fill();
   c.rotate(Math.PI*2/3)
  }
  c.beginPath();c.arc(0,0,1.9,0,Math.PI*2);c.fill();
  c.restore()
 }
 function ruinFrame(t,discovered){
  const site=t.ruin;
  if(!t.type)return discovered&&site?.key==='platform'?'ruin-platform':'slick';
  if(!site)return 'scorched'+t.type;
  if(site.key==='city'){
   if(site.era<4)return 'ruin-oldTown';
   if(site.era>=6)return 'ruin-skyline';
   return t.style<.5?'ruin-city':'ruin-tower'
  }
  return 'ruin-'+(site.key==='weaponsilo'?'silo':site.key)
 }
 function fallout(c,t,discovered=false){
  const {oval,shape}=brush(c),v=t.style||0,sea=!t.type;
  c.save();c.lineJoin='round';c.lineCap='round';
  const frame=ruinFrame(t,discovered);
  if(Artwork.draw(c,frame,0,0,98,100)){
   if(frame==='slick')trefoil(c,0,-4,1.4,'#efff65','#1a250c');
   else trefoil(c,sea?-21:21,-13,1.05,'#efff65','#1a250c');
   c.restore();return
  }
  if(sea){
   oval(0,2,40,22,'#1c3a28');
   oval(-6,4,28,12,'#7dcf3a55');
   oval(10,-2,16,7,'#d6ff6a44');
   shape('M-34 6Q-10 0 8 8T36 2',null,'#b6ff55',2);
   for(let i=0;i<5;i++)oval(Math.sin(i*3+v)*22,Math.cos(i*5+v)*8,2.2,1.2,'#e8ff9a');
   trefoil(c,18,-10,1.05,'#d6ff4a','#243018');
   c.restore();return
  }
  oval(0,6,42,24,'#3a382c');
  shape('M-38 4L-16 -2L-4 10L14 -6L34 2',null,'#1c1a14',2.2);
  shape('M-28 12L-6 6L8 16',null,'#2a261c',1.6);
  oval(-14,6,11,5.5,'#6a8a32');
  oval(-14,5,6,3,'#e4ff70');
  oval(16,-4,8,4,'#9dcc3c');
  oval(16,-5,3.5,1.8,'#f4ffb0');
  if(t.ruin){
   shape('M-29 4V-14L-23 -12L-18 -20L-12 -18V-6L-5 -3V10Z','#a59782','#282522',1.5);
   shape('M-25 -8H-21V-3H-25ZM-18 -10H-15V-5H-18ZM-18 0H-14V5H-18Z','#252425');
  }else oval(-5,-3,17,8,'#252425');
  shape('M22 2L28 -12L34 4Z','#4a4638','#241e16',1.2);
  shape('M-6 2L2 -8L8 6Z','#5a5648','#241e16',1);
  oval(0,-2,30,14,'#c6ff5530');
  trefoil(c,21,-13,1.05,'#e6ff55','#243016');
  c.restore()
 }
 function terrain(c,t){
  const {oval,shape,shade}=brush(c),v=t.style,k=t.type;
  c.save();c.lineJoin='round';
  if(k===6){
   c.scale(v>.5?1:-1,.86+v*.24);
   for(let j=0;j<9;j++){
    const x=Math.sin(j*15+v)*27,y=j*5-19,r=8+(j*13+v*24)%6;
    oval(x+3,y+3,r+2,r*.64,'#163b32');
    oval(x,y,r,r*.84,shade('#a7c751','#1e6641',y-r,2*r));
    oval(x-3,y-r*.45,r*.47,2,'#c5dc7188')
   }
   shape('M-6 16Q-12 1 -7 -14M17 17Q22 4 18 -7',null,'#664423',3);
   for(const [x,y] of [[-7,-14],[18,-7]]){
    c.save();c.translate(x,y);
    shape('M0 0Q-13 -22 -20 -4Q-11 -8 0 0Q-21 -4 -13 11Q-6 2 0 0Q10 -3 18 5Q17 -11 0 0Q11 -15 16 -12Q5 -22 0 0','#9fcf50','#224c32',1);c.restore()
   }
  }else if(k===7||k===15){
   c.rotate((v-.5)*.65);
   const dunes=k===15?1+Math.floor(v*3):3;
   for(let i=0;i<dunes;i++){
    c.save();c.translate(9*Math.sin(v*9+i*3),(i-(dunes-1)*.5)*15);c.scale(.73+.25*Math.sin(i+v*9),.5+.44*v);
    shape('M-35 6Q-19 6 0 -9Q23 4 38 6Q13 13 -35 6',shade(k===7?'#fff1b0':'#fcac6e',k===7?'#d49b58':'#ba583d',-10,18));
    shape('M0 -9Q6 3 -12 8Q13 12 38 6Q23 4 0 -9',k===7?'#a7683885':'#943f3480');c.restore()
   }
  }else if(k===8){
   for(let i=0;i<9;i++){
    c.save();c.translate(Math.sin(i*11+v)*32,Math.cos(i*17+v)*21);
    shape('M-6 -3L0 2L-3 -9L1 0L5 -6',null,i%2?'#94773f':'#7a7a33',1.7);c.restore()
   }
  }else if(k===9||k===10||k===14||k===18){
   c.scale(v<.5?-1:1,k===10?.58:.9);
   for(let i=0;i<4;i++){
    c.save();c.translate(19*Math.sin(v*12+i*2),i*10-16);c.scale(.52+v*.65,.73+v*.45);
    const ice=k===10||k===18?'#d1e4e9':'#f3fcff';
    shape('M-19 3L-12 -3L2 -9L17 -3L22 3L8 10L-13 9Z','#6096af');
    shape('M-19 -1L-11 -10L2 -15L17 -8L22 -1L8 6L-13 5Z',ice,'#87b0c5',1);
    shape('M2 -15L17 -8L22 -1L8 6L-4 2Z','#bdd9e5');c.restore()
   }
  }else if(k===16){
   c.scale(v<.5?-1:1,.75+v*.42);
   for(const [x,y,r] of [[-13,-6,.87],[15,3,.77],[-3,17,.55]].slice(0,v<.4?2:3)){
    c.save();c.translate(x,y);c.scale(r,r);
    shape('M-24 6L-16 -12L-12 -23L11 -23L16 -8L26 7L6 12Z',shade('#e09259','#733027'));
    shape('M5 10L9 -22L15 -15L26 7Z','#60251e');
    shape('M-14 -22L-3 -27L10 -25L16 -20L5 -17L-13 -18Z','#ffb479');
    shape('M-17 -6L6 -3M-18 -1L5 1',null,'#82372a');c.restore()
   }
  }else if(k===17){
   shape('M-43 -6L-25 -11L-10 -6L9 -12L35 1L28 12L4 5L-12 13L-31 6Z','#dc8556');
   shape('M-43 -6L-21 -6L-12 0L9 -7L35 1L29 10L6 2L-11 10L-30 3Z','#4f2527');
   shape('M-28 0L-12 6L6 -1L29 5',null,'#251b24',3)
  }else if(k===11||k===12||k===13){
   // Large ring basins with a sunlit inner lip.
   const a=k===13?.82+v*.24:.13+v*.34;
   c.translate((v-.5)*23,Math.sin(v*30)*10);
   if(k!==13&&v<.62){
    oval(-18,11,6,3.8,'#434b5f99');oval(-18,12,5,3,'#a2acba88');
    oval(12,-14,4,2.7,'#434b5f88')
   }
   oval(0,4,33*a,22*a,'#414b5f99');oval(0,0,33*a,21*a,'#c0c7d3');
   oval(1,1,28*a,17*a,shade('#303a4e','#adb4c1',-16*a,32*a));
   if(k===13)oval(5,4,7,4,'#b6bac6')
  }
  if(t.world)for(let j=0;j<12;j++){
   const x=Math.cos(v*112+j*8)*34,y=Math.sin(v*24+j*47)*21;
   oval(x,y,1+j%3,1+j%2,'#211c294c');oval(x-.7,y-.9,1+j%2,1,'#fff4e959')
  }
  c.restore()
 }
 function piece(c,k,x,y,size,color='#f1ba58',dense=0,style=0){
  if(Artwork.draw(c,k==='platform'?'platform'+style:k,x,y,size))return;
  const {oval,shape,shade}=brush(c);
  c.save();c.translate(x,y);c.scale(size/96,size/96);c.lineJoin='round';c.lineCap='round';
  const metal=shade('#fffce8','#798899'),ink='#18273b',glass=shade('#d8ffff','#2f7fa7',-25,32);
  if(k!=='satellite')oval(1,22,38,10,'#10151e72');
  function panel(x,y){
   c.save();c.translate(x,y);
   shape('M-15 -6H15L11 6H-19Z','#234175','#c8d6e8',1.5);
   shape('M-17 0H13M-6 -6L-10 6M5 -6L1 6',null,'#709ad0',1);c.restore()
  }
  function dome(x,y,r,tint){
   c.save();c.translate(x,y);c.scale(r,r);
   oval(0,0,25,8,ink);oval(0,-3,24,7,metal);
   shape('M-22 -4A22 22 0 0 1 22 -4Q0 5 -22 -4Z',tint,ink,2);
   shape('M-19 -12Q0 -6 19 -12M0 -26Q-18 -17 -12 -2M0 -26Q18 -17 12 -2M0 -26V-2',null,'#fffdddba',1.6);
   oval(-8,-17,4,2,'#ffffffab');c.restore()
  }
  if(k==='satellite'){
   shape('M-42 -7L-18 -3V7L-42 3Z',shade('#16324a','#d7f4ff'),ink,2);
   shape('M18 -3L42 -7V3L18 7Z',shade('#16324a','#d7f4ff'),ink,2);
   shape('M-40 -2H-20M-40 2H-20M20 -2H40M20 2H40',null,'#7eb6e8',1.2);
   shape('M-20 -13H14Q24 -13 24 0Q24 13 14 13H-20Q-28 13 -28 0Q-28 -13 -20 -13Z',metal,ink,2.4);
   shape('M-14 -5H10',null,color,4);
   shape('M-8 -13V-24',null,ink,2.2);
   oval(-8,-26,3.4,2.2,'#9af8ff');oval(-9,-27,1.4,1,'#fff');
   shape('M6 -2L32 16L28 21L2 3Z',shade('#fffce8','#4a5362'),ink,2);
   shape('M10 1L28 15',null,'#fff6d4',1.6);
   oval(33,19,4.2,3,'#fff1a8');oval(34,18,1.6,1.1,'#fff')
  }else if(k==='weaponsilo'){
   shape('M-34 16H34V22H-34Z','#6a665c',ink,2);
   shape('M-22 16V-8H22V16Z','#8d8a80',ink,3);
   shape('M-18 -8L0 -20L18 -8Z','#4a4e46',ink,2);
   shape('M-16 16V-2H-4V16M6 16V2H16V16Z','#2c312c',ink,2);
   shape('M-30 20H-8M8 20H30',null,'#d6c04a',4);
   trefoil(c,0,-2,1.15,'#e6ff55',ink);
   shape('M-8 8H8',null,color,4)
  }else if(k==='sub'){
   oval(2,8,40,12,ink);
   shape('M-36 6Q-20 -2 8 -2Q30 0 38 8Q18 16 -28 14Q-40 12 -36 6Z',shade('#4a5c68','#1a242e'),ink,3);
   shape('M-8 -2L-2 -18H12L16 -2Z',metal,ink,2);
   shape('M-4 -16H10V-8H-2Z','#22343f',ink,2);
   shape('M-16 4H-4V8H-16ZM2 4H14V8H2ZM18 5H28V8H18Z','#1a242c',ink,1.5);
   shape('M-30 8H24',null,color,5);
   trefoil(c,22,-14,.9,'#e6ff55',ink);
   oval(34,6,3,2,'#fff1a4')
  }else if(k==='hopper'){
   shape('M-46 -2L-22 2V10L-46 6Z',shade('#16324a','#d7f4ff'),ink,2);
   shape('M22 2L46 -2V6L22 10Z',shade('#16324a','#d7f4ff'),ink,2);
   shape('M-44 3H-24M24 3H44',null,'#7eb6e8',1.2);
   shape('M-24 -10H18Q30 -4 24 12H-26Q-32 0 -24 -10Z',metal,ink,2.6);
   shape('M-14 0H12',null,color,4);
   dome(0,-8,.52,glass);
   shape('M-16 10L-30 30M16 10L30 30',null,ink,3.2);
   oval(-30,31,5,2.2,ink);oval(30,31,5,2.2,ink);
   for(const x of [-8,10]){
    c.save();c.translate(x,10);
    shape('M-5 0H5L3 14H-3Z',shade('#fffce8','#4a5362'),ink,1.6);
    shape('M-3 14L0 28L3 14Z',shade('#ebffff','#34b9ff'));
    c.restore()
   }
  }else if(k==='rover'){
   for(const x of [-28,26]){
    oval(x,16,15,15,ink);oval(x,16,11,11,shade('#e7edf2','#5c6878'));oval(x,16,4,4,'#243044');
    shape('M'+(x-9)+' 16H'+(x+9)+'M'+x+' 6V26',null,'#243044',1.3)
   }
   shape('M-34 14H32',null,ink,5);
   shape('M-26 2L-10 -16H18L30 2L22 14H-22Z',metal,ink,2.4);
   shape('M-18 4H6',null,color,4);
   shape('M-2 -6L8 -24H22L28 0Z',glass,ink,2.2);
   oval(26,-2,3.2,2.2,'#fff6aa');
   shape('M-8 -14V-32',null,ink,2.2);
   oval(-8,-34,9,3.2,shade('#fffce8','#9aabb8'));oval(-8,-35,4,1.2,'#fff8');
   shape('M-22 10H-8V16H-22Z','#cbb89a',ink,1.5)
  }else if(k==='crawler'){
   shape('M-40 8H34Q50 16 34 30H-36Q-52 18 -40 8Z','#241c18','#647481',3);
   for(const x of [-26,-10,8,24]){oval(x,18,5.5,5.5,'#1a1614');oval(x,18,2.6,2.6,'#a89888')}
   shape('M-34 -4L-16 -20H14L34 -2L26 14H-30Z',shade('#e09060','#6a342c'),ink,2.6);
   shape('M-26 2H4',null,color,4);
   shape('M0 -8L8 -22H20L28 -2Z',glass,ink,2.2);
   shape('M-32 -2L-44 8H-28Z',shade('#c4b8a4','#4a4038'),ink,2);
   shape('M10 -16V-36',null,ink,2.2);oval(10,-38,3.4,3.4,'#ff6a3a');oval(11,-39,1.3,1.3,'#fff');
   oval(30,0,3.6,2.4,'#fff6aa');
   shape('M-16 12Q2 18 20 8',null,'#e0906088',2.4)
  }else if(k==='platform'){
   shape('M-28 27V0M24 27V0M-27 4L23 23M23 4L-27 23',null,ink,5);
   shape('M-36 -5H36V6H-36Z','#eba846',ink,3);
   shape('M-10 -5L0 -42L12 -5ZM-7 -17L7 -27M-4 -27L8 -17',null,'#532f26',3);
   shape('M-32 -6V-19H-14V-6M17 -6V-14H29V-6',metal,ink,2);
   shape('M-33 0H33',null,color,5);
   shape('M-38 28Q-31 24 -22 28T-5 28M9 26Q21 22 30 27T39 26',null,'#afebf5',3)
  }else if(k==='tribe'){
   for(const [x,y] of [[-15,-7],[16,1],[-9,14]]){
    c.save();c.translate(x,y);
    shape('M-13 -2H13V12H-13Z','#e9bc74','#593e25',2);
    shape('M-19 -2L0 -20L19 -2Q0 3 -19 -2Z','#ae603d','#492e22',2);
    shape('M-3 12V4H3V12','#412e26');c.restore()
   }
  }else if(k==='belt'){
   panel(-21,-16);panel(24,-16);
   shape('M-30 22L-17 -4H17L30 22M0 -12V-36',null,ink,7);
   shape('M-30 22L-17 -4H17L30 22M0 -12V-36',null,metal,4);
   shape('M0 -38L18 -33L0 -28Z',color,ink,2);
   oval(0,11,32,11,ink);oval(0,7,31,10,metal);
   dome(0,5,.9,shade('#fff9c9','#b77c38',-23,28));
   shape('M-21 10Q0 18 21 10',null,ink,4);
   for(let x=-16;x<=16;x+=8)oval(x,14-x*x*.009,2,1.7,'#9af8ff');
   panel(-18,22);panel(23,22)
  }else if(k==='moon'||k==='mars'){
   const mars=k==='mars';
   shape('M-30 4V-27H-23V-3M-26 -28V-36',metal,ink,2.2);
   if(!mars)panel(18,-13);
   if(mars||dense)dome(18,1,.85,glass);
   dome(-9,9,1.14,mars?shade('#ffe8b4','#cb673a',-26,28):glass);
   dome(15,20,.7,glass);
   if(dense>1)dome(-26,20,.58,glass);
   if(!mars)panel(-18,22);
   shape('M0 -18V-37L17 -33L0 -28',color,ink,2)
  }else if(['array','telescope','stationMars','lab','institute','carbonLab','surveyLab'].includes(k)){
   shape('M-4 -12L-12 19H10L3 -13',metal,ink,3);
   if(k!=='array'){
    shape('M-20 -30Q-17 10 23 -6Z',metal,ink,2);
    shape('M0 -19L13 -35',null,ink,2);oval(13,-35,3,3,color)
   }else panel(0,-12);
   panel(-18,14);panel(18,14)
  }else if(['greenbelt','greenhouse','biosphere','iceworks','glacier','iceFarm'].includes(k)){
   dome(-12,2,1,glass);dome(13,17,.9,shade('#edffc7','#348c64',-24,24))
  }else if(['rockMill','oreMine','smelter','exchangeBelt'].includes(k)){
   shape('M-35 19V-10L-12 0V-21L9 -9V-34H21V6H33V22Z',metal,ink,3);
   shape('M-28 5H2M-28 13H2M10 -23H20',null,ink,4);
   shape('M-27 5H-6M-27 13H-6M11 -23H19',null,'#ffbd55',2);
   panel(22,13)
  }else{
   shape('M-32 20V-7L-14 -16V-6L4 -15V-6L17 -15V-27H28V20Z',metal,ink,3);
   shape('M-27 4H12M-27 12H12',null,ink,4);panel(14,17)
  }
  c.restore()
 }
 function lobe(c,x,y,rx,ry,light,mid,dark){
  const g=c.createLinearGradient(x-rx,y-ry,x+rx*.3,y+ry);
  g.addColorStop(0,light);g.addColorStop(.5,mid);g.addColorStop(1,dark);
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=g;c.fill();
  c.lineWidth=2;c.strokeStyle='#3a241c';c.stroke();
  c.beginPath();c.ellipse(x-rx*.28,y-ry*.32,rx*.38,ry*.28,0,0,Math.PI*2);
  c.fillStyle='#fff8ea55';c.fill()
 }
 function detonation(c,thermo){
  if(Artwork.draw(c,thermo?'thermo':'fission',320,180,640,360))return;
  const {oval,shape,shade}=brush(c);
  const sky=c.createLinearGradient(0,0,0,250);
  sky.addColorStop(0,thermo?'#4a2c18':'#243044');
  sky.addColorStop(.62,'#8a4a30');sky.addColorStop(1,'#ffc980');
  c.fillStyle=sky;c.fillRect(0,0,640,360);
  const sun=c.createRadialGradient(320,230,8,320,230,160);
  sun.addColorStop(0,'#fff6d4');sun.addColorStop(.4,'#ffb45a88');sun.addColorStop(1,'#ff954400');
  c.fillStyle=sun;c.fillRect(160,80,320,220);
  for(let row=0;row<3;row++){
   c.fillStyle=['#75424488','#482f3bcc','#222633'][row];
   c.beginPath();c.moveTo(0,268);
   for(let x=0;x<=640;x+=8)c.lineTo(x,214+row*16+Math.sin(x*.04+row)*8);
   c.lineTo(640,268);c.fill()
  }
  const stem=shade('#fff8ee','#e07a3a',40,180);
  shape('M286 250 Q300 150 312 118 Q320 96 328 118 Q340 150 354 250 Z',stem,'#5a3018',2.5);
  lobe(c,250,148,78,36,'#fffaf2','#e7c2a4','#a86848');
  lobe(c,390,146,82,38,'#fffaf2','#e4b898','#9a5840');
  lobe(c,320,112,150,52,'#fffdf8','#f0d2b4','#c47860');
  lobe(c,320,96,96,34,'#ffffff','#ffe8c8','#e0b090');
  if(thermo)lobe(c,320,108,118,40,'#fff','#fff6d0','#ffd27a');
  for(const [x,y,rx,ry,fill] of [[320,196,34,22,'#fff6c4'],[300,214,22,16,'#ffb03a'],[344,210,20,14,'#ff6424'],[320,228,16,12,'#fff']])
   oval(x,y,rx,ry,fill);
  c.fillStyle='#201e20';c.beginPath();c.moveTo(0,268);
  for(let x=0;x<=640;x+=10)c.lineTo(x,258+Math.sin(x*.03)*6);
  c.lineTo(640,360);c.lineTo(0,360);c.fill();
  shape('M92 292 V248 H108 L114 262 H124 V292 Z','#3a2c24','#1a120e',2);
  shape('M108 248 L116 232 L124 248','#5a4034','#1a120e',2);
  shape('M500 300 V262 H548 V300 Z','#2e241c','#1a120e',2);
  shape('M512 262 V246 H536 V262','#4a382c','#1a120e',2);
  c.fillStyle='#6a5a3a';c.fillRect(70,286,520,3)
 }
 function strike(c){
  if(Artwork.draw(c,'strike',320,180,640,360))return;
  const {oval,shape}=brush(c);
  const sky=c.createLinearGradient(0,0,0,360);
  sky.addColorStop(0,'#10182c');sky.addColorStop(1,'#243044');
  c.fillStyle=sky;c.fillRect(0,0,640,360);
  for(let i=0;i<70;i++){c.fillStyle=i%6?'#d5e4ff99':'#fff';c.fillRect((i*97)%640,(i*53)%220,i%5?1.4:2.2,i%5?1.4:2.2)}
  c.save();c.beginPath();c.ellipse(460,470,520,250,0,0,Math.PI*2);c.clip();
  const ground=c.createLinearGradient(0,230,0,360);
  ground.addColorStop(0,'#d7c3ae');ground.addColorStop(.45,'#8d624c');ground.addColorStop(1,'#3a241c');
  c.fillStyle=ground;c.fillRect(0,200,640,160);
  for(const [x,y,rx] of [[180,300,16],[260,286,9],[340,310,12],[520,278,8],[390,268,6]]){
   oval(x,y+2,rx,rx*.45,'#3a241c88');oval(x,y,rx,rx*.42,'#efe2d4');oval(x+2,y+2,rx*.72,rx*.28,'#6a4638')
  }
  c.restore();
  c.beginPath();c.ellipse(460,470,520,250,0,0,Math.PI*2);c.lineWidth=3;c.strokeStyle='#2a1c18aa';c.stroke();
  piece(c,'satellite',150,86,150,'#e8c46a');
  shape('M196 96 L430 236',null,'#5a3018',7);
  shape('M198 94 L424 230',null,'#fff1c4',3);
  c.save();c.translate(300,168);c.rotate(Math.atan2(140,234));
  shape('M-16 -3 H8 L16 0 L8 3 H-16 Z','#fff6d4','#3a241c',1.6);
  oval(-18,0,5,3,'#ff9a2a');oval(-24,0,3,2,'#ffd27a');
  c.restore();
  lobe(c,448,248,36,22,'#fff','#ffd27a','#ff6424');
  lobe(c,448,258,22,12,'#fff6c4','#ffb03a','#c45020');
  shape('M410 270 L432 252 L448 276 L470 250 L492 272',null,'#2a1c18',3);
  oval(448,274,28,8,'#efe2d488');oval(448,276,18,5,'#3a241c66')
 }
 return {piece,terrain,asteroid,vacuum,fallout,detonation,strike,colors}
})();
const Pieces=(()=>{
 const names=['models','units','historical','future','cities-transparent','estates','civic','interiors','skylines','plants','mountains','ships-early','ships-late','districts','imp-renaissance','imp-industrial','imp-modern','imp-future','forts','agents-early','agents-late','tribes'],sheets=names.map(()=>new Image()),cache=new Map();
 const uniforms=['Western','Eastern','Asian','Islamic'];
 const culture=Game.culture;
 function picture(u,p){
  const era=u.eraIndex??0,army=u.key==='recruit',fleet=!!u.ship,spy=!!u.spy;
  // Culture is the column. Era is the row, with the first four eras on one sheet and the later four on the next.
  const sheet=army?(era<4?2:3):fleet?(era<4?11:12):spy?(era<4?19:20):+!!u.old;
  const art=army||fleet||spy?4*(era%4)+culture(p):u.art;
  const source=sheets[sheet],columns=sheet===1?3:4;
  if(!source.naturalWidth)return;
  const color=Game.colors[p.color],id=[sheet,art,color].join('-');
  if(cache.has(id))return cache.get(id);
  const a=document.createElement('canvas'),ctx=a.getContext('2d'),size=source.naturalWidth/columns;
  a.width=a.height=220;
  const x=art%columns*size,y=Math.floor(art/columns)*size;
  ctx.drawImage(source,x+3,y+3,size-6,size-6,0,0,220,220);
  // Game palette shader. Remove light studio backdrops and tint cloth by faction.
  const rgb=color.slice(1).match(/../g).map(v=>parseInt(v,16));
  try{
   const data=ctx.getImageData(0,0,220,220),d=data.data;
   for(let i=0;i<d.length;i+=4){
    let r=d[i],g=d[i+1],b=d[i+2],low=Math.min(r,g,b),high=Math.max(r,g,b),lum=(r+g+b)/3;
    if(sheet===0){
     const alpha=d[i+3];
     d[i+3]=Math.max(0,Math.min(255,(alpha-183)*4.5));
     if(!d[i+3])continue;
    }
    const h=Math.floor(i/880)/220;
    if(h<.19||h>.84||lum<22)continue;
    const mix=(high-low>28&&lum<180)?.72:.31;
    for(let j=0;j<3;j++)d[i+j]=Math.min(255,d[i+j]*(1-mix)+mix*lum*rgb[j]/140);
   }
   ctx.putImageData(data,0,0)
  }catch{ return }
  cache.set(id,a);return a
 }
 function draw(c,u,p,x,y,size){
  if(u.store||u.key==='sub')return Survey.piece(c,u.key,x,y,size,Game.colors[p.color]);
  const piece=picture(u,p);if(!piece)return;
  c.save();c.shadowColor='#13151bcb';c.shadowBlur=3;c.shadowOffsetY=2;
  c.drawImage(piece,x-size/2,y-size/2,size,size);c.restore()
 }
 const layouts={deepmine:[10,0],observatory:[10,1],hydro:[10,2],skiresort:[10,3],silo:[10,4],coal:[9,0],oil:[9,1],farm:[5,0],mill:[5,1],mine:[5,2],market:[5,3],harbour:[6,0],university:[6,1],grid:[9,3],nuclear:[9,2],
  granary:[7,0],library:[7,1],guild:[7,2],station:[7,3],exchange:[13,0],hospital:[13,1],academy:[13,2],archive:[13,3],gardens:[13,4],spire:[13,5]};
 const periods=[[4,0],[4,0],[4,1],[4,2],[6,3],[6,3],[8,0],[8,0]];
 // Same grouping as cities: medieval, Renaissance, Industrial, Modern/Digital, Resilience/Solar.
 const eraLooks=[0,0,1,2,3,3,4,4];
 const eraSheets=[0,14,15,16,17];
 const eraRows=[
  null,
  ['farm','mill','mine','market','harbour'],
  ['farm','mill','mine','market','harbour','university','coal'],
  ['farm','mill','mine','market','harbour','university','coal','oil','deepmine','observatory'],
  ['farm','mill','mine','market','harbour','university','coal','oil','grid','deepmine','observatory','hydro','skiresort','silo']
 ];
 // The city picture stays the one for that era. It does not step into a busier skyline as the city grows.
 function cityFrame(era){
  return periods[era]||periods[0];
 }
 function fortification(c,key,style,x,y,size){
  if(key!=='castle'&&key!=='walls'&&key!=='defences')return false;
  const tone=[
   {stone:'#f0e2c8',shade:'#8d6a43',ink:'#3c2918',roof:'#8d3030',flag:'#a83232',earth:'#6f8f46'},
   {stone:'#e4ddd0',shade:'#5d6848',ink:'#2c3328',roof:'#3d6b45',flag:'#2c4a8d',earth:'#6a8a50'},
   {stone:'#f7f1e6',shade:'#6a4030',ink:'#2a1c16',roof:'#1e3d5c',flag:'#c4a35a',earth:'#87a45a'},
   {stone:'#f6e7c8',shade:'#a88448',ink:'#4a3418',roof:'#2f6f8a',flag:'#1f6b4a',earth:'#8aaa58'}
  ][style]||{stone:'#f0e2c8',shade:'#8d6a43',ink:'#3c2918',roof:'#8d3030',flag:'#a83232',earth:'#6f8f46'};
  c.save();c.translate(x,y);c.scale(size/220,size/220);
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle='#0000002e';c.beginPath();c.ellipse(0,64,78,16,0,0,Math.PI*2);c.fill();
  c.fillStyle=tone.earth;c.beginPath();c.ellipse(0,56,74,18,0,0,Math.PI*2);c.fill();
  const stone=c.createLinearGradient(0,-80,0,50);
  stone.addColorStop(0,'#fff6e4');stone.addColorStop(.45,tone.stone);stone.addColorStop(1,tone.shade);
  function wall(x,y,w,h,fill){
   c.fillStyle=fill||stone;c.strokeStyle=tone.ink;c.lineWidth=4;
   c.beginPath();c.roundRect(x,y,w,h,3);c.fill();c.stroke()
  }
  function teeth(x,y,w,n){
   const step=w/n;
   for(let i=0;i<n;i++)wall(x+i*step+1,y-14,step*.62,16,tone.stone)
  }
  if(key==='defences'){
   c.fillStyle='#9aa196';
   c.beginPath();c.ellipse(0,18,96,40,0,0,Math.PI*2);c.fill();
   c.strokeStyle='#2e332e';c.lineWidth=18;
   c.beginPath();c.moveTo(-78,8);c.lineTo(-28,30);c.lineTo(8,4);c.lineTo(46,32);c.lineTo(86,2);c.stroke();
   c.fillStyle='#d2c4a2';
   for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(i*22,i%2?26:8,12,7,0,0,Math.PI*2);c.fill();c.strokeStyle=tone.ink;c.lineWidth=2;c.stroke()}
   wall(-40,-36,80,48,'#b7b8b0');
   c.fillStyle='#1c201c';c.fillRect(-22,-16,44,8);
   c.fillStyle='#6e726c';c.beginPath();c.arc(48,-8,16,Math.PI,0);c.fill()
  }else if(key==='walls'){
   wall(-96,10,192,46);teeth(-96,-4,192,8);
   wall(-100,-6,28,62);wall(72,-6,28,62);
   c.fillStyle=tone.ink;c.beginPath();c.arc(0,40,18,Math.PI,0);c.lineTo(18,52);c.lineTo(-18,52);c.fill();
   c.fillStyle=tone.roof;c.fillRect(-108,-20,24,16);c.fillRect(84,-20,24,16)
  }else{
   wall(-78,8,40,52);wall(38,8,40,52);wall(-46,-8,92,64);
   teeth(-78,-6,40,2);teeth(38,-6,40,2);teeth(-46,-22,92,4);
   c.fillStyle=tone.roof;c.beginPath();c.moveTo(-46,-22);c.lineTo(0,-58);c.lineTo(46,-22);c.fill();
   c.strokeStyle=tone.ink;c.lineWidth=4;c.stroke();
   c.fillStyle=tone.ink;c.beginPath();c.arc(0,36,16,Math.PI,0);c.lineTo(16,48);c.lineTo(-16,48);c.fill();
   c.fillStyle='#f2e2b0';c.fillRect(-30,-2,10,14);c.fillRect(18,-2,10,14);
   c.strokeStyle=tone.ink;c.beginPath();c.moveTo(0,-58);c.lineTo(0,-84);c.stroke();
   c.fillStyle=tone.flag;c.beginPath();c.moveTo(0,-84);c.lineTo(28,-74);c.lineTo(0,-64);c.fill()
  }
  c.restore();return true
 }
 // Walls use one row per era. City defences continue on the same sheet from the Modern era.
 // A field castle uses the first-row keep, drawn in the owner's culture, in every era.
 function fortFrame(key,era){
  const j=Math.max(0,Math.min(7,era|0));
  if(key==='castle')return [18,0];
  if(key==='walls')return [18,j];
  if(key==='defences')return [18,8+Math.max(0,j-4)];
  return null
 }
 function architecture(c,key,style,era,x,y,size,dense=0){
  if(!Game.buildings[key]&&!Game.interiors.some(a=>a.key===key)||key==='platform'||Game.buildings[key]?.length===4){
   Survey.piece(c,key,x,y,size,Game.colors[style],dense,style);return true
  }
  const look=eraLooks[era]??0;
  // Retain the older paintings as fallbacks while the improvement sheets load.
  if(Artwork.draw(c,key+'-'+(4*look+style),x,y,size))return true;
  const list=eraRows[look],at=list&&!Game.sources.includes(key)?list.indexOf(key):-1;
  const framed=key==='city'?cityFrame(era):(fortFrame(key,era)||(at>=0?[eraSheets[look],at]:layouts[key]));
  const src=framed&&sheets[framed[0]];
  if(!src?.naturalWidth)return fortification(c,key,style,x,y,size);
  const [sheet,row]=framed;
  const id='building-'+sheet+'-'+row+'-'+style;
  let tile=cache.get(id);
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=240;
   const g=tile.getContext('2d'),cols=sheet===8?2:4,unit=src.naturalWidth/cols,rows=sheet===18?12:sheet>=14&&sheet<=17?eraRows[sheet-13].length:sheet===13?6:sheet===10?5:cols;
   const left=style%cols*unit,cellH=src.naturalHeight/rows,top=sheet===8?(style<2?0:619):row*cellH;
   g.drawImage(src,left+2,top+2,unit-4,cellH-4,0,0,240,240);
   if(sheet===5){
    const pixels=g.getImageData(0,0,240,240);
    for(let i=3;i<pixels.data.length;i+=4)pixels.data[i]=Math.max(0,(pixels.data[i]-32)*1.17);
    g.putImageData(pixels,0,0)
   }
   cache.set(id,tile)
  }
  c.drawImage(tile,x-size/2,y-size/2,size,size);
  return true
 }
 const building=(key,p,size=68,era=Game.age(p),dense=0)=>'<canvas class="piece" width="240" height="240" style="width:'+size+'px;height:'+size+'px" data-building="'+key+'" data-style="'+culture(p)+'" data-era="'+era+'" data-dense="'+dense+'"></canvas>';
 // A painted plate for each era and culture: the city, and a civilian man and woman of that age.
 const chronicles=Array.from({length:32},()=>new Image());
 const skies=[
  ['#d5e0ee','#e8c9a4','#6d8a50'],
  ['#b7cbe4','#d9c7a6','#5c7344'],
  ['#f3dcc0','#e7b48a','#7e9456'],
  ['#c4beb6','#8e8680','#5a534c'],
  ['#d0deec','#8eabc4','#4e6858'],
  ['#1a2744','#2a3d5c','#141c2e'],
  ['#d4ecd0','#8fbf90','#3e6b4a'],
  ['#140e32','#2c1a58','#120c28']
 ];
 function plate(c,style,era,color){
  const painting=chronicles[era*4+style];
  if(painting?.naturalWidth){c.drawImage(painting,0,0,c.canvas.width,c.canvas.height);return}
  const w=c.canvas.width,h=c.canvas.height,sky=skies[era]||skies[0];
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,sky[0]);g.addColorStop(.58,sky[1]);g.addColorStop(1,sky[2]);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  if(era===5||era===7){
   c.fillStyle=era===7?'#fff8':'#9fd8ffaa';
   for(let i=0;i<28;i++)c.fillRect(((i*97+era*13)%1000)/1000*w,((i*53+11)%400)/400*h*.5,i%6?1.6:2.6,i%6?1.6:2.6);
  }
  if(era===7){
   const sun=c.createRadialGradient(w*.8,h*.18,6,w*.8,h*.18,78);
   sun.addColorStop(0,'#fff6d2');sun.addColorStop(.45,'#f0b44a');sun.addColorStop(1,'#f0b44a00');
   c.fillStyle=sun;c.beginPath();c.arc(w*.8,h*.18,78,0,Math.PI*2);c.fill();
  }
  c.fillStyle='#00000024';c.beginPath();c.ellipse(w*.5,h*.8,w*.42,h*.12,0,0,Math.PI*2);c.fill();
  architecture(c,'city',style,era,w*.48,h*.56,h*.88);
  architecture(c,'walls',style,era,w*.17,h*.66,h*.44);
  const recruit=Game.unit('recruit');
  if(recruit)draw(c,{...recruit,eraIndex:era},{color,culture:style},w*.84,h*.6,h*.52);
  c.fillStyle=Game.colors[color]||'#c9a36a';c.fillRect(0,h-7,w,7);
 }
 function chronicle(p,era){
  const style=culture(p);
  return '<canvas class="era-plate" width="960" height="540" data-era-plate="'+era+'" data-style="'+style+'" data-color="'+(p.color|0)+'" role="img" aria-label="'+Game.ages[era]+', '+uniforms[style]+'"></canvas>';
 }
 function tribe(c,name,x,y,size){
  const src=sheets[names.indexOf('tribes')];
  if(!src?.naturalWidth)return false;
  const col=name==='Talai'?1:0,id='tribe-'+col;
  let tile=cache.get(id);
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=240;
   const g=tile.getContext('2d'),unit=src.naturalWidth/2;
   g.drawImage(src,col*unit+2,2,unit-4,src.naturalHeight-4,0,0,240,240);
   cache.set(id,tile)
  }
  c.drawImage(tile,x-size/2,y-size/2,size,size);
  return true
 }
 const tribeBadge=(name,size=96)=>'<canvas class="piece" width="240" height="240" style="width:'+size+'px;height:'+size+'px" data-tribe="'+name+'"></canvas>';
 function load(){
  for(const el of document.querySelectorAll('canvas[data-tribe]')){
   const c=el.getContext('2d');c.clearRect(0,0,240,240);
   tribe(c,el.dataset.tribe,120,120,220)
  }
  for(const el of document.querySelectorAll('canvas[data-building]')){
   const c=el.getContext('2d');c.clearRect(0,0,240,240);
   architecture(c,el.dataset.building,+el.dataset.style,+el.dataset.era,120,120,235,+(el.dataset.dense||0))
  }
  for(const el of document.querySelectorAll('canvas[data-piece]')){
   const k=el.dataset.piece,u=Game.unit(k)||Game.agents.find(a=>a.key===k);
   if(!u)continue;
   const p={color:+el.dataset.color,culture:+el.dataset.style},c=el.getContext('2d');
   c.clearRect(0,0,128,128);draw(c,{...u,eraIndex:+el.dataset.era,art:+el.dataset.art,old:el.dataset.old==='1'},p,64,64,122)
  }
  for(const el of document.querySelectorAll('canvas[data-satellite]')){
   const c=el.getContext('2d');c.clearRect(0,0,240,240);
   c.fillStyle='#101820';c.fillRect(0,0,240,240);
   for(let i=0;i<48;i++){c.fillStyle=i%5?'#d5e4ff88':'#fff';c.fillRect((i*47)%240,(i*89)%240,i%7?1.4:2.2,i%7?1.4:2.2)}
   Survey.piece(c,'satellite',120,128,190,'#e8c46a')
  }
  for(const el of document.querySelectorAll('canvas[data-blast]')){
   const c=el.getContext('2d');c.clearRect(0,0,640,360);
   Survey.detonation(c,el.dataset.blast==='thermo')
  }
  for(const el of document.querySelectorAll('canvas[data-strike]')){
   const c=el.getContext('2d');c.clearRect(0,0,640,360);
   Survey.strike(c)
  }
  for(const el of document.querySelectorAll('canvas[data-fallout]')){
   const c=el.getContext('2d');c.clearRect(0,0,240,240);
   c.save();c.translate(120,128);c.scale(2.15,2.15);
   c.beginPath();
   for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c.lineTo(Math.cos(a)*46,Math.sin(a)*40)}
   c.closePath();c.fillStyle=el.dataset.fallout==='sea'?'#1a3a2c':'#5c5844';c.fill();c.clip();
   const {site,fallout}=el.dataset;
   Survey.fallout(c,{type:fallout==='sea'?0:1,style:.4,ruin:site?{key:site}:null},true);
   c.restore()
  }
  for(const el of document.querySelectorAll('canvas[data-era-plate]')){
   const c=el.getContext('2d');
   plate(c,+el.dataset.style,+el.dataset.eraPlate,+el.dataset.color);
  }
 }
 const badge=(u,p,size=48)=>'<canvas aria-hidden="true" class="piece" width="128" height="128" style="width:'+size+'px;height:'+size+'px" data-era="'+(u.eraIndex??0)+'" data-art="'+u.art+'" data-old="'+(+!!u.old)+'" data-piece="'+u.key+'" data-color="'+p.color+'" data-style="'+culture(p)+'"></canvas>';

 // Sheet 10 holds the mountain buildings, one row per building and one column per culture.
 for(const [i,img] of sheets.entries()){
  const src=globalThis.embeddedPieces?.[i]||names[i]&&'assets/'+names[i]+'.png';
  if(!src)continue;
  img.onload=()=>{load();Board.refresh()};
  img.src=src
 }
 for(let era=0;era<8;era++)for(let style=0;style<4;style++){
  const img=chronicles[era*4+style];
  img.onload=()=>{load();if(globalThis.Board)Board.refresh()};
  img.src='assets/chronicle-'+era+'-'+style+'.jpg'
 }
 return {architecture,building,draw,badge,load,culture,uniforms,chronicle,tribe,tribeBadge};
})();
'use strict';
const Board=(()=>{
let W,H,width,height,world,startId,offset,tiles=[];
const {age,colors}=Game,art=new Image();
art.src='assets/atlas.png';
const dx=96,dy=74,rx=48,ry=dy/1.5;
const local=i=>(i-startId+offset*W)%(W*H);
const point=i=>{
 const n=local(i),row=Math.floor(n/W);
 return [(n%W+.5+row%2*.5)*dx,row*dy+ry]
};
function display(game,planet){
 const view=Game.layout(game,game.players[game.active],planet);
 const changed=world!==planet||W!==view.w||H!==view.h;
 state=game;world=planet;W=view.w;H=view.h;startId=view.start;offset=view.offset;
 tiles=state.map.slice(startId,startId+W*H);
 if(world==='belt')tiles=tiles.filter(t=>!Worlds.gap(t));
 if(changed){
  hover=-1;width=(W+.5)*dx;height=(H-1)*dy+2*ry;
  x=0;y=0;zoom=1;resize()
 }
 return changed
}
let movement,targets,canvas,c,w,h,state,zoom=1,x=0,y=0,base=1,chosen,moving,hover=-1,drag,onPick,showGrid=true;
const corners=[[0,-ry],[rx,-ry/2],[rx,ry/2],[0,ry],[-rx,ry/2],[-rx,-ry/2]];
const path=new Path2D();for(let [a,b] of corners)path.lineTo(a,b);path.closePath();
const pattern=document.createElement('canvas');pattern.width=pattern.height=200;
const ctx=pattern.getContext('2d');
for(let i=0;i<4400;i++){
 ctx.fillStyle=i%2?'#ffefc329':'#12261024';ctx.fillRect(Math.random()*200,Math.random()*200,2+Math.random()*4,2)
}
function edges(t,fn){
 const n=local(t.i),row=Math.floor(n/W),shift=row%2;
 [n-W+shift,n+1,n+W+shift,n+W+shift-1,n-1,n-W+shift-1].forEach((id,k)=>{
  if(id<0||id>=W*H||Math.abs(id%W-n%W)>1)return;
  const j=startId+(id-offset*W+W*H)%(W*H);
  if(Game.known(state,state.players[state.active],j)&&!fn(state.map[j]))return;
  c.beginPath();c.moveTo(...corners[k]);c.lineTo(...corners[(k+1)%6]);c.stroke()
 })
}
function sprite(k,x,y,size){
 if(!art.naturalWidth)return;
 const unit=art.naturalWidth/4;
 c.drawImage(art,(k%4)*unit+2,Math.floor(k/4)*unit+2,unit-4,unit-4,x-size*.5,y-size*.5,size,size)
}
const jungleArt=new Image();
jungleArt.onload=()=>{if(canvas)draw()};
jungleArt.src='assets/jungle.png';
function jungleSprite(style){
 if(!jungleArt.naturalWidth)return false;
 const unit=jungleArt.naturalWidth/2,col=style<.5?0:1;
 c.drawImage(jungleArt,col*unit+2,2,unit-4,jungleArt.naturalHeight-4,-39,-50,80,80);
 return true
}
const hasRelief=t=>t.type>=2&&t.type<=6&&!t.tribe&&!t.fallout&&!Game.city(t);
function relief(t){
 if(t.b){
  // Leave the crest or canopy visible behind the improvement, clear of the next hex.
  c.clip(path);c.translate(t.troops?6:-7,-5);c.globalAlpha=.82
 }
 if(t.type===6){
  if(!jungleSprite(t.style)){c.clip(path);Survey.terrain(c,t)}
 }else sprite([0,0,t.style<.55?4:5,7,6,15][t.type],0,-6,t.type===4?92:75);
}
// Put the boat on the seaward side of the quay without revealing uncharted water.
function faceCoast(t,viewer){
 const coast=Game.around(state,t.i).find(u=>!u.type&&Game.known(state,viewer,u.i));
 if(!coast)return;
 const [a,b]=point(t.i),[sx,sy]=point(coast.i);
 c.translate((sx-a)/9,(sy-b)/9);
 if(sx>a)c.scale(-1,1)
}
// World-space charts repeat independently of the actual land and water beneath them.
const chartNames=['Monastic parchment','Mariner’s chart','Portolan atlas','Survey sheet','Aerial grid','Satellite coverage'];
const chartCache=[];
function chartTexture(era){
 if(chartCache[era])return chartCache[era];
 const paper=document.createElement('canvas'),a=paper.getContext('2d'),w=600,h=460;
 paper.width=w*2;paper.height=h*2;a.scale(2,2);
 const [base,ink,red]=[
  ['#d9bd86','#644024','#943f24'],['#eddaa7','#59462c','#8d2632'],['#efdeb4','#264c56','#993b25'],
  ['#d6d7bc','#42584a','#874736'],['#243f53','#a0d5d8','#e5c484']
 ][era];
 let seed=24;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 a.fillStyle=base;a.fillRect(0,0,w,h);
 for(let i=0;i<115;i++){
  const x=rand()*w,y=rand()*h,r=8+rand()*95;
  for(const sx of [x,x<w/2?x+w:x-w])for(const sy of [y,y<h/2?y+h:y-h]){
   const pat=a.createRadialGradient(sx,sy,0,sx,sy,r);
   pat.addColorStop(0,i%3?ink+'0a':'#fff5c422');pat.addColorStop(1,base+'00');
   a.fillStyle=pat;a.fillRect(sx-r,sy-r,2*r,2*r)
  }
 }
 for(let i=0;i<57000;i++){
  a.fillStyle=i%2?ink+'1a':'#fff6cc21';a.fillRect(rand()*w,rand()*h,rand()*2,.7)
 }
 function line(x,y,u,v){a.beginPath();a.moveTo(x,y);a.lineTo(u,v);a.stroke()}
 function circle(x,y,r){a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
 function label(x,y,text,size){
  a.textAlign='center';a.font=era>=3?'bold '+size+'px monospace':'italic '+size+'px Georgia';
  a.fillText(text,x,y)
 }
 a.strokeStyle=ink;a.fillStyle=ink;a.lineWidth=.8;a.globalAlpha=.2;
 if(era<3){
  for(let i=0;i<10;i++){
   const x=60*i+30;
   a.beginPath();a.moveTo(x,0);a.quadraticCurveTo(x+(x-300)*.17,230,x,460);a.stroke()
  }
  for(let i=0;i<8;i++)line(0,i*57.5+28,w,i*57.5+28);
  if(era)for(let j=0;j<16;j++){
   const b=j*Math.PI/8;a.strokeStyle=j%2?red:ink;
   line(156,137,156+800*Math.cos(b),137+800*Math.sin(b))
  }
  a.globalAlpha=.62;a.strokeStyle=ink;a.save();a.translate(156,137);
  for(const r of [39,43,57,62])circle(0,0,r);
  for(let j=0;j<72;j++){line(0,57,0,j%3?60:64);a.rotate(Math.PI/36)}
  for(let j=0;j<16;j++){
   const r=j%2?33:j%4?51:72;
   a.fillStyle=j%4?ink:red;
   a.beginPath();a.moveTo(0,-r);a.lineTo(8,-8);a.lineTo(0,0);a.fill();
   a.lineTo(-8,-8);a.closePath();a.stroke();a.rotate(Math.PI/8)
  }
  a.fillStyle=ink;circle(0,0,10);label(0,-77,'N',19);label(-84,5,'W',15);label(84,5,'E',15);label(0,89,'S',15);a.restore();
  a.globalAlpha=.37;a.lineWidth=1.4;
  for(let i=0;i<20;i++){
   const x=24+rand()*500,y=25+rand()*385;if(Math.hypot(x-156,y-137)<95)continue;
   for(let j=0;j<3;j++){
    a.save();a.translate(x+j%2*7,y+j*5);a.stroke(new Path2D('M0 0q6 5 12 0q6 5 12 0q6 5 12 0'));a.restore()
   }
  }
  a.save();a.translate(430,296);a.lineWidth=1.8;a.globalAlpha=.64;
  if(era===0){
   a.stroke(new Path2D('M-71 -14Q-50 -38 -23 -21Q7 -3 24 -10C44 -16 35 -31 56 -30Q49 -23 51 -18Q59 -21 70 -16C56 -14 55 -4 38 -4C10 -3 -6 26 -49 15Q-65 11 -71 -14ZM-70 -9Q-60 1 -44 -2M-65 -5Q-49 17 -27 7M-22 -5Q-22 10 -6 15L-10 0M-42 -29Q-48 -54 -60 -39Q-54 -44 -42 -29Q-34 -53 -23 -42Q-34 -46 -42 -29'));
   circle(-51,-13,2.5);
   for(let j=0;j<8;j++)line(-36+j*6,-20+j*2,-41+j*6,-15+j*2)
  }else{
   a.stroke(new Path2D('M-56 3L-22 9L40 4L62 -7L36 20H-34ZM-5 10V-69L20 -62L-5 -57M-40 6V-41M30 6V-46M-28 -46H19Q10 -24 20 -8L-28 -6Q-40 -24 -28 -46ZM26 -39Q44 -24 51 -9L28 -4ZM-37 -33L-57 -5H-36Z'));
   for(let j=0;j<7;j++)circle(-26+9*j,13,1.6)
  }
  for(let j=0;j<3;j++){a.translate(0,5);a.stroke(new Path2D('M-68 21q9 4 18 0t18 0t18 0t18 0t18 0t18 0t18 0'))}
  a.restore();
 }else{
  a.strokeStyle=ink;
  for(let x=25;x<w;x+=50)line(x,0,x,h);
  for(let y=23;y<h;y+=46)line(0,y,w,y);
  a.globalAlpha=.55;
  for(let x=25;x<w;x+=100)for(let y=23;y<h;y+=92){
   line(x-4,y,x+4,y);line(x,y-4,x,y+4)
  }
  if(era===3){
   for(let j=0;j<9;j++){
    a.beginPath();for(let k=0;k<=100;k++){
     const b=k*Math.PI/50,r=21+j*8+7*Math.sin(b*3)+6*Math.cos(b*5);
     a.lineTo(139+r*Math.cos(b)*1.26,146+r*Math.sin(b))
    }a.stroke()
   }
   a.fillStyle=red;label(404,283,'△   1 / 250 000',15);
   for(let i=0;i<6;i++)a.fillRect(344+i*20,301,20,i%2?2:6)
  }else{
   for(let j=1;j<=4;j++)circle(125,115,j*24);
   line(17,115,233,115);line(125,9,125,221);
   a.fillStyle=red;label(389,297,'[ NO IMAGERY ]',16);
   for(let i=0;i<21;i++)line(310+i*8,313,310+i*8,i%5?318:324)
  }
 }
 a.fillStyle=ink;a.globalAlpha=.77;
 label(412,109,era<3?'Terra  Incognita':'TERRA  INCOGNITA',era<3?25:18);
 a.strokeStyle=red;line(302,122,522,122);
 label(153,353,era<3?'T E R R A   I N C O G N I T A':'UNSURVEYED',era<3?14:16);
 return chartCache[era]=paper
}
// Eras without a painted chart (null) use the generated chartTexture instead.
const illustrations=['parchment','mariner','renaissance','victorian','aerial'].map(name=>{
 const image=new Image();if(name){image.onload=draw;image.src='assets/'+name+'.png'}return image
});
function drawChart(viewer){
 const era=age(viewer);
 if(era>=5)return;
 const shape=new Path2D();
 for(const t of tiles){
  if(Game.known(state,viewer,t.i))continue;
  const [a,b]=point(t.i);shape.addPath(path,new DOMMatrix().translate(a,b))
 }
 c.save();
 const image=illustrations[era],loaded=!!image.naturalWidth;
 const pat=c.createPattern(loaded?image:chartTexture(era),'repeat');
 pat.setTransform(loaded?new DOMMatrix().scale(width/image.naturalWidth,height/image.naturalHeight):new DOMMatrix().scale(.5));
 c.lineJoin='round';c.strokeStyle='#22190850';c.lineWidth=10;c.stroke(shape);
 c.strokeStyle=era===4?'#8fb4b9':'#79532e';c.lineWidth=4;c.stroke(shape);
 c.strokeStyle=pat;c.lineWidth=1;c.stroke(shape);c.fillStyle=pat;c.fill(shape);
 c.restore()
}
// A single painting reaches beyond the pan limits, even in the whole-map view.
let shallows;
function drawOcean(scale){
 const water=Artwork.get('ocean')||Artwork.get('sea'),shoal=Artwork.get('shoal');
 if(shoal&&!shallows)shallows=c.createPattern(shoal,'repeat');
 if(!water)return false;
 const mx=.75*w/scale,my=.75*h/scale;
 c.save();c.globalAlpha=.78;
 c.drawImage(water,-mx,-my,width+2*mx,height+2*my);
 c.restore();return true
}
function ground(t,paint){
 const variant=Math.floor(t.style*3);
 const key=t.type===1?'meadow'+variant:t.type;
 const alternate=t.world&&variant&&Artwork.get(t.type+(variant===1?'a':'b'));
 const tile=!t.fallout&&(alternate||Artwork.get(key));
 if(tile){
  c.save();c.clip(path);
  // Only cities mute the underlying terrain.
  c.globalAlpha=Game.city(t) ? .52 : t.world ? .88 : t.type>=7 ? .84 : .68;
  const detail=(t.style*13)%1;
  if(t.world)c.rotate((detail-.5)*.6);
  else if(detail<.5)c.scale(-1,1);
  const size=t.type===13?102:110+detail*20;
  c.drawImage(tile,-size/2,-size/2,size,size);
  c.restore();return
 }
 c.fillStyle=paint;c.globalAlpha=t.world?.38:1;c.fill(path);c.globalAlpha=1;
 if(!t.fallout&&t.type>6){c.save();c.clip(path);Survey.terrain(c,t);c.restore()}
 if(t.type===1&&!Game.city(t)&&!t.fallout){
  c.strokeStyle='#586a31a1';c.lineWidth=1.5;
  for(let i=0;i<5;i++){
   const a=Math.sin(t.i+i*13)*33,b=Math.cos(t.i*37+i)*21;
   c.beginPath();c.moveTo(a-2,b-4);c.lineTo(a,b);c.lineTo(a+3,b-5);c.stroke()
  }
 }
}
function draw(){
 if(!canvas?.isConnected)return;
 const scale=zoom*base,dpr=Math.min(devicePixelRatio||1,2);
 c.setTransform(dpr,0,0,dpr,0,0);
 const space=world!=='earth',belt=world==='belt',sea=c.createLinearGradient(0,0,w,h);
 sea.addColorStop(0,'#163f54');sea.addColorStop(.5,'#266276');sea.addColorStop(1,'#103044');
 c.fillStyle=space?'#0b1324':sea;c.fillRect(0,0,w,h);
 if(space){
  const glow=c.createRadialGradient(w*.65,h*.36,0,w*.65,h*.36,w*.85);
  glow.addColorStop(0,belt?'#203d52':world==='moon'?'#374660':'#592e33');glow.addColorStop(1,'#060e1d');
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  for(let j=0;j<500;j++){
   c.fillStyle=j%4?'#dde6f578':'#ffffffc4';
   c.fillRect((j*227.5)%w,((j*j+14)*41)%h,j%11?1:2,j%11?1:2)
  }
 }
 c.translate(w/2+x,h/2+y);c.scale(scale,scale);c.translate(-width/2,-height/2);
 c.lineCap='round';
 if(belt){
  // Distant fragments follow the same arc as the playable asteroids.
  for(let j=0;j<760;j++){
   const u=j*1.618%1.5-.75,a=width*(.5+u);
   const b=height*(.34+1.34*u*u+.34*Math.sin(j*13)+.1*Math.cos(j*97));
   const r=j%13?1+j%3:5;
   c.fillStyle=j%4?'#8ba0b44f':'#e6ca9470';
   c.beginPath();c.ellipse(a,b,r,r*.56,j,0,Math.PI*2);c.fill()
  }
 }
 c.lineWidth=1.6;c.strokeStyle='#a0e9e92b';
 if(!space&&!drawOcean(scale))for(let j=-6;j<=H+6;j++)for(let i=-10;i<=W+10;i++){
  const a=i*90+Math.sin(j*i)*34,b=j*55+Math.sin(i+j*17)*20;
  c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+6,b+4,a+11,b);c.quadraticCurveTo(a+16,b+4,a+22,b);c.stroke()
 }
 const viewer=state.players[state.active];
 drawChart(viewer);
 const paint=c.createPattern(pattern,'repeat');
 // Reuse visible positions across the water, ground, border and piece passes.
 // Leave room for labels and coastal strokes that extend past a hex.
 const visible=[],cx=width/2-x/scale,cy=height/2-y/scale;
 for(const t of tiles){
  if(!Game.known(state,viewer,t.i))continue;
  const [a,b]=point(t.i);
  if(Math.abs(a-cx)<=w/(2*scale)+80&&Math.abs(b-cy)<=h/(2*scale)+80)visible.push({t,a,b})
 }
 function each(fn,water=false){
  for(const {t,a,b} of visible){
   if(!t.type&&!water)continue;
   c.save();c.translate(a,b);fn(t);c.restore()
  }
 }
 if(!belt){
  if(!space&&shallows)each(()=>{
   c.lineWidth=31;c.strokeStyle=shallows;c.globalAlpha=.46;c.stroke(path)
  });
  each(()=>{
   c.lineWidth=18;c.strokeStyle=space?'#8ea5ff2b':'#98e6de70';c.stroke(path);
   c.lineWidth=space?4:9;c.strokeStyle=space?'#b3c8dd':'#f1dfaf';c.stroke(path)
  })
 }
 each(t=>{
  if(belt){
   if(Worlds.vacuum(t))return Survey.vacuum(c,t,path);
   c.fillStyle=t.owner>=0&&!t.camp?colors[state.players[t.owner].color]+'54':'#070e213d';c.fill(path);
   c.strokeStyle='#b0d0e137';c.lineWidth=1.2;c.stroke(path);
   Survey.asteroid(c,t);return
  }
  c.fillStyle=t.fallout?(t.type?'#5c5844':'#1a3a2c'):Survey.colors[t.type]||['',['#a4b961','#a5b761','#b6bf70','#b4bc66'][Math.floor(t.style*4)],'#7a9d58','#b0a268','#98926a','#aaba69'][t.type];
  c.strokeStyle=c.fillStyle;c.lineWidth=1.6;c.stroke(path);c.fill(path);
  ground(t,paint);
  if(t.owner>=0&&!t.camp){c.fillStyle=colors[state.players[t.owner].color]+'54';c.fill(path)}
  if(showGrid){c.lineWidth=1.4;c.strokeStyle='#283c2c55';c.stroke(path)}
  if(hasRelief(t))relief(t)
 });
 each(t=>{
  if(t.owner>=0&&!t.camp){
   const col=colors[state.players[t.owner].color];
   c.strokeStyle='#2b201bbf';c.lineWidth=8;edges(t,u=>u.owner!==t.owner||u.camp);
   c.strokeStyle=col;c.lineWidth=5;edges(t,u=>u.owner!==t.owner||u.camp)
  }
 });
 each(t=>{
  const p=state.players[t.owner];
  if(t.tribe){
   if(!Pieces.tribe(c,t.tribe,0,-8,78))Survey.piece(c,'tribe',0,-6,81);
   const label=t.tribe+' · '+t.guard;
   c.font='bold 19px Georgia';c.textAlign='center';c.textBaseline='middle';
   const wide=Math.min(142,c.measureText(label).width+18);
   c.fillStyle='#0a1527f7';c.strokeStyle='#e8c46a';c.lineWidth=3;
   c.beginPath();c.roundRect(-wide/2,19,wide,28,5);c.fill();c.stroke();
   c.fillStyle='#fff5cf';c.fillText(label,0,34,wide-12);
  }else if(t.fallout){
   c.save();c.clip(path);Survey.fallout(c,t);c.restore()
  }else if(t.b){
   const city=Game.city(t);
   if(!city){c.globalAlpha=.94;c.imageSmoothingQuality='medium'}
   if(t.world){
    const size=city?82:belt?48:57,ay=city?-6:belt?7:0;
    Survey.piece(c,city?world:t.b,t.troops?-12:0,ay,size,colors[p.color]);
    if(city&&p?.drivers?.[t.world])Survey.piece(c,'satellite',24,-30,34,colors[p.color]);
    return
   }
   // Sit below the tree line and ridges, but centre improvements on open ground.
   const raised=hasRelief(t)&&t.b!=='harbour';
   if(t.b==='harbour'&&!t.troops)faceCoast(t,viewer);
   const size=city?(t.troops?70:82):t.type===4?65:62;
   const ax=t.troops?-10:raised?4:0,ay=city?-8:raised?4:0;
   if(!Pieces.architecture(c,t.b,Pieces.culture(p),age(p),ax,ay,size)){
    const id=city?[0,0,1,2,2,3,3,12][age(p)]:Game.buildings[t.b][4];
    sprite(id,ax,ay,size)
   }
  }
 });
 const start=state.map[moving];
 const reachable=targets??(!start?[]:start.fleet?Game.routes(state,start):Game.armyTargets(state,state.players[state.active],start));
 each(t=>{
  const discovered=Game.discovered(state,viewer,t);
  const rig=discovered&&t.platform!==undefined?state.players[t.platform]:null;
  if(!t.type){
   if(t.fallout){c.save();c.clip(path);Survey.fallout(c,t,discovered);c.restore()}
   c.lineWidth=1.3;c.strokeStyle='#c3e3e627';c.stroke(path);
   if(rig){
    // A visiting fleet can belong to a different nation than the rig.
    const size=t.fleet?56:79,px=t.fleet?-12:0,py=t.fleet?-8:-2;
    c.beginPath();c.ellipse(px,py+size*.34,size*.42,size*.14,0,0,Math.PI*2);
    c.fillStyle='#102033ab';c.fill();c.strokeStyle='#102033';c.lineWidth=5;c.stroke();
    c.strokeStyle=colors[rig.color];c.lineWidth=3;c.stroke();
    Survey.piece(c,'platform',px,py,size,colors[rig.color],0,Pieces.culture(rig))
   }
  }
  if(t.i===hover){c.fillStyle='#fff9d642';c.fill(path)}
  if(reachable.includes(t.i)){c.lineWidth=5;c.strokeStyle='#20171488';c.stroke(path);c.strokeStyle='#fff5c4';c.setLineDash([6,5]);c.lineWidth=3;c.stroke(path)}
  if(t.i===chosen||t.i===moving){
    c.setLineDash([]);c.lineWidth=8;c.strokeStyle='#663506c9';c.stroke(path);c.lineWidth=5;c.strokeStyle='#fff1af';c.stroke(path)
  }
  if(discovered){
   const r=Game.resources[t.resource];
   c.save();c.setLineDash([]);c.translate(28,t.fallout&&t.type?16:t.fleet&&t.cargo?3:-22);
   c.fillStyle='#102033';c.lineWidth=2;c.strokeStyle=r.color;
   c.beginPath();c.roundRect(-10,-10,20,20,5);c.fill();c.stroke();
   c.fillStyle=r.color;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Arial';c.fillText(r.symbol,0,1);c.restore()
  }
  if(state.flights.some(f=>f.to===t.i&&f.by===viewer.id)){
   c.setLineDash([]);c.lineWidth=4;c.strokeStyle='#9cffff';c.stroke(path)
  }
  if(t.owner<0)return;
  const p=state.players[t.owner],col=colors[p.color];
  c.textAlign='center';c.textBaseline='middle';
  if(t.name){
    let label=(p.capital===t.i?'★ ':'')+t.name+(Game.city(t)&&t.pop?' · '+t.pop:'');
    c.font='bold 19px Georgia';
    let size=Math.min(142,c.measureText(label).width+18);
    c.fillStyle='#0a1527f7';c.strokeStyle=col;c.lineWidth=3;
    c.beginPath();c.roundRect(-size/2,19,size,28,5);c.fill();c.stroke();
    c.fillStyle='#fff5cf';c.fillText(label,0,34,size-12)
  }
  if(t.troops){
   const front=t.vessel==='sub'?{...Game.unit('sub'),eraIndex:age(p)}:Game.force(p,!!t.fleet,t.world);
   const docked=t.fleet&&rig;
   const a=docked?9:t.fleet?0:t.b?19:0;
   c.setLineDash([]);
   c.beginPath();c.ellipse(a,docked?26:t.b?13:23,docked?26:t.b?22:31,9,0,0,Math.PI*2);
   c.fillStyle='#18202ac9';c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();
   if(!t.fleet&&!t.b&&t.troops>1)Pieces.draw(c,front,p,-14,-10,59);
   if(docked)Pieces.draw(c,front,p,a,11,68);
   else Pieces.draw(c,front,p,t.fleet?0:t.b?18:9,t.b?-13:-7,t.fleet?81:t.b?61:75);
   c.fillStyle='#0a1527';c.strokeStyle=col;c.lineWidth=2.5;
   c.beginPath();c.arc(-28,-22,12,0,Math.PI*2);c.fill();c.stroke();
   c.font='bold 15px Arial';c.fillStyle='white';c.fillText(t.troops,-28,-21,20);
   // Troops aboard a fleet: a gold badge on the opposite side.
   if(t.fleet&&t.cargo){
    c.fillStyle='#e8c46a';c.strokeStyle=col;c.lineWidth=2.5;
    c.beginPath();c.arc(28,-22,12,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#0a1527';c.fillText(t.cargo,28,-21,20)
   }
  }
  if(Game.pad(t)){
   c.save();c.translate(26,Game.discovered(state,viewer,t)?3:-26);c.setLineDash([]);
   c.fillStyle='#0b172b';c.strokeStyle=col;c.lineWidth=2;
   c.beginPath();c.roundRect(-15,-10,30,20,5);c.fill();c.stroke();
   c.font='bold 14px Arial';c.fillStyle='#e9daac';c.fillText('↑ '+(t.ships||0),0,1);c.restore()
  }
  if(t.agent){
   const a=Game.agents.find(a=>a.key===t.agent.key);
   const sender=state.players[t.agent.by];
   if(a&&sender)Pieces.draw(c,{...a,eraIndex:age(sender)},sender,-26,-4,48)
  }
 },true);
 const shadow=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.hypot(w,h)*.56);
 shadow.addColorStop(0,'#0000');shadow.addColorStop(1,'#02101d80');c.setTransform(dpr,0,0,dpr,0,0);c.fillStyle=shadow;c.fillRect(0,0,w,h)
}
art.onload=draw;
function bound(){
 const mx=Math.max(0,width*base*zoom/2-w*.24),my=Math.max(0,height*base*zoom/2-h*.24);
 x=Math.max(-mx,Math.min(mx,x));y=Math.max(-my,Math.min(my,y))
}
function resize(){
 if(!canvas?.isConnected)return;
 const ratio=Math.min(devicePixelRatio||1,2);w=canvas.clientWidth;h=canvas.clientHeight;
 canvas.width=w*ratio;canvas.height=h*ratio;c=canvas.getContext('2d');
 // Leave both polar rims visible between the map switcher and status line.
 const expanded=world==='earth'&&H>state.homeH;
 const inset=expanded||world!=='earth'?(h<420?84:136):20;
 base=Math.max(.03,Math.min((w-16)/width,(h-inset)/height));bound();draw()
}
function focus(i){
 display(state,Game.body(state.map[i]));
 zoom=Math.min(7,Math.max(1.1,Math.min(1.12,w/850,h/600)/base));
 let [a,b]=point(i);x=(width/2-a)*base*zoom;y=(height/2-b)*base*zoom;
 const mx=Math.max(0,(width*base*zoom-w)/2),my=Math.max(0,(height*base*zoom-h)/2);
 x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));bound();draw()
}
function adjust(f,a=0,b=0){
 if(!f){x=0;y=0;zoom=1}
 else{let z=Math.max(.95,Math.min(8,zoom*f));x=a+(x-a)*z/zoom;y=b+(y-b)*z/zoom;zoom=z}
 bound();draw()
}
function locate(e){
 const r=canvas.getBoundingClientRect(),a=(e.clientX-r.left-w/2-x)/(base*zoom)+width/2,b=(e.clientY-r.top-h/2-y)/(base*zoom)+height/2;
 let found=-1;
 for(const {i} of tiles){
  let [u,v]=point(i);if(Math.abs(a-u)<rx&&Math.abs(b-v)<=ry-Math.abs(a-u)*ry/(rx*2)){found=i;break}
 }
 return found;
}
function init(board,game,pick){
 world=null;
 canvas=board;state=game;chosen=game.players[game.active].capital;moving=null;targets=null;movement=null;hover=-1;onPick=pick;focus(chosen);
 canvas.onwheel=e=>{e.preventDefault();adjust(e.deltaY<0?1.12:1/1.12,e.offsetX-w/2,e.offsetY-h/2)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y];canvas.style.cursor='grabbing'};
 canvas.onpointermove=e=>{
   if(drag){x=drag[2]+e.clientX-drag[0];y=drag[3]+e.clientY-drag[1];bound();draw()}
   else{let n=locate(e);if(n!==hover){hover=n;draw()}}
 };
 canvas.onpointerup=e=>{
   canvas.style.cursor='grab';
   if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){const n=locate(e);if(n>=0)onPick(n)}
   drag=null
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerleave=()=>{hover=-1;draw()};
}
window.addEventListener('resize',resize);
return {chartNames,init,adjust,focus,refresh:draw,update(game,i,m,k,destinations){chosen=i;moving=m;movement=k;targets=destinations;display(game,Game.body(game.map[i]));draw()}};
})();
