// Retreat and teacher-training programmes at Maharishi Yoga Peeth, Rishikesh: length, start dates and prices.
// This is the ONE place to change them; the Retreats page and the Meditation & Breathwork page both read it.
// These are enquiry-only (no online payment), so nothing here reaches Razorpay or the server catalog.
// Prices are per person: twin share first, then private room. Agreed with Siddharth ji, Dec 2026.

export const PROGRAMME_CURRENCY = 'EUR'

export const programmes = [
  {
    id: 'retreat-10-day',
    name: '10 Day Retreat',
    days: 10,
    dates: '3rd to 13th and 21st to 30th of every month',
    twin: 800,
    private: 1300,
  },
  {
    id: 'ttc200',
    name: 'TTC 200',
    days: 24,
    dates: 'Starts on the 3rd of every month',
    twin: 1300,
    private: 1500,
  },
  {
    id: 'ttc300',
    name: 'TTC 300',
    days: 28,
    dates: 'Starts on the 3rd of every month',
    twin: 1500,
    private: 1800,
  },
  {
    id: 'ttc500',
    name: 'TTC 500',
    days: 56,
    dates: 'Starts on the 3rd of every month',
    twin: 2400,
    private: 3000,
  },
]

export const programme = (id) => programmes.find((p) => p.id === id)

/** "€1,300" */
export const euros = (n) => `€${n.toLocaleString('en-GB')}`
