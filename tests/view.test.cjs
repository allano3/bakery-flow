// Exercise the actual entry point and triangle buffers without a graphics driver.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
test('startup, selection, playback, triggers and log replacement',async()=>{
  let frame,draws=0
  const gl=new Proxy({
    getShaderParameter:()=>true,
    bufferData(_,data){assert.ok(data.every(Number.isFinite))},
    drawArrays(_,first,count){assert.equal(count%3,0);draws++}
  },{get:(obj,key)=>obj[key]??(()=>{})})
  class Element {
    constructor(){
      this.style={};this.children=[];this.dataset={}
      this.classList={toggle(){}}
      this.clientWidth=960;this.clientHeight=470
    }
    get firstChild(){return this.children[0]??new Element()}
    get firstElementChild(){return this.firstChild}
    append(...items){this.children.push(...items)}
    add(item){this.append(item)}
    setAttribute(){}
    click(){this.onclick()}
    getContext(){return gl}
    set textContent(s){this.innerHTML=s}
  }
  const ids=Object.fromEntries([...read('index.html').matchAll(/id="(.*?)"/g)].map(m=>[m[1],new Element()]))
  for(const [id,n] of [['speed',3],['condition',5],['actions',4]])ids[id].children=Array.from({length:n},()=>new Element())
  const canvas=new Element()
  const document={getElementById:id=>ids[id],createElement:()=>new Element(),querySelectorAll:()=>[],
    querySelector:q=>q==='canvas'?canvas:ids[q.slice(1)]}
  const context=vm.createContext({document,Option:Element,performance:{now:()=>0},window:{devicePixelRatio:1},
    location:{protocol:'file:'},console:{warn(){},error:assert.fail},requestAnimationFrame:cb=>frame=cb})
  for(const file of ['replay.js','scene.js','data.js','app.js'])vm.runInContext(read('src/'+file),context)
  frame(100)
  assert.match(ids.warning.innerHTML,/Illustrative scenario, not study results/)
  assert.match(ids.facts.innerHTML,/Sales/)
  ids.condition.children[0].click()
  frame(200)
  assert.doesNotMatch(ids.facts.innerHTML,/Sales/)
  ids.team.onchange({target:{value:4}})
  frame(300)
  assert.match(ids.facts.innerHTML,/Sales/)
  ids.condition.children[4].click()
  ids.timeline.oninput({target:{value:42}})
  frame(400)
  assert.match(ids.labels.children[9].innerHTML,/LATE/)
  for(const action of ids.actions.children)action.click()
  ids.timeline.oninput({target:{value:45}})
  frame(500)
  assert.match(ids.facts.innerHTML,/Offline/)
  await ids.file.onchange({target:{files:[{text:async()=>'{"days":1,"events":[]}'}]}})
  frame(600)
  assert.equal(ids.timeline.max,480)
  assert.equal(ids.total.innerHTML,'$0.00')
  assert.equal(draws,12)
})

test('Three.js adapter fills both position and linear color attributes',()=>{
  const objects=[]
  class Geometry {
    attributes={}
    setAttribute(k,a){this.attributes[k]=a}
    dispose(){}
    setDrawRange(_,count){this.count=count}
  }
  class Empty {}
  const three={
    WebGLRenderer:class {resetState(){}setViewport(){}render(){}},
    Scene:class {add(mesh){objects.push(mesh)}},
    Camera:class {projectionMatrix={fromArray:m=>assert.ok(m.every(Number.isFinite))}},
    MeshBasicMaterial:Empty,BufferGeometry:Geometry,
    Mesh:class {constructor(geometry){this.geometry=geometry}},
    InterleavedBuffer:class {constructor(array){this.array=array}},
    InterleavedBufferAttribute:class {constructor(data){this.data=data}}
  }
  const canvas={clientWidth:940,clientHeight:450,dataset:{},getContext:()=>({})}
  const code=read('src/scene.js').replace(/  offline\(\)[\s\S]*?  const clamp=/,'  three(adapter)\n  const clamp=')
  vm.runInNewContext(read('src/replay.js')+code+`
    const view=bakery(canvas), mask=[true,true,true,true,true]
    view.build(mask,2)
    view.draw(replay(log.events)(7),7,mask)
  `,{adapter:three,canvas,log:require('../sample.json'),document:{querySelector:()=>({})},window:{devicePixelRatio:1}})
  assert.equal(objects.length,2)
  for(const {geometry} of objects){
    const buffer=geometry.attributes.color.data.array
    assert.ok(geometry.count>0)
    assert.ok(buffer[3]>0 && buffer[4]>0 && buffer[5]>0)
  }
})
