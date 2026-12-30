// What the sign language circle signs as the visitor scrolls the English /tarot page: section id -> [shown, signed, { step, to }]
// (step and to: see SignCircle.jsx). `start` follows the video.
// Short, in the page's own words, shown in full beside the hands. Whole signs only; the one word spelled is Sharan's name. The video has its own words in houses2027Signs.js.
const START = ['Ready? Press "Start my free reading".', 'welcome you', { step: 'Start here', to: '.tp-big' }]

export const tarotPageSigns = {
  start: [START],
  free: [
    ['Hello. Welcome.', 'hello welcome'],
    ['Free Vedic Tarot with your birth chart.', 'you see learn'],
    ['You need only your first name and date of birth.', 'please you name'],
    START,
  ],
  how: [
    ['1. Your details: name, date of birth and your question.', '1 you name'],
    ['2. Your birth sky.', '2 you see'],
    ['3. Deal your twelve cards.', '3'],
    ['4. Keep your reading as a PDF.', '4 finish'],
    START,
  ],
  course: [
    ['Loved your reading? Learn to read the cards yourself.', 'love learn more'],
    ['Three tarot books.', 'three'],
  ],
  more: [
    ['Personal reading, one to one with Sharan Ji Baba.', 'meet sharan'],
    ['Ask on WhatsApp.', 'help you'],
  ],
  honest: [
    ['Tarot here is for learning and reflection, not fixed fate.', 'learn think'],
    ['It does not replace medical, legal or financial advice.', 'no'],
    START,
  ],
  faq: [
    ['Questions? Tap one to read the answer.', 'what you want know'],
    START,
  ],
}
