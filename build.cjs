const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const src=f=>fs.readFileSync('dist/'+f,'utf8');
const tracks=fs.readdirSync('dist').filter(name=>/\.(mp3|wav|m4a|ogg|aac|flac|opus)$/i.test(name));
const music=src('music.js').includes("const courtMusicFile='fastbreak.mp3';");
assert.deepEqual(tracks,music?['fastbreak.mp3']:[],'Unexpected or missing soundtrack');
if(music){
 const asset=fs.readFileSync('dist/fastbreak.mp3');
 assert(asset.length>0&&asset.length<500000,'Check soundtrack size');
 assert.notEqual(require('node:crypto').createHash('sha256').update(asset).digest('hex'),'5634539f000a0da02edd87a345e6cf520c6dc0fcc1fe735fe3a4be218eef1f86','Retired soundtrack')
}else assert(src('music.js').includes('const courtMusicFile=null;'));
const img=f=>'data:image/webp;base64,'+fs.readFileSync('dist/'+f).toString('base64');
const css=(src('style.css')+'\n'+src('court.css')).replace(/url\((kit|relic|honors)\.webp\)/g,(_,f)=>'url(data:image/webp;base64,'+fs.readFileSync('dist/'+f+'.webp').toString('base64')+')');
let html=src('index.html').replace(' data-tap-package="true"','').replace(/<link rel="preload"[^>]+>/g,'').replace('url(entry.webp)','url('+img('entry.webp')+')').replace('<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="court.css">',()=>'<style>'+css+'</style>');
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
 const js=src(name).replace("'fastbreak.mp3'",()=>"'data:audio/mpeg;base64,"+fs.readFileSync('dist/fastbreak.mp3').toString('base64')+"'").replace(/'(lane|captains|faces|world|women|roster)\.webp'/g,(_,id)=>"'"+img(id+'.webp')+"'");
 assert(!js.includes('</script>'));new vm.Script(js,{filename:name});return '<script>'+js+'\n</script>'
});
html=html.replace('</head>',()=>'<\x21--\n'+src('THREE-LICENSE.txt')+src('MODEL.txt')+'\n-->\n</head>');
assert(!/url\(\w+\.webp/.test(html));assert(!html.includes(' src="'));assert(!/'\w+\.(?:webp|jpg)'/.test(html));
assert(!html.includes('lamps.mp3'));
assert.equal((html.match(/data:audio\/mpeg;base64,/g)||[]).length,Number(music));
fs.writeFileSync('功夫篮球-v3.7.9.html',html);
// Both public entry points must be generated from the same artifact.
for(const page of ['index.html','court360.html'])fs.writeFileSync(page,html);
console.log('Standalone bytes',Buffer.byteLength(html))
