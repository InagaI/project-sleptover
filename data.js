export const exercises = {
  squat: ['Goblet squat','Dumbbell',['chair','press'],'Hold a dumbbell at your chest with feet about shoulder-width apart.','Sit down between your hips as far as you can control, keeping your whole foot planted.','Stand tall and repeat.','squat'],
  chair: ['Chair squat','Stable chair',['squat','press'],'Stand just in front of the chair with feet about shoulder-width apart.','Lower slowly until you lightly touch the seat.','Stand without rocking forward or pushing off the chair.','squat'],
  press: ['Leg press','Leg press machine',['chair','squat'],'Set the seat so you can keep your back and hips against the pad.','Lower the sled with feet flat until just before your hips curl.','Push through your feet and stop short of snapping your knees straight.','legpress'],
  push: ['Incline push-up','Stable bench or wall',['chest','floor'],'Place your hands on a stable raised surface, slightly wider than your shoulders.','Keep your body in a straight line as you lower your chest toward the surface.','Press back to straight arms. Use a higher surface to make it easier.','push'],
  chest: ['Machine chest press','Chest press machine',['push','floor'],'Set the handles about level with your mid-chest.','Press forward with wrists straight and shoulders relaxed.','Return slowly until you feel a comfortable stretch.','chest'],
  floor: ['Dumbbell floor press','Dumbbells',['push','chest'],'Lie on your back with knees bent and dumbbells over your chest.','Lower until your upper arms gently touch the floor, elbows angled toward your ribs.','Press the dumbbells back over your chest.','floor'],
  row: ['Supported dumbbell row','Dumbbell and bench',['cable'],'Brace one hand on the bench, hinge forward, and let the dumbbell hang.','Pull your elbow toward your hip without twisting your torso.','Lower slowly. Repeat on the other side.','row'],
  cable: ['Seated cable row','Cable row machine',['row'],'Sit tall with knees slightly bent and arms extended.','Pull the handle toward your lower ribs without leaning back.','Extend your arms slowly while staying tall.','cable'],
  hinge: ['Dumbbell Romanian deadlift','Dumbbells',['bridge'],'Hold the dumbbells in front of your thighs and soften your knees.','Send your hips backward and keep the weights close. Stop when you feel your hamstrings stretch.','Drive your hips forward to stand tall.','hinge'],
  bridge: ['Glute bridge','Mat',['hinge'],'Lie on your back, knees bent and feet flat.','Press through your feet and lift your hips until shoulders, hips and knees form a line.','Lower slowly without arching your back.','bridge'],
  core: ['Dead bug','Mat',['tap'],'Lie on your back with arms up and knees bent above your hips.','Slowly extend opposite arm and leg while keeping your ribs down.','Return and switch sides. Count reps per side.','dead'],
  tap: ['Heel tap','Mat',['core'],'Lie on your back with knees bent above your hips.','Lower one heel to lightly tap the floor while keeping your torso still.','Return and alternate sides. Count reps per side.','tap']
};

