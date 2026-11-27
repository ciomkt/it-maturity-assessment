const fs=require('fs');
const data=JSON.parse(fs.readFileSync(__dirname+'/data.json','utf8'));
const css=(fs.readFileSync(__dirname+'/orig.css','utf8').trim()+'\n'+fs.readFileSync(__dirname+'/extra.css','utf8')).replace(/\n/g,'');
let js=fs.readFileSync(__dirname+'/engine.js','utf8');
js=js.replace('/*DATA*/null/*END*/',JSON.stringify(data)).replace("/*CSS*/''/*END*/",JSON.stringify(css));
js=js.replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
fs.writeFileSync(__dirname+'/../cio-assessments.js',js);
console.log('built',js.length);
