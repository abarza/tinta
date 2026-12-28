const fs=require('fs'),vm=require('vm'),assert=require('assert')
const els={},html=fs.readFileSync('index.html','utf8')
function element(){return {style:{},children:[],selectedIndex:0,appendChild(x){if(!this.children.length)this.value=x.value;this.children.push(x)},removeAttribute(){}}}
for(let m of html.matchAll(/id="(\w+)"([^>]*)/g))els[m[1]]={...element(),value:m[2].match(/value="([^"]+)"/)?.[1]||''}
let env=vm.createContext({document:{getElementById:k=>els[k],createElement:element},btoa,console})
for(let file of ['motor','formatos','panel'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),env)
let run=s=>vm.runInContext(s,env)
async function click(id){await els[id].onclick();assert(!els.msg.textContent,els.msg.textContent)}
;(async()=>{
els.count.value='0';await click('demo')
for(let id of ['proof','light','dark','originalView','positive','angles'])await click(id)
for(let o of els.mode.children){els.mode.value=o.value;await click('run');console.log(o.value,run('inks.length'))}
for(let k of ['spot','apply','merge','undo','solid','off','edge','reset','erase','reset'])await click(k)
for(let i=0;i<6;i++){els.shape.selectedIndex=i;await click('dots')}
for(let k of ['rotate','phase','marks'])await click(k)
for(let f of ['png','tif','pdf'])fs.writeFileSync('../build/out.'+f,run('Salida.'+f+'(...plate(0))'))
fs.writeFileSync('../build/out.psd',run('Salida.psd(w,h,a,dpi(),inks)'))
els.wheel.children[2].onclick();assert(els.colors.value.startsWith("#ffff00"));run("save=async (name,data)=>{globalThis.film=data}");await els.film.onclick();fs.writeFileSync("../build/film.psd",env.film)
console.log(els.info.textContent)
})()
