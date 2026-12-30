// Watches the free tarot game (public/tarot-app/index.html, same origin, inside the frame on /free-tarot) and says
// what the sign language circle should sign: the field being filled in, the part of the page being read, the card just
// opened, and the whole reading once every card is turned. It only reads the page and puts a glowing ring around the place
// to tap; the game itself is unchanged and
// nothing the visitor types leaves the browser. It relies on the game's ids (#client, #dob, #p-card, #p-script ...):
// check them when tools/build_vedic_tarot.py is run on a new version of the game.

import { tarotCardSigns } from '../data/tarotCardSigns'

// Seven steps from the first name to the reading in their hands (Sharan, 2026-12-30: "i want circle hands explaining
// and guiding them thru the whole process properly"). Each line is [what is shown in full beside the hands, whole
// signs for it, { step, to }]; `to` is the place that glows. Nothing is spelled except the visitor's first name.
const at = (n, to) => ({ step: `Step ${n} of 7`, to })
const FIELDS = {
  client: [['Type your first name.', 'please you name', at(1, '#client')]],
  dob: [['Type your date of birth: day, month, year.', 'please', at(2, '#dob')]],
  question: [['Type your question.', 'what you want know', at(3, '#question')]],
  focus: [['Choose the area of life: love, work, money and more.', 'what you want love work', { to: '#focus' }]],
  btime: [['Time of birth, if you know it. You can leave it empty.', 'you know yes no', { to: '#btime' }]],
  bplace: [['Place of birth, if you know it. You can leave it empty.', 'you know yes no', { to: '#bplace' }]],
  twin: [['Are you a twin? Yes or no.', 'you yes no', { to: '#twin' }]],
  reversals: [['Do you want reversed cards? If you are not sure, leave it empty.', 'you want yes no', { to: '#reversals' }]],
  dEmail: [['Type your email address.', 'please', at(7, '#dEmail')]],
  dConsent: [
    ['Tick the box only if you agree to share your details, and that we may email you about your tarot reading.', 'you yes no', at(7, '#dConsent')],
    ['With or without the tick, press "Create PDF".', 'good finish', at(7, '#detailsForm .primary')],
  ],
  clarQ: [['Type your question.', 'what you want know', { to: '#clarQ' }]],
}
// The same steps after a job well done
const NEXT = {
  ...FIELDS,
  client: [['Welcome. I will guide you. First, type your first name.', 'welcome please you name', at(1, '#client')]],
  dob: [['Good. Now type your date of birth: day, month, year.', 'good', at(2, '#dob')]],
  question: [['Good. Now type your question.', 'good what you want know', at(3, '#question')]],
}
const SHUFFLE = [['Good. Now press "Shuffle & deal".', 'good finish', at(4, '#shuffleBtn')]]
const DEALING = [['Watch. Your cards are being shuffled and dealt.', 'watch', { step: 'Step 4 of 7' }]]
const TURN = [['Press "Turn all cards", or tap the cards one by one.', 'you see', at(5, '#revealBtn')]]
const TURN_MORE = ['Tap one more card, or press "Turn all cards".', 'more', at(5, '#revealBtn')]
const KEEP = ['Keep your reading: press "Download my reading (PDF)".', 'good finish', at(7, '#pdfBtn')]
const CREATE = [['Good. Now press "Create PDF".', 'good finish', at(7, '#detailsForm .primary')]]
const SAVED = [
  ['Done. Your reading is saved.', 'finish good'],
  ['Want to know more? Open "The story".', 'want know more', { to: '#t-story' }],
  ['Thank you. See you again.', 'thankyou see you again'],
]
const POINT = `.sc-point { outline: 4px solid #ffd95a !important; outline-offset: 4px; box-shadow: 0 0 0 10px rgba(255,217,90,.35) !important; }`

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
  return [[title ? `${title}: ${name}.` : `${name}.`, 'see'], ...signed(name, meaning(say))].map(([text, signs]) => [text, signs, { step: 'Your card' }])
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
  const step = { step: 'Step 6 of 7: your reading' }
  return [...[[`Hello ${name}. This is your reading.`, `hello ${name}`], ...lines].map(([text, signs]) => [text, signs, step]), KEEP]
}

