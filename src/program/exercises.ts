export type ExerciseId =
  | 'band-curls' | 'band-chest-press' | 'band-rows' | 'lateral-raises' | 'band-pull-aparts'
  | 'sit-to-stands' | 'hip-abductions' | 'leg-extensions' | 'knee-lifts' | 'calf-raises'
  | 'cross-body-crunches' | 'torso-rotations' | 'side-bends' | 'glute-bridges' | 'bird-dogs'
  | 'boxing' | 'seated-jacks' | 'power-marching' | 'toe-taps' | 'overhead-reaches'
  | 'cloud-hands' | 'holding-ball' | 'pushing-waves' | 'parting-mane' | 'raising-energy';

export type ExerciseCategory = 'upper-body' | 'lower-body' | 'core' | 'cardio' | 'tai-chi';

export interface Exercise {
  id: ExerciseId;
  name: string;
  category: ExerciseCategory;
  equipment: string[];
  positioning: string;
  instructions: string[];
  breathing: string;
  mistakes: string[];
  safety: string;
  coaching: string;
  resistance: string;
}

/**
 * Use a stable, armless chair that cannot roll or slide, with room to move.
 * The descriptions are intentionally usable without video or audio.
 */
export const exercises: Record<ExerciseId, Exercise> = {
  'band-curls': {
    id: 'band-curls', name: 'Seated band curls', category: 'upper-body', equipment: ['stable chair', 'light resistance band'],
    positioning: 'Sit tall with both feet securing the middle of the band; hold an end in each hand beside your hips.',
    instructions: ['Keep elbows near your sides and curl hands toward shoulders.', 'Lower slowly without letting the band snap.'],
    breathing: 'Exhale on the curl; inhale as you lower.',
    mistakes: ['Swinging the torso', 'Pulling wrists backward'],
    safety: 'Check the band for damage and keep it securely under both feet; stop for pain.',
    coaching: 'Move smoothly through a comfortable range.', resistance: 'Use a light band or hold farther from its ends for less tension.',
  },
  'band-chest-press': {
    id: 'band-chest-press', name: 'Seated band chest press', category: 'upper-body', equipment: ['stable chair', 'light resistance band'],
    positioning: 'Sit tall with the band across your upper back, below the armpits; hold the ends at chest height.',
    instructions: ['Press hands forward without locking elbows.', 'Return slowly until hands are beside your chest.'],
    breathing: 'Exhale as you press; inhale on the return.',
    mistakes: ['Shrugging shoulders', 'Arching the lower back'],
    safety: 'Keep the band away from your neck and face; stop if the shoulders hurt.',
    coaching: 'Keep feet planted and shoulders relaxed.', resistance: 'Use a light band, or shorten the press range to reduce effort.',
  },
  'band-rows': {
    id: 'band-rows', name: 'Seated band rows', category: 'upper-body', equipment: ['stable chair', 'light resistance band'],
    positioning: 'Sit tall with legs comfortably extended and the band looped securely around both feet; hold the ends.',
    instructions: ['Draw elbows back alongside your ribs, gently bringing shoulder blades together.', 'Return hands forward slowly without rounding your back.'],
    breathing: 'Exhale while pulling; inhale while returning.',
    mistakes: ['Leaning far backward', 'Raising shoulders toward ears'],
    safety: 'Keep the band secure around both feet and do not pull toward your face; stop for pain.',
    coaching: 'Think of sliding elbows toward your back pockets.', resistance: 'Choose a light band and leave enough slack to avoid straining.',
  },
  'lateral-raises': {
    id: 'lateral-raises', name: 'Seated light lateral raises', category: 'upper-body', equipment: ['stable chair', 'light resistance band (optional)'],
    positioning: 'Sit tall with feet flat and arms at your sides. If using a band, secure its middle under both feet and hold an end in each hand with plenty of slack.',
    instructions: ['Raise arms out to the sides with soft elbows, no higher than shoulder height.', 'Lower slowly to your sides.'],
    breathing: 'Exhale as arms rise; inhale as they lower.',
    mistakes: ['Shrugging', 'Swinging weights above shoulder height'],
    safety: 'Check the band for damage and keep it securely under both feet. Use a smaller range or no band if shoulders are sensitive; stop for pain.',
    coaching: 'Lead gently with elbows and keep your neck relaxed.', resistance: 'Use a light band with plenty of slack, or use empty hands.',
  },
  'band-pull-aparts': {
    id: 'band-pull-aparts', name: 'Band pull-aparts', category: 'upper-body', equipment: ['stable chair', 'light resistance band'],
    positioning: 'Sit tall holding the band in front of your chest with hands wider than shoulders.',
    instructions: ['With soft elbows, gently draw hands apart across your chest.', 'Return slowly without letting the band snap.'],
    breathing: 'Exhale as you pull apart; inhale as you return.',
    mistakes: ['Shrugging', 'Pulling the band toward the face'],
    safety: 'Inspect the band and keep it below face level; stop for shoulder pain.',
    coaching: 'Keep ribs stacked over hips.', resistance: 'Use a light band and a wider grip to reduce tension.',
  },
  'sit-to-stands': {
    id: 'sit-to-stands', name: 'Chair sit-to-stands', category: 'lower-body', equipment: ['stable chair', 'stable support if needed'],
    positioning: 'Sit near the front of a stable chair, feet hip-width apart and flat, with a stable support within reach.',
    instructions: ['Lean forward from the hips and press through your feet to stand, using your hands if needed.', 'Reach hips back and lower with control until fully seated.'],
    breathing: 'Exhale as you rise; inhale as you sit.',
    mistakes: ['Dropping into the chair', 'Letting knees collapse inward'],
    safety: 'Keep the chair against a wall if needed; use support or practice a small forward lean instead of standing.',
    coaching: 'Keep your weight over your feet and move at your own pace.', resistance: 'Body weight only; use hands or a higher stable seat for assistance.',
  },
  'hip-abductions': {
    id: 'hip-abductions', name: 'Seated band hip abductions', category: 'lower-body', equipment: ['stable chair', 'light loop band'],
    positioning: 'Sit tall with feet flat and a light loop band around your thighs above the knees.',
    instructions: ['Gently press knees apart while keeping feet planted.', 'Return slowly to hip width.'],
    breathing: 'Exhale as knees open; inhale on the return.',
    mistakes: ['Rocking the torso', 'Forcing knees too wide'],
    safety: 'Keep the band above the knees, not across the joints; stop for pain.',
    coaching: 'Use a small controlled opening.', resistance: 'Use a light loop or no band.',
  },
  'leg-extensions': {
    id: 'leg-extensions', name: 'Seated leg extensions', category: 'lower-body', equipment: ['stable chair'],
    positioning: 'Sit back on the chair with feet flat and hands resting on the seat for balance.',
    instructions: ['Slowly straighten one knee to a comfortable height without locking it.', 'Lower the foot and alternate sides.'],
    breathing: 'Exhale while extending; inhale while lowering.',
    mistakes: ['Kicking quickly', 'Leaning back to lift higher'],
    safety: 'Keep the movement pain-free and reduce the range if the knee is uncomfortable.',
    coaching: 'Pause briefly before lowering.', resistance: 'Body weight only.',
  },
  'knee-lifts': {
    id: 'knee-lifts', name: 'Seated alternating knee lifts', category: 'lower-body', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands resting on the chair for support.',
    instructions: ['Lift one knee a comfortable amount without leaning back.', 'Lower the foot fully, then lift the other knee.'],
    breathing: 'Breathe steadily; exhale gently on each lift.',
    mistakes: ['Holding your breath', 'Rocking from side to side'],
    safety: 'Keep one foot grounded and use a smaller lift if your hips or back are uncomfortable.',
    coaching: 'Imagine marching slowly in place.', resistance: 'Body weight only; lower the lift to make it easier.',
  },
  'calf-raises': {
    id: 'calf-raises', name: 'Supported calf raises', category: 'lower-body', equipment: ['stable chair or counter'],
    positioning: 'Stand behind a stable chair or at a counter, holding it with both hands and feet hip-width apart.',
    instructions: ['Rise gently onto the balls of your feet.', 'Lower heels slowly to the floor.'],
    breathing: 'Exhale on the rise; inhale on the lowering.',
    mistakes: ['Bouncing', 'Rolling ankles outward'],
    safety: 'Keep both hands on stable support; if standing is unsafe, do heel raises while seated.',
    coaching: 'Keep your weight centered over your toes.', resistance: 'Body weight only; seated heel raises are gentler.',
  },
  'cross-body-crunches': {
    id: 'cross-body-crunches', name: 'Seated cross-body crunches', category: 'core', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and fingertips lightly touching the sides of your head.',
    instructions: ['Turn your upper body gently toward the opposite knee as that knee lifts slightly.', 'Return to center and repeat on the other side.'],
    breathing: 'Exhale on the turn; inhale as you return.',
    mistakes: ['Pulling on the neck', 'Rounding sharply forward'],
    safety: 'Keep both feet down and turn without lifting a knee if balance or hips are uncomfortable.',
    coaching: 'The elbow and knee do not need to touch.', resistance: 'Body weight only; use a small range.',
  },
  'torso-rotations': {
    id: 'torso-rotations', name: 'Seated torso rotations', category: 'core', equipment: ['stable chair'],
    positioning: 'Sit tall with feet planted and hands resting across your chest.',
    instructions: ['Rotate your ribs gently to one side while keeping hips forward.', 'Return to center and turn the other way.'],
    breathing: 'Exhale on each turn; inhale through center.',
    mistakes: ['Twisting forcefully', 'Moving the knees with the torso'],
    safety: 'Stay within a comfortable range and avoid rotation if it causes back pain.',
    coaching: 'Move slowly, as if looking over your shoulder.', resistance: 'No resistance; use a smaller turn as needed.',
  },
  'side-bends': {
    id: 'side-bends', name: 'Seated side bends', category: 'core', equipment: ['stable chair'],
    positioning: 'Sit tall with both feet flat and arms relaxed at your sides.',
    instructions: ['Slide one hand down the outside of your thigh as you bend gently sideways.', 'Return upright and repeat on the other side.'],
    breathing: 'Exhale on the bend; inhale as you return.',
    mistakes: ['Twisting forward', 'Lifting a hip off the chair'],
    safety: 'Keep both hips on the chair and use a pain-free range.',
    coaching: 'Imagine moving between two panes of glass.', resistance: 'No resistance; make the bend smaller if needed.',
  },
  'glute-bridges': {
    id: 'glute-bridges', name: 'Mat glute bridges', category: 'core', equipment: ['exercise mat', 'stable chair for transition'],
    positioning: 'Lie on your back on a mat, knees bent, feet flat and arms by your sides.',
    instructions: ['Press through your feet to lift your hips a comfortable amount.', 'Lower your hips slowly back to the mat.'],
    breathing: 'Exhale on the lift; inhale as you lower.',
    mistakes: ['Overarching the back', 'Pushing through the neck'],
    safety: 'Only use the floor if you can get down and back up safely; otherwise squeeze your glutes while seated.',
    coaching: 'Lift only until your hips feel comfortably engaged.', resistance: 'Body weight only; a seated glute squeeze is an easier option.',
  },
  'bird-dogs': {
    id: 'bird-dogs', name: 'Mat bird dogs', category: 'core', equipment: ['exercise mat', 'stable chair for transition'],
    positioning: 'On the mat, place hands under shoulders and knees under hips, with a comfortable neutral back.',
    instructions: ['Reach one arm forward and the opposite leg back only as far as you can stay steady.', 'Return to all fours and alternate sides; move just one limb at a time if needed.'],
    breathing: 'Exhale as you reach; inhale as you return.',
    mistakes: ['Arching the back', 'Twisting the hips'],
    safety: 'Avoid kneeling if it hurts or getting to the floor is unsafe; seated, reach one arm and the opposite leg instead.',
    coaching: 'Keep your trunk quiet and look down.', resistance: 'Body weight only; move one limb at a time for less challenge.',
  },
  'boxing': {
    id: 'boxing', name: 'Seated boxing', category: 'cardio', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat, elbows bent and hands loosely in front of your chest.',
    instructions: ['Alternate gentle punches forward at chest height.', 'Bring each hand back before extending the other.'],
    breathing: 'Exhale softly with each punch and breathe in between.',
    mistakes: ['Locking elbows', 'Punching so hard that the torso rocks'],
    safety: 'Keep punches below shoulder height and stop for shoulder pain.',
    coaching: 'Stay tall and move with control, not force.', resistance: 'No weights; slow the pace to reduce effort.',
  },
  'seated-jacks': {
    id: 'seated-jacks', name: 'Seated low-impact jumping jacks', category: 'cardio', equipment: ['stable chair'],
    positioning: 'Sit tall with feet together or hip-width apart and arms by your sides.',
    instructions: ['Step one foot out while opening your arms to a comfortable height.', 'Return to center and alternate feet; keep the movement low impact.'],
    breathing: 'Keep breathing steadily throughout.',
    mistakes: ['Jumping off the chair', 'Raising painful shoulders too high'],
    safety: 'Keep your hips supported on the chair; use smaller arm movements as needed.',
    coaching: 'Choose a rhythm that lets you speak comfortably.', resistance: 'No resistance; reduce the range or pace.',
  },
  'power-marching': {
    id: 'power-marching', name: 'Seated power marching', category: 'cardio', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and elbows comfortably bent.',
    instructions: ['Alternate lifting and lowering your feet as you pump opposite arms.', 'Increase the pace only while remaining steady and able to talk.'],
    breathing: 'Breathe continuously and evenly.',
    mistakes: ['Leaning far back', 'Holding your breath'],
    safety: 'Keep the chair stable and lower the pace or lift if you feel unsteady.',
    coaching: 'Land each foot softly.', resistance: 'No resistance; march more slowly for less effort.',
  },
  'toe-taps': {
    id: 'toe-taps', name: 'Alternating toe taps', category: 'cardio', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands resting on the chair if needed.',
    instructions: ['Tap one toe forward on the floor and bring it back.', 'Alternate sides at a comfortable rhythm.'],
    breathing: 'Breathe normally without holding your breath.',
    mistakes: ['Leaning far forward', 'Sliding the chair'],
    safety: 'Keep taps close enough to maintain balance and use a nonslip floor.',
    coaching: 'Touch the floor lightly with each toe.', resistance: 'No resistance; slow down or shorten the tap.',
  },
  'overhead-reaches': {
    id: 'overhead-reaches', name: 'Alternating overhead reaches', category: 'cardio', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands near your shoulders.',
    instructions: ['Reach one arm upward only as far as comfortable.', 'Lower it and alternate arms without leaning.'],
    breathing: 'Exhale as you reach; inhale as you lower.',
    mistakes: ['Shrugging', 'Arching the back to reach higher'],
    safety: 'Reach forward or only to shoulder height if overhead movement is uncomfortable.',
    coaching: 'Keep ribs down and neck relaxed.', resistance: 'No weights; reduce the range as needed.',
  },
  'cloud-hands': {
    id: 'cloud-hands', name: 'Chair Tai Chi cloud hands', category: 'tai-chi', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat, knees comfortable and hands floating in front of your torso.',
    instructions: ['Sweep both relaxed hands gently across your body, one above the other.', 'Change which hand is higher as you float back the other way.'],
    breathing: 'Breathe slowly and naturally throughout.',
    mistakes: ['Twisting forcefully', 'Tensing shoulders'],
    safety: 'Keep the movement comfortable and stay centered on the chair.',
    coaching: 'Imagine moving through soft clouds.', resistance: 'No resistance; use a smaller sweep if needed.',
  },
  'holding-ball': {
    id: 'holding-ball', name: 'Chair Tai Chi holding ball', category: 'tai-chi', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat, holding rounded arms as if around a ball in front of your chest.',
    instructions: ['Float the imagined ball gently toward one side.', 'Return through center and float it to the other side.'],
    breathing: 'Breathe easily as your hands move.',
    mistakes: ['Gripping imaginary ball tightly', 'Leaning too far'],
    safety: 'Keep both hips supported and use a small movement.',
    coaching: 'Let your shoulders and hands stay soft.', resistance: 'No resistance; keep hands lower to make it easier.',
  },
  'pushing-waves': {
    id: 'pushing-waves', name: 'Chair Tai Chi pushing waves', category: 'tai-chi', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands floating in front of your chest, palms forward.',
    instructions: ['Gently press both palms forward without locking elbows.', 'Draw hands back toward your chest as if the wave is returning.'],
    breathing: 'Exhale on the push; inhale as hands return.',
    mistakes: ['Pushing forcefully', 'Shrugging'],
    safety: 'Keep arms below shoulder height if necessary and avoid painful ranges.',
    coaching: 'Let the movement be slow and fluid.', resistance: 'No resistance; use a shorter reach.',
  },
  'parting-mane': {
    id: 'parting-mane', name: "Chair Tai Chi parting horse's mane", category: 'tai-chi', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands rounded together in front of your torso.',
    instructions: ['Float one hand diagonally outward while the other lowers beside your hip.', 'Bring hands back to center and repeat on the other side.'],
    breathing: 'Exhale as hands separate; inhale as they return.',
    mistakes: ['Reaching beyond balance', 'Stiffening the elbows'],
    safety: 'Keep both hips on the chair and the reach comfortable.',
    coaching: 'Imagine gently parting a curtain.', resistance: 'No resistance; use a smaller reach.',
  },
  'raising-energy': {
    id: 'raising-energy', name: 'Chair Tai Chi raising energy', category: 'tai-chi', equipment: ['stable chair'],
    positioning: 'Sit tall with feet flat and hands resting near your thighs.',
    instructions: ['Float both hands forward and upward to a comfortable height.', 'Turn palms down and let hands slowly descend.'],
    breathing: 'Inhale as hands rise; exhale as they descend.',
    mistakes: ['Holding your breath', 'Forcing arms overhead'],
    safety: 'Keep hands below shoulder height if that is more comfortable.',
    coaching: 'Let the breath set the pace.', resistance: 'No resistance; lift hands only a little if needed.',
  },
};
