// Both audio engines route through a final gate. Muting never changes a mix.
const soundGate=(()=>{
 const outputs=new Map()
 let muted=false
 try{muted=JSON.parse(localStorage.getItem('still-muted')??localStorage.getItem('still-mix')??'false')
  muted=typeof muted==='object'?!!muted?.mute:!!muted}catch{}
 function render(){
  const button=document.getElementById('allMute')
  button.title=muted?'Unmute all sounds':'Mute all sounds'
  button.setAttribute('aria-label',button.title)
  button.setAttribute('aria-pressed',String(muted))
 }
 function toggle(){
  muted=!muted
  for(const [context,out] of outputs){
   const t=context.currentTime,g=out.gain
   g.cancelScheduledValues(t);g.setValueAtTime(g.value,t)
   g.linearRampToValueAtTime(muted?0:1,t+(muted ? .045:.24))
  }
  try{localStorage.setItem('still-muted',JSON.stringify(muted))}catch{}
  render()
 }
 document.getElementById('allMute').onclick=toggle
 render()
 return {toggle,get muted(){return muted},connect(ctx,source){
  const out=ctx.createGain();out.gain.value=muted?0:1
  source.connect(out).connect(ctx.destination);outputs.set(ctx,out)
 }}
})()
// One graph, one current voice. Outgoing sources stop after their release.
function soundscape(){
 let ctx,master,current,enabled=false,level=35,remaining=null,night=false,paused=false
 try{level=Math.min(100,Math.max(0,Number(localStorage.getItem('still-volume')??35)))}catch{}
 function voice(profile){
  const bus=ctx.createGain(),sources=[]
  bus.gain.value=0
  bus.connect(master)
  function oscillator(hz,depth,target){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.frequency.value=hz
   gain.gain.value=depth
   osc.connect(gain).connect(target)
   sources.push(osc)
  }
  if(profile==='Warm pad'){
   ;[146.83,220,293.66,369.99].forEach((hz,i)=>oscillator(hz,.036/(i+1),bus))

  }else{
   const brown=profile==='Brown noise',sea=profile==='Quiet tide',rain=profile==='Soft rain'
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain()
   const buffer=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate)
   const data=buffer.getChannelData(0)
   let last=0
   for(let i=0;i<data.length;i++){
    const n=Math.random()*2-1
    last=.987*last+.07*n
    data[i]=(brown?last:n)*Math.min(1,i/300,(data.length-i)/300)
   }
   filter.type=rain||!sea&&!brown?'bandpass':'lowpass'
   filter.Q.value=rain ? .42:.65
   filter.frequency.value=brown?620:sea?580:rain?1600:890
   amp.gain.value=brown ? .28 : sea ? .42 : rain ? .085 : .14
   if(!brown){
    oscillator(sea ? .085 : rain ? .039 : .0625,sea?310:rain?180:265,filter.frequency)
    oscillator(sea ? .085 : rain ? .052 : .0625,amp.gain.value*(rain ? .08 : .32),amp.gain)
   }
   source.buffer=buffer;source.loop=true
   source.connect(filter).connect(amp).connect(bus)
   sources.push(source)
  }
  sources.forEach(s=>s.start())
  bus.gain.setTargetAtTime(1,ctx.currentTime,.38)
  return {profile,release(){
   const now=ctx.currentTime
   bus.gain.setValueAtTime(bus.gain.value,now)
   bus.gain.setTargetAtTime(0,now,.14)
   for(const s of sources)s.stop(now+.95)
   sources[0].onended=()=>bus.disconnect()
  }}
 }
 function envelope(){
  if(!ctx)return
  const g=master.gain,t=ctx.currentTime,end=remaining
  const fade=night?40:2
  const target=enabled&&!paused?level/100:0
  const before=g.value
  g.cancelScheduledValues(t)
  g.setValueAtTime(before,t)
  const rise=Math.min(.32,end??1)
  g.linearRampToValueAtTime(target*(end===null?1:Math.min(1,Math.max(0,end-rise)/fade)),t+rise)
  if(end!==null&&end>rise&&target){
   if(end-fade>rise)g.setValueAtTime(target,t+end-fade)
   g.linearRampToValueAtTime(0,t+end)
  }
 }
 function change(profile){
  if(!enabled||profile===current?.profile)return
  current?.release()
  current=voice(profile)
 }
 function off(){
  enabled=false;envelope();current?.release();current=null
 }
 return {
  get enabled(){return enabled},get level(){return level},change,off,
  async toggle(profile){
   if(enabled){off();return}
   if(!ctx){
    ctx=new AudioContext()
    master=ctx.createGain();master.gain.value=0;soundGate.connect(ctx,master)
   }
   await ctx.resume()
   if(ctx.state!=='running')throw Error('Playback unavailable')
   enabled=true;change(profile);envelope()
  },
  volume(n){level=n;try{localStorage.setItem('still-volume',n)}catch{}envelope()},
  sync(left,sleep,freeze){remaining=left;night=sleep;paused=freeze;envelope()}
 }
}
