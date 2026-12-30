// Draws the signing figure for SignCircle on a 2D canvas: two hands, arms, and a simple face. The face matters:
// ASL uses the brows and mouth as well as the hands. Movement comes from @three-ws/sign-language.
import { Pose, fingerTip } from '@three-ws/sign-language'

const DIGITS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']
const SKIN = '#e0a878'
const EDGE = '#4a2412'
const SHIRT = '#0b1846'

// Where the picture is centred and how many metres of the figure fit across the circle
const WIDE = { x: 0, y: 1.42, span: 0.86 }
const SPELL = { x: -0.15, y: 1.56, span: 0.6 } // closer in on the spelling hand, face still in view
export const viewFor = (spelling) => (spelling ? SPELL : WIDE)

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
  const face = {}
  for (const track of clip.tracks) {
    const value = sampleTrack(track, time)
    if (track.type === 'quaternion') pose.setLocal(track.name.replace('.quaternion', ''), value)
    else face[track.name.match(/\[(\w+)\]/)?.[1]] = value[0]
  }
  return { pose, face }
}

export function drawFigure(canvas, { pose, face }, view) {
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
  const dot = (p, rx, ry, colour) => {
    ctx.beginPath()
    ctx.ellipse(...at(p), rx * k, ry * k, 0, 0, Math.PI * 2)
    ctx.fillStyle = colour
    ctx.fill()
  }

  ctx.clearRect(0, 0, size, size)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Body
  const [ls, rs, neck, head] = ['LeftArm', 'RightArm', 'Neck', 'Head'].map((b) => pose.worldPos(b))
  line([ls, rs, [rs[0] * 0.8, 0.9, 0], [ls[0] * 0.8, 0.9, 0]], 0.1, SHIRT, true)
  outlined([[neck[0], neck[1] - 0.03, 0], [head[0], head[1] - 0.02, 0]], 0.09, SKIN)

  // Face: brows and mouth follow the sign
  const f = (name) => face[name] ?? 0
  const c = [head[0], head[1] + 0.045, 0]
  const on = (x, y) => [c[0] + x, c[1] + y, 0]
  dot(on(0, 0.022), 0.095, 0.115, '#24130b')
  dot(c, 0.084, 0.109, EDGE)
  dot(c, 0.08, 0.105, SKIN)
  dot(on(0, 0.085), 0.07, 0.035, '#24130b')
  const brow = 0.036 + f('browInnerUp') * 0.016 - f('browDownLeft') * 0.012
  for (const side of [-1, 1]) {
    dot(on(side * 0.032, 0.012), 0.0085, 0.0105 * (1 - f('eyeSquintLeft') * 0.6), '#24130b')
    line([on(side * 0.018, brow - f('browDownLeft') * 0.008), on(side * 0.048, brow + 0.002)], 0.007, '#24130b')
  }
  line([on(0, 0.005), on(0.006, -0.018), on(-0.002, -0.02)], 0.004, '#a8683c')
  const curve = 0.012 + f('mouthSmileLeft') * 0.028 - f('mouthFrownLeft') * 0.04
  ctx.beginPath()
  ctx.moveTo(...at(on(-0.027, -0.047)))
  ctx.quadraticCurveTo(...at(on(0, -0.047 - curve * 1.6)), ...at(on(0.027, -0.047)))
  ctx.lineWidth = (0.007 + f('jawOpen') * 0.05) * k
  ctx.strokeStyle = '#8c3b2e'
  ctx.stroke()

  // Arms and hands, the one nearer the viewer last
  const sides = ['Left', 'Right'].sort((a, b) => pose.worldPos(`${a}Hand`)[2] - pose.worldPos(`${b}Hand`)[2])
  for (const side of sides) {
    const wrist = pose.worldPos(`${side}Hand`)
    const elbow = pose.worldPos(`${side}ForeArm`)
    line([pose.worldPos(`${side}Arm`), elbow], 0.1, SHIRT)
    line([elbow, wrist], 0.078, '#e6b93d')
    line([elbow, wrist], 0.07, '#13286e')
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