Object.assign(exercises, {
  pulldown: ['Cable lat pulldown','Pulldown with thigh pad',['supportedRow'],'Secure your thighs under the pad and keep your feet relaxed.','Pull your elbows down until the handle approaches your upper chest.','Return slowly. Swap if you need to push through your feet.'],
  supportedRow: ['Chest-supported row','Supported machine or incline bench and dumbbells',['seatedCable'],'Set up with your chest against the pad and feet relaxed.','Pull your elbows toward your ribs.','Lower slowly. Skip if the setup requires foot pressure.'],
  seatedCable: ['Seated cable row','Cable station with torso support or a setup that needs no foot bracing',['supportedRow'],'Choose a setup where you can stay stable with relaxed feet.','Pull toward your ribs without rocking back.','Return slowly. Use a chest-supported row if the footplates are needed for bracing.'],
  dbBench: ['Flat dumbbell bench press','Flat bench and dumbbells',['benchMachine'],'Use a setup that lets you get into and out of position without loading the foot.','Lower the dumbbells beside your chest with elbows slightly tucked.','Press without leg drive. Use a supported machine if setup or pressing needs foot pressure.'],
  dbIncline: ['Incline dumbbell press','Low incline bench and dumbbells',['benchMachine'],'Set a low incline and use a load you can position without loading the foot.','Lower toward your upper chest with wrists over elbows.','Press smoothly with feet relaxed. Swap if the setup requires bracing.'],
  benchMachine: ['Supported machine chest press','Chest press with back support',['dbBench','dbIncline'],'Align the handles with your chest.','Press with your back supported and feet relaxed.','Return slowly. Skip if the machine needs a foot pedal or foot bracing.'],
  lateral: ['Seated dumbbell lateral raise','Bench and light dumbbells',[],'Sit upright with arms at your sides.','Raise elbows out to about shoulder height or to a comfortable limit.','Lower slowly without swinging.'],
  rearDelt: ['Chest-supported rear-delt fly','Reverse pec deck or incline bench and light dumbbells',[],'Set up with your chest supported and feet relaxed.','Sweep your arms outward with elbows softly bent.','Return slowly. Skip if you have to brace through your feet.'],
  seatedCurl: ['Seated dumbbell curl','Bench and dumbbells',['hammer'],'Sit with elbows near your sides.','Curl with palms up, keeping your upper arms still.','Lower slowly with feet relaxed.'],
  hammer: ['Seated hammer curl','Bench and dumbbells',['seatedCurl'],'Sit with palms facing each other.','Curl without moving your upper arms forward.','Lower slowly with feet relaxed.'],
  triceps: ['Seated dumbbell triceps extension','Back-supported bench and light dumbbell',[],'Sit supported and bring a light dumbbell overhead only if you can set up safely.','Bend your elbows to lower the weight behind your head.','Straighten your arms with feet relaxed. Skip if setup is uncomfortable.'],
  reverseCrunch: ['Reverse crunch','Mat',['core'],'Lie on your back and lift your bent knees above your hips.','Curl your pelvis slightly off the mat without swinging.','Lower slowly, keeping feet off the floor.'],
  legExtension: ['Seated leg extension','Leg extension machine with a pad that rests comfortably on the lower shin',['legCurl'],'Align your knees with the machine pivot and start with a light load.','Extend smoothly without pressing through the foot.','Skip if the pad contacts the injured area, the setup requires foot bracing, or the movement causes pain.'],
  legCurl: ['Seated leg curl','Seated leg curl machine with a comfortable lower-leg pad',['legExtension'],'Align your knees with the pivot and use the thigh restraint.','Bend your knees slowly, keeping feet relaxed.','Skip if the pad irritates your foot, the setup requires foot bracing, or the movement causes pain.']
});

export const trainingDays = ['Monday','Wednesday','Friday'];
export const conditionalLeg = id => id === 'legExtension' || id === 'legCurl';

const sessions = [
  [['dbBench',8,12],['pulldown',8,12],['lateral',12,15],['seatedCurl',10,15],['core',6,10],['legExtension',12,15]],
  [['dbIncline',8,12],['seatedCable',8,12],['rearDelt',12,15],['triceps',10,15],['reverseCrunch',8,12],['legCurl',12,15]],
  [['benchMachine',8,12],['supportedRow',8,12],['pulldown',10,12],['lateral',12,15],['hammer',10,15],['triceps',10,15],['core',6,10],['legCurl',12,15]]
];

export function defaultPlan() {
  return Array.from({length:4}, () => sessions.map(list => list.map(([exercise,reps,repsMax],index) => ({
    exercise, sets:index < 2 ? 2 : 1, reps, repsMax, rest:index < 2 ? 120 : 75
  }))));
}

export function switchPlan(state) {
  const incoming = state.otherPlan ?? {plan:defaultPlan(),planId:'hypertrophy',week:0,day:0};
  const {plan,planId,week,day} = state;
  Object.assign(state,incoming,{otherPlan:{plan,planId:planId ?? 'legacy',week,day}});
}

export const initialState = () => ({
  version:1, plan:defaultPlan(), planId:'hypertrophy', week:0, day:0, workouts:[], active:null, checkins:[], timer:null,
  appearance:{background:'default', image:'', accent:'#c3a7ff', blur:0, opacity:93}
});

export const isExercise = key => Object.hasOwn(exercises,key);
export function validBackup(value) {
  const between = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
  const number = (n,min,max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
  const date = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s));
  const planId = id => id === undefined || id === 'legacy' || id === 'hypertrophy';
  const slot = x => x && isExercise(x.exercise) && between(x.sets,1,8) && between(x.reps,1,100) && between(x.rest,5,600)
    && (x.repsMax === undefined || between(x.repsMax,x.reps,100));
  const plan = x => x && planId(x.planId) && between(x.week,0,3) && between(x.day,0,2)
    && Array.isArray(x.plan) && x.plan.length === 4 && x.plan.every(w => Array.isArray(w) && w.length === 3
      && w.every(d => Array.isArray(d) && between(d.length,5,8) && d.every(slot)));
  const session = x => x && planId(x.planId) && date(x.date) && between(x.week,0,3) && between(x.day,0,2) && between(x.effort,1,5)
    && Array.isArray(x.items) && between(x.items.length,5,8) && x.items.every(item => slot(item)
      && (item.skipped === undefined || typeof item.skipped === 'boolean')
      && Array.isArray(item.entries) && item.entries.length === item.sets && item.entries.every(e => e
        && between(e.reps,0,100) && number(e.weight,0,2000) && typeof e.done === 'boolean'));
  const a = value?.appearance;
  return value?.version === 1 && plan(value)
    && (value.otherPlan === undefined || (plan(value.otherPlan) && value.otherPlan.planId !== undefined && value.otherPlan.planId !== value.planId))
    && Array.isArray(value.workouts) && value.workouts.every(session)
    && (value.active === null || session(value.active))
    && Array.isArray(value.checkins) && value.checkins.every(x => x && date(x.date)
       && (x.weight === null || number(x.weight,0.1,2000)) && (x.waist === null || number(x.waist,0.1,500))
       && ['fatigue','soreness','foot'].every(k => between(x[k],0,5)))
    && (value.timer === null || number(value.timer,0,8640000000000000))
    && a && ['default','aurora','upload'].includes(a.background) && /^#[0-9a-f]{6}$/i.test(a.accent)
    && between(a.blur,0,20) && between(a.opacity,65,100) && typeof a.image === 'string'
    && (a.image === '' || (a.image.length <= 2800000 && /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/]+=*$/i.test(a.image)))
    && (a.background !== 'upload' || a.image !== '');
}

