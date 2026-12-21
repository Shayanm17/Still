// Lazy local MP3 modules also work on file://, where fetch is restricted.
const sampleData=new Map()
function stillSample(id,data){sampleData.set(id,data)}
window.focusUI=(()=>{
 const panel=$('#focusPanel'),content=$('#fpContent'),halo=$('#halo')
 const layers={rain:'Gentle Rain',ocean:'Ocean Waves',forest:'Forest Ambience',wind:'Soft Wind',river:'Flowing Water',brown:'Brown Noise',pink:'Pink Noise',pad:'Soft Ambient Pad'}
 const soundSets=[{'Pure Focus':{brown:70,wind:10},'Rainy Desk':{rain:60,brown:20},'Ocean Flow':{ocean:50,pink:15},'Quiet Forest':{forest:40,wind:20},'Floating Space':{pad:35,pink:15},Silence:{}},
  {'Ocean Calm':{ocean:45},'Gentle Forest':{forest:38,wind:12},'Peaceful River':{river:44},'Soft Breeze':{wind:38},'Warm Ambient':{pad:35,river:12},Silence:{}},
  {'Midnight Rain':{rain:34},'Deep Night':{wind:25,brown:18},'Distant Ocean':{ocean:24},'Soft Pink Noise':{pink:22},'Floating Dreams':{pad:19,rain:13},Silence:{}}]
 const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('still-'+key))??fallback}catch{return fallback}}
 function save(key,val){try{localStorage.setItem('still-'+key,JSON.stringify(val))}catch{}}
 const key=name=>mode?selected().id+'-'+name:name
 let mix,guidance,kind=0,times,preview=false,backup
 const med=()=>kind===0
 const mio=makeCompanion()
 let hold=read('hold',true),offset=0
 const buffers=new Map(),voices=new Map()
 let ctx,master,bed,limiter,previous='',previewFrame
 function curve(param,value,time=.13){param.setTargetAtTime(value,ctx.currentTime,time)}
 async function sample(id){
  if(!['brown','pink','pad'].includes(id)){
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='assets/audio/'+id+'.js'
    script.onload=()=>{script.remove();resolve()}
    script.onerror=()=>{script.remove();reject(Error(id))}
    document.head.append(script)
   })
   const bytes=Uint8Array.from(atob(sampleData.get(id)),c=>c.charCodeAt(0))
   sampleData.delete(id)
   const buf=await ctx.decodeAudioData(bytes.buffer)
   // Blend the tail into the head and wrap back just past the overlap.
   const n=Math.round(buf.sampleRate*.16)
   for(let ch=0;ch<buf.numberOfChannels;ch++){
    const a=buf.getChannelData(ch)
    for(let i=0;i<n;i++){
     const w=i/n*Math.PI/2,j=a.length-n+i
     a[j]=a[j]*Math.cos(w)+a[i]*Math.sin(w)
    }
   }
   return [buf,.16]
  }
  const rate=ctx.sampleRate,b=ctx.createBuffer(1,rate*6,rate),a=b.getChannelData(0)
  let low=0,middle=0,high=0
  for(let i=0;i<a.length;i++){
   const x=Math.random()*2-1,t=i/rate
   low=.994*low+.024*x;middle=.94*middle+.09*x;high=.6*high+.18*x
   const v=id==='pad' ? .048*(Math.sin(t*2*Math.PI*147)+.6*Math.sin(t*2*Math.PI*220)+.3*Math.sin(t*2*Math.PI*370)):
    id==='pink'?(low+middle+high+.1*x)*.28:low*.52
   a[i]=v*Math.min(1,i/300,(a.length-i-1)/300)
  }
  return [b,0]
 }
 function unlock(){
  if(!window.AudioContext){error("Audio is unavailable in this browser.");return}
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createGain();bed=ctx.createGain();master.gain.value=0
   limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.ratio.value=8
   bed.connect(master);master.connect(limiter);soundGate.connect(ctx,limiter)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>error('Tap to resume sound.'))
 }
 function error(msg){$('#mixError')?.replaceChildren(msg)}
 function target(id,value){
  let voice=voices.get(id)
  if(!voice&&!value)return
  if(!voice){
   const gain=ctx.createGain();gain.gain.value=0
   gain.connect(bed)
   voice={gain};voices.set(id,voice)
   if(!buffers.has(id))buffers.set(id,sample(id))
   buffers.get(id).then(([buf,start])=>{
    if(voices.get(id)!==voice)return
    const src=ctx.createBufferSource()
    src.buffer=buf;src.loop=true;src.loopStart=start
    if(id==='wind'){
     const filter=ctx.createBiquadFilter()
     filter.frequency.value=1900
     src.connect(filter).connect(gain)
    }else src.connect(gain)
    voice.src=src;src.start()
   }).catch(()=>{buffers.delete(id);voices.delete(id);error('Could not load '+layers[id]+'.')})
  }
  clearTimeout(voice.stop);voice.stop=null
  curve(voice.gain.gain,value,.18)
  if(!value)voice.stop=setTimeout(()=>{
   voice.src?.stop();voice.gain.disconnect();voices.delete(id)
  },1100)
 }
 function fade(){return running?Math.min(1,Math.max(0,total()-elapsed)/(sleep()?40:4)):1}
 function update(){
  if(!ctx)return
  const audible=running?playing:preview
  curve(master.gain,audible?mix.master/100*fade():0,.085)
  curve(bed.gain,mix.ambient/100)
  for(const id of Object.keys(layers))target(id,audible?(mix.levels[id]||0)/100*(id==='wind'?.4:1):0)
  if(!audible||!med()||guidance!=='Audio')hush()
  else if(preview&&!running)previewAir()
 }
 function previewAir(){
  cancelAnimationFrame(previewFrame)
  if(!preview||running||!med()||guidance!=='Audio')return
  playBreath(cycle(performance.now()/1000),1)
  previewFrame=requestAnimationFrame(previewAir)
 }
 function open(title,cls){
  $('#fpTitle').textContent=title
  panel.className=cls;content.replaceChildren()
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
 }
 $('#fpClose').innerHTML=icon('close')
 $('#fpClose').onclick=()=>panel.close()
 panel.onclose=()=>{
  if(backup){mix=backup.mix;guidance=backup.guidance;backup=null}
  preview=false;update();homeLabels()
 }
 const pressed=(el,state)=>el.setAttribute('aria-pressed',state)
 function homeLabels(){

  if(!running){
   mio.home()
   halo.toggleAttribute('hidden',!med())
   if(med()){paint(0,.55);halo.style.opacity=mode===2?'.42':'.82'}
  }
  body.dataset.guide=guidance
  body.dataset.practice=med()?'meditate':'work'
  Array.from($('#kinds').children).forEach((el,i)=>mode&&i===1?el.removeAttribute('aria-pressed'):pressed(el,i===kind))
  $('#support').textContent=mode?selected().desc:med()?'Settle your attention.':'One task at a time.'
  $('#guideMode').hidden=!med()||done&&running
  $('#guideMode').textContent=guidance+' guidance'
  $('#sound').title='Soundscape · '+mix.name
 }
 function choose(i){
  kind=i;preferences[mode]={practice:i,minutes:times[i]}
  updateHome();homeLabels()
 }
 function home(){
  preview=false
  const presets=soundSets[mode],name=mode?Object.keys(presets)[0]:'Silence'
  mix=read(key('mix'),{name,levels:{...presets[name]},master:55,ambient:65,guide:54})
  guidance=read(key('guidance'),'Visual')
  times=selected().practices.map((p,i)=>{
   const n=read(key(i?'workMinutes':'focusMinutes'),p.min)
   return p.options.includes(n)?n:p.min
  })
  const group=$('#kinds'),[first,second]=group.children
  group.setAttribute('aria-label',selected().name+' practice')
  first.textContent=selected().practices[0].title
  second.textContent=selected().feature||'Deep Work'
  if(mode){
   const img=new Image()
   img.alt='';img.src='assets/'+selected().id+'.svg'
   second.prepend(img)
  }
  second.onclick=()=>mode?reflection.open():choose(1)
  if(mode)second.removeAttribute('aria-pressed')
  $('#sound span').textContent='Soundscape'
  $('#sound').setAttribute('aria-label','Soundscape')
  $('#sound').removeAttribute('aria-pressed')
  choose(preferences[mode].practice);update()
 }
 function lengths(next=false){
  const i=next?1:kind
  open(next?'Begin Deep Work':'Session length','lengthPicker')
  const row=document.createElement('div')
  row.className='fpGrid';row.id='durations';content.append(row)
  for(const n of selected().practices[i].options){
   pressed(option('#durations',n+' min',()=>{
    times[i]=n;save(key(i?'workMinutes':'focusMinutes'),n);panel.close()
    if(next)startSession('Deep Work',()=>{choose(i);body.classList.remove('focusDone')})
    else choose(i)
   }),times[i]===n)
  }
 }
 function guideButtons(){
  content.insertAdjacentHTML('beforeend','<div class="fpGrid" id="guideOptions"></div><p id="guideInfo"></p>')
  function render(){
   Array.from($('#guideOptions').children).forEach(el=>pressed(el,guidance===el.textContent))
   $('#guideInfo').textContent={Visual:'Follow the expanding and softening halo.',Audio:'Follow a soft rising and falling tone.',Silent:'Rest your attention on your own natural breath.'}[guidance]
  }
  for(const g of ['Visual','Audio','Silent'])option('#guideOptions',g,()=>{guidance=g;save(key('guidance'),g);render();homeLabels();if(running){unlock();update();tick()}})
  render()
 }
 function preparation(first){
  if(first){
   open('Hi, I’m Mio','meet')
   mio.interview(content,times[0],guidance==='Audio',(n,withSound)=>{
    if(withSound)guidance='Audio'
    else if(guidance==='Audio')guidance='Visual'
    save(key('guidance'),guidance)
    times[0]=n;choose(0);save('focusMinutes',n);save('metMio',true)
    panel.close();startSession()
   })
   return
  }
  open('Meditation guidance','prepareFocus')
  guideButtons()
  if(mode){
   $('#guideInfo').after(Object.assign(document.createElement('p'),{textContent:'No holds. Breathe at your own pace and ignore the rhythm whenever you like.'}))
   option('#fpContent','Done',()=>panel.close()).className='applyFocus'
   return
  }
  content.insertAdjacentHTML('beforeend','<label id="pauseChoice">Include a 3-second hold<input id="hold" type="checkbox"></label><p>Breathe in for 4 seconds and out for 4. Skip the hold or return to your own rhythm whenever you like.</p>')
  $('#hold').checked=hold
  $('#hold').onchange=e=>{
   hold=e.target.checked;save('hold',hold)
   if(running)offset=elapsed
  }
  option('#fpContent','Done',()=>panel.close()).className='applyFocus'
 }
 const guideButton=document.createElement('button')
 guideButton.id='guideMode';guideButton.onclick=()=>preparation(false)
 $('#sound').before(guideButton)
 Array.from($('#kinds').children).forEach((b,i)=>b.onclick=()=>choose(i))
 $('#begin').onclick=()=>!mode&&med()&&!read('metMio',false)&&$('#showPet').checked?preparation(true):startSession()
 $('#duration').onclick=()=>lengths()
 $('#sound').onclick=mixer
 function mixer(){
  const presets=soundSets[mode]
  backup={mix:JSON.parse(JSON.stringify(mix)),guidance}
  open('Soundscape','mixer')
  content.innerHTML='<div id="mixPresets" class="fpGrid"></div><div class="mixHead"><h3>Your mix</h3><button id="defaults">Restore defaults</button></div><div id="tracks"></div><div id="mixError" role="status"></div><div id="mixFoot"><button id="silence"></button><button class="applyFocus" id="applyMix">Save and Apply</button></div>'
  const rows={}
  function display(){
   for(const b of $('#mixPresets').children)pressed(b,b.textContent===mix.name&&!mix.edited)
   for(const [id,row] of Object.entries(rows)){
    const value=layers[id]?mix.levels[id]||0:mix[id]
    row.querySelector('input').value=value
    row.querySelector('output').textContent=value+'%'
    const toggle=row.querySelector('button')
    if(toggle)pressed(toggle,id==='guide'?guidance==='Audio':value>0)
   }
   $('#silence').textContent=soundGate.muted?'Unmute':'Mute all'
   pressed($('#silence'),soundGate.muted)
   $('#defaults').disabled=mix.name==='Silence'&&!mix.edited
  }
  function listen(){
   preview=true;unlock();display();update()
  }
  function load(name){
   mix.name=name;mix.edited=false;mix.levels={...presets[name]}
   listen()
  }
  for(const name of Object.keys(presets))option('#mixPresets',name,()=>load(name))
  $('#defaults').onclick=()=>load(mix.name)
  function track(id,name,k){
   const row=document.createElement('div')
   const toggle=layers[id]||id==='guide'
   row.className='track'
   row.innerHTML=(toggle?'<button>'+icon(k)+'<span>'+name+'</span></button>':'<span>'+name+'</span>')+'<input aria-label="'+name+' volume" type="range" min="0" max="100"><output></output>'
   $('#tracks').append(row);rows[id]=row
   let last=35
   function set(n){
    if(layers[id]){mix.levels[id]=n;mix.edited=true;if(n)last=n}
    else mix[id]=n
    listen()
   }
   row.querySelector('input').oninput=e=>set(+e.target.value)
   if(toggle)row.querySelector('button').onclick=()=>{
    if(id==='guide'){guidance=guidance==='Audio'?'Visual':'Audio';listen()}
    else{if(mix.levels[id])last=mix.levels[id];set(mix.levels[id]?0:last)}
   }
  }
  Object.entries(layers).forEach(([id,name],i)=>track(id,name,['Calm','Calm','sun','Breathe','Calm','Focus','Focus','moon'][i]))
  if(med())track('guide','Breath Guide','Breathe')
  track('ambient','Ambient');track('master','Master')
  $('#silence').onclick=()=>{soundGate.toggle();display()}
  $('#applyMix').onclick=()=>{
   save(key('mix'),mix);if(med())save(key('guidance'),guidance)
   backup=null;panel.close()
  }
  display()
 }
 const stageNames=['Arrive','Settle','Sustain Attention','Intention','Transition']
 const prompts=['Feel the support beneath you.','Let your breath move easily.','When your attention wanders, gently return to your breath.','Choose one thing you’d like to give your attention to.','Notice the room around you. Take your time.']
 // Elapsed session time drives the pet, halo and all voice parameters.
 function cycle(t){
  const rest=!mode&&hold?3:0
  const p=t%(8+rest)
  const up=p<4,waiting=p>=4&&p<4+rest
  const f=up?p/4:waiting?1:1-(p-4-rest)/4
  const level=(1-Math.cos(Math.PI*f))/2
  return {label:up?'Inhale':waiting?'Hold':'Exhale',level,
   count:Math.ceil((up?4:waiting?4+rest:8+rest)-p),waiting}
 }
 // A soft rising and falling tone with a quiet harmonic.
 // The hold leaves a sustained, near-silent note instead of an alert.
 let instrument
 function playBreath(step,depth){
  if(!ctx)return
  if(!instrument){
   const out=ctx.createGain(),nodes=[]
   out.gain.value=0;out.connect(master)
   for(const volume of [.13,.029]){
    const osc=ctx.createOscillator(),gain=ctx.createGain()
    gain.gain.value=volume;osc.connect(gain).connect(out)
    osc.start();nodes.push(osc)
   }
   instrument={out,nodes}
  }
  const {out,nodes}=instrument
  clearTimeout(instrument.release);instrument.release=null
  const hz=196*Math.pow(1.5,step.level)
  curve(nodes[0].frequency,hz,.09);curve(nodes[1].frequency,hz*2.002,.09)
  const swell=Math.sqrt(Math.sin(Math.PI*step.level))
  curve(out.gain,mix.guide/100*depth*(step.waiting ? .09:.18+.65*swell),.1)
 }
 function hush(){
  if(!instrument||instrument.release)return
  const current=instrument
  curve(current.out.gain,0,.065)
  current.release=setTimeout(()=>{
   for(const node of current.nodes)node.stop()
   current.out.disconnect();instrument=null
  },550)
 }
 // Translucent wave bands wrap around the existing shader.
 const paths=Array.from({length:12},(_,i)=>{
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('stroke-opacity',i===0||i===11?'.66':'.22')
  halo.append(path);return path
 })
 let lastPaint=-1
 function paint(t,level){
  if(Math.abs(t-lastPaint)<.04)return
  lastPaint=t
  halo.style.transform='scale('+(.84+.15*level)+')'
  paths.forEach((path,j)=>{
   let d=''
   for(let i=0;i<120;i++){
    const a=i*Math.PI/60
    const radius=128+6*Math.sin(a*4+t*.6+j*.27)+4*Math.cos(a*3-t*.49+j*.13)+j*.34
    d+=(i?'L':'M')+(radius*Math.cos(a)).toFixed(1)+' '+(radius*Math.sin(a)).toFixed(1)
   }
   path.setAttribute('d',d+'Z')
  })
 }
 function prepareAudio(){
  if(Object.values(mix.levels).some(Boolean)||med()&&guidance==='Audio')unlock()
 }
 function begin(){
  offset=0;mio.away();homeLabels();lastPaint=-1;previous=''
  prepareAudio()
  update()
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function tick(){
  const key=playing+'-'+done+'-'+guidance
  if(key!==previous){previous=key;update()}
  const left=total()-elapsed
  if(ctx&&left<(sleep()?40:4)&&playing)curve(master.gain,mix.master/100*fade())
  if(mode){
   const guided=guidance!=='Silent'&&!done
   const step=cycle(elapsed*(sleep()?.75:.9))
   const quiet=reduce.matches||$('#motion').checked
   halo.toggleAttribute('hidden',!guided)
   $('#guideMode').hidden=done
   if(!document.hidden&&$('#black').hidden){
    if(guided){
     paint(quiet?0:elapsed*(sleep()?.3:.6),quiet?.55:step.level)
     halo.style.opacity=sleep()?.38:.7
    }
    mio.cue(playing&&guided?step.label:'rest',guided?step.level:0)
   }
   if(playing&&guidance==='Audio')playBreath(step,sleep()?.36:.65)
   else hush()
   return
  }
  $('#stage').hidden=!med()||done
  $('#guideMode').hidden=!med()||done
  body.classList.toggle('focusDone',done)
  if(done||!med()){
   $('#skipHold').hidden=true
   if(med())mio.cue('happy',0)
   else mio.cue('rest',0)
   halo.setAttribute('hidden','')
   if(done)textAt('#clock',med()?'':times[1]+' min completed')
   return
  }
  const spans=practice().stages[times[0]]
  let pos=elapsed,i=0
  while(i<4&&pos>=spans[i])pos-=spans[i++]
  textAt('#stage',stageNames[i])
  const guided=guidance!=='Silent'&&i<3
  const step=cycle(Math.max(0,elapsed-offset))
  const depth=i===2?Math.max(.4,1-pos/spans[2]):1
  const quiet=reduce.matches||$('#motion').checked
  halo.removeAttribute('hidden')
  if(!document.hidden){
   paint(quiet||!guided?0:elapsed,quiet||!guided ? .55:step.level)
   halo.style.opacity=guided?depth*(quiet ? .85:.66+.34*step.level):.5
  }
  if(ctx&&playing&&guidance==='Audio'&&guided)playBreath(step,depth)
  else hush()
  mio.cue(!playing?'rest':guided?step.label:i===4?'happy':'rest',guided?step.level:0)
  $('#skipHold').hidden=!playing||!guided||!hold
  if(playing){
   textAt('#guide',guided?step.label:pos<12?prompts[i]:'')
   textAt('#phase',guided?String(step.count):'')
  }
 }
 const skipHold=option('.tools','Skip holds',()=>{
  const step=cycle(elapsed-offset)
  const p=(elapsed-offset)%11
  offset=elapsed-(step.waiting?4:p>=7?p-3:p)
  hold=false;save('hold',false);tick()
  $('#toggle').focus()
 })
 skipHold.id='skipHold';skipHold.hidden=true
 function stop(){
  hush();skipHold.hidden=true
  halo.setAttribute('hidden','');$('#stage').hidden=true
  body.classList.remove('focusDone');previous='';preview=false
  if(ctx){curve(master.gain,0,.08);for(const id of voices.keys())target(id,0)}
  homeLabels()
 }
 home()
 function liquid(pop,amount){
  if(soundGate.muted||!amount)return
  unlock()
  if(!ctx)return
  const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
  osc.frequency.setValueAtTime(pop?610:290,t)
  osc.frequency.exponentialRampToValueAtTime(pop?230:560,t+(pop?.1:.22))
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.09*amount*mix.master/100,t+.023)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.38)
  osc.connect(gain).connect(limiter);osc.start();osc.stop(t+.4)
 }
 return {liquid,home,prepareAudio,begin,tick,stop,transition:()=>lengths(true)}
})()
