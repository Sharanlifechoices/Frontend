import { handshapeLocals } from '@three-ws/sign-language'

export const TIMING = { holdSeconds: 0.2, transitionSeconds: 0.12, leadSeconds: 0.1, tailSeconds: 0.15 }

const DIGITS = ['Index', 'Middle', 'Ring', 'Pinky']
const unit = ([x, y, z]) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l] }
const turn = ([x, y, z], deg) => { const a = (deg * Math.PI) / 360; const s = Math.sin(a); return [x * s, y * s, z * s, Math.cos(a)] }
const times = ([ax, ay, az, aw], [bx, by, bz, bw]) => [
  aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx,
  aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz,
]

// The package's own hinges, read back from shapes that turn about one of them only (right hand)
const fist = handshapeLocals('S', 'Right')
const CURL = unit(fist.RightHandIndex1)
const THUMB_CURL = unit(fist.RightHandThumb2)
const ACROSS = unit(handshapeLocals('L', 'Right').RightHandThumb1.map((v) => -v))

// fingers: degrees at the three joints; thumb: [across the palm, joint 1, joint 2, joint 3]
function shape({ fingers, thumb }) {
  const locals = {}
  DIGITS.forEach((d, i) => fingers[i].forEach((deg, j) => { locals[`RightHand${d}${j + 1}`] = turn(CURL, deg) }))
  const [across, ...bends] = thumb
  bends.forEach((deg, j) => { locals[`RightHandThumb${j + 1}`] = j ? turn(THUMB_CURL, deg) : times(turn(ACROSS, across), turn(THUMB_CURL, deg)) })
  return locals
}

// Letters the package draws wrongly or too much alike seen from the front (its thumb goes behind the fist in A, and
// E, M, N and S share one thumb), set by eye against the ASL manual alphabet. In ASL one finger out of place is
// another letter, so have a Deaf signer check these too. yaw: turns the hand so that the curve of C and O is seen.
// aim: where the fingers and the palm point; G and H lie sideways, where the package points them at the reader.
const FIST = [85, 100, 65]
const all = (f) => [f, f, f, f]
const DRAPED = [70, 75, 45]
const CURVED_O = { fingers: all([58, 68, 42]), thumb: [14, 50, 18, 8], yaw: 55 }
const SIDEWAYS = [[1, 0.12, 0.15], [0, 0, -1]] // fingers across the body, palm to the signer
const SHAPES = {
  A: { fingers: all(FIST), thumb: [-15, 40, 0, 0] },
  C: { fingers: all([25, 45, 35]), thumb: [-10, 65, 10, 5], yaw: 55 },
  E: { fingers: all([55, 105, 70]), thumb: [45, 40, 45, 30] },
  G: { aim: SIDEWAYS },
  H: { aim: SIDEWAYS },
  M: { fingers: [DRAPED, DRAPED, DRAPED, FIST], thumb: [50, 30, 10, 10] },
  N: { fingers: [DRAPED, DRAPED, FIST, FIST], thumb: [35, 30, 10, 10] },
  O: CURVED_O,
  0: CURVED_O,
  S: { fingers: all(FIST), thumb: [20, 65, 20, 20] },
  T: { fingers: [[75, 90, 60], FIST, FIST, FIST], thumb: [15, 30, 0, 0] },
  X: { fingers: [[15, 95, 80], FIST, FIST, FIST], thumb: [20, 65, 20, 20] },
}
const ready = new Map()
function letterShape(letter) {
  if (!ready.has(letter)) {
    const mine = SHAPES[letter]
    ready.set(letter, { locals: mine?.fingers ? shape(mine) : handshapeLocals(letter, 'Right'), yaw: mine?.yaw ?? 0, aim: mine?.aim })
  }
  return ready.get(letter)
}

const mix = (a, b, u) => {
  const flip = a.reduce((sum, v, i) => sum + v * b[i], 0) < 0 ? -1 : 1
  return a.map((v, i) => v + (b[i] * flip - v) * u) // Pose normalises it
}

// Puts the corrected letters on the spelling (right) hand, moving from letter to letter
export function correctSpelling(pose, segment, time) {
  const letters = segment.letters
  if (!letters?.length) return pose
  // Each letter begins with the move into it; after the last one the hand goes back to the package's own pose
  const done = time >= letters.at(-1).end
  const i = letters.findLastIndex((l) => time >= l.start)
  if (i < 0) return pose
  const from = done ? letters.at(-1) : letters[i - 1]
  const to = done ? null : letters[i]
  const begin = done ? from.end : to.start
  const finish = done ? segment.end : to.start + TIMING.transitionSeconds
  const t = Math.min(1, Math.max(0, (time - begin) / Math.max(0.001, finish - begin)))
  const u = t * t * (3 - 2 * t)
  const [a, b] = [from, to].map((l) => (l ? letterShape(l.letter) : null))
  for (const bone of Object.keys((a ?? b).locals)) {
    const now = pose.getLocal(bone)
    pose.setLocal(bone, mix(a?.locals[bone] ?? now, b?.locals[bone] ?? now, u))
  }
  for (const [letter, weight] of [[a, 1 - u], [b, u]]) {
    if (!letter?.aim || !weight) continue
    const now = pose.worldQuat('RightHand')
    const aimed = pose.clone().aim('RightHand', ...letter.aim).worldQuat('RightHand')
    pose.setWorldQuat('RightHand', mix(now, aimed, weight))
  }
  const yaw = (a?.yaw ?? 0) * (1 - u) + (b?.yaw ?? 0) * u
  if (yaw) pose.setWorldQuat('RightHand', times(turn([0, 1, 0], yaw), pose.worldQuat('RightHand')))
  return pose
}
