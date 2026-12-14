'use strict';
// Miniatures for the Academy and Royal archives. The keys are permanent technology IDs.
const technologyArt=(()=>{
 const ink='#142233',ivory='#fff0ca',gold='#efb952',rust='#d76c48',jade='#78c8a0',blue='#81c6e4',steel='#64849c',wood='#975438';
 const path=(d,fill='none',stroke=ink,width=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
 const line=(d,c=ink,w=2)=>path(d,'none',c,w);
 const dot=(x,y,r,c,edge=ink,w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const turn=(a,art)=>`<g transform="rotate(${a} 40 40)">${art}</g>`;
 const rays=(n,d,c,w)=>repeat(n,i=>turn(360*i/n,line(d,c,w)));
 const water=line('M10 60q5-4 10 0t10 0t10 0t10 0t10 0t10 0',blue,3);
 const leaf=path('M40 58Q42 35 22 35Q22 52 40 53M40 46Q39 24 60 24Q59 43 40 46',jade)+line('M40 59V44m0 7-10-9m10 2 12-12');
 const bolt=path('M44 10 22 45H37L31 70 59 32H43L51 10Z',gold)+line('M43 17 28 41H39',ivory,2);
 const coin=(x,y)=>dot(x,y,10,gold)+dot(x,y,7,'none',wood,1.5)+path(`M${x} ${y-5}l4 5-4 5-4-5Z`,ivory,wood,1);
 const book=path('M10 26H70V62H47Q40 68 33 62H10Z',rust)+path('M14 21Q29 18 40 26Q51 18 66 21V57Q52 54 40 61Q28 54 14 57Z',ivory)+line('M40 26V60M20 31l13 2m-13 5 13 2m-13 5 13 2m14-14 13-2m-13 9 13-2m-13 9 13-2',wood);
 const wheel=(x,y)=>dot(x,y,8,ink)+dot(x,y,5,steel)+dot(x,y,2,ivory,'none');
 const box=path('M22 34 40 25 58 34 40 44Z',ivory)+path('M22 34V54L40 64 58 54V34L40 44Z',gold)+path('M40 44V64L58 54V34Z',wood)+line('M31 30 49 39V47',rust,4);
 const stars=path('M18 14l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM60 49l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z',ivory,'none');
 const nodes=points=>points.map(([x,y])=>dot(x,y,5,ivory)).join('');
 const city=path('M13 60V32H29V60M48 60V25H65V60',steel)+path('M27 60V22L45 12V60Z',blue)+line('M32 28V54M39 24V54M54 32V53M20 39V54',ivory,3);
 const sails=path('M37 17Q20 25 16 44L37 41ZM43 22Q56 30 61 42L43 40Z',ivory)+line('M40 13V52',gold,3)+path('M40 12 56 17 40 21Z',rust);
 const arch=path('M14 60V30H66V60H52V46A12 12 0 0 0 28 46V60Z',ivory)+line('M15 40H28M52 40H65M15 50H28M52 50H65M33 31L35 36M47 31L45 36',wood);
 const art={
  // Early Medieval
  21:dot(40,40,26,wood)+dot(40,40,20,ink)+rays(12,'M40 16V61',gold,2)+rays(12,'M36 12H44',ivory,3)+dot(40,40,7,rust)+water,
  22:book+path('M32 53L44 23Q49 11 64 10L61 25 53 30 59 30Q53 41 38 43Z',gold)+line('M27 61 56 18',ink,2.5),
  23:path('M18 62Q35 52 32 41L21 47 12 40 27 22 26 11 38 18Q63 13 67 51L58 48 64 62Z',wood)+path('M18 61Q44 48 36 35L21 46 13 39 29 23 34 12 38 23Q51 24 54 61Z',gold)+dot(31,29,2,ink)+line('M21 32 30 41 48 31M27 55 53 48',rust,4),
  24:sails+path('M9 45Q40 52 71 45L58 58H22Z',wood)+line('M16 50Q40 56 64 50',gold,3)+water,
  36:repeat(3,i=>path(`M14 ${17+i*16}h52v15H14Z`,i===1?gold:ivory)+line(i===1?'M40 33V48':`M30 ${17+i*16}v15m20-15v15`))+line('M15 65H65',wood,3),
  37:path('M17 29H63V64H17Z',wood)+path('M23 32H57V50H23Z',ink)+repeat(5,i=>path(`M${20+8*i} 15h8L${10+12*(i+1)} 31v3q-6 9-12 0v-3Z`,i%2?ivory:rust))+repeat(4,i=>dot(25+i*10,48,5,i%2?jade:gold))+path('M14 51H66V58H14Z',gold),
  // High Medieval
  0:path('M18 15H61V58H18Z',ivory)+path('M18 15Q11 19 18 24H61Q54 19 61 15ZM18 52Q11 57 18 62H58Q52 57 58 52Z',gold)+line('M24 31H53M24 38H44M24 45H36',wood)+path('M46 51 41 69 50 65 57 70 58 51Z',rust)+dot(51,51,11,rust)+dot(51,51,6,gold),
  1:leaf+line('M14 36Q20 9 49 15M66 42Q62 68 31 65',gold,4)+path('M43 7 58 18 41 23ZM37 73 22 62 39 57Z',gold,'none'),
  2:path('M17 19H60V65H17Z',wood)+path('M21 54H63V63H21Z',ivory)+path('M17 15H63V55H17Z',rust)+line('M24 16V54',gold,3)+path('M33 42 29 26 39 32 44 21 49 32 59 26 55 42Z',gold)+line('M34 46H54',ivory,3),
  25:path('M12 36 17 23 30 18H50L63 23 68 36 55 40H25Z',steel)+path('M25 19Q40 35 55 19L60 36 52 56 55 63H25L28 56 20 36Z',blue)+path('M40 29 55 21 59 36 51 54 40 58Z',steel)+line('M24 43 40 49 56 43M28 55 40 59 52 55M40 30V46')+line('M26 18Q40 32 54 18',gold,4),
  38:path('M17 48V30L40 9 63 30V48Z',gold)+dot(40,29,10,blue)+line('M40 20V38M31 29H49',ivory)+`<g transform="translate(2 25) scale(.95 .66)">${book}</g>`,
  39:path('M32 29 14 65H66L48 29Z',steel)+line('M40 35V41M40 48V61',ivory,3)+path('M14 23H23V57H14Z',wood)+path('M17 28 62 14 65 22 20 36Z',ivory)+line('M28 26 34 31M42 22 48 27M55 18 61 23',rust,5)+coin(55,51),
  // Renaissance
  3:path('M15 18H65V25H15ZM19 25H26V61H19ZM54 25H61V61H54ZM13 59H67V66H13Z',wood)+path('M36 11H44V40H36ZM27 38H53V46H27Z',gold)+line('M29 12H51M35 28 45 31M35 33 45 36',ivory,3)+path('M25 50H55L59 58H21Z',ivory)+line('M32 54H48'),
  4:dot(39,36,26,blue)+path('M18 25 30 14 43 19 38 29 29 32 35 42 25 50 20 38ZM63 31 53 26 46 38 55 49 61 43Z',jade)+line('M10 41Q31 18 66 43',ivory,2)+water+coin(55,50),
  5:dot(40,40,26,ivory)+repeat(4,i=>turn(i*90,path('M40 11 47 40 40 69 33 40Z',gold)))+turn(32,path('M40 10 47 40H33Z',rust)+path('M40 70 47 40H33Z',steel))+dot(40,40,5,gold),
  26:box+line('M14 18H55L49 12M66 62H50',ivory,3)+coin(58,30)+coin(21,55),
  40:book+line('M27 25V54M53 25V54',rust,2)+coin(42,52)+coin(57,45),
  41:path('M40 8 50 21 68 18 62 36 72 48 55 53 50 70 36 60 18 65 20 48 8 36 24 29 26 13Z',gold)+path('M40 23 56 35 50 52 30 52 24 35Z',jade)+path('M40 30 49 37 46 46H34L31 37Z',wood),
  // Industrial
  6:dot(28,20,6,ivory)+dot(37,15,8,ivory)+dot(47,11,5,ivory)+path('M19 48 16 27H30L27 48Z',gold)+path('M13 41H46V61H13Z',rust)+line('M18 47H38M18 53H34',gold,3)+dot(51,47,18,wood)+dot(51,47,13,steel)+line('M51 33V61M37 47H65',ivory,3)+dot(51,47,5,gold),
  7:path('M18 56V25H28V38H45V18H64V56Z',steel)+path('M41 14H67V21H41ZM12 24H33V31H12ZM12 47H66V56H12Z',rust)+path('M49 25H59V36H49Z',ivory)+wheel(24,57)+wheel(43,57)+wheel(59,57)+line('M12 66H68',gold,3),
  8:arch+line('M11 26H69',gold,5)+path('M40 10Q18 36 40 39Q62 36 40 10Z',blue)+water,
  27:path('M23 17H57L66 26 58 38V64H22V38L14 26Z',steel)+path('M28 17 40 28 52 17 49 12H31Z',rust)+line('M40 29V63M16 23 25 28M64 23 55 28',gold,4)+repeat(4,i=>dot(32,33+i*8,2,gold,'none')+dot(48,33+i*8,2,gold,'none'))+line('M22 54H58',ivory,5),
  42:path('M9 57 29 18H51L71 57Z',blue)+path('M10 58 27 17H33L20 61ZM70 58 53 17H47L60 61Z',gold)+path('M17 41 40 49 63 41V56L40 64 17 56Z',wood)+line('M40 49V63M19 47 39 54 61 47',gold,2)+water,
  43:line('M9 17Q24 31 40 17T71 17M9 31Q24 45 40 31T71 31',ivory)+path('M36 11H44V67H36Z',wood)+repeat(2,i=>path(`M15 ${20+i*14}h50v5H15Z`,gold)+dot(20,17+i*14,4,blue)+dot(60,17+i*14,4,blue))+line('M15 54H24M52 54H55M62 54H65',gold,4),
  // Modern
  9:rays(12,'M40 12V18',ivory,3)+bolt,
  10:book+path('M23 21V32Q40 41 57 32V21Z',steel)+path('M10 20 40 9 70 20 40 30Z',ink,gold)+line('M40 20 63 23V38',gold,3)+dot(63,40,3,gold),
  11:path('M9 29 40 11 71 29Z',gold)+dot(40,22,4,ivory)+repeat(4,i=>path(`M${16+i*13} 32h8v24h-8Z`,ivory)) +path('M13 56H67V61H13ZM9 61H71V66H9Z',gold),
  28:path('M10 47V29H43V36H58L69 47V57H10Z',jade)+path('M9 24H44V48H9Z',gold)+path('M49 39H56L63 46H49Z',ivory)+line('M17 36H35L29 30M35 36 29 42',wood,3)+wheel(23,56)+wheel(56,56),
  32:path('M12 62Q24 44 20 26H37Q33 44 45 62ZM34 62Q47 41 41 20H59Q53 41 68 62Z',ivory)+line('M18 44H39M41 39H61',rust,6)+line('M23 20Q18 14 27 12M45 14Q40 9 50 7',blue,4)+turn(12,'<g transform="translate(29 32) scale(.5)">'+bolt+'</g>'),
  33:dot(40,40,27,gold)+repeat(3,i=>turn(i*120,path('M29 21A22 22 0 0 1 51 21L44 33A8 8 0 0 0 36 33Z',ink)))+dot(40,40,5,ink),
  44:path('M12 49V32L28 23V32L43 23V32L59 23V49Z',steel)+path('M50 28 52 12H60L62 34Z',rust)+path('M14 50H66Q75 57 66 64H14Q5 57 14 50Z',ink,ivory)+repeat(3,i=>path(`M${15+i*19} 36h13v14h-13Z`,gold)+dot(22+i*19,57,4,steel)),
  45:dot(40,40,28,ink,jade)+dot(40,40,18,'none',jade,1)+line('M40 12V68M12 40H68',jade,1)+path('M40 40 42 13Q55 13 62 24Z',jade,'none')+line('M40 40 62 24',ivory,3)+dot(30,52,3,gold,'none')+dot(51,32,3,ivory,'none'),
  // Digital
  12:line('M15 27 40 14 65 27 65 55 40 66 15 55Z',blue,2)+nodes([[15,27],[40,14],[65,27],[65,55],[40,66],[15,55]])+path('M33 23H47V36L58 55H22L33 36Z',ivory)+path('M30 42H50L58 55H22Z',jade)+dot(38,48,2,ivory,'none'),
  13:path('M9 53 40 35 71 53 40 70Z',jade)+line('M20 59 51 41M30 65 61 47',wood,3)+path('M40 54Q7 15 40 11Q73 15 40 54Z',rust)+dot(40,27,8,ivory),
  14:path('M15 63H52L46 54H22Z',gold)+path('M22 53 17 24 31 21 40 54Z',steel)+path('M21 19 50 13 58 24 25 34Z',gold)+dot(25,26,8,ivory)+dot(31,51,8,ivory)+dot(52,21,6,steel)+line('M53 27V34L45 42 50 49M53 34 63 41 60 49',ivory,4),
  29:line('M14 23 40 12 66 23 61 56 40 68 19 56ZM14 23 61 56M66 23 19 56',blue,2)+nodes([[14,23],[40,12],[66,23],[61,56],[40,68],[19,56]])+path('M12 34Q40 42 68 34Q62 61 40 47Q18 61 12 34Z',ink,gold)+path('M22 40 34 43Q25 49 22 40ZM58 40 46 43Q55 49 58 40Z',ivory,'none'),
  34:rays(16,'M40 11V22',rust,4)+rays(8,'M40 9V32',gold,3)+path('M40 14 46 33 65 40 46 47 40 66 34 47 15 40 34 33Z',gold,ivory)+dot(40,40,9,ivory,'none'),
  46:path('M9 17H71V57H9ZM34 57H46L51 64H29Z',steel)+path('M14 22H66V52H14Z',ink)+line('M23 28H29L34 43H52L56 32H32',gold,3)+dot(36,48,2,jade,'none')+dot(50,48,2,jade,'none')+line('M23 65H57',ivory,3),
  47:path('M40 10 64 19V39Q62 58 40 69Q18 58 16 39V19Z',blue)+path('M40 16 58 23V39Q57 53 40 62Z',steel,'none')+line('M32 38V31A8 8 0 0 1 48 31V38',ink,5)+path('M27 35H53V52H27Z',gold)+line('M40 42V46',ink,4),
  // Resilience
  15:path('M12 23H65V57H12ZM65 33H71V47H65Z',steel)+path('M17 28H60V52H17Z',ink)+repeat(4,i=>path(`M${19+10*i} 30h7v20h-7Z`,jade,'none'))+'<g transform="translate(13 8) scale(.68 .8)">'+bolt+'</g>',
  16:city+water+path('M9 33Q40-9 71 33Q55 26 40 33Q24 26 9 33Z',jade)+line('M40 10V15',gold,3),
  17:line('M40 14V27',ivory,3)+dot(40,14,5,gold)+path('M11 33H69V49H11Z',steel)+path('M26 22H54Q63 22 63 32V48Q63 58 54 58H39L26 68V58Q17 58 17 48V32Q17 22 26 22Z',ivory)+path('M29 30H51Q63 40 51 50H29Q17 40 29 30Z',ink)+line('M33 37V43M47 37V43',jade,4),
  30:path('M10 38 17 25 29 22 40 32 51 22 63 25 70 38 59 45 54 61 40 67 26 61 21 45Z',steel)+path('M28 15 40 10 52 15 50 28 40 35 30 28Z',ivory)+line('M31 21 40 24 49 21',ink,5)+line('M19 33 40 49 61 33',gold,4)+dot(40,49,8,blue)+dot(40,49,4,ivory,'none'),
  35:path('M9 52 25 46 43 52 58 44 71 53 56 64H25Z',wood)+line('M29 48 36 56 30 65M46 60 52 50',gold)+leaf+line('M21 18 17 13M33 18V10M44 18 48 12',ivory,3),
  48:path('M15 65V23L40 10 65 23V65Z',ink,blue)+repeat(3,i=>`<g transform="translate(0 ${i*14})">${line('M18 33H62',gold,3)}${repeat(3,j=>`<g transform="translate(${8+j*14} 11) scale(.45 .36)">${leaf}</g>`)}</g>`),
  49:line('M15 20H65V60H15ZM15 20 65 60M15 60 65 20',jade,3)+nodes([[15,20],[65,20],[15,60],[65,60]])+dot(40,40,18,ink,ivory)+'<g transform="translate(16 16) scale(.6)">'+bolt+'</g>',
  // Solar
  18:dot(34,34,24,ivory)+dot(25,27,7,steel,'none')+dot(44,20,4,steel,'none')+dot(21,42,3,steel,'none')+path('M25 60 34 42 55 35 69 55 49 67Z',steel)+path('M34 42 55 35 46 51 25 60Z',blue)+line('M46 51 49 67M46 51 65 49'),
  19:box+line('M15 22H65M19 22 40 35 61 22',ivory,4)+line('M8 16H28M52 16H72',blue,3)+dot(18,22,5,steel)+dot(62,22,5,steel)+path('M31 18H49L53 29H27Z',ivory),
  20:dot(54,24,12,gold)+turn(-28,path('M8 30H72V50H8Z',steel,ivory)+line('M8 40H72M16 30V50M24 30V50M56 30V50M64 30V50',blue)+path('M32 27H48V53H32Z',gold)+line('M40 54V65',ivory,3))+stars,
  31:path('M40 9 46 28 71 49 69 55 46 46 44 57 52 65 40 63 28 65 36 57 34 46 11 55 9 49 34 28Z',ivory)+path('M40 22 45 38 40 48 35 38Z',blue)+line('M18 34Q11 28 16 20M62 34Q69 28 64 20',gold,3),
  50:stars+path('M15 33 42 15 53 34 43 46 24 46Z',steel)+path('M15 33 42 15 48 23 21 40Z',gold)+path('M47 26Q62 30 56 47L52 53 51 37Z',rust)+path('M17 55 33 47 60 53 44 66 17 62Z',wood)+path('M17 55 33 47 60 53 44 60Z',gold),
  51:rays(12,'M40 10V17',blue,3)+repeat(3,i=>turn(i*60,'<ellipse cx="40" cy="40" rx="12" ry="26" fill="none" stroke="'+ivory+'" stroke-width="2"/>'))+dot(40,40,9,rust)+dot(40,40,5,gold,'none')
 };
 const tones=['#864937','#79612c','#276657','#525f77','#365e82','#554d89','#237369','#414887'];
 return k=>`<svg class="tech-art" aria-hidden="true" viewBox="0 0 80 80" stroke-linejoin="round" stroke-linecap="round" style="--tone:${tones[Game.techEra(k)]}">
  ${dot(40,40,38,'none','#dfbe80',1.5)}${dot(40,40,35,'none','#ffdf9c77',1)}
  <circle cx="40" cy="40" r="33" fill="none" stroke="#ffedb977" stroke-width="2.5" stroke-dasharray="1 5.48"/>${art[k]}</svg>`;
})();
