import type { ReactNode } from 'react';
import './ExerciseIllustration.css';

type Movement =
  | 'curl' | 'chestPress' | 'row' | 'lateralRaise' | 'bandLateralRaise' | 'pullApart'
  | 'sitToStand' | 'hipAbduction' | 'bandHipAbduction' | 'legExtension' | 'kneeLift' | 'calfRaise' | 'supportedCalfRaise'
  | 'crunch' | 'crossCrunch' | 'rotation' | 'sideBend' | 'bridge' | 'birdDog'
  | 'boxing' | 'jack' | 'march' | 'toeTap' | 'overheadReach' | 'taiChi'
  | 'cloudHands' | 'holdingBall' | 'pushingWaves' | 'partingMane' | 'raisingEnergy'
  | 'unknown';

function identifyMovement(name: string): Movement {
  const n = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Do not substitute a seated pose for an explicitly different position.
  if (/\b(standing|standing up|upright rows?|neck rotations?|neck twists?)\b/.test(n)
    && !/\b(sit to stand|sit to stands|supported calf raise|supported calf raises)\b/.test(n)) return 'unknown';
  if (/\b(seated|sitting|chair)\b/.test(n) && /\b(bridge|bridges|bird dog|bird dogs)\b/.test(n)) return 'unknown';
  if (/\b(floor|lying|supine|prone)\b/.test(n) && !/\b(bridge|bridges|bird dog|bird dogs)\b/.test(n)) return 'unknown';
  if (/\b(bird dog|bird dogs)\b/.test(n)) return 'birdDog';
  if (/\b(bridge|bridges)\b/.test(n)) return 'bridge';
  if (/\b(tai chi|taichi)\b/.test(n)) {
    if (/\bcloud hands\b/.test(n)) return 'cloudHands';
    if (/\bholding (a )?ball\b/.test(n)) return 'holdingBall';
    if (/\bpushing waves\b/.test(n)) return 'pushingWaves';
    if (/\bparting\b/.test(n) && /\bmane\b/.test(n)) return 'partingMane';
    if (/\braising energy\b/.test(n)) return 'raisingEnergy';
    return 'taiChi';
  }
  if (/\b(pull apart|pull aparts|pullapart|pullaparts)\b/.test(n)) return 'pullApart';
  if (/\b(chest press|chest presses)\b/.test(n)) return 'chestPress';
  if (/\b(lateral raise|lateral raises|side raise|side raises)\b/.test(n)) return /\bband\b/.test(n) ? 'bandLateralRaise' : 'lateralRaise';
  if (/\b(curl|curls)\b/.test(n)) return 'curl';
  if (/\b(row|rows|rowing)\b/.test(n)) return 'row';
  if (/\b(sit to stand|sit to stands|sit stand|chair stand|chair stands)\b/.test(n)) return 'sitToStand';
  if (/\b(hip abduction|hip abductions|hip abductor|hip abductors)\b/.test(n)) return /\bband\b/.test(n) ? 'bandHipAbduction' : 'hipAbduction';
  if (/\b(leg extension|leg extensions|knee extension|knee extensions)\b/.test(n)) return 'legExtension';
  if (/\b(knee lift|knee lifts|high knees)\b/.test(n)) return 'kneeLift';
  if (/\b(calf raise|calf raises|heel raise|heel raises)\b/.test(n)) return /\bsupported\b/.test(n) && !/\b(seated|sitting)\b/.test(n) ? 'supportedCalfRaise' : 'calfRaise';
  if (/\b(crunch|crunches)\b/.test(n)) return /\bcross body\b/.test(n) ? 'crossCrunch' : 'crunch';
  if (/\b(rotation|rotations|twist|twists)\b/.test(n)) return 'rotation';
  if (/\b(side bend|side bends)\b/.test(n)) return 'sideBend';
  if (/\b(boxing|box|punch|punches)\b/.test(n)) return 'boxing';
  if (/\b(jack|jacks)\b/.test(n)) return 'jack';
  if (/\b(march|marches|marching)\b/.test(n)) return 'march';
  if (/\b(toe tap|toe taps)\b/.test(n)) return 'toeTap';
  if (/\b(overhead reach|overhead reaches|reach overhead)\b/.test(n)) return 'overheadReach';
  return 'unknown';
}

