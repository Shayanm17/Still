// Writing stays in the page until an explicit journal save.
const reflection=(()=>{
 const page=document.createElement('section')
 page.id='reflection';page.hidden=true;body.append(page)
 page.innerHTML=`
 <div class="pageBar"><button id="leave">‹ Back</button><button id="historyBtn">History</button>
 <label id="effects">Effects<input aria-label="Bubble effects volume" type="range" min="0" max="100" value="36"></label></div>
 <div class="pageIntro"><img alt=""><h1 tabindex="-1"></h1><p></p></div>
 <section id="thoughts">
  <div id="pool" aria-label="Thought bubbles"></div>
  <div class="poolTools"><span>Tap to release · Drag to move</span><button id="release">Release all</button></div>
  <form id="capsule"><textarea dir="auto" autocomplete="off" spellcheck="false" aria-label="Thought" rows="2" placeholder="Write whatever is on your mind…"></textarea><button type="submit">Send</button></form>
 </section>
 <section id="journal">
  <div id="paper">
   <time></time>
   <select aria-label="Writing prompt"><option value="">Write freely</option><option>What felt good today?</option><option>What can wait until tomorrow?</option><option>What would you like to let go of?</option><option>What are you grateful for?</option></select>
   <textarea aria-label="Journal entry" autocomplete="off" spellcheck="false" dir="auto" placeholder="What’s on your mind tonight?"></textarea>
  </div>
  <div class="pageBar"><button id="discard">Discard</button><button id="saveEntry">Save entry</button></div>
 </section>
 <section id="entries" hidden></section>
 <p role="status" id="notice"></p>`
 const pool=$('#pool'),thought=$('#capsule textarea'),note=$('#paper textarea'),prompt=$('#paper select'),volume=$('#effects input')
 const key='still-journal-v1'
 let current=null,serial=0
 const date=t=>new Date(t).toLocaleDateString('en-US',{weekday:'short',month:'long',day:'numeric',year:'numeric'})
 const dirty=()=>!page.hidden&&(mode===1?!!(pool.childElementCount||thought.value):note.value!==(current?.text||'')||prompt.value!==(current?.prompt||''))
 const discard=()=>!dirty()||confirm(mode===1?'Discard all remaining thoughts?':'Discard unsaved writing?')
 const notice=t=>textAt('#notice',t)
 function editor(entry=null){
  current=entry
  note.value=entry?.text||'';prompt.value=entry?.prompt||''
  $('#paper time').textContent=date(entry?.created||Date.now())
  $('#entries').replaceChildren();$('#entries').hidden=true
  $('#journal').hidden=mode!==2
  $('#historyBtn').textContent='History'
  $('#saveEntry').disabled=!note.value.trim()
  notice('')
 }
 function open(){
  page.hidden=false;body.classList.add('writing');orb.hide(true)
  $('main').inert=$('header').inert=true
  $('#thoughts').hidden=$('#effects').hidden=mode!==1
  $('#historyBtn').hidden=mode!==2
  $('.pageIntro img').src='assets/'+selected().id+'.svg'
  $('.pageIntro h1').textContent=selected().feature
  $('.pageIntro p').textContent=mode===1?'What’s weighing on your mind?':'Give your thoughts somewhere to rest.'
  editor();sync();fit()
  $('.pageIntro h1').focus({preventScroll:true})
 }
 function leave(){
  if(!discard())return
  pool.replaceChildren();thought.value='';editor()
  page.hidden=true;body.classList.remove('writing')
  $('main').inert=$('header').inert=false;orb.hide(false)
  $('#kinds button:last-child').focus({preventScroll:true})
 }
 $('#leave').onclick=leave
 document.addEventListener('keydown',e=>{if(!page.hidden&&!$('dialog[open]')&&e.key==='Escape')leave()})
 window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true}})
 function fit(){
  if(page.hidden)return
  page.style.height=(window.visualViewport?.height||innerHeight)+'px'
  page.style.top=(window.visualViewport?.offsetTop||0)+'px'
 }
 window.visualViewport?.addEventListener('resize',fit)
 window.visualViewport?.addEventListener('scroll',fit)
 function records(action){
  try{
   const list=JSON.parse(localStorage.getItem(key)||'[]')
   if(!Array.isArray(list))throw Error()
   action(list)
  }catch{notice('Device storage unavailable or full. Check your browser settings.')}
 }
 note.oninput=()=>{$('#saveEntry').disabled=!note.value.trim();notice('')}
 prompt.onchange=()=>notice('')
 $('#saveEntry').onclick=()=>{
  if(!note.value.trim())return
  records(list=>{
   const now=Date.now()
   const item={id:current?.id||crypto.randomUUID?.()||String(now),created:current?.created||now,updated:now,text:note.value,prompt:prompt.value}
   localStorage.setItem(key,JSON.stringify([item,...list.filter(x=>x.id!==item.id)]))
   editor();notice('Saved on this device.')
  })
 }
 $('#discard').onclick=()=>{if(discard())editor()}
 $('#historyBtn').onclick=()=>{
  if(!$('#entries').hidden)return editor()
  if(discard())historyList()
 }
 function historyList(){
  records(list=>{
   editor();$('#journal').hidden=true;$('#entries').hidden=false
   $('#historyBtn').textContent='New entry'
   if(!list.length)$('#entries').textContent='Your quiet moments will appear here.'
   for(const item of list.sort((a,b)=>b.created-a.created)){
    const row=document.createElement('article')
    const view=document.createElement('button'),remove=document.createElement('button')
    view.textContent=date(item.created)
    const preview=document.createElement('small');preview.dir='auto';preview.textContent=item.text.slice(0,120)
    view.append(preview);view.onclick=()=>editor(item)
    remove.textContent='Delete'
    remove.onclick=()=>{
     if(confirm('Permanently delete this journal entry?'))records(items=>{
      localStorage.setItem(key,JSON.stringify(items.filter(x=>x.id!==item.id)))
      historyList()
     })
    }
    row.append(view,remove);$('#entries').append(row)
   }
  })
 }
 try{volume.value=localStorage.getItem('still-effects')??36}catch{}
 volume.oninput=()=>{try{localStorage.setItem('still-effects',volume.value)}catch{}}
 const sound=pop=>focusUI.liquid(pop,volume.value/100)
 const quiet=()=>$('#motion').checked||matchMedia('(prefers-reduced-motion: reduce)').matches
 function sync(){
  $('#release').hidden=!pool.childElementCount
  $('#capsule button').disabled=!thought.value.trim()
 }
 thought.oninput=sync
 function position(el,x,y){
  el.style.left=Math.max(0,Math.min(x,pool.clientWidth-el.offsetWidth))+'px'
  el.style.top=Math.max(0,Math.min(y,pool.clientHeight-el.offsetHeight))+'px'
 }
 function arrange(el){
  const w=el.offsetWidth,h=el.offsetHeight
  const others=Array.from(pool.children).filter(o=>o!==el).map(o=>[o.offsetLeft,o.offsetTop,o.offsetWidth,o.offsetHeight])
  let best=Infinity,point=[0,0]
  for(let i=0;i<60;i++){
   const x=(pool.clientWidth-w)*(i<50?Math.random():i%2),y=(pool.clientHeight-h)*(i<50?Math.random():Math.floor((i-50)/2)/4)
   const score=others.reduce((sum,[a,b,c,d])=>sum+Math.max(0,Math.min(a+c,x+w)-Math.max(a,x)+10)*Math.max(0,Math.min(b+d,y+h)-Math.max(b,y)+10),0)
   if(score<best){point=[x,y];best=score}
   if(!score)break
  }
  position(el,...point)
 }
 new ResizeObserver(()=>{if(!page.hidden)for(const el of pool.children)arrange(el)}).observe(pool)
 function pop(el){
  if(!quiet()){
   const x=el.offsetLeft+el.offsetWidth/2,y=el.offsetTop+el.offsetHeight/2
   for(let i=0;i<8;i++){
    const dot=document.createElement('i'),a=i*Math.PI/4
    dot.style.left=x+'px';dot.style.top=y+'px'
    $('#thoughts').append(dot)
    dot.animate([{opacity:.85},{transform:'translate('+Math.cos(a)*65+'px,'+Math.sin(a)*58+'px) scale(.25)',opacity:0}],{duration:480,easing:'ease-out'}).onfinish=()=>dot.remove()
   }
   const shell=document.createElement('div')
   shell.className='droplet';shell.style.cssText=el.style.cssText
   shell.style.width=el.offsetWidth+'px';shell.style.height=el.offsetHeight+'px'
   $('#thoughts').append(shell)
   shell.animate([{transform:'scale(1)'},{transform:'scale(1.13,.97)',opacity:.6},{transform:'scale(1.2)',opacity:0}],{duration:300}).onfinish=()=>shell.remove()
  }
  el.remove()
 }
 $('#release').onclick=()=>{
  sound(true)
  for(const el of Array.from(pool.children))pop(el)
  sync()
 }
 $('#capsule').onsubmit=e=>{
  e.preventDefault()
  const t=thought.value.trim()
  if(!t)return
  const el=document.createElement('div'),btn=document.createElement('button'),span=document.createElement('span')
  el.className='droplet';el.style.setProperty('--period',6+Math.random()*5+'s')
  span.textContent=t;span.dir='auto';btn.append(span);btn.setAttribute('aria-label','Release '+t)
  el.append(btn);pool.append(el)
  if(span.scrollHeight>span.clientHeight+1){
   const more=document.createElement('button')
   more.className='more';more.textContent='Read'
   more.onclick=()=>{
    const full=document.createElement('dialog'),copy=document.createElement('p'),close=document.createElement('button')
    copy.textContent=t;copy.dir='auto';copy.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6'
    close.textContent='Close';close.onclick=()=>full.close()
    full.append(close,copy);body.append(full);full.onclose=()=>full.remove();full.showModal()
   }
   el.append(more)
  }
  arrange(el)
  if(!quiet())el.animate([{opacity:0,transform:'translateY(25px) scale(.6,.4)'},{opacity:1,transform:'scale(1)'}],{duration:550,easing:'ease-out'})
  let drag,moved
  btn.onpointerdown=e=>{
   moved=false;drag=[e.clientX,e.clientY,el.offsetLeft,el.offsetTop]
   btn.setPointerCapture(e.pointerId);el.style.zIndex=++serial
  }
  btn.onpointermove=e=>{
   if(!drag)return
   const x=e.clientX-drag[0],y=e.clientY-drag[1]
   if(Math.hypot(x,y)>5)moved=true
   if(moved)position(el,drag[2]+x,drag[3]+y)
  }
  btn.onlostpointercapture=()=>drag=null
  btn.onclick=e=>{
   if(moved&&e.detail)return
   sound(true);pop(el);sync()
  }
  thought.value='';sync();sound(false);thought.focus({preventScroll:true})
 }
 return {open}
})()
