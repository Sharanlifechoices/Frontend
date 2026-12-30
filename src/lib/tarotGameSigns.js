// Watches the free tarot game (public/tarot-app/index.html, same origin, inside the frame on /free-tarot) and says
// what the sign language circle should sign: the field being filled in, the part of the page being read, the card just
// opened, and the whole reading once every card is turned. It only reads the page; the game itself is unchanged and
// nothing the visitor types leaves the browser. It relies on the game's ids (#client, #dob, #p-card, #p-script ...):
// check them when tools/build_vedic_tarot.py is run on a new version of the game.

import { tarotCardSigns } from '../data/tarotCardSigns'

// [what is shown in full beside the hands, whole signs for it]. Nothing is spelled except the visitor's first name.
const FIELDS = {
  client: [['Type your first name.', 'please you name']],
  dob: [['Type your date of birth: day, month, year.', 'please']],
  question: [['Type your question.', 'what you want know']],
  focus: [['Choose the area of life: love, work, money and more.', 'what you want love work']],
  btime: [['Time of birth, if you know it.', 'you know yes no']],
  bplace: [['Place of birth, if you know it.', 'you know yes no']],
  twin: [['Are you a twin? Yes or no.', 'you yes no']],
  reversals: [['Tick to allow reversed cards.', 'you want yes no']],
  dEmail: [['Type your email address.', 'please']],
  dConsent: [
    ['Tick only if you agree to share these details with SharanJi Baba,', 'you yes no'],
    ['and that My LifeChoices may email you about your tarot reading.', ''],
  ],
  clarQ: [['Type your question.', 'what you want know']],
}

const SHUFFLE = [['Good. Now press "Shuffle & deal".', 'good finish']]
const TURN = [['Tap each card to turn it, or press "Turn all cards".', 'you see']]

const clean = (s) => (s || '').replace(/[“”"★]/g, '').replace(/&/g, 'and').replace(/\s+/g, ' ').trim()
const sentences = (s) => clean(s).match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? []

// The card's meaning, sentence by sentence; the hands sign the first one (data/tarotCardSigns.js)
const signed = (card, texts) => {
  const signs = tarotCardSigns[card.replace(/ \(?reversed\)?$/, '')]?.[/reversed/.test(card) ? 'reversed' : 'up'] ?? ''
  return texts.map((text, i) => [text, i ? '' : signs])
}

// The meaning of a card inside the game's own words: "In your house of ... you have the Moon. <meaning> Here, in ..."
const meaning = (say) => {
  const rest = sentences(say).slice(1)
  const end = rest.findIndex((s) => /^(Here, in this part|For you as a person|This is the|You are now|Next comes|Your .* lives? in)/.test(s))
  return end < 0 ? rest : rest.slice(0, end)
}

function cardLines(doc) {
  const box = doc.querySelector('#p-card')
  const name = clean(box?.querySelector('h2')?.textContent)
  const say = box?.querySelector('.say')?.textContent
  if (!name || !say) return null
  const [place, , area] = clean(box.querySelector('.posbox h3')?.textContent).split(' · ')
  const title = /^House/.test(place) && area ? `${place} ${area}` : place.replace(/^Your journey\s*/, '')
  return [[title ? `${title}: ${name}.` : `${name}.`, 'see'], ...signed(name, meaning(say))]
}

// The whole reading, kept short enough to watch: the journey, the starred houses, the undercurrent and the closing
function readingLines(doc) {
  const lines = []
  for (const article of doc.querySelectorAll('#p-script article:not(.glance)')) {
    const title = article.querySelector('h3')?.textContent || ''
    const say = article.querySelector('.say')?.textContent
    if (/^Closing/.test(title)) lines.push(...sentences(say).map((s) => [s, '']))
    else if (/^Your journey|★|undercurrent/.test(title)) {
      const [place, card] = clean(title).split(' — ')
      const where = place.replace(/^Your journey · /, '').replace(' · ', ' ')
      lines.push(...signed(card, [`${where}: ${card}. ${meaning(say)[0] ?? ''}`]))
    }
  }
  if (!lines.length) return null
  const name = clean(doc.querySelector('#client')?.value)
  return [[`Hello ${name}. Your reading.`, `hello ${name}`], ...lines, ['Thank you.', 'thankyou']]
}

export function watchTarotGame(win, show) {
  const doc = win.document
  const $ = (id) => doc.getElementById(id)
  if (!$('client') || !$('p-card') || !$('status')) return () => {}
  let current = ''
  let card = ''
  let turned = false
  let readingAt = 0
  const say = (id, lines) => {
    if (!lines || id === current) return
    current = id
    show({ id, lines })
  }
  const field = (id) => say(`field-${id}`, FIELDS[id])
  const reading = () => say('reading', readingLines(doc))
  const step = () => {
    if (!clean($('client').value)) field('client')
    else if (!/^\d{2}\/\d{2}\/\d{4}$/.test($('dob').value.trim())) field('dob')
    else if (!clean($('question').value)) field('question')
    else say('shuffle', SHUFFLE)
  }

  const onFocus = (e) => { if (FIELDS[e.target.id]) field(e.target.id) }
  const onClick = (e) => { if (turned && e.target.closest?.('#t-story, #storyBtn')) { current = ''; reading() } }

  // Scrolling: the part of the game that crosses the middle of the screen
  const parts = {
    setup: step,
    sky: () => say('sky', [['Your birth sky: tap a sign or planet to learn about it.', 'you see learn more']]),
    actions: step,
    cards: () => {
      if (card) return // keep signing the card or reading that is open
      if ($('revealBtn').disabled) step()
      else say('turn', TURN)
    },
  }
  const spots = [['.setup', 'setup'], ['#todaySky', 'sky'], ['.actions', 'actions'], ['.table', 'cards'], ['.tabs', 'cards']]
  const seen = new win.IntersectionObserver((entries) => {
    const entry = entries.findLast((e) => e.isIntersecting)
    if (entry) parts[spots.find(([css]) => entry.target.matches(css))[1]]()
  }, { root: doc, rootMargin: '-45% 0px -45% 0px' })
  spots.forEach(([css]) => { const el = doc.querySelector(css); if (el) seen.observe(el) })

  // What the game says: details missing, cards dealt, all cards turned
  const onStatus = new win.MutationObserver(() => {
    const text = $('status').textContent
    if (/enter your name/.test(text)) { current = ''; field('client') }
    else if (/enter the date of birth/.test(text)) { current = ''; field('dob') }
    else if (/^Shuffling the deck/.test(text)) { card = ''; turned = false }
    else if (/^Your journey is turned/.test(text)) say('turn', TURN)
    else if (/^All twelve houses/.test(text)) {
      turned = true
      card = 'reading'
      readingAt = Date.now()
      setTimeout(reading, 400) // the game writes the reading just after this message
    }
  })
  onStatus.observe($('status'), { childList: true, characterData: true, subtree: true })

  // A card opened by hand. "Turn all cards" opens them one after another, so wait until it settles, and let the
  // whole reading start without the card the game opens by itself at that moment.
  let timer
  const onCard = new win.MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const lines = cardLines(doc)
      const id = lines ? `card-${lines[0][0]}-${lines[1][0]}` : ''
      if (id === card || Date.now() - readingAt < 1500) return
      card = id
      if (id) say(id, lines)
      else step()
    }, 500)
  })
  onCard.observe($('p-card'), { childList: true })

  doc.addEventListener('focusin', onFocus)
  doc.addEventListener('click', onClick)
  field('client')
  return () => { clearTimeout(timer); seen.disconnect(); onStatus.disconnect(); onCard.disconnect() }
}
