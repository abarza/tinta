const assert=require('node:assert/strict')
const t=require('../plugin/motor')
const mask=new Uint8Array(5*5*4).fill(255)
const base=t.separate(mask,'base',[],[],60,{width:5,choke:1,strength:.5})[0].m
assert.equal(base.filter(x=>x===128).length,9)
assert.equal(base[0],0)
const data=Uint8Array.from({length:2048},(_,i)=>i%4===3?255:i*31%256)
for(const black of [0,.5,1]){
 const inks=t.separate(data,'photo',[],[],60,{black,limit:2})
 for(let i=0;i<data.length/4;i++)assert(inks.slice(1).reduce((sum,v)=>sum+v.m[i],0)<=512)
}
const gradient=new Uint8Array(16384).fill(128)
for(let s=0;s<6;s++){
 const a=t.screen(gradient,128,300,55,23,s)
 const b=t.screen(gradient,128,300,55,23,s,.25,.1)
 assert.notDeepEqual(a,b)
 assert(Math.abs(a.filter(x=>x).length/a.length-.5)<.025)
}
console.log('OK · base, límites y seis tramas')
const image=Uint8Array.from([42,71,107,255,111,85,70,255,0,0,0,0])
const photo=t.separate(image,'photo',[],[],60,{shadow:1})
const [w,h,rgb]=t.proof(photo,[17,17,17],3,1)
assert.deepEqual([...rgb],[42,71,107,111,85,70,17,17,17])
assert.equal(t.proof(photo,[0,0,0],3,1,2)[2].length,6)
console.log('OK · simulación de CMYK y transparencia')
