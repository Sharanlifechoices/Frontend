import { useEffect, useState } from 'react'
import { api } from './api'

const OFF = { url: '', reminders: false }
let asked = null

const ask = () => {
  asked ??= api.get('/mira/whatsapp', { auth: false }).catch(() => {
    asked = null
    return OFF
  })
  return asked
}

/** What Mira offers on WhatsApp right now: `url` ('' while she is switched off) and whether `reminders` are on. */
export function useMira() {
  const [mira, setMira] = useState(OFF)
  useEffect(() => {
    let live = true
    ask().then((r) => live && setMira({ ...OFF, ...r }))
    return () => { live = false }
  }, [])
  return mira
}
