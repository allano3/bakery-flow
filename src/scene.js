// Both renderers use the same orthographic projection and flat-shaded triangles.
function bakery(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!gl) throw Error('WebGL 2 is required. Enable hardware acceleration and reload.')
  let width,height,zoom=1,yaw=.105,pitch=.52,scale,staticMesh,dirty=true
  let offset=0,dim=false,vertices=[],matrix,paint
  const rgb=new Map()
  function tint(hex,f=1) {
    const key=hex+':'+f+dim
    if(!rgb.has(key)) {
      const n=parseInt(hex.slice(1),16)
      rgb.set(key,[16,8,0].map((b,i)=>{
        const value=Math.min(1,((n>>b)&255)*f/255)
        return dim?value*.16+[.68,.67,.64][i]:value
      }))
    }
    return rgb.get(key)
  }
  function face(color,f,a,b,c,d) {
    const col=tint(color,f)
    vertices.push(...a,...col,...b,...col,...c,...col)
    if(d)vertices.push(...a,...col,...c,...col,...d,...col)
  }
  function box(x,y,z,w,h,d,color) {
    x+=offset
    const l=x-w/2,r=x+w/2,u=y+h/2,b=y-h/2,n=z+d/2,k=z-d/2
    const A=[l,u,n],B=[r,u,n],C=[r,u,k],D=[l,u,k],E=[l,b,n],F=[r,b,n],G=[r,b,k],H=[l,b,k]
    face(color,1.09,A,B,C,D)
    face(color,.93,A,B,F,E)
    face(color,.74,B,C,G,F)
    face(color,.85,D,A,E,H)
    face(color,.72,C,D,H,G)
  }
  // Tapered cylinders, and discs facing the front for wheels and dials.
  function tube(x,y,z,r,h,color,top=r,front=false,n=12) {
    const point=(a,r,v)=>[offset+x+r*Math.cos(a),y+(front?r*Math.sin(a):v),z+(front?v:r*Math.sin(a))]
    for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
      const A=point(a,top,h/2),B=point(b,top,h/2)
      face(color,front?.98:1.08,A,B,point(0,0,h/2))
      face(color,.82+Math.round(12*Math.sin(a-.45))/100,A,B,point(b,r,-h/2),point(a,r,-h/2))
    }
  }
  const oak='#c48a56',pine='#e9b774',steel='#afc5ca',iron='#3c5051',ivory='#fff1d5',brick='#d46539',green='#308472',dark='#243839'
  function shadow(x,z,w,d,y=.014) {
    for(let i=0;i<4;i++)
      box(x+.09,y+i*.003,z+.06,w-i*.1,.004,d-i*.1,['#e1cfb5','#d8c4ac','#cdb7a1','#c4ae97'][i])
  }
  function crate(x,y,z,w=.65) {
    box(x,y,z,w,.52,w,'#d5995e')
    box(x,y+.265,z,.13,.015,w,'#ffe1a0')
    box(x,y,z+w/2,.14,.53,.013,'#ebbf87')
    box(x+.12,y+.06,z+w/2+.01,.18,.12,.012,ivory)
  }
  function sack(x,y,z) {
    tube(x,y,z,.26,.53,ivory,.31)
    tube(x,y+.35,z,.31,.18,ivory,.11)
    tube(x,y+.48,z,.09,.1,oak,.16)
    tube(x,y,z,.27,.14,pine,.3)
  }
  function dock() {
    shadow(.56,-1,2.4,1.55)
    for(const x of [-.48,1.57])for(const z of [-1.58,-.47])box(x,1.19,z,.11,2.38,.11,oak)
    for(const y of [.18,1.18,2.22])box(.55,y,-1,2.32,.13,1.36,pine)
    for(let j=0;j<3;j++){
      sack(-.16+j*.7,1.53,-.92)
      crate(-.16+j*.7,.51,-.84)
    }
    // Delivery van parked at the dock
    shadow(-.68,.53,2.37,1.2)
    box(-.68,.48,.53,2.18,.28,1.02,iron)
    box(-.24,1.05,.53,1.42,1.14,1.1,ivory)
    box(-.24,.79,1.09,1.42,.17,.03,green)
    box(-1.32,.88,.53,.75,.87,1.04,green)
    box(-1.33,1.09,.53,.77,.34,1.07,'#476977')
    box(-1.32,1.32,.53,.82,.09,1.13,green)
    for(const x of [-1.34,.02]){
      tube(x,.31,1.04,.29,.21,dark,.29,true)
      tube(x,.31,1.16,.13,.04,steel,.13,true)
    }
    crate(1.15,.3,.57,.8)
  }
  function mixer(x,z) {
    shadow(x,z,1.48,1.91)
    box(x,.18,z,1.4,.3,1.72,green)
    box(x,1.15,z-.48,.98,2,.68,green)
    box(x,2.12,z,1.25,.45,1.75,green)
    tube(x,2.36,z-.33,.43,.15,iron)
    box(x,1.98,z+.88,1.24,.12,.028,ivory)
    for(let j=0;j<2;j++)tube(x+.32-j*.26,2.19,z+.89,.08,.06,j?ivory:brick,.08,true)
    tube(x,1.54,z+.32,.08,.95,iron)
    tube(x,.77,z+.32,.37,.87,steel,.72)
    tube(x,1.21,z+.32,.75,.1,'#e0ebeb')
    tube(x,1.27,z+.32,.64,.04,pine)
  }
  function oven(){
    shadow(0,-.43,3.38,2.94)
    box(0,.28,-.5,3.16,.5,2.56,iron)
    box(0,1.46,-.5,3.12,1.99,2.51,brick)
    for(let i=0;i<4;i++)box(0,.65+i*.5,-.5,3.14,.04,2.52,'#ba512f')
    box(0,2.5,-.5,3.32,.19,2.68,iron)
    tube(.9,3.03,-1,.34,1,iron)
    tube(.9,3.55,-1,.43,.14,steel)
    tube(.9,3.63,-1,.31,.04,dark)
    box(0,1.32,.84,2.75,1.44,.24,'#4b4640')
    box(0,1.31,.98,2.42,1.09,.08,'#412823')
    for(let j=0;j<2;j++)box(0,.84+j*.47,1.05,2.43,.07,.14,steel)
    box(0,2.02,1.1,2,.1,.14,ivory)
    for(let j=-1;j<=1;j++)tube(j*.48,2.28,.83,.13,.12,dark,.13,true)
    for(let j=0;j<6;j++)box(-.73+j*.29,.29,.79,.14,.21,.03,dark)
  }
  function packing(){
    for(const z of [-1.4,.38]){
      shadow(0,z,3.26,1.25)
      for(const x of [-1.39,1.39])for(const a of [-.4,.4])box(x,.56,z+a,.14,1.12,.14,iron)
      box(0,1.12,z,3.27,.2,1.23,pine)
      box(0,.29,z,3.05,.1,1,oak)
    }
    for(let i=0;i<3;i++)crate(i*.8-.9,1.5,-1.35,.77)
    crate(-.48,2.03,-1.35,.77)
    crate(-1,1.49,.43,.79)
    box(.31,1.28,.47,1.45,.1,.85,ivory)
    tube(1.25,1.45,.5,.22,.44,green)
    tube(1.25,1.68,.5,.15,.03,iron)
    for(let i=0;i<4;i++)box(.62,.39+.1*i,.39,1.14,.087,.84,oak)
  }
  function shop(){
    shadow(0,-.28,3.4,2.75)
    for(const x of [-1.44,1.44])box(x,1.4,-1.1,.13,2.8,.14,oak)
    box(0,.64,.18,3.14,1.24,1.32,green)
    for(let j=0;j<11;j++)box(-1.42+j*.284,.6,.86,.05,1.13,.05,'#439885')
    box(0,1.32,.18,3.34,.17,1.54,pine)
    for(let j=0;j<9;j++){
      const c=j%2?ivory:brick,x=(j-4)*.4
      box(x,2.92,-.45,.402,.16,2,c)
      box(x,2.76,.52,.402,.29,.14,c)
      tube(x,2.61,.52,.2,.14,c,.2,true)
    }
    box(.96,1.53,.17,.76,.24,.64,iron)
    box(.96,1.82,.19,.7,.52,.12,dark)
    box(.96,1.82,.26,.56,.39,.02,'#9bd6bc')
    crate(-.85,1.67,.2)
  }
  function build(mask,team){
    vertices=[]
    for(let j=0;j<6;j++)
      box(.07,-.7+.009*j,.14,20.48-j*.08,.006,6.55-j*.09,['#e5dcd0','#e1d7c9','#dcd0be','#d8c8b3','#d4bfa4','#c8b394'][j])
    for(let i=0;i<5;i++) {
      offset=(i-2)*4
      dim=!mask[i]
      box(0,-.46,0,4,.26,5.98,'#c7b599')
      box(0,-.26,0,3.99,.27,5.92,team===i?green:'#dbcaaf')
      for(let j=0;j<4;j++)for(let k=0;k<6;k++)
        box(j-1.5,-.068,k-2.5,.989,.13,.989,team===i?'#e3e9cb':'#e6d7be')
      if(team===i){
        for(const x of [-1.96,1.96])box(x,.008,0,.07,.026,6,green)
        for(const z of [-2.96,2.96])box(0,.008,z,4,.026,.07,green)
      }
      ;[dock,()=>{mixer(-.87,-.69);mixer(.84,.02)},oven,packing,shop][i]()
      for(const x of [-1.56,1.56])box(x,.16,2.23,.16,.31,.76,iron)
      box(0,.33,2.21,4,.18,1.43,iron)
      for(let j=0;j<16;j++)box(-1.875+j*.25,.43,2.21,.218,.05,1.36,'#8b9c97')
      box(0,.32,2.94,4,.08,.04,steel)
      if(i<4)face(ivory,1,[offset+1.4,.47,1.64],[offset+1.4,.47,2.19],[offset+1.84,.47,1.92])
    }
    dim=false;offset=0
    staticMesh=new Float32Array(vertices)
    dirty=true
  }
  function dynamic(s,t,mask){
    vertices=[]
    for(let i=0;i<5;i++){
      if(!mask[i])continue
      offset=(i-2)*4
      const q=s.queues[i].slice()
      for (const e of s.active)if(e.type==='notice'&&e.i===i)q[e.p]+=e.quantity
      if(i===4) for(const e of s.orders.values())q[goods.indexOf(e.product)]++
      let index=0
      for(let j=0;j<6;j++)for(let p=0;p<3&&index<9;p++)if(q[p]>j){
        box(-1.46+index%3*.47,.59+Math.floor(index/3)*.27,1.82,.42,.26,.52,colors[p])
        index++
      }
      if(i===2 && s.oven && !ovenInfo(s,t).startsWith('Offline')){
        for(let j=0;j<Math.min(4,s.oven.quantity);j++)
          box(-.55+(j%2)*1.1,1.04+Math.floor(j/2)*.47,1.07,.89,.29,.12,colors[goods.indexOf(s.oven.product)])
      }
    }
    offset=0
    let doughIndex=0
    for(const e of s.active){
      const {i,p}=e,f=(t-e.timestamp)/e.duration
      if(!mask[i])continue
      if(e.type==='transfer'&&e.quantity&&mask[i+1] && !s.active.some(a=>a.type==='notice'&&a.offline&&(a.i===i||a.i===i+1))){
        const x=(i-2)*4+.36+4*f
        box(x,.53,2.54,.78,.14,.74,colors[p])
        if(i===0) sack(x,.87,2.54)
        if(i===1) tube(x,.79,2.54,.34,.37,ivory,.23)
        if(i===2) box(x,.79,2.54,.62,.35,.5,colors[p])
        if(i===3) {crate(x,.87,2.54);box(x,.87,2.89,.62,.15,.02,colors[p])}
      }
      if(e.type==='dough'){
        const age=(t-e.timestamp)/e.life
        for(let j=0;j<e.quantity&&doughIndex<4;j++){
          const x=.13+.45*doughIndex++
          box(x,.54,1.72,.42,.14,.47,colors[p])
          tube(x,.76,1.72,.21,.32,age>.85?'#ea4333':age>.6?'#ff916a':ivory,.19)
        }
      }
    }
    return new Float32Array(vertices)
  }
  function project(x,y,z){
    return [width/2+scale*(x*Math.cos(yaw)-z*Math.sin(yaw)),
      height*.5+scale*((x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch)-(y-.8)*Math.cos(pitch))]
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight
    const ratio=Math.min(2,window.devicePixelRatio||1)
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
    }
    scale=zoom*Math.min(width/21.6,(height-142)/8.05)
    const origin=project(0,0,0),cx=Math.cos(pitch)
    function axis(x,y,z){
      const [a,b]=project(x,y,z)
      return [2*(a-origin[0])/width,-2*(b-origin[1])/height,
        -((x*Math.sin(yaw)+z*Math.cos(yaw))*cx+y*Math.sin(pitch))/30,0]
    }
    matrix=[...axis(1,0,0),...axis(0,1,0),...axis(0,0,1),origin[0]*2/width-1,1-origin[1]*2/height,0,1]
  }
  function three(T){
    const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:true})
    renderer.resetState()
    const scene=new T.Scene(), camera=new T.Camera()
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
    function mesh(){
      const obj=new T.Mesh(new T.BufferGeometry(),material)
      obj.frustumCulled=false
      scene.add(obj)
      return obj
    }
    const floor=mesh(),moving=mesh()
    function fill(obj,data){
      const geometry=obj.geometry
      let buffer=geometry.attributes.position?.data
      if(!buffer||buffer.array.length<data.length){
        geometry.dispose()
        buffer=new T.InterleavedBuffer(new Float32Array(Math.max(6,data.length*2)),6)
        geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
        geometry.setAttribute('color',new T.InterleavedBufferAttribute(buffer,3,3))
      }
      for(let j=0;j<data.length;j+=6){
        for(let k=j;k<j+3;k++)buffer.array[k]=data[k]
        // Three.js vertex colors are linear, the palette is sRGB.
        for(let k=j+3;k<j+6;k++){
          const c=data[k]
          buffer.array[k]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4
        }
      }
      buffer.needsUpdate=true
      geometry.setDrawRange(0,data.length/6)
    }
    dirty=true
    canvas.dataset.renderer='Three.js'
    paint=data=>{
      if(dirty) fill(floor,staticMesh)
      fill(moving,data)
      camera.projectionMatrix.fromArray(matrix)
      renderer.setViewport(0,0,canvas.width,canvas.height)
      renderer.render(scene,camera)
    }
  }
  function offline(){
    canvas.dataset.renderer='WebGL fallback'
    const program=gl.createProgram()
    function shader(type,code){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,'#version 300 es\n'+code)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader)
    }
    shader(gl.VERTEX_SHADER,'layout(location=0) in vec3 p;layout(location=1) in vec3 c;uniform mat4 m;out vec3 v;void main(){v=c;gl_Position=m*vec4(p,1.);}')
    shader(gl.FRAGMENT_SHADER,'precision highp float;in vec3 v;out vec4 color;void main(){color=vec4(v,1.);}')
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.enable(gl.DEPTH_TEST)
    const transform=gl.getUniformLocation(program,'m')
    const buffers=[gl.createBuffer(),gl.createBuffer()]
    paint=data=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix4fv(transform,false,matrix)
      ;[staticMesh,data].forEach((arr,i)=>{
        gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i])
        if(dirty||i)gl.bufferData(gl.ARRAY_BUFFER,arr,i?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
        for(let k=0;k<2;k++){
          gl.enableVertexAttribArray(k)
          gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,12*k)
        }
        gl.drawArrays(gl.TRIANGLES,0,arr.length/6)
      })
    }
  }
  offline()
  const cdn=()=>import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
  const library=location.protocol==='file:'?cdn():import('../node_modules/three/build/three.module.js').catch(cdn)
  library.then(three).catch(error=>console.warn("Using WebGL fallback",error))
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
  let drag
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,yaw,pitch}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    yaw=clamp(drag.yaw+(e.clientX-drag.x)*.005,-.55,.55)
    pitch=clamp(drag.pitch+(e.clientY-drag.y)*.005,.3,1.05)
  }
  canvas.onpointercancel=()=>drag=null
  canvas.onpointerup=e=>{
    if(drag && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5){
      const rect=canvas.getBoundingClientRect()
      const index=Math.round((e.clientX-rect.left-width/2)/(4*scale*Math.cos(yaw)))+2
      if(index>=0&&index<5)selectTeam(index)
    }
    drag=null
  }
  function magnify(f){zoom=clamp(zoom*f,.72,1.65)}
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
  document.querySelector('#plus').onclick=()=>magnify(1.12)
  document.querySelector('#minus').onclick=()=>magnify(1/1.12)
  document.querySelector('#reset').onclick=()=>{zoom=1;yaw=.105;pitch=.52}
  return {build,draw(s,t,mask){
    resize()
    paint(dynamic(s,t,mask))
    dirty=false
    return stages.map((_,i)=>{
      const [x,y]=project((i-2)*4,.8,0)
      return [x,y-Math.max(93,scale*3.36)-43,y+scale*2.98+3]
    })
  }}
}
