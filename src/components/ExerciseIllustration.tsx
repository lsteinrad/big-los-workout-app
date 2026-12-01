import type { ReactNode } from 'react';
import './ExerciseIllustration.css';

type Movement =
  | 'curl' | 'chestPress' | 'row' | 'lateralRaise' | 'bandLateralRaise' | 'pullApart'
  | 'sitToStand' | 'hipAbduction' | 'bandHipAbduction' | 'legExtension' | 'kneeLift' | 'calfRaise' | 'supportedCalfRaise'
  | 'supportedSquat' | 'standingKneeRaise' | 'standingMarch' | 'standingSideStep' | 'standingBoxing' | 'standingJack' | 'standingHamstringCurl'
  | 'crunch' | 'crossCrunch' | 'rotation' | 'sideBend' | 'bridge' | 'birdDog'
  | 'boxing' | 'marchBoxing' | 'jack' | 'march' | 'toeTap' | 'overheadReach'
  | 'cloudHands' | 'holdingBall' | 'pushingWaves' | 'partingMane' | 'raisingEnergy'
  | 'unknown';

function identifyMovement(name: string): Movement {
  const n = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  return Object.hasOwn(movementsByName, n) ? movementsByName[n] : 'unknown';
}

// Only match names whose position and equipment are represented by the drawing.
const movementsByName: Record<string, Movement> = {
  'seated band curls': 'curl',
  'seated band chest press': 'chestPress',
  'seated band rows': 'row',
  'seated light lateral raises': 'lateralRaise',
  'seated band lateral raises': 'bandLateralRaise',
  'band pull aparts': 'pullApart',
  'chair sit to stands': 'sitToStand',
  'seated band hip abductions': 'bandHipAbduction',
  'seated hip abductions': 'hipAbduction',
  'seated leg extensions': 'legExtension',
  'seated alternating knee lifts': 'kneeLift',
  'supported calf raises': 'supportedCalfRaise',
  'supported partial squats': 'supportedSquat',
  'supported standing knee raises': 'standingKneeRaise',
  'supported standing march': 'standingMarch',
  'supported standing hamstring curls': 'standingHamstringCurl',
  'supported side steps': 'standingSideStep',
  'supported standing boxing': 'standingBoxing',
  'supported step jacks': 'standingJack',
  'seated calf raises': 'calfRaise',
  'seated crunches': 'crunch',
  'seated cross body crunches': 'crossCrunch',
  'seated torso rotations': 'rotation',
  'seated side bends': 'sideBend',
  'mat glute bridges': 'bridge',
  'mat bird dogs': 'birdDog',
  'seated boxing': 'boxing',
  'seated knee raises and punches': 'marchBoxing',
  'seated low impact jumping jacks': 'jack',
  'seated power marching': 'march',
  'alternating toe taps': 'toeTap',
  'alternating overhead reaches': 'overheadReach',
  'chair tai chi cloud hands': 'cloudHands',
  'chair tai chi holding ball': 'holdingBall',
  'chair tai chi pushing waves': 'pushingWaves',
  'chair tai chi parting horse s mane': 'partingMane',
  'chair tai chi raising energy': 'raisingEnergy',
};

