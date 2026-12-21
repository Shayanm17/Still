const presets=modes.map(m=>m.orb)
function livingOrb(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=0, phase=0, last=0,still=false,paused=false,session=false,seconds=0
 let hidden=false,lightLevel=1,aimX=0,aimY=0,x=0,y=0
 let draw, frame,quality=1,slow=0
 const values=new Float32Array(presets[0])
 function unavailable(){
  canvas.style.visibility='hidden'
  canvas.parentElement.classList.add('fallback')
 }
 function init(){
  if(!gl)return
  try{
   const program=gl.createProgram()
   function attach(type,source){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,source)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
   }
   attach(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}')
   attach(gl.FRAGMENT_SHADER,fragment)
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program)
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
   const pos=gl.getAttribLocation(program,'pos')
   gl.enableVertexAttribArray(pos)
   gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
   const [core,light,tint,time,scale,fold,intensity]=['core','light','tint','time','scale','fold','intensity'].map(k=>gl.getUniformLocation(program,k))
   draw=(size)=>{
    gl.uniform3f(core,values[0],values[1],values[2])
    gl.uniform3f(light,values[3],values[4],values[5])
    gl.uniform3f(tint,values[6],values[7],values[8])
    gl.uniform1f(time,phase)
    gl.uniform1f(scale,size)
    gl.uniform1f(fold,values[10])
    gl.uniform1f(intensity,values[11]*lightLevel)
    gl.drawArrays(gl.TRIANGLES,0,3)
   }
   canvas.style.visibility='visible';canvas.parentElement.classList.remove('fallback');canvas.parentElement.style.transform='';canvas.parentElement.style.opacity=''
  }catch(error){console.warn(error);draw=null}
 }
 function resize(){
  if(!draw)return
  const side=Math.round(Math.min(innerWidth<700?490:760,canvas.clientWidth*Math.min(devicePixelRatio,1.6))*quality)
  if(side!==canvas.width){canvas.width=canvas.height=side;gl.viewport(0,0,side,side)}
 }
 function tick(now){
  frame=0
  if(document.hidden||hidden)return
  const quiet=still||reduced.matches
  const dt=now-last
  if(!quiet&&!paused&&dt<(active===2?65:32)){wake();return}
  last=now
  if(active!==2&&!paused&&dt>56&&dt<180&&++slow>30&&quality>.61){quality*=.8;resize();slow=0}
  const blend=quiet?1:1-Math.exp(-Math.min(dt,80)/360)
  for(let i=0;i<12;i++)values[i]+=(presets[active][i]-values[i])*blend
  // Keep the Orb visibly alive on mobile refresh rates while preserving
  // the slow mode-specific presets.
  const focused=active===0&&session
  const working=focused&&document.body.dataset.practice==='work'
  if(!quiet&&!paused)phase+=Math.min(dt,80)*.001*values[9]*(working||focused&&document.body.dataset.guide==="Silent" ? .31 : focused ? .68:2.2)
  const box=session&&active===3
  const level=box?boxAt(seconds).level:0
  const size=quiet||focused?1:box ? .88+.22*level:1+.016*Math.sin(phase*3.1)
  lightLevel=working ? .76 : box&&!quiet ? .78+.22*level:1
  const interactive=!quiet&&!paused&&active!==2&&!box
  x+=((interactive?aimX:0)-x)*(quiet?1:blend)
  y+=((interactive?aimY:0)-y)*(quiet?1:blend)
  if(x||y||!interactive)canvas.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px'
  if(draw)draw(size)
  else {
   canvas.parentElement.style.transform='scale('+size+')'
   canvas.parentElement.style.opacity=lightLevel
  }
  if(!quiet&&(!paused||Math.abs(values[6]-presets[active][6])>.001))wake()
 }
 function wake(){if(!frame&&!hidden&&!document.hidden)frame=requestAnimationFrame(tick)}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;unavailable();wake()})
 canvas.addEventListener('webglcontextrestored',()=>{init();resize();wake()})
 init()
 if(!draw)unavailable()
 new ResizeObserver(()=>{resize();wake()}).observe(canvas)
 document.addEventListener('visibilitychange',wake)
 reduced.addEventListener('change',wake)
 resize();wake()
 const sky=canvas.closest('.sky')
 function resetAim(){aimX=aimY=0}
 document.addEventListener('pointermove',e=>{
  if(hidden||active===2||still||reduced.matches||paused)return
  const r=sky.getBoundingClientRect()
  const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
  if(Math.hypot(dx,dy)>r.height*.58)return resetAim()
  aimX=dx/r.height*12;aimY=dy/r.height*12
 },{passive:true})
 for(const event of ['pointerup','pointercancel','pointerleave'])document.addEventListener(event,resetAim)
 return {hide(flag){hidden=flag;resetAim();if(!flag)wake()},select(i){active=i;wake()},motion(off){still=off;wake()},sync(inSession,freeze,elapsed){session=inSession;paused=freeze;seconds=elapsed;if(!still&&!reduced.matches||freeze||!inSession)wake()}}
}
