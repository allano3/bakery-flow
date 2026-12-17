const $=id=>document.getElementById(id)
const icons={
  wheat:'M4 21 18 7M7 18Q1 17 3 11Q8 12 7 18Q13 17 14 21Q9 23 7 18M12 13Q6 12 8 6Q13 7 12 13Q18 12 19 16Q14 18 12 13M16 9Q15 3 22 2Q22 8 16 9',
  upload:'M4 15V21H20V15M12 16V3M6 9L12 3L18 9',
  orbit:'M7 7C-2 10 0 17 12 17S26 10 17 7M9 14L12 17L9 20M12 3V11',
  focus:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M8 8H16V16H8Z',
  restart:'M3 4V10H9M3 10A9 9 0 1 1 4 17',
  calendar:'M4 5H20V21H4ZM8 3V7M16 3V7M4 10H20',
  bolt:'M14 2L4 14H11L10 22L20 9H13Z',
  clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L16 14',
  fire:'M12 2C20 9 24 16 16 21C19 14 12 13 12 9C11 14 6 16 9 21C2 19 3 10 7 7L8 11Q12 8 12 2Z',
  truck:'M5 17H2V5H14V17H9M14 9H19L22 14V17H20M9 18A2 2 0 1 1 5 18A2 2 0 1 1 9 18M20 18A2 2 0 1 1 16 18A2 2 0 1 1 20 18',
  batch:'M2 11H22Q21 21 12 21Q3 21 2 11M13 11L20 3M5 3L10 8M10 3L5 8',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
  chart:'M4 3V20H22M9 15V10M14 15V4M19 15V8',
  check:'M4 12L9 17L20 6',play:'M6 4L20 12L6 20Z',pause:'M7 5H9V19H7ZM15 5H17V19H15Z'
}
const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const dot=p=>'<i style="background:'+colors[p]+'"></i>'
$('legend').innerHTML=['Loaves','Rolls','Pastries'].map((name,p)=>'<span>'+dot(p)+name+'</span>').join('')
function safe(value){
  const el=document.createElement('span')
  el.textContent=value
  return el.innerHTML
}
function html(el,value){if(el.lastValue!==value){el.innerHTML=value;el.lastValue=value}}
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'})
let team=2,condition=4,mask,scene,source,sequences,readState,events,end,t=0,speed=1,playing=true,serial=0
const labels=stages.map((name,i)=>{
  $('team').add(new Option(name,i))
  const tag=document.createElement('div'),info=document.createElement('div')
  tag.innerHTML='<button class="tag"><b>0'+(i+1)+'</b>'+name+'</button>'
  tag.firstChild.onclick=()=>selectTeam(i)
  $('labels').append(tag,info)
  return {tag,info}
})
function selectTeam(i){
  team=i
  $('team').value=i
  mask=stages.map((_,j)=>visible(i,condition,j))
  labels.forEach(({tag,info},j)=>{
    tag.hidden=info.hidden=!mask[j]
    tag.firstChild.classList.toggle('active',i===j)
  })
  $('knows').textContent=stages[i]+' can see'
  scene.build(mask,team)
}
$('team').onchange=e=>selectTeam(+e.target.value)
function choices(id,initial,run){
  const buttons=[...$(id).children]
  buttons.forEach((b,i)=>{
    b.onclick=()=>{
      buttons.forEach(c=>{
        c.classList.toggle('active',c===b)
        c.setAttribute('aria-pressed',c===b)
      })
      run(i)
    }
  })
  buttons[initial].click()
}
function setPlaying(value){
  playing=value
  $('play').innerHTML=icon(value?'pause':'play')
  $('play').title=value?'Pause':'Play'
  $('live').textContent=value?'Playing':'Paused'
  $('live').classList.toggle('paused',!value)
}
$('play').onclick=()=>{if(t>=end)t=0;setPlaying(!playing)}
$('restart').onclick=()=>{t=0;setPlaying(true)}
$('timeline').oninput=e=>{t=+e.target.value;setPlaying(false)}
function loadLog(log){
  source=validate(log)
  events=log.events.slice()
  readState=replay(events)
  serial=t=0
  end=log.days*480
  $('timeline').max=end
  $('mid').textContent=log.days===2?'Day 2 · 06:00':''
  $('end').textContent='Day '+log.days+' · 14:00'
  $('warning').textContent=log.illustrative?'Illustrative scenario, not study results':'Imported log'
  $('feedback').textContent='Trigger an event during replay'
  setPlaying(true)
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{ loadLog(JSON.parse(await file.text())) }
  catch(err){alert('Could not load JSON. '+err.message)}
  e.target.value=''
}
function inject(i){
  let id
  do{id='R'+(++serial)}while(events.some(e=>e.id===id))
  if(t>end-48)t=end-48
  for(const original of sequences[i]){
    const e={...original,timestamp:t+original.timestamp}
    if(e.id)e.id=id
    if(e.deadline!==undefined)e.deadline+=t
    events.push(e)
  }
  readState=replay(events)
  if(!source.illustrative)$('warning').textContent='Imported log + illustrative disruptions'
  $('feedback').textContent=['Rush order','Oven outage','Late supplier','Failed dough'][i]+' added · Day '+(1+Math.floor(t/480))+' '+clock(t,end)
  $('speed').firstElementChild.click()
  setPlaying(true)
}
;[...$('actions').children].forEach((b,i)=>b.onclick=()=>inject(i))
const costNames=['Wasted dough','Spoiled ingredients','Oven changeover time','Late orders']
const costColors=['#db824a','#98a55a','#628b9c','#ce635a']
function render(s,positions){
  $('time').textContent=clock(t,end)
  html($('day'),icon('calendar')+'Day '+Math.min(source.days,1+Math.floor(t/480)))
  $('timeline').value=t
  $('timeline').style.background='linear-gradient(to right,#1b604d '+t/end*100+'%,#e3e6df 0)'
  const orders=[...s.orders.values()].sort((a,b)=>a.deadline-b.deadline)
  const late=orders.filter(e=>e.deadline<t).length
  const facts=[]
  labels.forEach(({tag,info},i)=>{
    if(!mask[i])return
    const [x,top,bottom]=positions[i]
    tag.style.left=info.style.left=x+'px'
    tag.style.top=Math.max(54,top)+'px'
    info.style.top=Math.min(bottom,$('floor').clientHeight-(i===4?102:90))+'px'
    const notices=s.active.filter(e=>e.type==='notice'&&e.i===i)
    const q=s.queues[i].reduce((a,b)=>a+b,0)+notices.reduce((a,e)=>a+e.quantity,0)
    const stock=s.stock.reduce((a,b)=>a+b,0)
    const oven=ovenInfo(s,t)
    const summary=[stock+' in stock',q+' waiting',oven,q+' to pack',(orders.length+q)+' waiting · Due'][i]
    const fact=[stock+' units in stock',q+' batches queued',oven,q+' items to pack',orders.length+' orders, '+late+' late'][i]
    facts.push('<div class="fact">'+icon('check')+'<span><b>'+stages[i]+'</b> · '+fact+'</span></div>')
    const notice=notices.at(-1)
    const expiring=i===2 && s.active.some(e=>e.type==='dough'&&(t-e.timestamp)/e.life>.6)
    const message=notice?.text || (expiring?'Dough expiring':'')
    const stat=text=>'<span class="stat">'+text+'</span>'
    let content=message?'<span class="alert">'+safe(message)+'</span>':''
    if(!message||i!==4)content+=stat(summary)
    if(!message && (i===0||i===2))content+=stat(q+' waiting')
    if(i===4){
      const tickets=orders.map(e=>{
        const day=Math.min(source.days,1+Math.floor(e.deadline/480))
        const prefix=day!==Math.min(source.days,1+Math.floor(t/480))?'D'+day+' ':''
        return '<span title="'+e.quantity+' '+e.product+'" class="ticket '+(e.deadline<t?'late':'')+'">'+dot(goods.indexOf(e.product))+'#'+safe(e.id)+' · '+prefix+clock(e.deadline,end)+(e.deadline<t?' LATE':'')+'</span>'
      })
      content+='<div class="orders">'+tickets.join('')+'</div>'
    }
    html(info,content)
  })
  html($('facts'),facts.join(''))
  html($('expenses'),costNames.map((name,i)=>'<div><i style="background:'+costColors[i]+'"></i>'+name+'<b>'+money(s.costs[i])+'</b></div>').join(''))
  $('total').textContent=money(s.costs.reduce((a,b)=>a+b,0))
}
async function start(){
  scene=bakery(document.querySelector('canvas'))
  choices('speed',0,i=>speed=[1,4,16][i])
  choices('condition',4,i=>{condition=i;selectTeam(team)})
  const data=location.protocol==='file:'?bundled:await Promise.all(['sample','disruptions'].map(async name=>{
    const res=await fetch(name+'.json')
    if(!res.ok)throw Error('Unable to load '+name+'.json')
    return res.json()
  }))
  sequences=data[1]
  sequences.forEach(events=>validate({days:1,events}))
  loadLog(data[0])
  let previous=performance.now(),lastUpdate=-1
  function frame(now){
    if(playing)t=Math.min(end,t+Math.min(100,now-previous)*.004*speed)
    previous=now
    if(t===end&&playing)setPlaying(false)
    const state=readState(t)
    const positions=scene.draw(state,t,mask)
    if(now-lastUpdate>45){
      render(state,positions)
      lastUpdate=now
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
start().catch(e=>{$('feedback').textContent=e.message;console.error(e)})