// Two simplified side-view poses per movement. Coordinates are in canvas pixels.
const pose = {
  squat:[[[67,28],[66,46],[68,75],[70,100],[71,130],[74,63],[86,57]],[[79,45],[76,61],[59,88],[84,105],[77,130],[82,75],[92,69]]],
  legpress:[[[38,68],[51,83],[72,103],[100,75],[122,57],[64,91],[75,100]],[[38,68],[51,83],[72,103],[69,74],[95,68],[64,91],[75,100]]],
  push:[[[99,49],[86,63],[61,89],[39,112],[21,128],[92,89],[99,105]],[[100,76],[87,83],[62,103],[38,118],[21,128],[74,97],[99,105]]],
  chest:[[[61,35],[58,53],[60,91],[91,94],[92,129],[77,76],[94,61]],[[61,35],[58,53],[60,91],[91,94],[92,129],[92,57],[123,60]]],
  floor:[[[37,105],[54,111],[88,117],[105,86],[122,119],[62,116],[66,91]],[[37,105],[54,111],[88,117],[105,86],[122,119],[60,86],[62,57]]],
  row:[[[98,42],[84,57],[53,75],[53,101],[53,130],[85,84],[86,115]],[[98,42],[84,57],[53,75],[53,101],[53,130],[61,66],[75,88]]],
  cable:[[[53,42],[53,60],[52,97],[89,101],[113,121],[73,70],[98,80]],[[53,42],[53,60],[52,97],[89,101],[113,121],[43,78],[68,80]]],
  hinge:[[[69,29],[69,47],[68,79],[71,104],[71,130],[74,69],[77,82]],[[104,60],[89,68],[57,88],[66,110],[69,130],[90,93],[91,116]]],
  bridge:[[[34,113],[49,119],[79,121],[102,90],[121,126],[66,127],[81,128]],[[34,113],[49,119],[79,94],[105,87],[121,126],[66,127],[81,128]]],
  dead:[[[35,113],[50,119],[84,120],[88,80],[115,80],[52,93],[53,62]],[[35,113],[50,119],[84,120],[107,110],[135,109],[27,99],[11,90]]],
  tap:[[[35,113],[50,119],[84,120],[87,82],[112,83],[63,123],[78,125]],[[35,113],[50,119],[84,120],[102,94],[116,128],[63,123],[78,125]]]
};
export function drawPose(canvas) {
  const ctx = canvas.getContext('2d');
  const [head, shoulder, hip, knee, foot, elbow, hand] = pose[canvas.dataset.pose][Number(canvas.dataset.step)];
  function line(points,color,width) {
    ctx.beginPath(); ctx.strokeStyle=color; ctx.lineWidth=width; ctx.lineCap='round'; ctx.lineJoin='round';
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.stroke();
  }
  line([[12,134],[138,134]],'#4d405d',2);
  if (canvas.dataset.pose === 'push') line([[99,109],[131,109],[131,134]],'#78668d',4);
  if (canvas.dataset.pose === 'chest' || canvas.dataset.pose === 'cable') line([[37,100],[68,100],[68,134]],'#78668d',4);
  line([hip,knee,foot,[foot[0]+10,foot[1]]],'#b39ae3',7);
  line([head,shoulder,hip],'#e1ccff',9);
  line([shoulder,elbow,hand],'#e1ccff',6);
  ctx.fillStyle='#ecdfff'; ctx.beginPath(); ctx.arc(...head,9,0,Math.PI*2); ctx.fill();
  ctx.font='13px system-ui'; ctx.fillText(canvas.dataset.step === '0' ? 'Start' : 'Move',10,17);
}
