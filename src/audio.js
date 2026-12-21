// Soundscape and effects route through a final gate. Muting never changes a mix.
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
