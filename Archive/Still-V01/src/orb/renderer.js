// RGB palettes, angular speed, deformation, brightness
const presets=[
 [.025,.09,.43,.45,1,1,.12,.43,1,.32,.65,1],
 [.02,.18,.22,.85,1,.83,.15,.78,.65,.22,1,.92],
 [.06,.025,.27,.87,.7,1,.31,.23,.87,.13,.8,.76],
 [.22,.06,.43,1,.8,.9,.7,.41,.99,.3,1,.95],
 [.39,.04,.05,1,.9,.54,1,.35,.19,.38,1.28,.96]
]
function livingOrb(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=0, phase=0, last=0,start=0,still=false,paused=false,session=false,seconds=0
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
    gl.uniform1f(intensity,values[11])
    gl.drawArrays(gl.TRIANGLES,0,3)
   }
   canvas.style.visibility='visible';canvas.parentElement.classList.remove('fallback');canvas.parentElement.style.transform=''
  }catch(error){console.warn(error);draw=null}
 }
 function resize(){
  if(!draw)return
  const side=Math.round(Math.min(innerWidth<700?490:760,canvas.clientWidth*Math.min(devicePixelRatio,1.6))*quality)
  if(side!==canvas.width){canvas.width=canvas.height=side;gl.viewport(0,0,side,side)}
 }
 function tick(now){
  frame=0
  if(document.hidden)return
  const quiet=still||reduced.matches
  const dt=now-last
  if(!quiet&&!paused&&dt<32){wake();return}
  last=now
  if(!paused&&dt>56&&dt<180&&++slow>30&&quality>.61){quality*=.8;resize();slow=0}
  const blend=quiet?1:1-Math.exp(-Math.min(dt,80)/360)
  for(let i=0;i<12;i++)values[i]+=(presets[active][i]-values[i])*blend
  if(!quiet&&!paused)phase+=Math.min(dt,80)*.001*values[9]
  const breath=session?seconds:now*.001
  const size=quiet?1:1+(.016*Math.sin(phase*3.1))*(1-start)-start*.105*Math.cos(breath*Math.PI/4)
  start+=((active===3?1:0)-start)*blend
  if(draw)draw(size)
  else canvas.parentElement.style.transform='scale('+size+')'
  if(!quiet&&(!paused||Math.abs(values[6]-presets[active][6])>.001))wake()
 }
 function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;unavailable();wake()})
 canvas.addEventListener('webglcontextrestored',()=>{init();resize();wake()})
 init()
 if(!draw)unavailable()
 new ResizeObserver(()=>{resize();wake()}).observe(canvas)
 document.addEventListener('visibilitychange',wake)
 reduced.addEventListener('change',wake)
 resize();wake()
 return {select(i){active=i;wake()},motion(off){still=off;wake()},sync(inSession,freeze,elapsed){session=inSession;paused=freeze;seconds=elapsed;wake()}}
}
