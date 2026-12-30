/** A typed number as +<country code><number>, or '' if the country is unknown. Same rule as the server (mira/access.py e164): 8 digits alone are Singapore. */
export function fullWhatsApp(typed) {
  const text = String(typed || '').trim()
  let digits = text.replace(/\D/g, '')
  if (digits.length === 8 && !text.startsWith('+')) return `+65${digits}`
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (!text.startsWith('+')) return ''
  return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : ''
}
