// Authoring script only. The viewer consumes the resulting JSON.
const fs=require('node:fs')
const log={days:2,illustrative:true,events:[]}
const product=['loaves','rolls','pastries'], station=['Procurement','Mixing','Baking','Packing','Sales']
function add(timestamp,type,i,p,quantity,extra={}) {
  if(timestamp>=0 && timestamp<=960)
    log.events.push({timestamp,type,station:station[i],product:product[p],quantity,...extra})
}
for(let day=0;day<2;day++) {
  const start=day*480
  for(let k=0;k<24;k++){
    const t=start+k*20,p=(k+day)%3,temp=[210,185,200][p]
    for(let i=0;i<4;i++) {
      for(let j=0;j<3;j++) add(t,'queue',i,j,(k*3+i+2*j+day)%4)
      add(t+i*2,'transfer',i,(p+4-i)%3,1,{duration:13})
    }
    for(let j=0;j<3;j++) add(t,'stock',0,j,12+(k*7+j*5)%19)
    add(t,'oven',2,p,2+k%3,{capacity:4,temperature:temp})
    add(t+15,'oven',2,p,0,{capacity:4,temperature:temp,target:[185,200,210][p],duration:5})
    add(t+15,'changeover',2,p,5,{cost:2.5})
    const discard=k%3===1
    add(t,'dough',2,p,2,{duration:16,life:discard?16:34})
    if(discard){
      add(t+16,'waste',2,p,2,{cost:6})
      add(t+16,'notice',2,p,0,{duration:10,text:'2 batches discarded'})
    }
    if(k%5===2) add(t+7,'spoilage',0,p,3,{cost:4.5})
    const id=String(101+day*24+k),deadline=Math.min(start+480,t+32)
    add(Math.max(start,t-16),'order',4,p,2+k%4,{id,deadline})
    if(k%4===0) add(deadline,'late',4,p,1,{id,cost:8})
    add(Math.min(start+480,t+(k%4===0?45:29)),'pickup',4,p,1,{id})
  }
}
log.events.sort((a,b)=>a.timestamp-b.timestamp)
fs.writeFileSync('sample.json',JSON.stringify(log,null,2)+'\n')
