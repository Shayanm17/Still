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
 Breathe:'<path d="M2 8h10a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>'
}
icons.Sleep=icons.moon
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon))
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

const preferences=modes.map(m=>({practice:m.defaultPractice,minutes:m.practices[m.defaultPractice].min}))
let mode=0, running=false, playing=false, elapsed=0, anchor=0, interval, scrollPosition
const selected=()=>modes[mode]
const practice=()=>selected().practices[preferences[mode].practice]
const total=()=>preferences[mode].minutes*60
const cards=modes.map(({id,name,desc})=>{
 const btn=document.createElement('button')
 btn.className='card'
 btn.style.setProperty('--art','url(../../assets/'+name+'.webp)')
 btn.innerHTML=icon(name)+'<strong>'+name+'</strong><small>'+desc+'</small><i>'+icon('check')+'</i>'
 btn.onclick=()=>select(id)
 $('nav').append(btn)
 return btn
})
function select(id){
 const index=modes.findIndex(experience=>experience.id===id)
 const i=index<0?0:index
 mode=i
 try{localStorage.setItem('still-mode',selected().id)}catch{}

 const {name,desc,color,particles,glow}=modes[i]
 cards.forEach((card,j)=>card.setAttribute('aria-pressed',j===i))
 $('#support').textContent=desc
 $('#begin').setAttribute('aria-label','Begin Session · '+name)
 document.documentElement.style.setProperty('--tint',color)
 $('.orb').style.setProperty('--poster','url(../../assets/'+name+'-orb.webp)')
 document.documentElement.style.setProperty('--glow',glow)
 $('.stars').style.opacity=particles
 document.body.dataset.view=selected().view
 orb.select(i)

 window.focusUI?.home()
 updateHome()
}

// The browser has no notification policy access. A native adapter must own
// its rule, request permission and clean it up independently of JS lifecycle.
const shield={
 platform:window.Capacitor?.getPlatform?.()||'web',
 message:'System-wide call and notification silencing requires a future Android release. For now, turn on Do Not Disturb in your device settings if you wish.',
 enter(){return false},leave(){}
}
const panel=$('#panel')
function updateHome(){
 const pref=preferences[mode]
 $('#duration span').textContent=pref.minutes+' min'
 $('#duration').setAttribute('aria-label','Choose duration · '+practice().title+' · '+pref.minutes+' minutes')
 $('#begin').setAttribute('aria-label','Begin Session · '+practice().title)
}
try{$('#motion').checked=localStorage.getItem('still-motion')==='true'}catch{}
function motion(){
 document.body.classList.toggle('static',$('#motion').checked)
 orb.motion($('#motion').checked)
}
motion()
$('#motion').onchange=()=>{
 motion()
 try{localStorage.setItem('still-motion',$('#motion').checked)}catch{}
}
function option(parent,text,action){
 const button=document.createElement('button')
 button.type='button';button.textContent=text;button.onclick=action
 $(parent).append(button)
 return button
}
$('#settings').onclick=()=>{
 $('#heading').textContent='Settings'
 $('#shield').hidden=mode!==0
 $('#shield p').textContent=shield.message
 panel.showModal()
}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{
 const r=panel.getBoundingClientRect()
 if(e.target===panel&&(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right))panel.close()
}

let savedMode
try{savedMode=localStorage.getItem('still-mode')}catch{}
select(savedMode)

