const {test}=require('node:test')
const assert=require('node:assert/strict')
const {validate,visible,clock,replay,ovenInfo}=require('../src/replay')
const sample=require('../sample.json')
const disruptions=require('../disruptions.json')
const fs=require('node:fs')
const vm=require('node:vm')

test('offline copy matches JSON files',()=>{
  const data=fs.readFileSync('src/data.js','utf8')
  assert.equal(vm.runInNewContext(data+';JSON.stringify(bundled)'),JSON.stringify([sample,disruptions]))
})

test('all five conditions, including boundary teams',()=>{
  const view=(team,c)=>[0,1,2,3,4].filter(i=>visible(team,c,i))
  assert.deepEqual([0,1,2,3,4].map(c=>view(2,c)),[[2],[1,2],[2,3],[1,2,3],[0,1,2,3,4]])
  assert.deepEqual(view(0,1),[0])
  assert.deepEqual(view(4,2),[4])
})

test('clock skips nights, final time stays on last day',()=>{
  assert.deepEqual([0,479,480,960].map(t=>clock(t,960)),['06:00','13:59','06:00','14:00'])
})
test('full replay and backward seek reproduce the same state',()=>{
  const at=replay(validate(sample).events)
  const before=structuredClone(at(33))
  assert.ok([...before.orders.values()].some(o=>o.deadline<33))
  for(let t=34;t<=960;t++)at(t)
  assert.equal(at(960).orders.size,0)
  assert.ok(at(960).costs.every(n=>n>0))
  assert.deepEqual(at(33),before)
  assert.match(ovenInfo(at(17),17),/200°C · Idle/)
  assert.equal(at(35).active.some(e=>e.type==='dough'),true)
  assert.equal(at(36).active.some(e=>e.type==='dough'),false)
})
test('scripted effects reach an immediate neighbor',()=>{
  disruptions.forEach(events=>{
    const at=replay(validate({days:1,events}).events)
    const stations=at(3).active.map(e=>e.i)
    assert.ok(stations.some(i=>stations.includes(i+1)))
    assert.equal(at(48).active.length,0)
    assert.equal(at(48).orders.size,0)
  })
})
test('arbitrary order, empty logs and malformed records',()=>{
  const e={timestamp:0,type:'queue',station:'Mixing',quantity:2,product:'rolls'}
  const other=validate({days:3,events:[{...e,timestamp:1020,quantity:5},e]})
  const at=replay(other.events)
  assert.equal(at(5).queues[1][1],2)
  assert.equal(at(1020).queues[1][1],5)
  assert.deepEqual(replay([])(100).costs,[0,0,0,0])
  for(const bad of [{station:'Other'},{timestamp:481},{type:'order'},{quantity:-1},{type:'transfer',duration:0}]){
    assert.throws(()=>validate({days:1,events:[{...e,...bad}]}))
  }
})