const descriptions: Record<Movement, string> = {
  curl: 'Seated curl: band under both feet, elbows near the sides, hands lifted toward the shoulders.',
  chestPress: 'Seated chest press: band passes around the upper back, with both hands pressing forward.',
  row: 'Seated row: band looped around the feet, legs extended comfortably and elbows drawn back.',
  lateralRaise: 'Seated lateral raise: arms raised out to shoulder height, with empty hands.',
  bandLateralRaise: 'Seated band lateral raise: band under both feet, arms raised out to shoulder height.',
  pullApart: 'Seated pull-apart: arms extended at shoulder height, pulling the band apart in front.',
  sitToStand: 'Sit-to-stand: standing in front of the chair, with feet beneath the body.',
  hipAbduction: 'Seated hip abduction: knees move apart while the feet remain on the floor.',
  bandHipAbduction: 'Seated band hip abduction: loop band above the knees, knees gently apart and feet on the floor.',
  legExtension: 'Seated leg extension: one knee straightens while the other foot stays on the floor.',
  kneeLift: 'Seated knee lift: one knee rises while the other foot stays on the floor.',
  calfRaise: 'Seated calf raise: heels lift while the balls of the feet stay on the floor.',
  supportedCalfRaise: 'Supported calf raise: standing behind the chair with hands on its back, heels lifted.',
  crunch: 'Seated crunch: torso gently rounds forward, hands resting on the thighs.',
  crossCrunch: 'Seated cross-body crunch: turn gently toward the opposite lifted knee, fingertips beside the head.',
  rotation: 'Seated rotation: torso turns gently to one side while the hips stay on the chair.',
  sideBend: 'Seated side bend: torso bends gently to one side, with both feet grounded.',
  bridge: 'Floor bridge: lying on a mat with knees bent and feet planted, hips lifted.',
  birdDog: 'Bird dog: on hands and knees on a mat, one arm and the opposite leg extend.',
  boxing: 'Seated boxing: one arm punches forward at shoulder height while the other hand stays near the chest.',
  jack: 'Seated jack: one foot steps out as the arms open, with hips supported on the chair.',
  march: 'Seated march: one foot lifts from the floor as the opposite arm swings forward.',
  toeTap: 'Seated toe tap: one leg reaches forward with the toes touching the floor.',
  overheadReach: 'Seated overhead reach: one arm reaches upward while both feet stay grounded.',
  taiChi: 'Chair Tai Chi: sitting upright with relaxed, softly rounded arms in front of the body.',
  cloudHands: 'Chair Tai Chi cloud hands: relaxed hands sweep across the body, one above the other.',
  holdingBall: 'Chair Tai Chi holding ball: arms rounded as if holding a ball in front of the chest.',
  pushingWaves: 'Chair Tai Chi pushing waves: both hands press gently forward from the chest.',
  partingMane: 'Chair Tai Chi parting horse’s mane: one hand floats diagonally outward as the other lowers.',
  raisingEnergy: 'Chair Tai Chi raising energy: both hands float forward and upward to a comfortable height.',
  unknown: 'Seated starting position: sit upright with both feet on the floor. Follow the written exercise instructions.',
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
  let torso = 'M160 66 L160 125';
  let legs = 'M160 125 L133 145 L133 185 M160 125 L187 145 L187 185 M122 185h18 M180 185h18';
  let arms = 'M160 79 L135 91 L130 120 M160 79 L185 91 L190 120';
  let band: ReactNode = null;
  let headX = 160;
  let headY = 52;

  switch (movement) {
    case 'curl':
      arms = 'M160 79 L135 92 L132 119 L140 94 M160 79 L185 92 L188 119 L180 94';
      band = <path d="M140 94 L130 185 Q160 194 190 185 L180 94" />;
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
      arms = 'M160 79 L138 92 L132 118 M160 79 L184 63 L190 27';
      break;
    case 'taiChi':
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
    {band && <g className="exercise-illustration__band">{band}</g>}
    <Body><path d={torso} /><path d={legs} /><path d={arms} /></Body>
    <Head x={headX} y={headY} />
  </>;
}

function SideScene({ movement }: { movement: Movement }) {
  if (movement === 'supportedCalfRaise') {
    return <>
      <Chair side />
      <Body>
        <path d="M68 57 L68 115 M68 70 L85 81 L105 80 M68 115 L63 154 L64 179 L77 185 M68 115 L79 154 L80 179 L93 185" />
      </Body>
      <Head x={68} y={43} />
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
      band = <path d="M217 83 Q155 64 135 81 Q130 100 151 105 L215 92" />;
      break;
    case 'row':
      legs = 'M145 124 L202 141 L241 165 L253 165';
      arms = 'M149 79 L138 103 L166 109';
      band = <path d="M166 109 L249 165 L245 170 L165 117" />;
      break;
    case 'legExtension':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L204 129 L250 117 L261 117';
      break;
    case 'kneeLift':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L201 108 L213 146 L225 146';
      break;
    case 'march':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L196 112 L208 150 L220 150';
      arms = 'M149 79 L170 91 L190 87 M149 79 L133 101 L141 118';
      break;
    case 'toeTap':
      legs = 'M145 124 L205 130 L205 185 L220 185 M145 124 L203 130 L246 180 L257 185';
      break;
    case 'crunch':
      head = { x: 172, y: 66 };
      torso = 'M170 79 Q160 98 145 124';
      arms = 'M169 86 L177 105 L196 120';
      break;
    case 'boxing':
      arms = 'M149 79 L177 89 L226 89 M149 79 L164 100 L178 92';
      break;
    case 'pushingWaves':
      arms = 'M149 79 Q174 91 215 91 M149 79 Q172 101 211 101';
      break;
    case 'raisingEnergy':
      arms = 'M149 79 Q173 90 207 98 M149 79 Q171 100 204 108';
      break;
    case 'sitToStand':
      head = { x: 205, y: 30 };
      torso = 'M205 44 L207 100';
      legs = 'M207 100 L199 145 L198 185 L214 185 M207 100 L220 145 L222 185 L238 185';
      arms = 'M205 58 L220 80 L236 90';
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
        <path d="M88 173 L153 145 L203 123 L228 181 L243 181" />
        <path d="M108 165 L126 180 L152 180" />
      </Body>
      <Head x={75} y={174} />
    </> : <>
      <Body>
        <path d="M126 104 L181 105 M126 104 L116 147 L108 181 M181 105 L184 146 L205 181" />
        <path d="M126 104 L95 104 L63 115 M181 105 L215 94 L253 94" />
      </Body>
      <Head x={112} y={96} />
    </>}
  </>;
}

const sideMovements: Movement[] = [
  'chestPress', 'row', 'sitToStand', 'legExtension', 'kneeLift', 'crunch',
  'boxing', 'march', 'toeTap', 'supportedCalfRaise', 'pushingWaves', 'raisingEnergy',
];

export default function ExerciseIllustration({ name }: { name: string }) {
  const movement = identifyMovement(name);
  const description = descriptions[movement];
  return (
    <figure className="exercise-illustration">
      <svg viewBox="0 0 320 210" role="img" aria-label={description}>
        <path d="M35 190 H285" className="exercise-illustration__ground" />
        {movement === 'bridge' || movement === 'birdDog'
          ? <FloorScene movement={movement} />
          : sideMovements.includes(movement)
            ? <SideScene movement={movement} />
            : <FrontScene movement={movement} />}
      </svg>
      <figcaption>{description}</figcaption>
    </figure>
  );
}
