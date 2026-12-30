// Poses, frames and (as a fallback) draws the two signing hands for SignCircle, hands only (Sharan, 2026-12-30: "i dont need the face
// just the hands to save space"). Movement comes from @three-ws/sign-language. ASL also uses the brows and mouth
// (the clip's face tracks), which are not drawn.
import { Pose, fingerTip } from '@three-ws/sign-language'

const DIGITS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']
const SKIN = '#e0a878'
const EDGE = '#4a2412'
const SLEEVE = '#ece6da'
const SIDES = ['Left', 'Right']
export const RAISED = 1.2 // metres: a hand below this is resting, not signing

function sampleTrack(track, time) {
  const { times, values } = track
  const n = values.length / times.length
  let hi = times.findIndex((x) => x > time)
  if (hi < 0) hi = times.length - 1
  const lo = Math.max(0, hi - 1)
  const gap = times[hi] - times[lo]
  const u = gap > 0 ? Math.min(1, Math.max(0, (time - times[lo]) / gap)) : 1
  const a = values.slice(lo * n, lo * n + n)
  const b = values.slice(hi * n, hi * n + n)
  // the short way round for rotations
  const flip = n === 4 && a.reduce((sum, v, i) => sum + v * b[i], 0) < 0 ? -1 : 1
  return a.map((v, i) => v + (b[i] * flip - v) * u)
}

export function poseAt(clip, time) {
  const pose = new Pose()
  for (const track of clip.tracks) {
    if (track.type === 'quaternion') pose.setLocal(track.name.replace('.quaternion', ''), sampleTrack(track, time))
  }
  return pose
}

// The box around the raised hands, or null when both are resting
function handBox(pose) {
  const points = SIDES.filter((side) => pose.worldPos(`${side}Hand`)[1] >= RAISED)
    .flatMap((side) => [pose.worldPos(`${side}Hand`), ...DIGITS.map((d) => fingerTip(pose, side, d))])
  if (!points.length) return null
  const [xs, ys] = [0, 1].map((axis) => points.map((p) => p[axis]))
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }
}

// One steady frame per word: centred on the word's whole movement, but only as wide as the hands need plus some
// room to move, so they stay big enough to read. drawHands slides along when a movement is wider than that.
export function viewFor(clip, { start, end }) {
  const boxes = Array.from({ length: 13 }, (_, i) => handBox(poseAt(clip, start + ((end - start) * i) / 12))).filter(Boolean)
  if (!boxes.length) return null
  const size = Math.max(...boxes.map((b) => Math.hypot(b.x1 - b.x0, b.y1 - b.y0)))
  const mid = (lo, hi) => (Math.min(...boxes.map((b) => b[lo])) + Math.max(...boxes.map((b) => b[hi]))) / 2
  return { x: mid('x0', 'x1'), y: mid('y0', 'y1'), span: Math.max(0.27, size + 0.15) }
}

// Slides the frame along when a hand would leave it
export function followHands(pose, wanted) {
  const view = { ...wanted }
  const box = handBox(pose)
  if (box) {
    const room = view.span * 0.36
    view.x = Math.min(Math.max(view.x, box.x1 - room), box.x0 + room)
    view.y = Math.min(Math.max(view.y, box.y1 - room), box.y0 + room)
  }
  return view
}

// The simple flat drawing, for browsers without WebGL (signHands3d.js draws the realistic hands)
export function drawHands(canvas, pose, wanted) {
  const view = followHands(pose, wanted)
  const ctx = canvas.getContext('2d')
  const size = canvas.width
  const k = size / view.span // pixels per metre
  const at = (p) => [size / 2 + (p[0] - view.x) * k, size / 2 - (p[1] - view.y) * k]
  const line = (points, metres, colour, close = false) => {
    ctx.beginPath()
    points.forEach((p, i) => (i ? ctx.lineTo(...at(p)) : ctx.moveTo(...at(p))))
    if (close) { ctx.closePath(); ctx.fillStyle = colour; ctx.fill() }
    ctx.lineWidth = metres * k
    ctx.strokeStyle = colour
    ctx.stroke()
  }
  const outlined = (points, metres, colour, close) => {
    line(points, metres + 0.007, EDGE, close)
    line(points, metres, colour, close)
  }

  ctx.clearRect(0, 0, size, size)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // The hand nearer the viewer last
  const sides = [...SIDES].sort((a, b) => pose.worldPos(`${a}Hand`)[2] - pose.worldPos(`${b}Hand`)[2])
  for (const side of sides) {
    const wrist = pose.worldPos(`${side}Hand`)
    const elbow = pose.worldPos(`${side}ForeArm`)
    if (wrist[1] < RAISED) continue
    const cuff = wrist.map((v, i) => v + (elbow[i] - v) * 0.3)
    outlined([wrist, cuff], 0.045, SKIN)
    line([cuff, elbow], 0.078, '#e6b93d')
    line([cuff, elbow], 0.07, SLEEVE)
    const knuckles = DIGITS.slice(1).map((d) => pose.worldPos(`${side}Hand${d}1`))
    const palm = [wrist, ...knuckles]
    const parts = DIGITS.map((d) => {
      const pts = [1, 2, 3].map((j) => pose.worldPos(`${side}Hand${d}${j}`)).concat([fingerTip(pose, side, d)])
      return { z: (pts[1][2] + pts[2][2] + pts[3][2]) / 3, draw: () => outlined(pts, d === 'Thumb' ? 0.021 : 0.0165, SKIN) }
    })
    parts.push({ z: palm.reduce((sum, p) => sum + p[2], 0) / palm.length, draw: () => outlined(palm, 0.024, SKIN, true) })
    parts.sort((a, b) => a.z - b.z).forEach((p) => p.draw())
  }
}