const descriptions: Record<Movement, string> = {
  curl: 'Seated curl: band under both feet, elbows near the sides, hands lifted toward the shoulders.',
  chestPress: 'Seated chest press: band passes around the upper back, with both hands pressing forward.',
  row: 'Seated row: band looped around the feet, legs extended comfortably and elbows drawn back.',
  lateralRaise: 'Seated lateral raise: arms raised out to shoulder height, with empty hands.',
  bandLateralRaise: 'Seated band lateral raise: band under both feet, arms raised out to shoulder height.',
  pullApart: 'Seated pull-apart: arms extended at shoulder height, pulling the band apart in front.',
  sitToStand: 'Sit-to-stand: begin seated near the front of the chair, then rise to stand in front of it with feet beneath the body.',
  hipAbduction: 'Seated hip abduction: knees move apart while the feet remain on the floor.',
  bandHipAbduction: 'Seated band hip abduction: loop band above the knees, knees gently apart and feet on the floor.',
  legExtension: 'Seated leg extension: one knee straightens while the other foot stays on the floor.',
  kneeLift: 'Seated knee lift: one knee rises while the other foot stays on the floor.',
  calfRaise: 'Seated calf raise: heels lift while the balls of the feet stay on the floor.',
  supportedCalfRaise: 'Supported calf raise: standing behind the chair with hands on its back, heels lifted.',
  supportedSquat: 'Supported partial squat: hold a stable chair back, bend the knees and send the hips back a comfortable amount.',
  standingKneeRaise: 'Supported standing knee raise: hold a stable chair back and lift one knee comfortably, then alternate.',
  standingMarch: 'Supported standing march: hold a stable chair back while alternating controlled foot lifts.',
  standingHamstringCurl: 'Supported standing hamstring curl: hold a stable chair back and gently lift one heel behind you.',
  standingSideStep: 'Supported side step: hold stable support and step one foot to the side, then return and alternate.',
  standingBoxing: 'Supported standing boxing: hold the chair with one hand and punch gently away from it with the other.',
  standingJack: 'Supported step jack: hold the chair with one hand, step the outside foot out and open the free arm.',
  crunch: 'Seated crunch: torso gently rounds forward, hands resting on the thighs.',
  crossCrunch: 'Seated cross-body crunch: turn gently toward the opposite lifted knee, fingertips beside the head.',
  rotation: 'Seated rotation: torso turns gently to one side while the hips stay on the chair.',
  sideBend: 'Seated side bend: torso bends gently to one side, with both feet grounded.',
  bridge: 'Floor bridge: lying on a mat with knees bent and feet planted, hips lifted.',
  birdDog: 'Bird dog: on a mat, one hand and knee support the body while the opposite arm and leg extend.',
  boxing: 'Seated boxing: one arm punches forward at chest height while the other hand stays near the chest.',
  marchBoxing: 'Seated knee raise and punch: lift one knee as the opposite arm punches forward, then lower and alternate.',
  jack: 'Seated jack: one foot steps out as the arms open, with hips supported on the chair.',
  march: 'Seated march: one foot lifts from the floor as the opposite arm swings forward.',
  toeTap: 'Seated toe tap: one leg reaches forward with the toes touching the floor.',
  overheadReach: 'Seated overhead reach: one arm reaches upward while both feet stay grounded.',
  cloudHands: 'Chair Tai Chi cloud hands: relaxed hands sweep across the body, one above the other.',
  holdingBall: 'Chair Tai Chi holding ball: arms rounded as if holding a ball in front of the chest.',
  pushingWaves: 'Chair Tai Chi pushing waves: both hands press gently forward from the chest.',
  partingMane: 'Chair Tai Chi parting horse’s mane: one hand floats diagonally outward as the other lowers.',
  raisingEnergy: 'Chair Tai Chi raising energy: both hands float forward and upward to a comfortable height.',
  unknown: 'No illustration available for this exercise. Follow the written exercise instructions.',
};

function Chair({ side = false }: { side?: boolean }) {
  return side ? (
    <g className="exercise-illustration__chair">
      <path d="M105 76v67h83M115 143v47M181 143v47" />
      <path d="M105 76h9v59h74v8h-83z" className="exercise-illustration__chair-fill" />
    </g>
  ) : (
    <g className="exercise-illustration__chair">
      <rect x="119" y="76" width="82" height="65" rx="8" className="exercise-illustration__chair-fill" />
      <path d="M112 139h96M120 139v51M200 139v51" />
    </g>
  );
}

function Head({ x = 160, y = 52 }: { x?: number; y?: number }) {
  return <circle cx={x} cy={y} r="13" className="exercise-illustration__head" />;
}

function Body({ children }: { children: ReactNode }) {
  return <g className="exercise-illustration__body">{children}</g>;
}

