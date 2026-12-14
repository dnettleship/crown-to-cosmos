'use strict';
// The scene uses the same tinted, era-specific pieces as the map. Time is in milliseconds.
const Combat=(()=>{
 const sky=new Image();
 sky.src='assets/kingdom.png';
 const phase=(t,start,duration)=>Math.min(1,Math.max(0,(t-start)/duration));
 const ease=x=>x*x*(3-2*x);
 const titles={land:'Land battle',sea:'Naval battle',coast:'Coastal assault',landing:'Troop landing'};
 function result(b){
  const win=b.attacker.after>0;
  if(b.kind==='sea')return win?'Defending fleet sunk':'Attacking fleet sunk';
  if(b.kind==='coast'&&!win)return 'Attacking fleet sunk';
  if(b.city)return b.city+(win?' captured':' holds');
  if(b.kind==='coast')return 'Coastal army defeated';
  if(b.kind==='landing')return win?'Landing secured':'Landing repelled';
  return win?'Land taken':'Attack repelled'
 }

 function landscape(c,w,kind,t,world){
  const sea=kind==='sea',coast=kind==='coast',landing=kind==='landing';
  const scene=Artwork.get('scene-'+(world||(landing?'coast':kind)));
  if(scene){
   // For landings, keep the shore on the left under the transport.
   const width=Math.max(landing?w*1.54:w,124*scene.width/scene.height);
   c.drawImage(scene,landing?w*.23-width*.5:(w-width)/2,0,width,124);
   return
  }
  const shore=sea?w:coast?w*.55:landing?w*.23:0;
  function fill(top,bottom,y,h){
   const g=c.createLinearGradient(0,y,0,y+h);
   g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,y,w,h)
  }
  if(world){
   const moon=world==='moon',belt=world==='belt';
   fill('#060c1c',belt?'#203d52':moon?'#33465e':'#bb6c53',0,82);
   for(let j=0;j<90;j++){c.fillStyle='#fff9';c.fillRect((j*653)%w,j*j%71,1.5,1.5)}
   if(belt){
    for(let j=0;j<18;j++){
     c.save();c.translate((j*103)%w,9+j*j%46);c.scale(.12+j%4*.06,.12+j%4*.06);
     Survey.asteroid(c,{type:19+j%4,style:j/18});c.restore()
    }
   }
   c.fillStyle=moon?'#82b4db':'#ffe5a9';c.beginPath();c.arc(w*.5,30,moon?14:8,0,2*Math.PI);c.fill();
   for(let j=0;j<3;j++){
    c.fillStyle=(belt?['#65778a','#555361','#3a3647']:moon?['#aaaebb','#797d90','#535768']:['#db9169','#bc623f','#934330'])[j];
    c.beginPath();c.moveTo(0,90);
    for(let x=0;x<w+5;x+=5)c.lineTo(x,56+j*10+Math.sin(x*.055+j)*5+Math.cos(x*.16+j)*2);
    c.lineTo(w,90);c.fill()
   }
   fill(belt?'#6e6668':moon?'#848697':'#b96443','#221e2b',80,44);return
  }
  fill('#344762','#ffc980',0,82);
  if(sky.naturalWidth)c.drawImage(sky,sky.width*.39,0,sky.width*.61,sky.height*.19,0,0,w,78);
  const glow=c.createRadialGradient(w/2,66,6,w/2,66,125);
  glow.addColorStop(0,'#fffacf');glow.addColorStop(.38,'#ffc264aa');glow.addColorStop(1,'#ff954400');
  c.fillStyle=glow;c.fillRect(0,0,w,78);
  c.fillStyle='#fff8d4';c.beginPath();c.arc(w/2,62,11,0,Math.PI*2);c.fill();
  // Distant ridgelines fade into the sun.
  for(let row=0;row<3;row++){
   c.fillStyle=['#75424488','#482f3bbc','#222633'][row];
   c.beginPath();c.moveTo(0,82);
   for(let x=0;x<=w+3;x+=3){
    const d=Math.abs(2*x/w-1);
    c.lineTo(x,66+row*5-d*(sea?9:26-row*4)+Math.sin(x*.053+row*4)*4+Math.cos(x*.18)*1.6+Math.sin(x*5))
   }
   c.lineTo(w,82);c.fill()
  }
  fill('#96734a','#201e20',76,48);
  if(shore){
   c.save();c.beginPath();c.moveTo(0,76);c.lineTo(shore,76);c.lineTo(shore+(sea?0:28),124);c.lineTo(0,124);c.clip();
   fill('#597b89','#102539',76,48);
   for(let i=0;i<185;i++){
    const y=i*17%47,x=(i*151%w)+Math.sin(t*.003+i)*4;
    c.fillStyle=Math.abs(x-w*.5)<25+y*.6?'#ffcf87ad':i%3?'#9bd2dc52':'#0c20357d';
    c.fillRect(x,76+y,5+i%21,1+y/65)
   }
   c.restore()
  }
  for(let i=0;i<130;i++){
   const x=i*113%w,y=i*31%47;
   if(x<shore+y*.58&&shore)continue;
   c.fillStyle=i%3?'#28191c69':'#ffc47755';c.fillRect(x,77+y,2+i%10,1+y/50)
  }
 }

 function banner(c,x,dir,color,t,drop){
  if(drop===1)return;
  c.save();c.translate(x,103+drop*112);c.scale(dir,1);
  c.fillStyle='#39271e';c.fillRect(-1,-85,3,86);
  c.fillStyle='#ffdb8a';c.fillRect(-1,-87,2,87);
  c.beginPath();c.arc(0,-87,3,0,Math.PI*2);c.fill();
  const wave=Math.sin(t*.008)*3;
  c.beginPath();c.moveTo(0,-81);c.quadraticCurveTo(15,-84+wave,35,-77-wave);
  c.lineTo(27,-67-wave);c.lineTo(35,-56-wave);c.quadraticCurveTo(15,-63+wave,0,-60);
  c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.3;c.strokeStyle='#ffe3a4';c.stroke();
  c.translate(13,-70);c.rotate(Math.PI/4);c.fillStyle='#fff1c5';c.fillRect(-3,-3,6,6);c.restore()
 }

 // Effects are sampled at replay time. No particles to clean up or random
 // positions that change when the frame rate drops.
 function line(c,x,y,X,Y,color,width){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
  c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#ffffeb');g.addColorStop(.28,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function smoke(c,x,y,dir,f,size,dark=false){
  if(f<=0||f>=1)return;
  c.save();
  for(let i=0;i<9;i++){
   const r=size*(.23+f)*(.8+.24*Math.sin(i*13));
   const X=x+dir*(f*28+Math.cos(i*11)*r),Y=y-42*f+Math.sin(i*5)*r*.71;
   const cloud=c.createRadialGradient(X,Y-r*.35,0,X,Y,r);
   cloud.addColorStop(0,dark?'#75615b':'#fff7df');
   cloud.addColorStop(.64,dark?'#382e2b':'#c9c6bf');
   cloud.addColorStop(1,dark?'#39282500':'#92878000');
   c.globalAlpha=(1-f)*.62;c.fillStyle=cloud;c.fillRect(X-r,Y-r,2*r,2*r)
  }
  c.restore()
 }
 function sparks(c,x,y,f,size,water=false){
  if(f<0||f>=1)return;
  c.save();c.globalAlpha=1-f;
  for(let i=0;i<20;i++){
   const vx=size*Math.sin(i*2.4),vy=-size*(.28+i*7%19/9);
   const at=a=>[x+vx*a,y+vy*a+size*1.9*a*a];
   line(c,...at(f*.84),...at(f),water?'#c3efff':i%2?'#ffad43':'#fff2a3',1+i%3*.64)
  }
  c.restore()
 }
 function blast(c,x,y,ms,size,water){
  const f=ms/950;
  if(f<0||f>=1)return;
  smoke(c,x,y,-1,f,size,true);
  if(f<.52){
   c.save();c.globalAlpha=1-(f/.52)**2;
   for(let i=0;i<10;i++){
    const r=size*(.26+f*1.75);
    glow(c,x+Math.cos(i*2.4)*r,y-f*48+Math.sin(i*2.4)*r*.78,
     r*(.72+.25*Math.cos(i*4)),i%2?'#ff5011':'#ff9422')
   }
   glow(c,x,y-f*48,size*(.97-f),'#ffd43e');c.restore()
  }
  sparks(c,x,y,f*1.52,size*1.9,water)
 }

 // Follow a curved flight path and orient each sprite along its tangent.
 function shot(c,x,y,r){
  const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.15,x,y,r);
  g.addColorStop(0,'#fff6df');g.addColorStop(.5,'#8d8478');g.addColorStop(1,'#2a241c');
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=g;c.fill();
  c.strokeStyle='#18273b';c.lineWidth=Math.max(.6,r*.22);c.stroke()
 }
 function muzzle(c,x,y,angle,heavy,fade){
  c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=fade;
  c.beginPath();c.ellipse(heavy?8:5,0,heavy?11:6,heavy?4:2.4,0,0,Math.PI*2);c.fillStyle='#fff6d0';c.fill();
  c.beginPath();c.ellipse(heavy?12:7,0,heavy?7:4,heavy?2.6:1.6,0,0,Math.PI*2);c.fillStyle='#ff9a2a';c.fill();
  c.strokeStyle='#5a3018';c.lineWidth=1;c.stroke();c.restore()
 }
 function flight(c,x,y,X,Y,f,h,missile){
  const point=a=>[x+(X-x)*a,y+(Y-y)*a-h*4*a*(1-a)];
  const angle=Math.atan2(Y-y-4*h*(1-2*f),X-x);
  if(missile)for(let j=1;j<=5;j++){
   const a=f-j*.06;if(a<0)continue;
   smoke(c,...point(a),0,j/6,7)
  }
  c.save();c.translate(...point(f));c.rotate(angle);
  if(missile){
   c.beginPath();c.ellipse(-14,0,5,3,0,0,Math.PI*2);c.fillStyle='#ff9a2a';c.fill();
   c.beginPath();c.ellipse(-18,0,3,2,0,0,Math.PI*2);c.fillStyle='#fff1a4';c.fill();
   const metal=c.createLinearGradient(0,-5,0,5);
   metal.addColorStop(0,'#fffce8');metal.addColorStop(.45,'#9aabb8');metal.addColorStop(1,'#3a4454');
   c.fillStyle=metal;c.strokeStyle='#18273b';c.lineWidth=1.4;
   c.beginPath();c.moveTo(16,0);c.lineTo(7,-4);c.lineTo(-8,-5);c.lineTo(-12,-8);
   c.lineTo(-12,8);c.lineTo(-8,5);c.lineTo(7,4);c.closePath();c.fill();c.stroke();
   c.fillStyle='#c23922';c.fillRect(4,-3,3,6)
  }else{
   c.fillStyle='#5a3018';c.beginPath();c.moveTo(14,0);c.lineTo(4,-2.2);c.lineTo(-8,-1.4);c.lineTo(-8,1.4);c.lineTo(4,2.2);c.closePath();c.fill();
   c.strokeStyle='#18273b';c.lineWidth=1;c.stroke();
   c.fillStyle='#e8c46a';c.fillRect(-2,-1.2,5,2.4);
   for(const dy of [-2.4,2.4]){c.beginPath();c.moveTo(-6,0);c.lineTo(-12,dy);c.strokeStyle='#642213';c.lineWidth=1.6;c.stroke()}
  }
  c.restore()
 }
 function effects(c,force,enemy,t,melee){
  const {ship,right,events,x,dir}=force;
  const from=x+dir*(ship?31:15),to=enemy.x-dir*(enemy.ship?22:10);
  const y=ship?84:66,Y=enemy.ship?87:69;
  const color=right?'#56eaff':'#ff326c';
  for(const {at,effect,value} of events){
   const ms=t-at;
   if(ms>1150||ms<0&&effect!=='blast')continue;
   const lift=at%13-6;
   if(effect==='bow'){
    for(let j=0;j<3;j++){
     const f=(ms-j*24)/value;
     if(f<0||f>=1.5)continue;
     const launch=at+j*24;
     const start=force.position(launch)+dir*((ship?31:15)-j*16);
     const end=enemy.position(launch+value)-dir*((enemy.ship?22:10)+j*9);
     if(f<1)flight(c,start,y-j*5,end,Y+j*7,f,34+j*6-right*9,false)
     else sparks(c,end,Y+j*7,(f-1)*2,15,enemy.ship)
    }
   }else if(effect==='clash'){
    const X=melee?(x+enemy.x)/2:to;
    if(ms<145){
     c.save();c.globalAlpha=1-ms/145;
     line(c,X-18*dir,Y+22,X+17*dir,Y-22,'#e4f4ff',4);
     glow(c,X,Y,22,'#ffc34b');c.restore()
    }
    sparks(c,X,Y,ms/370,34,enemy.ship)
   }else if(effect==='musket'||effect==='rifle'||effect==='cannon'){
    const heavy=effect!=='rifle',duration=heavy?130:76;
    const f=ms/duration;
    const path=a=>[from+(to-from)*a,y+lift+(Y-y)*a];
    if(f<1){
     if(f<.42)muzzle(c,from,y+lift,Math.atan2(Y-y,to-from),effect==='cannon',1-f/.42);
     const here=path(f),prev=path(Math.max(0,f-.22));
     line(c,...prev,...here,effect==='cannon'?'#c9b8a4':'#e7d3b0',effect==='cannon'?2:1);
     if(effect==='rifle')flight(c,...path(0),...path(1),f,0,false);
     else shot(c,...here,effect==='cannon'?4.4:2.5)
    }
    smoke(c,from,y+lift,dir,ms/(heavy?920:320),heavy?27:11);
    sparks(c,to,Y+lift,(ms-duration)/270,heavy?28:16,enemy.ship)
   }else if(effect==='blast'){
    if(ms<0){
     // Incoming artillery leaves a short streak above the formation.
     if(force.side.era<5&&ms>=-240){
      const f=1+ms/240;
      const path=a=>[to-dir*95*(1-a),-8+(Y+8)*a*a];
      line(c,...path(f-.18),...path(f),'#ffda79',3);glow(c,...path(f),8,'#ffa022')
     }
    }else blast(c,to,Y,ms,36*value,enemy.ship)
   }else if(effect==='missile'&&ms<value){
    const start=force.position(at)+dir*(ship?31:15);
    const end=enemy.position(at+value)-dir*(enemy.ship?22:10);
    flight(c,start,y,end,Y,ms/value,Math.min(y,Y)-13-right*16+lift,true)
   }else if(effect==='charge'&&ms<value){
    glow(c,from,y,4+ms/value*14,color)
   }else if(effect==='laser'){
    if(ms<180){
     c.save();c.globalAlpha=1-(ms/180)**2;
     c.shadowColor=color;c.shadowBlur=15;
     line(c,from,y+lift,to,Y-lift,color,7);
     line(c,from,y+lift,to,Y-lift,'#ffffff',2.4);
     glow(c,from,y+lift,17,color);glow(c,to,Y-lift,24,color);c.restore()
    }
    sparks(c,to,Y-lift,ms/290,19)
   }else if(effect==='splash'){
    for(const dx of [-26,0,26])sparks(c,x+dx,111,ms/880,51,true)
   }
  }
 }

 function draw(canvas,b,players,cues,t){
  const ratio=Math.min(2,window.devicePixelRatio||1),width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width||!height)return;
  if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
   canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
  }
  const c=canvas.getContext('2d'),scale=canvas.height/124,w=canvas.width/scale;
  c.setTransform(scale,0,0,scale,0,0);
  const sea=b.kind==='sea',landing=b.kind==='landing';
  const melee=cues.every(f=>!f.ship&&f.side.before&&f.side.era<2);
  const advance=ease(phase(t,80,650)),loss=ease(phase(t,1220,570));
  landscape(c,w,b.kind,t,b.world);
  // Ranged formations hold their distance. Medieval armies close after the volley.
  const forces=cues.map(({side,right,ship,events})=>{
   const dir=right?-1:1;
   // Sample both ends of a flight even while the armies are moving.
   function position(time){
    if(!side.before)return w*.81;
    const gap=w*.19-(melee?(w*.19-22)*ease(phase(time,610,290)):0);
    const retreat=side.after?0:ease(phase(time,1220,570))*23;
    const recoil=Math.sin(phase(time,920,320)*Math.PI)*10;
    return w/2-dir*(w*.26+(gap-w*.26)*ease(phase(time,80,650))+retreat+recoil)
   }
   return {side,right,ship,events,dir,x:position(t),position}
  });
  const building=b.city?(b.world||'city'):b.fort;
  if(building){
   const q=players[b.defender.id];
   Pieces.architecture(c,building,Pieces.culture(q),b.defender.era,w*.81,56,117)
  }
  if(landing)Pieces.draw(c,{...Game.unit('fleet'),eraIndex:b.attacker.era},players[b.attacker.id],w*.115,63,Math.min(w*.24,93));
  forces.forEach(({side,dir,ship,x},i)=>{
   const p=players[side.id];
   const u=b.world?Game.force(p,false,b.world):{...Game.unit(ship?'fleet':'recruit'),eraIndex:side.era};
   const held=i&&!b.attacker.after&&!sea;
   banner(c,i?w*.84:w*.16,-dir,Game.colors[p.color],t,side.after||held?0:loss);
   if(i&&b.attacker.after&&!sea&&(b.kind!=='coast'||b.city)){
    banner(c,w*.84,1,Game.colors[players[b.attacker.id].color],t,1-ease(phase(t,1690,460)))
   }
   if(!side.before)return;
   const size=ship?Math.min(117,w*.32):84;
   const n=ship?1:Math.min(4,side.before);
   for(let j=n-1;j>=0;j--){
    const gone=j>=side.after?loss:0;
    if(gone===1)continue;
    const at=x-dir*j*Math.min(24,w*.041),base=114-j*3;
    const bob=ship?Math.sin(t*.005+i*3)*2:Math.sin(advance*Math.PI*7+j)*3*(1-loss);
    c.save();
    c.globalAlpha=(1-gone)*(1-j*.1);
    if(ship){c.beginPath();c.rect(0,0,w,base);c.clip()}
    else{
     c.fillStyle='#130f1977';c.beginPath();c.ellipse(at,base,21,4,0,0,Math.PI*2);c.fill()
    }
    c.translate(at,base+bob+gone*size);c.scale(dir,1);
    c.rotate(ship?Math.sin(t*.004+i)*.037+gone*.55:gone*-.66);
    // Align the wheels and tracks with the ground, leaving the hopper aloft.
    const lift=ship&&side.era>=4 ? .22 : b.world==='moon'||b.world==='mars' ? .35 : .48;
    Pieces.draw(c,u,p,0,-size*lift,size-j*4);
    c.restore()
   }
  });
  forces.forEach((force,i)=>effects(c,force,forces[1-i],t,melee));
  const shade=c.createLinearGradient(0,0,w,0);
  shade.addColorStop(0,'#07101bcd');shade.addColorStop(.24,'#07101b00');
  shade.addColorStop(.76,'#07101b00');shade.addColorStop(1,'#07101bcd');
  c.fillStyle=shade;c.fillRect(0,0,w,124)
 }

 // A replay is disposable. The order has already resolved and never waits for the animation.
 let frame,el,queue=[],source;
 function silence(){
  if(source){source.stop();source.disconnect();source=null}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
 function clear(){
  silence();
  cancelAnimationFrame(frame);el?.remove();el=null;queue=[]
 }
 function show(battles,players){
  queue.push(...battles);
  if(!el&&queue.length)next(players)
 }
 function next(players){
  silence();
  el?.remove();el=null;
  if(!queue.length)return;
  const b=queue.shift(),a=b.attacker,d=b.defender,cues=battleCues(b);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ground=({moon:'Rovers',mars:'Crawlers',belt:'Hoppers'})[b.world]||'Army';
  const side=(unit,role)=>{
   const p=players[unit.id],value=unit.before||b.defence;
   return `<div class="combat-side" style="--team:${Game.colors[p.color]}">${shield(p)}
    <div><b>${esc(p.name)}</b><span>${role} <strong>${value}</strong></span><i></i></div></div>`
  };
  el=document.createElement('section');el.className='combat';
  el.setAttribute('aria-label','Combat replay');
  el.innerHTML=`<canvas aria-hidden="true"></canvas>
   <button class="combat-close" aria-label="Dismiss combat replays">${icon('close',18)}</button>
   <div class="combat-report">
   ${side(a,b.kind==='sea'||b.kind==='coast'?'Fleet':ground)}
   <div class="combat-result" role="status"><b>${b.world?Game.worldNames[b.world]+' battle':titles[b.kind]}</b><span>${b.attack} attack · ${b.defence} defence</span></div>
   ${side(d,b.kind==='sea'?'Fleet':d.before?ground:'Defence')}
   </div>`;
  el.querySelector('button').onclick=clear;
  (document.querySelector('.maparea')||app).append(el);
  const canvas=el.querySelector('canvas'),summary=el.querySelector('.combat-result');
  const sides=el.querySelectorAll('.combat-side');
  let elapsed=0,last,reported=false,clip,audioStart;
  const audio=gameAudio();
  if(audio&&window.OfflineAudioContext){
   // Only the active animation frame can start playback, even if rendering finishes late.
   renderBattleAudio(b,cues).then(buffer=>{clip=buffer}).catch(()=>{})
  }
  function tick(now){
   if(!el.isConnected)return clear();
   if(modal.open||document.hidden||!settings.sound)silence();
   if(!modal.open&&!document.hidden){
    // Follow the playing clip across dropped frames. Pauses and muted games
    // continue to use the visible animation time.
    if(source&&audio.state==='running')elapsed=(audio.currentTime-audioStart)*1000;
    else elapsed+=last===undefined?0:Math.min(now-last,100);
    if(clip&&!source&&settings.sound&&audio.state==='running'&&elapsed<clip.duration*1000){
     source=audio.createBufferSource();source.buffer=clip;source.connect(audio.destination);
     audioStart=audio.currentTime-elapsed/1000;
     source.start(0,elapsed/1000)
    }
    const t=reduced?2600:elapsed;
    if(t>=1395&&!reported){
     reported=true;
     const tie=b.kind==='sea'&&!a.after&&!d.after;
     const winner=players[a.after?a.id:d.id];
     summary.firstElementChild.textContent=tie?'Both fleets sunk':winner.name+' wins';
     summary.lastElementChild.textContent=tie?titles[b.kind]:result(b);
     [a,d].forEach((unit,i)=>{
      if(!unit.before){
       if(a.after)sides[i].querySelector('i').style.transform='scaleX(0)';
       return
      }
      sides[i].querySelector('strong').textContent=unit.before+' → '+unit.after;
      sides[i].querySelector('i').style.transform='scaleX('+(unit.after/unit.before)+')'
     })
    }
    draw(canvas,b,players,cues,t);
    if(elapsed>4100)return next(players)
   }
   last=now;frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 return {clear,show}
})();