export function watchTarotGame(win, show) {
  const doc = win.document
  const $ = (id) => doc.getElementById(id)
  if (!$('client') || !$('p-card') || !$('status')) return () => {}
  const style = doc.createElement('style')
  style.textContent = POINT
  doc.head.append(style)
  let current = ''
  let card = ''
  let turned = false
  let dealing = false
  let readingAt = 0
  const say = (id, lines) => {
    if (!lines || id === current) return
    current = id
    show({ id, lines, doc })
  }
  const goodDate = () => {
    const [d, m, y] = $('dob').value.trim().split('/').map(Number)
    const date = new Date(y, m - 1, d)
    return /^\d{2}\/\d{2}\/\d{4}$/.test($('dob').value.trim()) && date.getDate() === d && date.getMonth() === m - 1
      && y >= 1900 && date <= new Date()
  }
  // What is still to do, in order
  const next = () => {
    if (dealing) return ['dealing', DEALING]
    if (turned) return ['keep', [KEEP]]
    if (!$('revealBtn').disabled) return ['turn', TURN]
    if (!clean($('client').value)) return ['next-client', NEXT.client]
    if (!goodDate()) return ['next-dob', NEXT.dob]
    if (!clean($('question').value)) return ['next-question', NEXT.question]
    return ['shuffle', SHUFFLE]
  }
  const step = () => say(...next())
  const field = (id) => {
    const [todo, lines] = next()
    if (todo === `next-${id}`) say(todo, lines)
    else say(`field-${id}`, FIELDS[id])
  }
  const reading = () => say('reading', readingLines(doc))

  const onFocus = (e) => { if (FIELDS[e.target.id]) field(e.target.id) }
  // On to the next step when a box is filled in: at once for a full date or a choice, after a pause while typing
  let typing
  const onInput = (e) => {
    clearTimeout(typing)
    const { id, value } = e.target
    if (id === 'dob' && value.trim().length === 10) {
      if (goodDate()) step()
      else say(`wrong-${value}`, [['Please check the date: day, month, year. For example 15/04/1985.', 'please again', at(2, '#dob')]])
    } else if (id === 'client' || id === 'question') typing = setTimeout(() => { if (clean(value)) step() }, 2000)
  }
  const onChange = (e) => {
    const { id } = e.target
    if (id === 'dEmail' && /^\S+@\S+\.\S+$/.test(e.target.value.trim())) say($('dConsent').checked ? 'create' : 'field-dConsent', $('dConsent').checked ? CREATE : FIELDS.dConsent)
    else if (id === 'dConsent') say(e.target.checked ? 'create' : 'field-dConsent', e.target.checked ? CREATE : FIELDS.dConsent)
    else if (['client', 'question', 'focus', 'btime', 'bplace', 'twin'].includes(id) && !turned && clean(e.target.value)) step()
  }
  const onClick = (e) => {
    if (turned && e.target.closest?.('#t-story, #storyBtn')) { current = ''; reading() }
    if (e.target.id === 'dCancel') { current = ''; step() }
  }

  // Scrolling: the part of the game that crosses the middle of the screen
  const parts = {
    setup: step,
    sky: () => { if (!turned && !dealing) say('sky', [['Your birth sky. Tap a sign or planet to learn about it.', 'see learn'], ...next()[1]]) },
    actions: step,
    cards: () => { if (!card) step() }, // keep signing the card or reading that is open
  }
  const spots = [['.setup', 'setup'], ['#todaySky', 'sky'], ['.actions', 'actions'], ['.table', 'cards'], ['.tabs', 'cards']]
  const seen = new win.IntersectionObserver((entries) => {
    const entry = entries.findLast((e) => e.isIntersecting)
    // While the reading is being signed, or the PDF form is open, scrolling does not break it off
    if (entry && current !== 'reading' && $('detailsDlg').hidden) parts[spots.find(([css]) => entry.target.matches(css))[1]]()
  }, { root: doc, rootMargin: '-45% 0px -45% 0px' })
  spots.forEach(([css]) => { const el = doc.querySelector(css); if (el) seen.observe(el) })

  // What the game says: details missing, cards dealt, all cards turned, reading saved
  const onStatus = new win.MutationObserver(() => {
    const text = $('status').textContent
    if (/enter your name/.test(text)) { current = ''; field('client') }
    else if (/enter the date of birth/.test(text)) { current = ''; field('dob') }
    else if (/^Shuffling the deck/.test(text)) { card = ''; turned = false; dealing = true; step() }
    else if (/^Your journey is turned/.test(text)) { dealing = false; step() }
    else if (/^All twelve houses/.test(text)) {
      dealing = false
      turned = true
      card = 'reading'
      readingAt = Date.now()
      setTimeout(reading, 400) // the game writes the reading just after this message
    } else if (/^Your reading has been saved/.test(text)) say('saved', SAVED)
    else if (/^Download cancelled/.test(text)) { current = ''; step() }
    else if (/couldn.t load|could not|couldn.t be/.test(text)) say('sorry', [['Sorry, the PDF did not work. Please try again.', 'sorry please again', at(7, '#pdfBtn')]])
    else if (/^(Welcome\. )?Enter your name/.test(text)) { card = ''; turned = dealing = false; current = ''; step() } // New reading
  })
  onStatus.observe($('status'), { childList: true, characterData: true, subtree: true })

  // A card opened by hand. "Turn all cards" opens them one after another, so wait until it settles, and let the
  // whole reading start without the card the game opens by itself at that moment.
  let timer
  const onCard = new win.MutationObserver(() => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      const lines = cardLines(doc)
      const id = lines ? `card-${lines[0][0]}` : ''
      if (dealing || id === card || Date.now() - readingAt < 1500) return
      card = id
      if (id) say(id, [...lines, turned ? KEEP : TURN_MORE])
      else step()
    }, 500)
  })
  onCard.observe($('p-card'), { childList: true })

  const events = { focusin: onFocus, input: onInput, change: onChange, click: onClick }
  Object.entries(events).forEach(([e, f]) => doc.addEventListener(e, f))
  step()
  return () => {
    clearTimeout(timer)
    clearTimeout(typing)
    seen.disconnect()
    onStatus.disconnect()
    onCard.disconnect()
    Object.entries(events).forEach(([e, f]) => doc.removeEventListener(e, f))
  }
}