function FrontScene({ movement }: { movement: Movement }) {
  if (movement === 'standingSideStep') {
    return <>
      <Body>
        <path d="M160 52 L160 112 M160 70 L130 91 L110 105 M160 70 L190 91 L210 105 M160 112 L143 152 L110 185 L122 185 M160 112 L176 152 L176 185 L188 185" />
      </Body>
      <Head x={160} y={38} />
      <path d="M80 108 H240 M90 108 V190 M230 108 V190" className="exercise-illustration__chair" />
    </>;
  }
  if (movement === 'standingJack') {
    return <>
      <g transform="translate(95 0)"><Chair side /></g>
      <Body>
        <path d="M160 52 L160 112 M160 70 L182 80 L200 80 M160 70 L139 62 L112 49 M160 112 L145 150 L125 185 L137 185 M160 112 L175 150 L175 185 L187 185" />
      </Body>
      <Head x={160} y={38} />
    </>;
  }
  let torso = 'M160 66 L160 125';
  let legs = 'M160 125 L133 145 L133 185 M160 125 L187 145 L187 185 M122 185h18 M180 185h18';
  let arms = 'M160 79 L135 91 L130 120 M160 79 L185 91 L190 120';
  let band: ReactNode = null;
  let headX = 160;
  let headY = 52;

  switch (movement) {
    case 'curl':
      arms = 'M160 79 L135 92 L126 119 L145 90 M160 79 L185 92 L194 119 L175 90';
      band = <path d="M145 90 L130 185 Q160 194 190 185 L175 90" />;
      break;
    case 'lateralRaise':
    case 'bandLateralRaise':
      arms = 'M160 79 L132 82 L94 84 M160 79 L188 82 L226 84';
      if (movement === 'bandLateralRaise') band = <path d="M94 84 L130 185 Q160 194 190 185 L226 84" />;
      break;
    case 'pullApart':
      arms = 'M160 79 L130 82 L96 88 M160 79 L190 82 L224 88';
      band = <path d="M96 88 Q160 92 224 88" />;
      break;
    case 'hipAbduction':
    case 'bandHipAbduction':
      legs = 'M160 125 L113 145 L113 185 M160 125 L207 145 L207 185 M102 185h18 M200 185h18';
      if (movement === 'bandHipAbduction') band = <ellipse cx="160" cy="138" rx="39" ry="7" />;
      break;
    case 'calfRaise':
      legs = 'M160 125 L133 145 L133 176 L145 185 M160 125 L187 145 L187 176 L199 185';
      break;
    case 'rotation':
      torso = 'M151 68 Q146 98 160 125';
      arms = 'M151 79 L131 88 L166 100 M151 79 L173 84 L140 100';
      headX = 151;
      break;
    case 'crossCrunch':
      torso = 'M148 70 Q145 100 160 125';
      arms = 'M148 79 L125 95 L132 58 M148 79 L174 89 L161 58';
      legs = 'M160 125 L133 145 L133 185 M122 185h18 M160 125 L192 112 L205 145 L216 145';
      headX = 146;
      headY = 55;
      break;
    case 'sideBend':
      torso = 'M139 70 Q145 100 160 125';
      arms = 'M139 81 L119 100 L112 132 M139 81 L168 97 L182 125';
      headX = 136;
      headY = 56;
      break;
    case 'jack':
      arms = 'M160 79 L130 77 L102 52 M160 79 L190 77 L218 52';
      legs = 'M160 125 L133 145 L133 185 M122 185h18 M160 125 L200 146 L220 184 M212 185h18';
      break;
    case 'overheadReach':
      arms = 'M160 79 L138 92 L145 72 M160 79 L184 63 L190 27';
      break;
    case 'holdingBall':
      arms = 'M160 79 Q130 82 125 105 Q140 114 155 108 M160 79 Q188 80 195 99 Q184 108 171 108';
      break;
    case 'cloudHands':
      arms = 'M160 79 Q135 82 126 95 Q140 102 154 102 M160 79 Q182 85 180 110 Q168 120 151 118';
      break;
    case 'partingMane':
      arms = 'M160 79 Q132 83 105 67 M160 79 Q185 94 190 123';
      break;
  }

  return <>
    <Chair />
    <Body><path d={torso} /><path d={legs} /><path d={arms} /></Body>
    {band && <g className="exercise-illustration__band">{band}</g>}
    <Head x={headX} y={headY} />
  </>;
}

