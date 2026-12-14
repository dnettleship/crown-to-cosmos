'use strict';
// One timeline for graphics and sound, in replay milliseconds. Keep it independent
// of the audio device so muted games and journal replays use exactly the same cues.
function battleCues(battle){
 return [battle.attacker,battle.defender].map((side,right)=>{
  const ship=battle.kind==='sea'||!right&&battle.kind==='coast';
  const offset=right?116:0,events=[];
  const add=(effect,at,value)=>events.push({effect,at:at+offset,value});
  const missile=at=>{add('missile',at,590);add('blast',at+590,.9)};
  if(side.before)switch(side.era){
   case 0:
    add('bow',215,320);add('bow',517,320);add('clash',915,925);break;
   case 1:
    add('bow',350,320);add('clash',895,725);add('clash',1210,1130);break;
   case 2:
    if(ship){add('cannon',475,.88);add('cannon',955,.72)}
    else for(const t of [475,845,1005])add('musket',t);
    break;
   case 3:
    add('rifle',345);if(ship)add('cannon',475,.74);
    add('rifle',675);add('blast',915,1);break;
   case 4:
    for(const t of [475,553,632,1045,1125])add('rifle',t);
    add('blast',915,ship?1.15:.84);break;
   case 5:
    missile(325);for(const t of [955,1035,1115])add('rifle',t);break;
   case 6:
    add('charge',165,400);missile(360);missile(685);break;
   case 7:
    add('charge',185,380);add('laser',475,2060);add('laser',600,1530);
    add('laser',915,2750);add('blast',945,.45);add('laser',1155,1860);break
  }
  if(ship&&!side.after)events.push({effect:'splash',at:1180});
  return {side,right,ship,offset,events}
 })
}

async function renderBattleAudio(battle,cues=battleCues(battle)){
 const rate=32000,ctx=new OfflineAudioContext(2,rate*3,rate);
 const noise=ctx.createBuffer(1,rate,rate),samples=noise.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 const mix=ctx.createGain();
 mix.gain.value=.48;
 mix.connect(ctx.destination);
 // A few increasingly muffled reflections give the reports a short outdoor tail.
 for(const [time,level,hz] of [[.046,.24,4100],[.093,.16,2300],[.167,.11,1350],[.246,.06,800]]){
  const delay=ctx.createDelay(),filter=ctx.createBiquadFilter(),volume=ctx.createGain();
  delay.delayTime.value=time;filter.frequency.value=hz;volume.gain.value=level;
  mix.connect(delay).connect(filter).connect(volume).connect(ctx.destination)
 }

 function force({side,right,ship,offset,events}){
  const era=side.era,pan=ctx.createStereoPanner();
  // Keep short metallic and electronic tones audible alongside longer, louder blasts.
  const trim=ctx.createGain();
  trim.gain.value=[1.7,1.65,1.17,1,.92,.94,.94,1.8][era];
  pan.pan.value=right ? .42 : -.42;pan.connect(trim).connect(mix);
  const pitch=(right ? .88 : 1.04)*(.96+Math.random()*.08);

  function envelope(node,t,len,peak,rise){
   const v=ctx.createGain(),g=v.gain;
   g.setValueAtTime(0,t);
   g.linearRampToValueAtTime(peak,t+rise);
   g.exponentialRampToValueAtTime(.0001,t+len);
   node.connect(v).connect(pan)
  }
  function note(t,len,from,to,level,rise=.002,type='sine'){
   const o=ctx.createOscillator();
   o.type=type;o.frequency.setValueAtTime(from*pitch,t);
   o.frequency.exponentialRampToValueAtTime(to*pitch,t+len);
   envelope(o,t,len,level,rise);o.start(t);o.stop(t+len)
  }
  function rush(t,len,from,to,level,rise=.002,q=.75){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
   src.buffer=noise;src.loop=true;
   filter.type='bandpass';filter.Q.value=q;
   filter.frequency.setValueAtTime(from*pitch,t);
   filter.frequency.exponentialRampToValueAtTime(to*pitch,t+len);
   src.connect(filter);envelope(filter,t,len,level,rise);
   src.start(t,Math.random());src.stop(t+len)
  }
  function bow(t,flight){
   rush(t,.055,3300,820,.38);
   for(const [f,v] of [[195,.095],[395,.06],[790,.035],[1190,.022]])
    note(t,.28,f,f*.63,v);
   rush(t+.025,.35,4700,800,.12,.115,2);
   note(t+.04,.26,2200,620,.013,.085);
   rush(t+flight,.12,890,210,.32);
   note(t+flight,.1,150,65,.1)
  }
  function clash(t,f){
   rush(t-.105,.16,580,3900,.13,.09);
   rush(t,.085,5300,1400,.6);
   rush(t,.18,780,260,.33);
   for(const [ratio,len,v] of [[1,.31,.044],[1.53,.57,.04],[2.31,.42,.03],[3.82,.68,.021],[5.29,.23,.016]])
    note(t,len,f*ratio,f*ratio*.993,v)
  }
  function boom(t,level){
   rush(t,.09,3100,550,.68*level);
   rush(t,.55,620,120,.98*level);
   rush(t+.025,1.15,170,54,1.35*level,.035);
   note(t,.43,113,35,.26*level);
   note(t+.02,.78,64,32,.14*level,.026)
  }
  function shot(t,musket=false){
   rush(t,.045,5400,1300,.78);
   rush(t+.005,musket ? .32 : .125,musket?970:1900,340,.66);
   rush(t+.015,musket ? .65 : .3,musket?390:690,120,.55,.012);
   note(t,musket ? .26 : .1,musket?168:285,65,.14)
  }
  function missile(t){
   rush(t,.22,900,230,.63);
   rush(t,.66,220,3700,.48,.36,1.25);
   rush(t+.26,.43,2900,180,.24,.1,2.5);
   note(t+.05,.48,310,1760,.03,.24);
   note(t+.31,.31,1530,235,.046,.085);
  }
  function laser(t,f){
   note(t,.24,f,78,.094,.003,'triangle');
   note(t,.19,f*1.49,190,.055);
   rush(t,.12,6800,1200,.13,.005,3)
  }

  if(ship||battle.kind==='landing'&&!right){
   rush(.04,.74,360,1600,.17,.24);
   rush(.29,.72,1200,280,.12,.22);
  }else if(side.before){
   for(let i=0;i<4;i++)rush(.09+offset/1000+i*.172,.14,250,95,.34,.01)
  }
  for(const {effect,at,value} of events){
   const t=at/1000;
   switch(effect){
    case 'bow':bow(t,value/1000);break;
    case 'clash':clash(t,value);break;
    case 'cannon':case 'blast':boom(t,value);break;
    case 'musket':case 'rifle':shot(t,effect==='musket');break;
    case 'missile':missile(t);break;
    case 'laser':laser(t,value);break;
    case 'charge':
     if(era===6)note(t,value/1000,110,810,.055,.24,'triangle');
     else note(t,value/1000,180,1450,.047,.22);
     break;
    case 'splash':
     rush(t,1.23,270,1450,.28,.31);
     rush(t+.18,1.09,2700,400,.17,.13);
     for(let i=0;i<10;i++)note(t+.3+i*.037,.105,140+Math.random()*240,620,.018);
     break
   }
  }
 }
 cues.forEach(force);
 return ctx.startRendering()
}