let skipped=-1,idle,done=false
const body=document.body
const sleep=()=>running&&mode===2
function textAt(id,value){
 const node=$(id)
 if(node.textContent!==value)node.textContent=value
}
function controls(){
 const label=done?(practice().next?'Begin Deep Work':'Restart'):playing?'Pause':'Resume'
 $('#toggle').innerHTML=icon(playing?'pause':'play')+label
 $('#minimal').hidden=mode!==0||done||practice().next===true
 $('#toggle').hidden=mode===0&&done&&!practice().next
 $('#hideTime').hidden=$('#dark').hidden=!sleep()||done
 $('#hint').hidden=$('#dark').hidden
 $('#skip').hidden=done||!practice().cues
 $('#end').textContent=done?'Return home':'End session'
}
function wakeControls(){
 clearTimeout(idle)
 body.classList.remove('idle')
 if(sleep()&&playing&&!panel.open&&!$('#focusPanel').open)idle=setTimeout(()=>body.classList.add('idle'),7000)
}
for(const event of ['pointermove','pointerdown','keydown','focusin'])document.addEventListener(event,()=>{if(sleep())wakeControls()},{passive:true})
panel.addEventListener('close',wakeControls)
$('#focusPanel').addEventListener('close',wakeControls)
function minimal(on){
 body.classList.toggle('minimal',on)
 $('#restore').hidden=!on
 orb.hide(on)
 if(on)$('#restore').focus()
}
$('#minimal').onclick=()=>minimal(true)
$('#restore').onclick=()=>{minimal(false);$('#minimal').focus()}
$('#hideTime').onclick=()=>{
 $('#clock').hidden=!$('#clock').hidden
 $('#hideTime').textContent=$('#clock').hidden?'Show timer':'Hide timer'
}
function black(on){
 $('#black').hidden=!on
 $('header').inert=$('main').inert=on
 body.classList.toggle('blackout',on)
 orb.hide(on||done&&sleep())
 if(on)$('#black').focus({preventScroll:true})
 else if(sleep()){refresh();(done?$('#end'):$('#dark')).focus({preventScroll:true})}
 wakeControls()
}
$('#dark').onclick=()=>black(true)
$('#black').onclick=()=>black(false)
document.addEventListener('keydown',e=>{
 if(panel.open||$('#focusPanel').open||readyDialog.open||!running)return
 if(!$('#black').hidden){e.preventDefault();black(false)}
 else if(e.key==='Escape'){
  if(body.classList.contains('minimal'))$('#restore').click()
  else endSession()
 }
})
function reposition(change){
 const el=$('.orb'),before=el.getBoundingClientRect()
 change()
 if($('#motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches||!before.width)return
 const after=el.getBoundingClientRect()
 const dy=before.top+before.height/2-after.top-after.height/2
 if(after.width&&Math.abs(dy)<innerHeight/2)el.animate([{transform:'translateY('+dy+'px) scale('+before.width/after.width+')'},{transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.7,.25,1)'})
}
const readyDialog=$('#sessionReady')
const preparationMs=4000
let readyInterval,readyDeadline,returnFocus
$('#readyCancel').onclick=()=>readyDialog.close()
readyDialog.addEventListener('close',()=>{
 if(readyDialog.open)return
 clearInterval(readyInterval)
 if(!playing&&returnFocus?.getClientRects().length)returnFocus.focus({preventScroll:true})
})
document.addEventListener('visibilitychange',()=>{
 if(readyDialog.open){
  readyDeadline=performance.now()+preparationMs
  $('#readyCount').textContent='4'
 }
})
window.addEventListener('pagehide',()=>{
 clearInterval(readyInterval)
 if(readyDialog.open)readyDialog.close()
})
function startSession(title=practice().title,onReady){
 if(readyDialog.open)return
 returnFocus=running?$('#toggle'):$('#begin')
 $('#readyPractice').textContent=title
 $('#readyTitle').textContent=title==='Deep Work'?'Choose one task':'Take a moment'
 $('#readyHint').textContent=title==='Deep Work'
  ?'Get your workspace ready. Your timer starts in four seconds.'
  :'Get comfortable and breathe naturally. Your session starts in four seconds.'
 $('#readyCount').textContent='4'
 // Unlock optional audio during the tap. Playback starts with the session.
 focusUI.prepareAudio()
 readyDialog.showModal()
 readyDeadline=performance.now()+preparationMs
 clearInterval(readyInterval)
 readyInterval=setInterval(()=>{
  if(document.hidden||!readyDialog.open)return
  const remaining=readyDeadline-performance.now()
  if(remaining>0){
   textAt('#readyCount',String(Math.ceil(remaining/1000)))
   return
  }
  clearInterval(readyInterval)
  readyDialog.close()
  onReady?.()
  beginSessionClock()
 },80)
}
function beginSessionClock(){
 if(!running)scrollPosition=scrollY
 clearInterval(interval)
 running=playing=true;elapsed=0;skipped=-1;done=false
 $('#clock').hidden=false
 $('#hideTime').textContent='Hide timer'
 $('#title').textContent=practice().title
 body.style.removeProperty('--light')
 reposition(()=>{body.classList.add('running');scrollTo(0,0)})
 $('#title').focus({preventScroll:true})
 body.classList.remove('idle')
 if(mode===0)shield.enter()
 focusUI.begin()
 anchor=performance.now()
 orb.hide(false)
 controls();refresh();wakeControls()
 interval=setInterval(refresh,50)
}
function complete(){
 done=true;playing=false;clearInterval(interval)
 shield.leave()
 if(body.classList.contains('minimal'))minimal(false)
 if(sleep()){
  orb.hide(true)
  clearTimeout(idle)
  body.classList.add('idle')
 }else wakeControls()
 controls()
}
function refresh(){
 if(!running)return
 if(playing)elapsed=Math.min(total(),Math.max(0,(performance.now()-anchor)/1000))
 const remaining=total()-elapsed,left=Math.ceil(remaining)
 if(!left&&!done)complete()
 textAt('#clock',String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0'))
 const p=practice()
 let prompt=''
 if(done)prompt=p.finish||(sleep()?'Rest well.':p.next?'Ready for your first task?':'Session complete')
 else if(!playing)prompt='Paused'
 else if(p.cues){
  const seconds=mode===1?elapsed*180/total():elapsed
  const cue=p.cues.findLast(([at])=>seconds>=at)
  if(cue&&cue[0]!==skipped&&seconds-cue[0]<Math.min(21,total()/8))prompt=cue[1]
 }
 if(mode!==0||!practice().next||!playing){textAt('#guide',prompt);textAt('#phase','')}
 if(p.cues){
  $('#skip').disabled=!playing||!prompt
  if(sleep())$('#skip').hidden=done||!prompt||!playing
 }
 if(sleep()&&$('#black').hidden){
  const light=(1-.84*elapsed/total())*Math.min(1,remaining/40)
  body.style.setProperty('--light',light.toFixed(3))
 }
 focusUI.tick()
 orb.sync(true,!playing)
}
$('#skip').onclick=()=>{
 if(!playing)return
 const locationTime=mode===1?elapsed*180/total():elapsed
 skipped=practice().cues.findLast(([at])=>locationTime>=at)[0]
 refresh()
}
$('#toggle').onclick=()=>{
 if(done){
  if(practice().next)return focusUI.transition()
  startSession();return
 }
 if(playing){refresh();if(done)return;clearInterval(interval);playing=false}
 else{anchor=performance.now()-elapsed*1000;playing=true;interval=setInterval(refresh,50)}
 controls();refresh();wakeControls()
}
function endSession(){
 clearInterval(interval);clearTimeout(idle)
 running=playing=done=false
 focusUI.stop()
 shield.leave()
 minimal(false);black(false)
 body.style.removeProperty('--light')
 reposition(()=>{body.classList.remove('running','idle');scrollTo(0,scrollPosition)})
 orb.sync(false,false)
 $('#begin').focus({preventScroll:true})
}
$('#end').onclick=endSession
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&running){refresh();wakeControls()}
})
window.addEventListener('pagehide',()=>{window.focusUI?.stop();shield.leave()})
