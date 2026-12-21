function makeCompanion(){
 const pet=document.createElement('button')
 pet.id='mio';pet.type='button';pet.title='Mio · Drag or use arrow keys to move'
 pet.innerHTML='<img alt="" draggable="false"><span>Hi, I’m Mio!</span>'
 const img=pet.firstChild
 const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('still-pet-'+k))??d}catch{return d}}
 const store=(k,v)=>{try{localStorage.setItem('still-pet-'+k,JSON.stringify(v))}catch{}}
 let pos=read('position',null),drag,last,hello,frame
 const visible=$('#showPet'),size=$('#petSize'),motion=$('#petMotion')
 visible.checked=read('visible',true);size.value=read('size',100);motion.checked=read('motion',true)
 function prefs(){
  pet.hidden=!visible.checked
  pet.classList.toggle('still',!motion.checked)
  pet.style.setProperty('--size',size.value/100)
  $('#sizeValue').textContent=size.value+'%'
  for(const [k,v] of Object.entries({size:size.value,motion:motion.checked,visible:visible.checked}))store(k,v)
  layout()
 }
 visible.onchange=size.oninput=motion.onchange=prefs
 $('#resetPet').onclick=()=>{pos=null;store('position',null);layout()}
 function layout(){
  if(pet.hidden||pet.parentNode!==body)return
  const w=pet.offsetWidth,h=pet.offsetHeight,sky=$('.sky').getBoundingClientRect()
  const style=getComputedStyle(pet)
  const left=8+parseFloat(style.marginLeft),top=8+parseFloat(style.marginTop)
  const maxX=innerWidth-w-8-parseFloat(style.marginRight),maxY=innerHeight-h-8-parseFloat(style.marginBottom)
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  let x=clamp(pos?pos[0]*innerWidth:innerWidth/2+Math.min(innerWidth*.33,sky.height*.86)-w/2,left,maxX)
  let y=clamp(pos?pos[1]*innerHeight:sky.top+sky.height*.62-h/2,top,maxY)
  if(!drag){
   const avoid=[...document.querySelectorAll('header,.action,nav,.controls,#restore,#title,.intro')].map(e=>e.getBoundingClientRect()).filter(r=>r.height)
   const free=(a,b)=>avoid.every(r=>a+w<r.left||a>r.right||b+h<r.top||b>r.bottom)
   if(!free(x,y)){
    let best=Infinity
    for(let b=top;b<=maxY;b+=8)for(let a=left;a<=maxX;a+=8){
     const score=(a-x)**2+(b-y)**2
     if(score<best&&free(a,b)){best=score;last=[a,b]}
    }
    if(best<Infinity)[x,y]=last
   }
  }
  pet.lastChild.style.translate=Math.max(0,49-x-w/2)+Math.min(0,innerWidth-x-w/2-49)+'px 0'
  pet.style.left=x-parseFloat(style.marginLeft)+'px';pet.style.top=y-parseFloat(style.marginTop)+'px'
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(layout)}
 for(const event of ['resize','scroll'])window.addEventListener(event,schedule,{passive:true})
 new ResizeObserver(schedule).observe($('.sky'))
 function greet(){
  clearTimeout(hello);pet.classList.add('hello')
  hello=setTimeout(()=>pet.classList.remove('hello'),3200)
 }
 pet.onpointerdown=e=>{
  if(pet.parentNode!==body||!e.isPrimary)return
  const r=pet.getBoundingClientRect()
  drag={x:e.clientX,y:e.clientY,a:r.left,b:r.top}
  pet.setPointerCapture(e.pointerId)
 }
 pet.onpointermove=e=>{
  if(!drag||!e.isPrimary)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<6)return
  drag.moved=true
  pos=[(drag.a+dx)/innerWidth,(drag.b+dy)/innerHeight];schedule()
 }
 pet.onlostpointercapture=()=>{
  if(drag?.moved)savePosition()
  else if(drag)greet()
  drag=null;layout()
 }
 function savePosition(){
  layout()
  const r=pet.getBoundingClientRect()
  pos=[r.left/innerWidth,r.top/innerHeight];store('position',pos)
 }
 pet.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' ')greet()
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const r=pet.getBoundingClientRect()
  pos=[(r.left+({ArrowLeft:-20,ArrowRight:20}[e.key]||0))/innerWidth,(r.top+({ArrowUp:-20,ArrowDown:20}[e.key]||0))/innerHeight]
  savePosition()
 }
 function place(parent){
  if(pet.parentNode!==parent)parent.append(pet)
  pet.disabled=parent!==body
  schedule()
 }
 function home(){
  place(body);cue('rest',0)
 }
 function cue(label,level){
  if(pet.parentNode!==body&&running)place(body)
  const face=['Inhale','Hold','Exhale'].includes(label)?label.toLowerCase():mode===2?'exhale':'happy'
  const path='assets/mio/'+selected().id+'-'+face+'.webp'
  if(img.getAttribute('src')!==path)img.src=path
  pet.style.setProperty('--lung',level.toFixed(3))
  pet.classList.toggle('paused',running&&!playing)
 }
 document.addEventListener('pointermove',e=>{
  if(mode===2||drag||running||!motion.checked||pet.hidden||document.hidden)return
  const r=pet.getBoundingClientRect()
  pet.style.setProperty('--tilt',Math.max(-8,Math.min(8,(e.clientX-r.left-r.width/2)*.04))+'deg')
 },{passive:true})
 function away(){pet.classList.remove('hello');place(body)}
 prefs();greet()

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

