import {prepareDesignEditor} from '@canva/intents/design'
import {selection,addElementAtPoint,addPage,getDesignMetadata} from '@canva/design'
import {upload,getTemporaryUrl,type ImageRef} from '@canva/asset'
import {mount} from './generated.js'

prepareDesignEditor({render(){
 const panel=mount()
 let read:(()=>Promise<ImageRef>)|undefined
 let parent:ImageRef|undefined
 selection.registerOnChange({scope:'image',onChange(event){
   read=event.count===1?async()=> (await event.read()).contents[0].ref:undefined
   panel.status.textContent=read?'Una imagen seleccionada. Pulsa Leer selección.':'Selecciona una imagen en el diseño.'
 }})
 panel.bind('load',async()=>{
   if(!read)throw Error('Selecciona una sola imagen.')
   const ref=await read()
   const {url}=await getTemporaryUrl({type:'image',ref})
   const response=await fetch(url)
   if(!response.ok)throw Error('Vuelve a seleccionar la imagen.')
   const bitmap=await createImageBitmap(await response.blob())
   try{
     const {width,height}=bitmap
     if(width*height>16000000)throw Error('Reduce la imagen a 16 megapíxeles.')
     const canvas=document.createElement('canvas')
     canvas.width=width;canvas.height=height
     const ctx=canvas.getContext('2d')!
     ctx.drawImage(bitmap,0,0)
     parent=undefined
     panel.start(width,height,new Uint8Array(ctx.getImageData(0,0,width,height).data.buffer))
     parent=ref
     return 'Imagen cargada. Selecciona una tinta.'
   }finally{bitmap.close()}
 })
 async function send([width,height,mask]:ReturnType<typeof panel.current>){
   if(!parent)throw Error('Primero lee una imagen de Canva.')

   const canvas=document.createElement('canvas')
   canvas.width=width;canvas.height=height
   const ctx=canvas.getContext('2d')!
   const pixels=ctx.createImageData(width,height)
   for(let i=0;i<mask.length;i++){
     const k=i*4
     pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=mask[i]
     pixels.data[k+3]=255
   }
   ctx.putImageData(pixels,0,0)
   const url=canvas.toDataURL('image/png')
   if(!url.startsWith('data:image/png'))throw Error('Reduce la imagen para insertarla.')
   const asset=await upload({type:'image',mimeType:'image/png',url,thumbnailUrl:url,parentRef:parent,aiDisclosure:'none'})
   await asset.whenUploaded()
   return asset.ref
 }
 panel.bind('batch',async()=>{
   const size=(await getDesignMetadata()).defaultPageDimensions
   if(!size)throw Error('Este diseño no informa sus dimensiones. Usa la inserción individual.')
   const plates=panel.batch()
   let done=0
   const main=document.querySelector('main')!
   main.inert=true
   try{
     for(const item of plates){
       panel.status.textContent='Creando '+item.name+' · '+(done+1)+' / '+plates.length
       const data=item.read()
       const ref=await send(data)
       const fit=Math.min(size.width/data[0],size.height/data[1])*.92
       const width=data[0]*fit,height=data[1]*fit
       await addPage({title:'Tinta · '+item.name,elements:[{type:'image',ref,width,height,
         left:(size.width-width)/2,top:(size.height-height)/2,altText:{text:item.name,decorative:false}}]})
       done++
     }
     return done+' páginas creadas con la misma escala.'
   }catch(e){throw Error('Se crearon '+done+' páginas. Revisa antes de repetir. '+String(e))}
   finally{main.inert=false;panel.status.textContent='Proceso terminado.'}
 })
 panel.bind('insert',async()=>{
   const ref=await send(panel.current())
   await addElementAtPoint({type:'image',ref,altText:{text:'Tinta · positivo monocromo',decorative:false}})
   return 'Plancha insertada como imagen nueva.'
 })
}})
