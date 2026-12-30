// Turns words into signing hands on a canvas. Loaded only when a page shows a SignCircle.
import { compileUtterance, signLookup } from '@three-ws/sign-language'
import { drawHands, poseAt, viewFor } from './signFigure'
import { createHands3d } from './signHands3d'
import { TIMING, correctSpelling } from './signLetters'

const signs = signLookup({ dominant: 'Right' })

// One line of words, ready to draw, or null when it holds nothing to sign (letters A-Z and digits only). Words without a sign
// are spelled letter by letter, so callers pass whole signs only (SIGNABLE_WORDS), plus a name
export function compileLine(words) {
  const text = words.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '')
  if (!/[a-z0-9]/i.test(text)) return null
  const { clip, segments } = compileUtterance(text, { signs, timing: TIMING, maxSeconds: 90 })
  // The clip ends by dropping the hands out of sight; they stay up instead, so the circle is never empty
  const height = (time) => { const pose = poseAt(clip, time); return Math.max(...['LeftHand', 'RightHand'].map((h) => pose.worldPos(h)[1])) }
  let holdAt = segments.at(-1).end
  while (holdAt - 0.05 > segments.at(-1).start && height(holdAt - 0.05) - height(holdAt) > 0.008) holdAt -= 0.05
  return { clip, segments, holdAt, views: segments.map((s) => viewFor(clip, s)) }
}

// Draws `line` at `time` seconds, easing the camera from word to word. Returns the word and letter shown.
export async function createPainter(canvas) {
  // Realistic 3D hands (Sharan, 2026-12-30: "better graficx on those hands"); the flat drawing if they cannot load
  const hands = await createHands3d(canvas).catch(() => null)
  const paint = hands?.draw ?? ((pose, view) => drawHands(canvas, pose, view))
  let view
  const draw = (line, time, step) => {
    const { clip, segments, views } = line
    const n = Math.max(0, segments.findLastIndex((s) => time >= s.start))
    const target = views[n] ?? view ?? views.find(Boolean)
    const ease = view && step ? Math.min(1, step * 10) : 1
    view = Object.fromEntries(Object.entries(target).map(([k, v]) => [k, view ? view[k] + (v - view[k]) * ease : v]))
    paint(correctSpelling(poseAt(clip, time), segments[n], time), view)
    const { word, signed, letters } = segments[n]
    return { word, signed, letter: letters ? letters.findLastIndex((l) => time >= l.start) : -1 }
  }
  return { draw, dispose: () => hands?.dispose() }
}
