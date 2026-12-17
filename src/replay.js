const stages = ['Procurement','Mixing','Baking','Packing','Sales']
const goods = ['loaves','rolls','pastries']
const colors = ['#ed9c27','#14aa99','#9966dc']
const types = ['queue','stock','transfer','dough','oven','order','pickup','notice','waste','spoilage','changeover','late']
const nonnegative = n => Number.isFinite(n) && n >= 0
const count = n => Number.isSafeInteger(n) && n >= 0
function validate(log) {
  if (!log || !count(log.days) || !log.days || log.days>365 || !Array.isArray(log.events) ||
      (log.illustrative !== undefined && typeof log.illustrative !== 'boolean'))
    throw Error('Expected days (1–365) and an events array.')
  log.events.forEach((e,i)=>{
    const invalid = () => { throw Error('Invalid event '+(i+1)+'. Check the log format in README.md.') }
    if (!e || !nonnegative(e.timestamp) || e.timestamp>480*log.days ||
        !types.includes(e.type) || !stages.includes(e.station) ||
        !goods.includes(e.product) || !count(e.quantity)) invalid()
    const {type,station,quantity}=e
    if (['transfer','notice','dough'].includes(type) && !(nonnegative(e.duration)&&e.duration>0)) invalid()
    if (type==='transfer' && station==='Sales') invalid()
    if (type==='stock' && station!=='Procurement') invalid()
    if (type==='dough' && (station!=='Baking'||!nonnegative(e.life)||e.life<e.duration)) invalid()
    if (type==='notice' && (typeof e.text!=='string'||!e.text.trim()||e.text.length>40||(e.offline!==undefined&&typeof e.offline!=='boolean'))) invalid()
    if (type==='oven' && (station!=='Baking'||!nonnegative(e.temperature)||!count(e.capacity)||!e.capacity||quantity>e.capacity||
      (e.target!==undefined && (!nonnegative(e.target)||!nonnegative(e.duration)||!e.duration||quantity)))) invalid()
    if (['order','pickup','late'].includes(type) && (station!=='Sales'||typeof e.id!=='string'||!e.id||e.id.length>12)) invalid()
    if (type==='order' && (!nonnegative(e.deadline)||e.deadline>480*log.days)) invalid()
    if (types.indexOf(type)>=8 && !nonnegative(e.cost)) invalid()
  })
  return log
}
function visible(team,condition,i) {
  return i===team || condition===4 || (Math.abs(team-i)===1 &&
    (condition===3 || condition===(i<team?1:2)))
}
function clock(t,end) {
  const minutes=360+(t===end?480:Math.floor(t)%480)
  return [Math.floor(minutes/60),minutes%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function replay(events) {
  const sorted=[...events].sort((a,b)=>a.timestamp-b.timestamp)
  let state,cursor,last=Infinity
  return t=>{
    if (t<last) {
      cursor=0
      state={queues:stages.map(()=>[0,0,0]),stock:[0,0,0],orders:new Map(),costs:[0,0,0,0],active:[],oven:null}
    }
    last=t
    while(cursor<sorted.length && sorted[cursor].timestamp<=t) {
      const e=sorted[cursor++], i=stages.indexOf(e.station), p=goods.indexOf(e.product)
      switch(e.type) {
        case 'queue': state.queues[i][p]=e.quantity; break
        case 'stock': state.stock[p]=e.quantity; break
        case 'oven': state.oven=e; break
        case 'order': state.orders.set(e.id,e); break
        case 'pickup': state.orders.delete(e.id); break
        case 'transfer': case 'notice': case 'dough': state.active.push({...e,i,p}); break
        default: state.costs[types.indexOf(e.type)-8]+=e.cost
      }
    }
    state.active=state.active.filter(e=>e.timestamp+e.duration>t)
    return state
  }
}
function ovenInfo(s,t) {
  const e=s.oven
  if(s.active.some(a=>a.i===2&&a.type==='notice'&&a.offline)) return 'Offline · idle'
  if(!e) return 'No oven data'
  const f=e.target===undefined?1:Math.min(1,(t-e.timestamp)/e.duration)
  const temp=Math.round(e.temperature+((e.target??e.temperature)-e.temperature)*f)
  return temp+'°C · '+(f<1?'Idle → '+e.target+'°':e.quantity+'/'+e.capacity+' slots')
}
if(typeof module!=='undefined') module.exports={validate,visible,replay,ovenInfo,clock}