function SideScene({ movement }: { movement: Movement }) {
  if (movement === 'sitToStand') {
    return <>
      <g transform="translate(-10 30) scale(.65)">
        <Chair side />
        <Body>
          <path d="M149 65 L145 124 M145 124 L205 130 L205 185 L220 185 M149 79 L169 103 L190 116" />
        </Body>
        <Head x={149} y={51} />
      </g>
      <g transform="translate(140 30) scale(.65)">
        <Chair side />
        <Body>
          <path d="M205 44 L207 100 M207 100 L199 145 L198 185 L214 185 M207 100 L220 145 L222 185 L238 185 M205 58 L220 80 L236 90" />
        </Body>
        <Head x={205} y={30} />
      </g>
      <text x="69" y="185" textAnchor="middle" className="exercise-illustration__step">1. SEATED</text>
      <text x="238" y="185" textAnchor="middle" className="exercise-illustration__step">2. STAND</text>
    </>;
  }
  if (movement === 'supportedCalfRaise') {
    return <>
      <Chair side />
      <Body>
        <path d="M68 57 L68 115 M68 70 L85 81 L105 80 M68 75 L87 87 L105 84 M68 115 L63 154 L64 179 L77 185 M68 115 L79 154 L80 179 L93 185" />
      </Body>
      <Head x={68} y={43} />
    </>;
  }
  if (['supportedSquat', 'standingKneeRaise', 'standingMarch', 'standingBoxing', 'standingHamstringCurl'].includes(movement)) {
    let head = { x: 65, y: 42 };
    let torso = 'M65 56 L65 112';
    let legs = 'M65 112 L60 152 L60 185 L72 185 M65 112 L75 152 L75 185 L87 185';
    let arms = 'M65 70 L85 80 L105 80 M65 76 L86 88 L105 84';
    if (movement === 'supportedSquat') {
      head = { x: 63, y: 46 };
      torso = 'M63 60 L55 108';
      legs = 'M55 108 L70 137 L62 185 L74 185 M55 108 L82 137 L77 185 L89 185';
      arms = 'M63 73 L80 82 L105 80 M63 78 L80 89 L105 84';
    } else if (movement === 'standingKneeRaise' || movement === 'standingMarch') {
      legs = 'M65 112 L59 150 L59 185 L71 185 M65 112 L85 110 L86 148 L98 148';
    } else if (movement === 'standingHamstringCurl') {
      legs = 'M65 112 L59 150 L59 185 L71 185 M65 112 L63 149 L43 126 L33 126';
    } else if (movement === 'standingBoxing') {
      arms = 'M65 70 L85 80 L105 80 M65 76 L46 83 L20 83';
    }
    return <>
      <Chair side />
      <Body><path d={torso} /><path d={legs} /><path d={arms} /></Body>
      <Head {...head} />
    </>;
  }
  let head = { x: 149, y: 51 };
  let torso = 'M149 65 L145 124';
  let legs = 'M145 124 L205 130 L205 185 L220 185';
  let arms = 'M149 79 L169 103 L190 116';
  let band: ReactNode = null;

  switch (movement) {
    case 'chestPress':
      arms = 'M149 79 L174 83 L217 83';
      band = <path d="M217 83 Q180 90 140 92 Q133 97 140 102 Q175 105 215 92" />;
      break;
    case 'row':
      legs = 'M145 124 L199 136 L245 158 L257 158 M145 124 L202 144 L241 167 L253 167';
      arms = 'M149 79 L138 103 L166 109';
      band = <path d="M166 109 L253 158 L253 167 L165 117" />;
      break;
    case 'legExtension':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L204 129 L250 117 L261 117';
      arms = 'M149 79 L160 105 L176 135';
      break;
    case 'kneeLift':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L201 108 L213 146 L225 146';
      arms = 'M149 79 L160 105 L176 135';
      break;
    case 'march':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L196 112 L208 150 L220 150';
      arms = 'M149 79 L170 91 L190 87 M149 79 L133 101 L141 118';
      break;
    case 'toeTap':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L203 130 L246 180 L257 185';
      arms = 'M149 79 L160 105 L176 135';
      break;
    case 'crunch':
      head = { x: 172, y: 66 };
      torso = 'M170 79 Q160 98 145 124';
      arms = 'M169 86 L177 105 L196 120';
      break;
    case 'boxing':
      arms = 'M149 79 L177 89 L226 89 M149 79 L164 100 L178 92';
      break;
    case 'marchBoxing':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L201 108 L213 146 L225 146';
      arms = 'M149 79 L177 89 L226 89 M149 79 L164 100 L178 92';
      break;
    case 'pushingWaves':
      arms = 'M149 79 Q174 91 215 91 M149 79 Q172 101 211 101';
      break;
    case 'raisingEnergy':
      arms = 'M149 79 Q173 90 207 98 M149 79 Q171 100 204 108';
      break;
  }
  return <>
    <Chair side />
    {band && <g className="exercise-illustration__band">{band}</g>}
    <Body><path d={torso} /><path d={legs} /><path d={arms} /></Body>
    <Head {...head} />
  </>;
}

