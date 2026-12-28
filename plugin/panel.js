'use strict'
const ps=typeof require==='function'?require('photoshop'):null,ux=ps?require('uxp'):null,$=id=>document.getElementById(id)
let view="plate",preset=false
let w,h,a,original,inks=[],idx=0,prev,kind='',marks=false,phase=false,rotate=false,source,created=[],folders={},busy=false
function check(x,msg){if(!x)throw Error(msg)}
function num(id,min,max){let v=Number($(id).value);check(Number.isFinite(v)&&v>=min&&v<=max&&$(id).value.trim(),id+' fuera de rango '+min+' – '+max);return v}
function bind(id,fn){$(id).onclick=async()=>{if(busy)return;busy=true;$('msg').textContent='Procesando…';try{$('msg').textContent=await fn()||''}catch(e){$('msg').textContent=e.message||String(e)}finally{busy=false}}}
function option(id,k,label){let el=document.createElement('option');el.value=k;el.textContent=label;$(id).appendChild(el)}
for(let i=1;i<=8;i++)option('count',i,i+' tinta(s)')
Object.entries({duo:'Negra / Duotono',oscala:'Negra / Escala de color',base:'Negra / Base blanca',gris:'Base gris · ambas prendas',roja:'Negra / Base roja',photo:'Fotorealismo · base + CMYK',claro:'Blanca / Duotono',escala:'Blanca / Escala de color',spot:'Multicolor',cmyk:'CMYK',multi:'Multifondo · base + tintas',blanco:'Fondo blanco',fondo:'Fondo personalizado',rueda:'Círculo cromático · 8 + 3 neutros'}).forEach(([k,v])=>option('mode',k,v))
const menus={}
function choice(id){return menus[id]?menus[id].i:$(id).selectedIndex}
function valueOfMenu(id){return menus[id]?menus[id].options[menus[id].i].value:$(id).value}
if(ps)for(let id of ['shape','format','mode','count']){
 const sel=$(id),options=Array.from(sel.querySelectorAll('option')),state=menus[id]={i:0,options}
 const b=document.createElement('button'),list=document.createElement('div')
 sel.style.display='none';sel.parentNode.insertBefore(b,sel);sel.parentNode.insertBefore(list,sel)
 function pick(i){state.i=i;b.textContent=options[i].textContent+' ▾';list.style.display='none'}
 options.forEach((o,i)=>{let item=document.createElement('button');item.textContent=o.textContent;item.onclick=()=>pick(i);list.appendChild(item)})
 b.onclick=()=>{list.style.display=list.style.display==='none'?'block':'none'};pick(0)
}
const hex=c=>'#'+c.map(x=>('0'+x.toString(16)).slice(-2)).join('')
function parse(v){check(/^#?[a-f0-9]{6}$/i.test(v),'Usa colores como #ff0033');return v.slice(-6).match(/../g).map(x=>parseInt(x,16))}
function colors(){let p=$('colors').value.trim().split(/[ ,;]+/).map(parse);check(p.length<=8,'Máximo 8 colores');return p}
function loaded(){check(a,'Primero carga una imagen')}
function ready(){check(inks.length,'Primero genera una separación')}
function detect(){loaded();let p=Tinta.palette(a,+valueOfMenu('count'));$('colors').value=p.map(hex).join(' ');return p}
function separate(mode,p=colors()){loaded();inks=Tinta.separate(a,mode,p,mode==='blanco'?[255,255,255]:parse($('bg').value),num('tol',1,442),{width:w,shadow:num('shadow',0,100)/100,strength:num('strength',0,100)/100,choke:Math.round(num('choke',0,8)),black:num('black',0,100)/100,limit:num('limit',100,400)/100});idx=0;view='plate';kind='';prev=null;draw()}
function start(W,H,A,doc=null){check(W*H<=16000000,'Máximo 16 megapíxeles en esta versión');w=W;h=H;original=A;a=A.slice();source=doc;marks=phase=rotate=false;labels();separate('spot',detect())}
function labels(){for(let [id,v,t] of [['phase',phase,'Interlock'],['rotate',rotate,'+30° por tinta'],['marks',marks,'Guías + nombre']])$(id).textContent=t+' · '+(v?'ON':'OFF')}
function dpi(){return Math.round(num('dpi',36,4800))}
function inkAngle(j){
 const angles={Base:23,C:15,M:75,Y:0,K:45}
 return preset&&Object.prototype.hasOwnProperty.call(angles,inks[j].name)?angles[inks[j].name]:num('angle',-360,360)+(rotate?30*j:0)
}
function plate(j){
 ready();let m=inks[j].m,d=dpi()
 if(kind==='dots')m=Tinta.screen(m,w,d,num('lpi',1,d/2),inkAngle(j),choice('shape'),phase&&j%2?num('px',0,100)/100:0,phase&&j%2?num('py',0,100)/100:0)
 if(kind==='solid'){let t=num('threshold',1,255);m=m.map(x=>x>=t?255:0)}
 let pad=marks?Math.max(24,Math.round(d*.18)):0,W=w+pad*2,H=h+pad*2,b=new Uint8Array(W*H).fill(255)
 for(let i=0;i<m.length;i++)b[pad*W+pad+i+2*pad*Math.floor(i/w)]=255-m[i]
 if(marks){
 let mid=pad>>1
 for(let x of [mid,W-mid])for(let y of [mid,H-mid])for(let k=-mid+3;k<=mid-3;k++){b[y*W+x+k]=0;b[(y+k)*W+x]=0}
 let font=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717','25755','65656','74447','65556','74647','74644','34753','55755','72227','11152','55655','44447','57755','57775','75557','75744','75573','75655','34716','72222','55557','55552','55775','55255','55222','71247']
 let s=$('job').value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,18)+' '+String(j+1).padStart(2,'0')+' '+hex(inks[j].c).slice(1),z=Math.max(1,Math.min(Math.floor(pad/8),Math.floor(w/(4*s.length))))
 for(let i=0;i<s.length&&4*z*(i+1)<=w;i++)if(s[i]!==' ')for(let r=0;r<5*z;r++)for(let k=0;k<3*z;k++)if(font[parseInt(s[i],36)][Math.floor(r/z)]&(4>>Math.floor(k/z)))b[(H-pad+z+r)*W+pad+i*4*z+k]=0
 }
 return [W,H,b,d]
}
function draw(){
 $('inks').innerHTML=''
 inks.forEach((x,j)=>{let el=document.createElement('button');el.style.borderLeftColor=hex(x.c);el.textContent=(j===idx?'● ':'')+(j+1)+' '+hex(x.c);el.onclick=()=>{idx=j;view='plate';draw()};$('inks').appendChild(el)})
 if(!inks.length){$('picture').removeAttribute('src');$('info').textContent='Sin canales';return}
 if(view!=='plate'){
   const step=Math.ceil(Math.max(w,h)/640),cloth=parse($('cloth').value)
   let [W,H,rgb]=Tinta.proof(view==='proof'?inks:[],cloth,w,h,step)
   if(view==='original')for(let i=0;i<W*H;i++){
     const pos=4*step*(i%W+w*Math.floor(i/W)),f=original[pos+3]/255
     for(let k=0;k<3;k++)rgb[3*i+k]=Math.round(original[pos+k]*f+cloth[k]*(1-f))
   }
   preview(Salida.png(W,H,rgb,dpi()))
   $('info').textContent=(view==='original'?'Original':'Simulación · tono continuo · '+inks.length+' tintas')+' · '+hex(cloth)
   return
 }
 let [W,H,b,d]=plate(idx),step=Math.ceil(Math.max(W,H)/720),pw=Math.ceil(W/step),ph=Math.ceil(H/step)
 let thumb=Uint8Array.from({length:pw*ph},(_,i)=>b[Math.floor(i/pw)*step*W+(i%pw)*step])
 preview(Salida.png(pw,ph,thumb,d))
 $('info').textContent=inks[idx].name+' · '+(kind==='dots'?'Trama '+inkAngle(idx)+'°':kind?'Sólido':'Continuo')+' · '+W+' × '+H+' px · '+(W*25.4/d).toFixed(1)+' × '+(H*25.4/d).toFixed(1)+' mm'
}
function preview(data){let s=''
 for(let j=0;j<data.length;j+=8192)s+=String.fromCharCode(...data.subarray(j,j+8192))
 $('picture').src='data:image/png;base64,'+btoa(s)
}
for(const [id,v] of [['originalView','original'],['proof','proof'],['positive','plate']])bind(id,()=>{ready();view=v;draw()})
for(const [id,c] of [['dark','#111111'],['light','#ffffff']])bind(id,()=>{ready();$('cloth').value=c;view='proof';draw()})
bind('angles',()=>{preset=!preset;$('angles').textContent='Ángulos CMYK · '+(preset?'ON':'OFF');draw()})
bind('demo',()=>{let b=new Uint8Array(640*400*4);for(let i=0;i<640*400;i++){let x=i%640,y=Math.floor(i/640);b.set([...[[237,75,34],[29,60,130],[255,193,54],[18,26,26]][Math.floor(x/160)],y<200?255:Math.round(255*(399-y)/199)],i*4)}start(640,400,b)})
bind('spot',()=>separate('spot',detect()));bind('manual',()=>separate('spot'));bind('run',()=>separate(valueOfMenu('mode')));bind('base',()=>separate('base'));bind('range',()=>separate('rango'))
bind('detect',()=>{detect();return 'Paleta lista. Pulsa Usar estos colores.'})
bind('clear',()=>{inks=[];prev=null;draw()})
bind('reset',()=>{loaded();a=original.slice();separate('spot',detect())})
for(let id of ['edge','erase'])bind(id,()=>{loaded();let b=Tinta.remove(a,w,num('tol',1,442),id==='edge');Tinta.palette(b,1);a=b;separate('spot',detect())})
function remember(){ready();prev={inks:inks.slice(),idx}}
bind('apply',()=>{remember();let lo=num('low',0,254),hi=num('high',lo+1,255),g=num('gamma',.05,10);let curve=[0,...['q1','q2','q3'].map(k=>num(k,0,255)),255]
 inks[idx]={...inks[idx],m:inks[idx].m.map(v=>{let x=255*Tinta.clip((v-lo)/(hi-lo))**(1/g),k=Math.min(3,Math.floor(x/64));return Math.round(curve[k]+(curve[k+1]-curve[k])*(x-64*k)/(k===3?63:64))})};draw()})
bind('merge',()=>{remember();let j=Math.round(num('other',1,inks.length))-1;check(j!==idx,'Elige otra tinta');inks[idx]={...inks[idx],m:inks[idx].m.map((x,i)=>Math.max(x,inks[j].m[i]))};inks.splice(j,1);if(j<idx)idx--;draw()})
bind('undo',()=>{check(prev,'Sin ajuste para deshacer');inks=prev.inks;idx=prev.idx;prev=null;draw()})
for(let id of ['dots','solid','off'])bind(id,()=>{ready();view='plate';kind=id==='off'?'':id;draw()})
bind('marks',()=>{marks=!marks;labels();draw()});bind('phase',()=>{phase=!phase;labels();draw()});bind('rotate',()=>{rotate=!rotate;labels();draw()})
async function save(name,data){
 if(ps){
 let group=name.endsWith('.psd')?'psd':'out'
 if(!folders[group])folders[group]=await ux.storage.localFileSystem.getFolder()
 let dir=folders[group];check(dir,'Selección cancelada')
 let file=await dir.createFile(name,{overwrite:false})
 await file.write(data.buffer,{format:ux.storage.formats.binary})
 }else{
 let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data]));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),15000)
 }
}
const stamp=()=>Date.now().toString(36)
async function output(j,prefix){let ext=['png','pdf','tif'][choice('format')];await save(prefix+'-'+(j+1)+'-'+hex(inks[j].c).slice(1)+'.'+ext,Salida[ext](...plate(j)))}
bind('export',async()=>{ready();await output(idx,stamp());return 'Plancha generada'})
bind('all',async()=>{ready();let id=stamp();for(let j=0;j<inks.length;j++)await output(j,id);return ps?'Planchas guardadas':'Revisa los permisos de descarga múltiple del navegador.'})
bind('proofSave',async()=>{ready();await save('Simulacion-'+stamp()+'.png',Salida.png(...Tinta.proof(inks,parse($('cloth').value),w,h),dpi()))})
bind('psd',async()=>{ready();await save('Tinta-'+stamp()+'.psd',Salida.psd(w,h,a,dpi(),inks.map((v,j)=>({...v,name:(j+1)+' '+v.name+' '+hex(v.c)}))));return 'PSD generado'})
bind('film',async()=>{
 ready()
 const [W,H,first,d]=plate(0)
 check(W*H<=20000000,'Reduce los márgenes o la resolución')
 const masks=inks.map((v,j)=>({...v,name:(j+1)+' '+hex(v.c),m:(j?plate(j)[2]:first).map(x=>255-x)}))
 await save('Positivos-'+stamp()+'.psd',Salida.psd(W,H,new Uint8Array(W*H*4).fill(255),d,masks))
 return 'PSD con planchas generado'
})
bind('palette',async()=>{ready();await save('Paleta-'+stamp()+'.csv',Uint8Array.from(('N,HEX,R,G,B\n'+inks.map((v,j)=>[j+1,hex(v.c),...v.c].join(',')).join('\n')).split(''),x=>x.charCodeAt(0)))})
bind('paths',()=>{folders={};return 'Rutas del panel borradas'})
if(!ps){
 $('load').textContent='Abrir PNG / JPG'
 for(let id of ['layers','delete','paths','prepare'])$(id).style.display='none'
 bind('duplicate',async()=>{ready();await save('Copia-'+stamp()+'.psd',Salida.psd(w,h,original,dpi(),[]))})
 bind('load',()=>{let f=document.createElement('input');f.type='file';f.accept='image/jpeg,image/png';f.onchange=async()=>{try{let im=await createImageBitmap(f.files[0]);check(im.width*im.height<=16e6,'Máximo 16 megapíxeles');let canvas=document.createElement('canvas');canvas.width=im.width;canvas.height=im.height;let ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);start(im.width,im.height,new Uint8Array(ctx.getImageData(0,0,im.width,im.height).data.buffer));im.close()}catch(e){$('msg').textContent=e.message}};f.click()})
}else{
 const modal=fn=>ps.core.executeAsModal(fn,{commandName:'Tinta • Separación local'})
 bind('duplicate',()=>modal(async()=>{await ps.app.activeDocument.duplicate()}))
 async function readComposite(){
 let doc=ps.app.activeDocument;check(doc,'Abre un documento RGB');check(doc.width*doc.height<=16e6,'Máximo 16 megapíxeles')
 const {imageData:im}=await ps.imaging.getPixels({documentID:doc.id,sourceBounds:{left:0,top:0,right:doc.width,bottom:doc.height},colorSpace:'RGB',colorProfile:'sRGB IEC61966-2.1',componentSize:8,applyAlpha:false})
 try{
 check(im.width===doc.width&&im.height===doc.height,'El compuesto no cubre el lienzo. Usa una copia acoplada.')
 let buf=await im.getData({chunky:true}),b=new Uint8Array(im.width*im.height*4),n=im.components
 check(n===3||n===4,'Usa RGB de 8 bits')
 for(let i=0;i<b.length/4;i++){for(let j=0;j<3;j++)b[i*4+j]=buf[i*n+j];b[i*4+3]=n===4?buf[i*n+3]:255}
 $('dpi').value=String(Math.round(doc.resolution));start(im.width,im.height,b,doc.id)
 }finally{im.dispose()}
 }
 async function writeLayers(){
 ready();let doc=ps.app.activeDocument;check(doc&&doc.id===source&&doc.width===w&&doc.height===h,'Vuelve al documento preparado')
 for(let [j,v] of inks.entries()){
 let b=new Uint8Array(w*h*4)
 for(let i=0;i<v.m.length;i++){b.set(v.c,i*4);b[i*4+3]=v.m[i]}
 let im=await ps.imaging.createImageDataFromBuffer(b,{width:w,height:h,components:4,colorSpace:'RGB',colorProfile:'sRGB IEC61966-2.1',chunky:true})
 try{let layer=await doc.createLayer({name:'Tinta / '+(j+1)+' '+hex(v.c)});created.push({doc:doc.id,layer});await ps.imaging.putPixels({documentID:doc.id,layerID:layer.id,imageData:im,replace:true,targetBounds:{left:0,top:0}})}finally{im.dispose()}
 }
 }
 bind('load',()=>modal(readComposite))
 bind('layers',()=>modal(writeLayers))
 bind('prepare',()=>modal(async()=>{
   const originalDoc=ps.app.activeDocument
   check(originalDoc,'Abre un documento RGB')
   const copy=await originalDoc.duplicate()
   check(copy&&ps.app.activeDocument.id===copy.id&&copy.id!==originalDoc.id,'Selecciona la copia y pulsa Preparar capas')
   await readComposite()
   await writeLayers()
 }))
 bind('delete',()=>modal(async()=>{let doc=ps.app.activeDocument;for(let item of created.slice())if(item.doc===doc.id){await item.layer.delete();created.splice(created.indexOf(item),1)}}))
}

const swatches=['ff0000','ff8000','ffff00','00ff00','00ffff','0064ff','8000ff','ff00c8','ffffff','808080','000000']
swatches.forEach((code,i)=>{
 const button=document.createElement('button'),angle=Math.PI*(i/4-.5)
 const x=i<8?80+76*Math.cos(angle):80+38*(i-9)
 const y=i<8?80+76*Math.sin(angle):80
 button.style.cssText='position:absolute;border:1px solid #999;border-radius:18px;width:34px;height:34px;left:'+x+'px;top:'+y+'px;background:#'+code
 button.title='#'+code
 button.onclick=()=>{
   const values=$('colors').value.trim().split(/[ ,;]+/)
   values[0]='#'+code
   $('colors').value=values.join(' ')
   $('tone').textContent='Muestra #'+code+' · pulsa Rango de color'
 }
 $('wheel').appendChild(button)
})
