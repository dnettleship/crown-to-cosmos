// Embed sprites for direct file launches, where local PNGs otherwise taint a canvas.
const fs=require('node:fs');
const names=['models','units','historical','future',null,'estates',null,null,null,null,null,'ships-early','ships-late',null,null,null,null,null,null,'agents-early','agents-late'];
const pieces=names.map(name=>name&&'data:image/png;base64,'+fs.readFileSync('assets/'+name+'.png').toString('base64'));
fs.writeFileSync('assets/pieces.js','if(location.protocol==="file:")globalThis.embeddedPieces='+JSON.stringify(pieces)+';\n');
