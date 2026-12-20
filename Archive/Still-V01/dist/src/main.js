const $=s=>document.querySelector(s)
const icons={
 play:'<path fill="currentColor" stroke="none" d="M5 4Q5 1 8 3L21 11Q23 12 21 13L8 21Q5 23 5 20Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 close:'<path d="M6 6l12 12M6 18 18 6"/>',
 settings:'<circle cx="12" cy="12" r="3.3"/><path d="M10 2h4l.8 2.5 2 .98 2.7-.5 2 3.5-1.8 2v3l1.8 2-2 3.5-2.7-.5-2 .98L14 22h-4l-.8-2.54-2-.96-2.7.5-2-3.5 1.8-2v-3l-1.8-2 2-3.5 2.7.5 2-.98Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.8 14.2A9.1 9.1 0 0 1 9.8 3.1a9.1 9.1 0 1 0 11 11.1Z"/>',
 Focus:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 Calm:'<path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0"/>',
 Breathe:'<path d="M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>',
 Reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>'
}
icons.Sleep=icons.moon
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon))
const modes=[
 ['Focus','Find your flow.','95 157 255'],
 ['Calm','Quiet your mind.','105 210 184'],
 ['Sleep','Slow down. Drift away.','140 120 251'],
 ['Breathe','Come back to yourself.','210 147 255'],
 ['Reset','Take a moment.','255 138 94']
]
function greeting(){
 const h=new Date().getHours()
 const evening=h<5||h>=18
 $('#hello').innerHTML=icon(evening?'moon':'sun')+'Good '+(evening?'evening':h<12?'morning':'afternoon')+'.'
}
greeting()
document.addEventListener('visibilitychange',greeting)
for(let i=0;i<220;i++){
 const dot=document.createElement('i'),s=.5+Math.random()*1.7
 dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;width:'+s+'px;height:'+s+'px;opacity:'+Math.random()
 $('.stars').append(dot)
}
const orb=livingOrb($('canvas'))
let mode=0, minutes=5, running=false, playing=false, elapsed=0, anchor=0, interval
const cards=modes.map(([name,desc],i)=>{
 const btn=document.createElement('button')
 btn.className='card'
 btn.style.setProperty('--art','url(../../assets/'+name+'.webp)')
 btn.innerHTML=icon(name)+'<strong>'+name+'</strong><small>'+desc+'</small><i>'+icon('check')+'</i>'
 btn.onclick=()=>select(i)
 $('nav').append(btn)
 return btn
})
function select(i){
 mode=i
 const [name,desc,color]=modes[i]
 cards.forEach((card,j)=>card.setAttribute('aria-pressed',j===i))
 $('#support').textContent=desc
 $('#begin').setAttribute('aria-label','Begin Session · '+name)
 document.documentElement.style.setProperty('--tint',color)
 $('.orb').style.setProperty('--poster','url(../../assets/'+name+'-orb.webp)')
 orb.select(i)
}
select(0)

const panel=$('#panel')
function openPanel(duration){
 $('#heading').textContent=duration?'Session length':'Settings'
 $('#choices').hidden=!duration
 $('label').hidden=duration
 panel.showModal()
}
$('#settings').onclick=()=>openPanel(false)
$('#duration').onclick=()=>openPanel(true)
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&e.target.getBoundingClientRect().top>e.clientY)panel.close()}
for(const n of [1,3,5,10,15,20]){
 const b=document.createElement('button')
 b.textContent=n+' min'
 b.setAttribute('aria-pressed',n===minutes)
 b.onclick=()=>{
  minutes=n
  $('#duration span').textContent=b.textContent
  for(const item of $('#choices').children)item.setAttribute('aria-pressed',item===b)
  panel.close()
 }
 $('#choices').append(b)
}
$('#motion').onchange=e=>{
 document.body.classList.toggle('static',e.target.checked)
 orb.motion(e.target.checked)
}
let audio,volume,sounding=false
$('#sound').onclick=()=>{
 if(!audio){
  audio=new AudioContext()
  volume=audio.createGain()
  volume.gain.value=0
  volume.connect(audio.destination)
  for(const frequency of [146.83,147.02,220,293.66,369.99]){
   const voice=audio.createOscillator()
   voice.frequency.value=frequency
   voice.connect(volume)
   voice.start()
  }
 }
 audio.resume()
 sounding=!sounding
 volume.gain.setTargetAtTime(sounding ? .032 : 0,audio.currentTime,.32)
 $('#sound').setAttribute('aria-pressed',sounding)
 $('#sound span').textContent=sounding?'Sound on':'Sound off'
}
function labelToggle(){
 $('#toggle').innerHTML=playing?icon('pause')+'Pause':icon('play')+(elapsed>=minutes*60?'Restart':elapsed?'Resume':'Start')
}
function refresh(){
 if(playing)elapsed=Math.min(minutes*60,(performance.now()-anchor)/1000)
 const left=Math.ceil(minutes*60-elapsed)
 if(!left&&playing){playing=false;clearInterval(interval);labelToggle()}
 const timer=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
 if($('#clock').textContent!==timer)$('#clock').textContent=timer
 const cue=!left?'Session complete':!playing?(elapsed?'Paused':'Ready when you are'):mode===3?(elapsed%8<4?'Inhale':'Exhale'):modes[mode][1]
 if($('#guide').textContent!==cue)$('#guide').textContent=cue
 orb.sync(true,!playing,elapsed)
}
let scrollPosition
$('#begin').onclick=()=>{
 scrollPosition=scrollY
 running=true;elapsed=0
 $('#title').textContent=modes[mode][0]
 document.body.classList.add('running')
 window.scrollTo(0,0)
 $('#title').focus({preventScroll:true})
 labelToggle();refresh()
}
$('#toggle').onclick=()=>{
 if(playing){clearInterval(interval);refresh();playing=false}
 else{
  if(elapsed>=minutes*60)elapsed=0
  anchor=performance.now()-elapsed*1000
  playing=true
  interval=setInterval(refresh,50)
 }
 refresh();labelToggle()
}
$('#end').onclick=()=>{
 clearInterval(interval)
 playing=running=false
 document.body.classList.remove('running')
 orb.sync(false,false,0)
 window.scrollTo(0,scrollPosition)
 $('#begin').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&running&&!panel.open)$('#end').click()})

