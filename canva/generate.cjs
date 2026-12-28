const fs=require('node:fs')
const read=n=>fs.readFileSync('../plugin/'+n,'utf8')
let html=read('index.html').split('<script')[0].split('<title>')[1].split('</title>')[1].replace('</head><body>','')
html=html.split('<section><h2>06')[0]+'</main>'
html=html.replace('<button id="demo">Carta de prueba</button>','<div id="status"></div>').replace('Preparar capas','Leer selección').replace('</div>\n<section>','<button id="insert" class="go">Insertar plancha en Canva</button><p>Cada inserción sube recursos a Canva.</p><button id="batch">Crear una página por tinta</button><p>Agrega los positivos al final del diseño. El original se conserva.</p></div>\n<section>').replace(/<button id="(duplicate|prepare|delete|layers)">.*?<\/button>/g,'').replace('Carga una imagen o prueba la carta de tintas.','Carga una imagen del diseño.')
if(!html.includes('id="insert"'))throw Error('Falta botón de salida')
const core=['motor.js','formatos.js'].map(n=>read(n).split("if(typeof module")[0]).join('\n')
const panel=read('panel.js').replace(/const ps=.*?\$=id/,'const ps=null,ux=null,$=id').replace(/bind\('demo'.*\n/,'').split('async function save')[0]+read('panel.js').slice(read('panel.js').indexOf('const swatches='))
fs.writeFileSync('generated.js','export function mount(){\ndocument.body.innerHTML='+JSON.stringify(html)+';\n'+core+'\n'+panel+'\nreturn {start,bind,status:document.getElementById("status"),current:()=>plate(idx),batch:()=>{ready();return inks.map((v,j)=>({name:(j+1)+" "+v.name+" "+hex(v.c),read:()=>plate(j)}))}}\n}')
