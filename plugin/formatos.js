var Salida=(()=>{
const u=x=>[x>>>8&255,x&255],l=x=>[...u(x>>>16),...u(x)],str=s=>Array.from(s,c=>c.charCodeAt(0))
function cat(...items){let b=new Uint8Array(items.reduce((n,x)=>n+x.length,0)),i=0;for(let a of items){b.set(a,i);i+=a.length}return b}
function png(w,h,m,d){
 const rgb=m.length===w*h*3,stride=w*(rgb?3:1)
 const table=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i})
 function chunk(t,a){let b=cat(str(t),a),c=-1;for(let x of b)c=table[(c^x)&255]^(c>>>8);return cat(l(a.length),b,l(~c))}
 let raw=new Uint8Array((stride+1)*h)
 for(let y=0;y<h;y++)raw.set(m.subarray(y*stride,y*stride+stride),y*(stride+1)+1)
 let blocks=[[120,1]],a=1,b=0
 for(let x of raw){a=(a+x)%65521;b=(b+a)%65521}
 for(let i=0;i<raw.length;i+=65535){let part=raw.subarray(i,i+65535),n=part.length;blocks.push([+(i+n===raw.length),n,n>>8,~n,~n>>8],part)}
 let ppm=l(Math.round(d/.0254))
 return cat([137,80,78,71,13,10,26,10],chunk('IHDR',[...l(w),...l(h),8,rgb?2:0,0,0,0]),chunk('pHYs',[...ppm,...ppm,1]),chunk('IDAT',cat(...blocks,l(b*65536+a))),chunk('IEND',[]))
}
function tif(w,h,m,d){
 let rows=[[256,w],[257,h],[258,8,3],[259,1,3],[262,1,3],[273,174],[277,1,3],[278,h],[279,m.length],[282,158,5],[283,166,5],[296,2,3]]
 return cat([77,77,0,42,0,0,0,8,0,12],...rows.map(([id,v,k=4])=>[...u(id),...u(k),...l(1),...l(k===3?v*65536:v)]),l(0),l(d),l(1),l(d),l(1),m)
}
function pdf(w,h,m,d){
 let W=w*72/d,H=h*72/d,s='q '+W+' 0 0 '+H+' 0 0 cm /I Do Q\n'
 let buf=[str('%PDF-1.4\n')],off=[]
 function size(){return buf.reduce((a,b)=>a+b.length,0)}
 function obj(t,data){off.push(size());buf.push(str(off.length+' 0 obj\n<< '+t+(data?' /Length '+data.length:'')+' >>\n'));if(data)buf.push(str('stream\n'),data,str('\nendstream\n'));buf.push(str('endobj\n'))}
 obj('/Type /Catalog /Pages 2 0 R');obj('/Type /Pages /Kids [3 0 R] /Count 1')
 obj('/Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /I 4 0 R >> >> /Contents 5 0 R')
 obj('/Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceGray /BitsPerComponent 8',m);obj('',str(s))
 buf.push(str('xref\n0 6\n0000000000 65535 f \n'+off.map(x=>('0000000000'+x).slice(-10)+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+size()+'\n%%EOF\n'))
 return cat(...buf)
}
function psd(w,h,rgba,d,inks){
 function res(id,b){return cat(str('8BIM'),u(id),[0,0],l(b.length),b,b.length%2?[0]:[])}
 let axis=[...l(d*65536),0,1,0,1]
 let resources=cat(res(1005,[...axis,...axis]),res(1006,cat(...inks.map(({name})=>[name.length,...str(name)]))),res(1077,cat(l(1),...inks.map(({c})=>[0,0,...u(c[0]*257),...u(c[1]*257),...u(c[2]*257),0,0,0,100,2]))))
 let rgb=[0,1,2].map(j=>Uint8Array.from({length:w*h},(_,i)=>255-Math.round((255-rgba[i*4+j])*rgba[4*i+3]/255)))
 return cat(str('8BPS'),u(1),[0,0,0,0,0,0],u(3+inks.length),l(h),l(w),u(8),u(3),l(0),l(resources.length),resources,l(0),u(0),...rgb,...inks.map(x=>x.m.map(v=>255-v)))
}
return {png,tif,pdf,psd}
})()
if(typeof module!=='undefined')module.exports=Salida
