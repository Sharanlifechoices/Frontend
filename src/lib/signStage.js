// Turns words into signing hands on a canvas. Loaded only when a page shows a SignCircle.
import { compileUtterance, signLookup } from '@three-ws/sign-language'
import { drawHands, poseAt, viewFor } from './signFigure'
import { createHands3d } from './signHands3d'
import { TIMING, correctSpelling } from './signLetters'

const signs = signLookup({ dominant: 'Right' })

// One line of words, ready to draw, or null when it holds nothing that can be signed (letters A-Z and digits only)
export function compileLine(words) {
  const text = words.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '')
  if (!/[a-z0-9]/i.test(text)) return null
  const { clip, segments } = compileUtterance(text, { signs, timing: TIMING, maxSeconds: 90 })
  return { clip, segments, views: segments.map((s) => viewFor(clip, s)) }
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