function FloorScene({ movement }: { movement: 'bridge' | 'birdDog' }) {
  return <>
    <path d="M38 190 H282" className="exercise-illustration__mat" />
    {movement === 'bridge' ? <>
      <Body>
        <path d="M88 173 L151 145 L197 143 L223 181 L239 181" />
        <path d="M104 165 L124 181 L151 181" />
      </Body>
      <Head x={75} y={174} />
    </> : <>
      <Body>
        <path d="M126 104 L181 105 M126 104 L116 147 L108 181 M181 105 L184 181 L210 181" />
        <path d="M126 104 L95 104 L63 115 M181 105 L215 94 L253 94" />
      </Body>
      <Head x={112} y={96} />
    </>}
  </>;
}

const sideMovements: Movement[] = [
  'chestPress', 'row', 'sitToStand', 'legExtension', 'kneeLift', 'crunch',
  'boxing', 'marchBoxing', 'march', 'toeTap', 'supportedCalfRaise', 'pushingWaves', 'raisingEnergy',
  'supportedSquat', 'standingKneeRaise', 'standingMarch', 'standingBoxing', 'standingHamstringCurl',
];

const animatedMovements: Movement[] = [
  'curl', 'chestPress', 'row', 'pullApart', 'bandHipAbduction', 'kneeLift', 'march',
  'boxing', 'marchBoxing', 'jack', 'supportedSquat', 'standingKneeRaise', 'standingMarch',
  'supportedCalfRaise', 'standingSideStep', 'standingJack', 'crossCrunch', 'rotation', 'sideBend', 'bridge', 'birdDog',
];

