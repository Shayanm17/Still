// Cue offsets are seconds of active practice.
const modes=[
 {id:'focus',name:'Focus',defaultPractice:0,desc:'Find your flow.',color:'95 157 255',glow:.17,particles:.56,
  orb:[.025,.09,.43,.45,1,1,.12,.43,1,.30,.48,1],sound:'Brown noise',view:'focus',
  practices:[
   {title:'Focus Meditation',min:10,options:[5,10,15],next:true,finish:'Ready when you are.',
    stages:{5:[30,60,150,30,30],10:[60,120,300,60,60],15:[60,180,540,60,60]}},
   {title:'Deep Work',min:30,options:[30,45,60,90,120],finish:'A moment well spent.'}
  ]},
 {id:'calm',name:'Calm',feature:'Let It Go',defaultPractice:0,desc:'Quiet your mind.',color:'105 210 184',glow:.14,particles:.48,
  orb:[.02,.18,.22,.85,1,.83,.15,.78,.65,.19,.98,.89],sound:'Quiet tide',view:'guided',
  practices:[
   {title:'Calm Meditation',min:3,options:[3,5],cues:[
    [0,'Find a comfortable seat. Feel the support beneath you.'],
    [25,'Let your shoulders soften. Unclench your jaw if you like.'],
    [55,'Notice your breath moving at its own pace.'],
    [90,'Let thoughts pass without judging them.'],
    [130,'Return to a sound in the room.'],
    [164,'Feel your feet. Take your time returning to the day.']]}
  ]},
 {id:'sleep',name:'Sleep',feature:'Night Journal',defaultPractice:0,desc:'Let your day go.',color:'125 115 205',glow:.075,particles:.15,
  orb:[.045,.025,.21,.65,.53,.9,.26,.21,.69,.067,.52,.62],sound:'Soft rain',view:'sleep',
  practices:[{title:'Wind Down',min:10,options:[10,15,20],info:'A few opening prompts, then quiet. The light and sound fade. You can look away at any time.',
   cues:[[0,'Settle into a restful position. You can close your eyes whenever you like.'],
    [32,'Feel the weight of your body resting on the bed.'],[70,'Let your breathing settle naturally. There’s nothing else to follow.']]}]}
]
