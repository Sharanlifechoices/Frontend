// Opens Mira's ElevenLabs chat window (the widget listens for this event on document).
// Returns false when the widget has not loaded (blocked, offline), so callers can fall back.
export function openMira() {
  if (typeof window === 'undefined' || !window.customElements?.get('elevenlabs-convai')) return false
  document.dispatchEvent(new CustomEvent('elevenlabs-agent:expand', { detail: { action: 'expand' } }))
  return true
}
