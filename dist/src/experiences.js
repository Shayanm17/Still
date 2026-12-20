// First practice is the default. Cue offsets are seconds of active practice.
const modes=[
 {name:'Focus',desc:'Find your flow.',color:'95 157 255',glow:.17,particles:.56,
  orb:[.025,.09,.43,.45,1,1,.12,.43,1,.30,.48,1],sound:'Brown noise',view:'focus',
  practices:[
   {title:'Quick Focus',min:15,info:'Choose one task. Give it your attention until the timer ends.'},
   {title:'Custom Focus',min:30,options:[15,30,45,60,90],custom:true,info:'Set aside an uninterrupted block for one task.'},
   {title:'Pre-focus Meditation',min:5,next:true,info:'Settle in and choose a task before a 15-minute focus block.',cues:[
    [0,'Find a comfortable position. Let the chair or floor support you.'],
    [45,'Notice one breath, just as it is.'],
    [95,'Choose one task. What would you like to have done when you finish?'],
    [160,'If another task comes to mind, leave it for later.'],
    [220,'Feel your feet on the floor. Return to this moment.'],
    [275,'Picture the first small step you’ll take.']]}
  ]},
 {name:'Calm',desc:'Quiet your mind.',color:'105 210 184',glow:.14,particles:.48,
  orb:[.02,.18,.22,.85,1,.83,.15,.78,.65,.19,.98,.89],sound:'Quiet tide',view:'guided',
  practices:[
   {title:'Quick Calm',min:5,info:'Take a short pause with a few gentle reminders.',cues:[
    [0,'Settle somewhere comfortable. Notice the surface beneath you.'],[50,'Let your breathing find its own rhythm.'],
    [125,'Notice a sound nearby. Let it come and go.'],[205,'Feel the air on your skin.'],[275,'Take a moment to look around you.']]},
   {title:'Quiet Mind',min:10,info:'Practice returning to a single point of attention.',cues:[
    [0,'Choose an anchor, perhaps a sound or the feeling of your hands resting.'],
    [65,'Notice one small detail about that feeling or sound.'],
    [150,'When your thoughts wander, gently notice where they went.'],
    [250,'No need to judge the thought. Let your attention return to your anchor.'],
    [370,'Begin again whenever you notice your attention drifting.'],
    [490,'Let other sensations come and go around your anchor.'],
    [570,'Widen your attention to the whole room.']]},
   {title:'Body Scan',min:15,info:'Move attention gently from feet to face. Stay comfortable and skip any area.',cues:[
    [0,'Find a position you can rest in. Adjust whenever you like.'],
    [55,'Bring attention to your toes and the soles of your feet.'],
    [150,'Notice your ankles, calves and knees.'],
    [245,'Feel where your thighs and hips are supported.'],
    [340,'Notice any movement in your belly as you breathe.'],
    [435,'Feel the space across your back and chest.'],
    [530,'Notice the weight of your shoulders and arms.'],
    [625,'Bring attention to your palms and fingertips.'],
    [720,'Let your attention rest on your jaw, eyes and forehead.'],
    [815,'Notice your whole body resting here.'],
    [875,'Move your fingers or toes if you like. Take your time returning.']]}
  ]},
 {name:'Sleep',desc:'Slow down. Drift away.',color:'125 115 205',glow:.075,particles:.15,
  orb:[.045,.025,.21,.65,.53,.9,.26,.21,.69,.067,.52,.62],sound:'Soft rain',view:'sleep',
  practices:[{title:'Wind Down',min:10,options:[10,20,30],info:'A few opening prompts, then quiet. The light and sound fade. You can look away at any time.',
   cues:[[0,'Settle into a restful position. You can close your eyes whenever you like.'],
    [32,'Feel the weight of your body resting on the bed.'],[70,'Let your breathing settle naturally. There’s nothing else to follow.']]}]},
 {name:'Breathe',desc:'Come back to yourself.',color:'210 147 255',glow:.16,particles:.52,
  orb:[.22,.06,.43,1,.8,.9,.7,.41,.99,.25,.95,.94],sound:'Air',view:'box',
  practices:[{title:'Box Breathing',min:3,options:[1,3,5],info:'Inhale, hold, exhale, hold. Each phase lasts 4 seconds. Keep your breathing comfortable. You can return to your natural breathing or stop at any time.',finish:'Let your breathing return to its natural rhythm.'}]},
 {name:'Reset',desc:'Take a moment.',color:'255 152 94',glow:.15,particles:.45,
  orb:[.39,.04,.05,1,.9,.54,1,.35,.19,.34,1.2,.96],sound:'Warm pad',view:'reset',
  practices:[{title:'Mental Reset',min:3,info:'A short guided pause between activities.',finish:'Take the next step at your own pace.',cues:[
   [0,'Settle into a comfortable position.'],[30,'If it feels good, soften your jaw and lower your shoulders.'],
   [65,'Notice your natural breathing.'],[103,'Let the last activity rest. Notice something around you.'],
   [150,'Choose one small thing to return to when you’re ready.']]}]}
]
function boxAt(seconds){
 const t=seconds%16,phase=Math.floor(t/4)
 const fraction=(1-Math.cos(Math.PI*(t%4)/4))/2
 return {label:['Inhale','Hold','Exhale','Hold'][phase],count:4-Math.floor(t%4),
  level:phase===0?fraction:phase===1?1:phase===2?1-fraction:0}
}
