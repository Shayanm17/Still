// One articulated character moves between the welcome, check-in and session.
function makeCompanion(){
 const pet=document.createElement('div')
 pet.id='mio'
 pet.setAttribute('aria-hidden','true')
 pet.innerHTML=`<svg viewBox="0 0 160 170" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <radialGradient id="ceramic" cx=".62" cy=".2" r=".82">
   <stop stop-color="#fff"/><stop offset=".45" stop-color="#e0edf7"/><stop offset=".78" stop-color="#a0bdd7"/><stop offset=".94" stop-color="#587699"/><stop offset="1" stop-color="#a6cfee"/>
  </radialGradient>
  <linearGradient id="joint" x2=".2" y2="1"><stop stop-color="#446385"/><stop offset=".42" stop-color="#8ba9ca"/><stop offset="1" stop-color="#d7efff"/></linearGradient>
  <linearGradient id="rim" x2=".15" y2="1"><stop stop-color="#41566c"/><stop offset=".55" stop-color="#7089a4"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <radialGradient id="glassFace" cx=".6" cy=".1" r=".88"><stop stop-color="#314866"/><stop offset=".62" stop-color="#0b192e"/><stop offset=".89" stop-color="#071424"/><stop offset="1" stop-color="#203d58"/></radialGradient>
  <radialGradient id="petShadow"><stop stop-color="#4288d9" stop-opacity=".42"/><stop offset="1" stop-color="#305aba" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="80" cy="158" rx="59" ry="9" fill="url(#petShadow)"/>
 <g class="float">
  <g class="torso">
   <path fill="url(#ceramic)" d="M56 96Q43 124 48 149C50 162 65 161 73 154Q80 147 87 154C97 163 111 160 112 149Q117 125 104 96Z"/>
   <path fill="url(#joint)" d="M52 105Q80 123 108 105L105 119Q80 130 55 119Z"/>
   <circle cx="80" cy="130" r="5" fill="#7394b6"/><path d="M80 127v6m-3-3h6" stroke="#ddffff" stroke-width="2" stroke-linecap="round"/>
   <path fill="url(#ceramic)" d="M51 111C39 106 29 134 39 137Q51 140 51 111"/>
   <path class="hand" fill="url(#ceramic)" d="M107 111C120 106 132 134 121 137Q109 140 107 111"/>
  </g>
  <g class="neck">
   <g class="head">
    <g fill="url(#joint)"><rect x="4" y="46" width="22" height="42" rx="10"/><rect x="134" y="46" width="22" height="42" rx="10"/></g>
    <rect x="12" y="10" width="136" height="106" rx="45" fill="url(#ceramic)" stroke="#d3efff" stroke-opacity=".6"/>
    <path d="M27 33Q35 13 64 13H99Q120 13 131 26" stroke="#fff" stroke-opacity=".76" stroke-width="2" fill="none"/>
    <g class="visor">
     <rect x="24" y="24" width="112" height="79" rx="33" fill="url(#rim)"/>
     <rect x="27" y="27" width="106" height="73" rx="31" fill="url(#glassFace)" stroke="#18283c" stroke-width="2"/>
     <path d="M32 59Q32 31 60 31H98Q118 31 123 43Q73 35 32 59" fill="#c8eaff" opacity=".11"/>
     <g class="gaze" fill="#b9f5ff">
      <g class="blink"><g class="lids"><rect x="50" y="50" width="16" height="23" rx="7"/><rect x="94" y="50" width="16" height="23" rx="7"/></g></g>
      <path class="joy" d="M50 64q8-16 16 0M94 64q8-16 16 0" fill="none" stroke="#b9f5ff" stroke-width="5.5" stroke-linecap="round"/>
      <path class="smile" d="M72 79q8 9 16 0" fill="none" stroke="#d6fbff" stroke-width="4" stroke-linecap="round"/>
      <ellipse class="puff" cx="80" cy="80" rx="5" ry="6"/>
      <g fill="#f3a5bb" opacity=".67"><ellipse cx="47" cy="78" rx="6" ry="2.5"/><ellipse cx="113" cy="78" rx="6" ry="2.5"/></g>
     </g>
    </g>
   </g>
  </g>
 </g></svg>`
 const dock=document.createElement('div')
 dock.id='petDock'
 dock.innerHTML='<span id="welcome">Hi, I’m Mio!</span>'
 $('.sky').after(dock)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const quiet=()=>reduce.matches||$('#motion').checked
 let reset,smile
 function center(){
  for(const key of ['--lookX','--lookY','--turn','--nod','--roll'])pet.style.removeProperty(key)
 }
 function track(e){
  if(quiet()||!pet.isConnected||pet.hidden||document.hidden||running&&!playing)return
  const r=pet.getBoundingClientRect()
  if(!r.width)return
  const x=Math.tanh((e.clientX-r.left-r.width/2)/125),y=Math.tanh((e.clientY-r.top-r.height/2)/135)
  pet.style.setProperty('--lookX',x*8+'px')
  pet.style.setProperty('--lookY',y*5+'px')
  pet.style.setProperty('--turn',x*19+'deg')
  pet.style.setProperty('--nod',-y*13+'deg')
  pet.style.setProperty('--roll',x*5+'deg')
  clearTimeout(reset);reset=setTimeout(center,2600)
 }
 document.addEventListener('pointermove',track,{passive:true})
 document.addEventListener('pointerdown',e=>{
  track(e)
  if(e.target.closest('#mio')&&!running){
   pet.classList.add('happy');clearTimeout(smile)
   smile=setTimeout(()=>pet.classList.remove('happy'),1550)
  }
 },{passive:true})
 document.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')center()})
 // A phone sends pointerleave immediately after a tap. Let the gaze settle first.
 document.addEventListener('touchstart',e=>{
  if(e.touches.length===1)track(e.touches[0])
 },{passive:true})
 document.addEventListener('touchmove',e=>{
  if(e.touches.length===1)track(e.touches[0])
 },{passive:true})
 function place(parent){
  if(pet.parentNode===parent)return
  center();pet.classList.remove('happy')
  pet.dataset.face='rest';pet.style.setProperty('--lung','0')
  parent.prepend(pet)
 }
 function home(){
  dock.hidden=mode!==0||running
  if(!dock.hidden){pet.classList.remove('still');place(dock)}
 }
 function cue(label,level){
  dock.hidden=true
  place($('#guidance'))
  pet.dataset.face=label
  pet.style.setProperty('--lung',quiet()?'0':level.toFixed(3))
  pet.classList.toggle('still',!playing&&!done)
 }
 function away(){
  dock.hidden=true;pet.remove();pet.classList.remove('still')
 }
 function interview(content,minutes,audioOn,onFinish){
  let limit=minutes
  let guideAudio=audioOn
  function ask(step,question,answers){
   content.innerHTML='<div id="meet"></div><small>'+step+'</small><h3 tabindex="-1">'+question+'</h3><div id="answers"></div>'
   place($('#meet'));pet.classList.add('happy')
   for(const [label,action] of answers)option('#answers',label,action)
   if(answers.length)option('#fpContent','Skip · Use '+minutes+' min',()=>onFinish(minutes,audioOn)).id='skipMeet'
   content.querySelector('h3').focus({preventScroll:true})
  }
  function suggest(wanted){
   const n=Math.min(limit,wanted)
   ask('Mio’s suggestion','Let’s try '+n+' minutes.',[])
   content.insertAdjacentHTML('beforeend','<p>Start with '+(n===5?'a brief pause':n===10?'a little space to settle':'a longer stretch of quiet')+'. Breathe in for 4 seconds, pause for 3 if comfortable, then breathe out for 4. You can skip the pause or breathe naturally.</p><label id="firstSound">Breathing sound<input type="checkbox" id="tryGuide"></label><div id="suggestions" class="fpGrid"></div>')
   $('#tryGuide').checked=guideAudio
   $('#tryGuide').onchange=e=>{guideAudio=e.target.checked}
   const start=option('#fpContent','Begin · '+n+' min',()=>onFinish(n,guideAudio))
   start.className='applyFocus'
   for(const value of [5,10,15]){
    const b=option('#suggestions',value+' min',()=>{
     for(const el of $('#suggestions').children)el.setAttribute('aria-pressed',el===b)
     start.textContent='Begin · '+value+' min'
     start.onclick=()=>onFinish(value,guideAudio)
    })
    b.setAttribute('aria-pressed',n===value)
   }
  }
  function second(n){
   limit=n
   ask('2 of 2','What would feel good right now?',[
    ['A quick reset',()=>suggest(5)],['Time to settle in',()=>suggest(10)],['A longer quiet stretch',()=>suggest(15)]
   ])
  }
  ask('1 of 2','How much time do you have?',[[ '5 minutes',()=>second(5)],['10 minutes',()=>second(10)],['15 minutes or more',()=>second(15)]])
 }
 home()
 return {home,cue,away,interview}
}