function StartScene({ movement }: { movement: Movement }) {
  if (movement === 'bridge') {
    return <><path d="M38 190 H282" className="exercise-illustration__mat" /><Body><path d="M88 173 L151 174 L197 143 L223 181 L239 181" /><path d="M104 165 L124 181 L151 181" /></Body><Head x={75} y={174} /></>;
  }
  if (movement === 'birdDog') {
    return <><path d="M38 190 H282" className="exercise-illustration__mat" /><Body><path d="M126 104 L181 105 M126 104 L116 147 L108 181 M181 105 L184 181 L210 181" /></Body><Head x={112} y={96} /></>;
  }
  if (movement === 'standingSideStep') {
    return <><Body><path d="M160 52 L160 112 M160 70 L130 91 L110 105 M160 70 L190 91 L210 105 M160 112 L143 152 L143 185 L155 185 M160 112 L176 152 L176 185 L188 185" /></Body><Head x={160} y={38} /><path d="M80 108 H240 M90 108 V190 M230 108 V190" className="exercise-illustration__chair" /></>;
  }
  if (movement === 'standingJack') {
    return <><g transform="translate(95 0)"><Chair side /></g><Body><path d="M160 52 L160 112 M160 70 L182 80 L200 80 M160 70 L139 91 L135 120 M160 112 L145 150 L145 185 L157 185 M160 112 L175 150 L175 185 L187 185" /></Body><Head x={160} y={38} /></>;
  }
  if (['curl', 'pullApart', 'bandHipAbduction', 'jack', 'crossCrunch', 'rotation', 'sideBend'].includes(movement)) {
    let arms = 'M160 79 L135 91 L130 120 M160 79 L185 91 L190 120';
    const legs = 'M160 125 L133 145 L133 185 M160 125 L187 145 L187 185 M122 185h18 M180 185h18';
    let band: ReactNode = null;
    if (movement === 'curl') band = <path d="M130 120 L130 185 Q160 194 190 185 L190 120" />;
    if (movement === 'pullApart') {
      arms = 'M160 79 L137 89 L148 102 M160 79 L183 89 L172 102';
      band = <path d="M148 102 Q160 105 172 102" />;
    }
    if (movement === 'bandHipAbduction') band = <ellipse cx="160" cy="138" rx="26" ry="7" />;
    if (movement === 'crossCrunch') arms = 'M160 79 L135 95 L145 60 M160 79 L185 95 L175 60';
    if (movement === 'rotation') arms = 'M160 79 L135 90 L170 101 M160 79 L185 90 L150 101';
    return <><Chair /><Body><path d="M160 66 L160 125" /><path d={legs} /><path d={arms} /></Body>{band && <g className="exercise-illustration__band">{band}</g>}<Head /></>;
  }
  if (['supportedSquat', 'standingKneeRaise', 'standingMarch'].includes(movement)) {
    return <><Chair side /><Body><path d="M65 56 L65 112 M65 70 L85 80 L105 80 M65 76 L86 88 L105 84 M65 112 L60 152 L60 185 L72 185 M65 112 L75 152 L75 185 L87 185" /></Body><Head x={65} y={42} /></>;
  }
  if (movement === 'supportedCalfRaise') {
    return <><Chair side /><Body><path d="M68 57 L68 115 M68 70 L85 81 L105 80 M68 75 L87 87 L105 84 M68 115 L63 154 L64 185 L77 185 M68 115 L79 154 L80 185 L93 185" /></Body><Head x={68} y={43} /></>;
  }
  let legs = 'M145 124 L205 130 L205 185 L220 185';
  let arms = 'M149 79 L160 105 L176 135';
  let band: ReactNode = null;
  if (movement === 'chestPress') {
    arms = 'M149 79 L166 96 L176 83';
    band = <path d="M176 83 Q145 88 140 92 Q133 97 140 102 Q155 103 176 91" />;
  } else if (movement === 'row') {
    legs = 'M145 124 L199 136 L245 158 L257 158 M145 124 L202 144 L241 167 L253 167';
    arms = 'M149 79 L180 88 L201 105';
    band = <path d="M201 105 L253 158 L253 167 L201 113" />;
  } else if (movement === 'boxing' || movement === 'marchBoxing') {
    arms = 'M149 79 L164 100 L178 92 M149 79 L161 96 L174 89';
  }
  return <><Chair side />{band && <g className="exercise-illustration__band">{band}</g>}<Body><path d="M149 65 L145 124" /><path d={legs} /><path d={arms} /></Body><Head x={149} y={51} /></>;
}

export default function ExerciseIllustration({ name }: { name: string }) {
  const movement = identifyMovement(name);
  const description = descriptions[movement];
  const animated = animatedMovements.includes(movement);
  const scene = movement === 'bridge' || movement === 'birdDog'
    ? <FloorScene movement={movement} />
    : sideMovements.includes(movement)
      ? <SideScene movement={movement} />
      : <FrontScene movement={movement} />;
  return (
    <figure className="exercise-illustration">
      {movement !== 'unknown' && <svg viewBox="0 0 320 210" aria-hidden="true" focusable="false">
        <path d="M35 190 H285" className="exercise-illustration__ground" />
        {animated ? <>
          <g className="exercise-illustration__frame exercise-illustration__frame--start"><StartScene movement={movement} /><text x="20" y="20" className="exercise-illustration__step">START</text></g>
          <g className="exercise-illustration__frame exercise-illustration__frame--end">{scene}<text x="20" y="20" className="exercise-illustration__step">MOVE</text></g>
        </> : scene}
      </svg>}
      <figcaption>{animated ? 'Animated start and movement positions; follow your own controlled pace. ' : ''}{description}</figcaption>
    </figure>
  );
}
