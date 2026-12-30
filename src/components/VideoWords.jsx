import { useEffect, useState } from 'react'
import './VideoWords.css'

// What is being said in a video, written in full under it (Sharan, 2026-12-30, for Deaf visitors). The box around the
// video keeps room for it (.has-words). cues: [start, end, words] in seconds.
export default function VideoWords({ video, cues }) {
  const [text, setText] = useState('')
  useEffect(() => {
    const film = video.current
    const show = () => setText(film.paused && film.currentTime === 0 ? '' : cues.findLast((c) => film.currentTime >= c[0])[2])
    const events = ['play', 'timeupdate', 'seeked']
    events.forEach((e) => film.addEventListener(e, show))
    return () => events.forEach((e) => film.removeEventListener(e, show))
  }, [video, cues])
  return <p className="video-words">{text}</p>
}
