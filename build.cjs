const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const src=f=>fs.readFileSync('dist/'+f,'utf8');
const img=f=>'data:image/webp;base64,'+fs.readFileSync('dist/'+f).toString('base64');
const css=(src('style.css')+'\n'+src('court.css')).replace(/url\((kit|relic|honors)\.webp\)/g,(_,f)=>'url(data:image/webp;base64,'+fs.readFileSync('dist/'+f+'.webp').toString('base64')+')');
let html=src('index.html').replace(/<link rel="preload"[^>]+>/g,'').replace('url(entry.webp)','url('+img('entry.webp')+')').replace('<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="court.css">',()=>'<style>'+css+'</style>');
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
 const js=src(name).replace("'lamps.mp3'",()=>"'data:audio/mpeg;base64,"+fs.readFileSync('dist/lamps.mp3').toString('base64')+"'").replace(/'(lane|captains|faces|world|women|roster)\.webp'/g,(_,id)=>"'"+img(id+'.webp')+"'");
 assert(!js.includes('</script>'));new vm.Script(js,{filename:name});return '<script>'+js+'\n</script>'
});
html=html.replace('</head>',()=>'<\x21--\n'+src('THREE-LICENSE.txt')+src('MODEL.txt')+'\n-->\n</head>');
assert(!/url\(\w+\.webp/.test(html));assert(!html.includes(' src="'));assert(!/'\w+\.(?:webp|jpg)'/.test(html));
fs.writeFileSync('功夫篮球-v3.7.0.html',html);
console.log('Standalone bytes',Buffer.byteLength(html))
