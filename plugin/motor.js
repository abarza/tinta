var Tinta=(()=>{
const clip=x=>Math.min(1,Math.max(0,x)),dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
function nearest(c,p){let k=0,d=Infinity;p.forEach((v,j)=>{let t=dist(c,v);if(t<d){k=j;d=t}});return k}
function palette(a,n){
 let s=[],p=[]
 for(let i=0;i<a.length;i+=4*Math.max(1,Math.floor(a.length/80000)))if(a[i+3]>15)s.push([a[i],a[i+1],a[i+2]])
 if(!s.length)throw Error('Imagen transparente')
 p.push(s[0])
 while(p.length<(n||8)){
 let m=0,b;for(let c of s){let d=dist(c,p[nearest(c,p)]);if(d>m){m=d;b=c}}
 if(m<=(n?0:85**2))break;p.push(b)}
 for(let r=0;r<9;r++){
 let sums=p.map(()=>[0,0,0,0])
 for(let c of s){let t=sums[nearest(c,p)];for(let j=0;j<3;j++)t[j]+=c[j];t[3]++}
 p=p.map((v,j)=>sums[j][3]?sums[j].slice(0,3).map(x=>Math.round(x/sums[j][3])):v)}
 return p
}
function remove(a,w,t,edge){
 let b=a.slice(),bg=a.slice(0,3),n=a.length/4,q=new Uint32Array(n),seen=new Uint8Array(n),end=0
 function add(i){if(!seen[i]&&dist(bg,a.subarray(i*4,i*4+3))<=t*t){seen[i]=1;b[i*4+3]=0;q[end++]=i}}
 for(let i=0;i<n;i++)if(!edge||i<w||i>=n-w||i%w===0||i%w===w-1)add(i)
 if(edge)for(let j=0;j<end;j++){let i=q[j];if(i>=w)add(i-w);if(i<n-w)add(i+w);if(i%w)add(i-1);if(i%w<w-1)add(i+1)}
 return b
}
function separate(a,mode,p,bg=[255,255,255],tol=60,settings={}){
 const white=[255,255,255],black=[0,0,0],gray=[140,140,140],red=[220,20,25],cmyk=[[0,174,239],[236,0,140],[255,242,0],black]
 let colors=({cmyk,photo:[white,...cmyk],base:[white],gris:[gray],roja:[red],duo:[white,p[0]],claro:[black,p[0]],oscala:[white,...p],multi:[white,...p],rango:[p[0]],rueda:[[255,0,0],[255,128,0],[255,255,0],[0,255,0],[0,255,255],[0,100,255],[128,0,255],[255,0,200],white,gray,black]})[mode]||p
 let out=colors.map((c,j)=>({c,name:mode==='cmyk'?'CMYK'[j]:mode==='photo'?['Base','C','M','Y','K'][j]:'Tinta '+(j+1),m:new Uint8Array(a.length/4)}))
 for(let i=0;i<a.length;i+=4){
 let rgb=[a[i],a[i+1],a[i+2]],r=a[i]/255,g=a[i+1]/255,b=a[i+2]/255,y=.2126*r+.7152*g+.0722*b,v=Math.max(r,g,b),alpha=a[i+3]
 function put(j,x){out[j].m[i/4]=Math.round(alpha*clip(x))}
 switch(mode){
 case 'photo':case 'cmyk':{
   const offset=+(mode==='photo')
   if(offset)put(0,v+(1-v)*(settings.shadow??0))
   const k=(1-v)*(settings.black??1),den=1-k
   const channels=den?[(den-r)/den,(den-g)/den,(den-b)/den]:[0,0,0]
   const sum=channels[0]+channels[1]+channels[2]
   const scale=sum>0?clip(((settings.limit??4)-k)/sum):1
   for(let n=0;n<3;n++)put(offset+n,channels[n]*scale)
   put(offset+3,k)
   break
 }
 case 'base':case 'gris':case 'roja':put(0,1);break
 case 'duo':case 'claro':put(0,mode==='duo'?y:1-y);put(1,1-Math.abs(2*y-1));break
 case 'rango':put(0,1-Math.sqrt(dist(rgb,p[0]))/tol);break
 case 'oscala':put(0,y);put(1+nearest(rgb,p),v);break
 case 'escala':put(nearest(rgb,p),1-Math.min(r,g,b));break
 case 'multi':put(0,1);put(1+nearest(rgb,p),1);break
 case 'blanco':case 'fondo':put(nearest(rgb,p),clip(Math.sqrt(dist(rgb,bg))/tol));break
 default:put(nearest(rgb,colors),1)
 }}
 if(['photo','base','gris','roja','multi','oscala'].includes(mode)){
   const base=out[0]
   base.name='Base'
   if(settings.choke)base.m=erode(base.m,settings.width,settings.choke)
   if(settings.strength!=null)base.m=base.m.map(x=>Math.round(x*settings.strength))
 }
 return out
}
// Minimum filter on each axis. Pixels outside the artwork are transparent.
function erode(mask,width,radius){
 let src=mask
 for(const step of [1,width]){
   const size=step===1?width:mask.length/width
   src=src.map((v,i)=>{
     const pos=Math.floor(i/step)%size
     if(pos<radius||pos>=size-radius)return 0
     for(let n=1;n<=radius&&v;n++)v=Math.min(v,src[i-step*n],src[i+step*n])
     return v
   })
 }
 return src
}
function screen(m,w,dpi,lpi,angle,shape,phase=0,phaseY=phase){
 let t=angle*Math.PI/180,c=Math.cos(t)*lpi/dpi,s=Math.sin(t)*lpi/dpi
 const axis=x=>Math.abs(x-Math.round(x))*2
 function score(x,y){switch(shape){case 1:return x*x+2*y*y;case 2:return x+y;case 3:return x;case 4:return Math.max(x,y);case 5:return Math.min(x,y);default:return x*x+y*y}}
 let hist=new Uint32Array(3073)
 for(let x=0;x<128;x++)for(let y=0;y<128;y++)hist[Math.floor(1024*score((x+.5)/128,(y+.5)/128))]++
 let total=0,rank=Float32Array.from(hist,n=>{total+=n;return (total-n/2)/16384})
 return m.map((a,i)=>{let x=i%w,y=Math.floor(i/w);return a===255||a>255*rank[Math.floor(1024*score(axis(x*c+y*s+phase),axis(y*c-x*s+phaseY)))]?255:0})
}
// Continuous-tone proof with ideal process ink absorption and opaque spot inks.
function proof(inks,cloth,w,h,step=1){
 const W=Math.ceil(w/step),H=Math.ceil(h/step)
 const rgb=new Uint8Array(W*H*3)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const pos=y*step*w+x*step,k=(y*W+x)*3
   let [r,g,b]=cloth
   for(const ink of inks){
     const f=ink.m[pos]/255,inv=1-f
     switch(ink.name){
       case 'C':r*=inv;break
       case 'M':g*=inv;break
       case 'Y':b*=inv;break
       case 'K':r*=inv;g*=inv;b*=inv;break
       default:r=r*inv+ink.c[0]*f;g=g*inv+ink.c[1]*f;b=b*inv+ink.c[2]*f
     }
   }
   rgb[k]=Math.round(r);rgb[k+1]=Math.round(g);rgb[k+2]=Math.round(b)
 }
 return [W,H,rgb]
}
return {palette,remove,separate,screen,clip,proof}
})()
if(typeof module!=='undefined')module.exports=Tinta
