const fs=require('node:fs')
fs.mkdirSync('build',{recursive:true})
let html=fs.readFileSync('plugin/index.html','utf8')
for(const n of ['motor','formatos','panel']){
 html=html.replace('<script src="'+n+'.js"></script>',()=>'<script>'+fs.readFileSync('plugin/'+n+'.js','utf8')+'</script>')
}
fs.writeFileSync('build/Tinta-0.4.html',html)
