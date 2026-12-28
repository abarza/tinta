// Reutiliza el DOM simulado y verifica la secuencia de llamadas sin Photoshop.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const els={}
function element(){return {style:{},children:[],value:'',parentNode:{insertBefore(){}},querySelectorAll(){return this.children},appendChild(x){this.children.push(x)}}}
for(const match of fs.readFileSync('index.html','utf8').matchAll(/id="(\w+)"([^>]*)/g)){
 const el=els[match[1]]=element()
 el.value=match[2].match(/value="([^"]+)"/)?.[1]||''
}
for(const name of ['count','format','shape'])els[name].children.push({value:'0',textContent:'Auto'})
const records=[]
const doc={id:1,width:2,height:1,resolution:300,
 async duplicate(){return ps.app.activeDocument={...doc,id:2}},
 async createLayer(){assert.equal(this.id,2);return {id:records.length+1,async delete(){records.pop()}}}}
const ps={app:{activeDocument:doc},core:{executeAsModal:fn=>fn()},imaging:{
 async getPixels(){return {imageData:{width:2,height:1,components:4,dispose(){},async getData(){return [255,0,0,255,0,0,255,255]}}}},
 async createImageDataFromBuffer(b){return {b,dispose(){}}},
 async putPixels(o){assert.equal(o.documentID,2);records.push(o.imageData.b)}
}}
const env=vm.createContext({require:n=>n==='photoshop'?ps:{},btoa,document:{getElementById:k=>els[k],createElement:element}})
if(process.argv.includes('--packaged')) vm.runInContext(fs.readFileSync(0,'utf8'),env)
else for(const n of ['motor','formatos','panel'])vm.runInContext(fs.readFileSync(n+'.js','utf8'),env)
;(async()=>{
 await els.prepare.onclick()
 assert.equal(els.msg.textContent,'')
 assert.equal(records.length,2)
 assert.deepEqual([...records[0]],[255,0,0,255,255,0,0,0])
 await els.delete.onclick()
 assert.equal(records.length,0)
 console.log('OK · simulación de copia, escritura y borrado en el documento duplicado')
})()
