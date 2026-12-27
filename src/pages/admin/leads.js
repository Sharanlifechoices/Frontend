// Follow-up steps and labels shared by People, Retreat enquiries and Contact Us leads.
// The four steps are the same everywhere; the server stores "customer" as "booked" for retreat enquiries.
export const STEPS = ['new', 'replied', 'customer', 'closed']
export const STEP_TONE = { new: 'warn', replied: 'muted', customer: 'ok', closed: 'bad' }
export const toStep = (status) => (status === 'booked' ? 'customer' : status)
export const toEnquiryStatus = (step) => (step === 'customer' ? 'booked' : step)

export const CHANNEL = { instagram: 'Instagram', facebook: 'Facebook', google: 'Google', youtube: 'YouTube', whatsapp: 'WhatsApp', email: 'Email', ai: 'AI assistant', search: 'Search engine', direct: 'Typed in', website: 'Our website', mira: 'Mira', phone: 'Phone', other: 'Other link' }

export function whatsappLink(phone, text) {
  const digits = (phone || '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}` : null
}

export const capital = (s) => `${s[0].toUpperCase()}${s.slice(1)}`
