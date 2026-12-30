// What the sign language circle signs while Sharan Ji Baba speaks in public/tarot-video/houses-2027.mp4 (English).
// [start, end, what he says, what the hands sign], in seconds. What he says is shown in full under the video. The
// hands use whole signs only and spell nothing but his name (Sharan, 2026-12-30: spelling every letter is "long
// winded"); empty = no sign fits, so the words carry it. If the video is re-made, the times must be taken from the new one.
export const houses2027Signs = [
  [0, 3.4, 'Namaste, I am Sharan Ji Baba.', 'hello me sharan'],
  [3.5, 6.6, "Let's not mess around with 2027.", ''],
  [6.7, 10.6, "Let's make it your best year ever by following the Vedic Tarot.", 'you happy good'],
  [10.7, 15.9, 'Your 12 houses read through every sign, every planet, and your nakshatras.', 'see learn more'],
  [16, 19.8, 'Each card speaks to your own birth sky and your own numbers.', 'know you'],
  [19.9, 23.4, 'Ask your question and let the cards guide your year.', 'what you want know'],
  [23.5, 28.2, 'Shuffle and deal your cards, turn them all, then download your reading for the year.', 'you see'],
  [28.3, 30.9, 'For learning and reflection with love.', 'learn think love'],
  [31, 33.4, 'This is your Houses 2027.', ''],
]

// The words under the video on the other language pages: [start, end, what he says], timed on each language's own video
// (houses-2027.<lang>.mp4). No signing: the hands know American Sign Language only, which is not the sign language of
// Spanish, Chinese or Japanese readers.
export const houses2027Words = {
  en: houses2027Signs,
  es: [
    [0, 3, 'Namasté. Soy Sharan Ji Baba.'],
    [3, 5.4, 'No juguemos con el 2027.'],
    [5.4, 9.8, 'Hagamos que sea tu mejor año, siguiendo el Tarot Védico.'],
    [9.8, 16.4, 'Tus doce casas, leídas a través de cada signo, cada planeta y tus nakshatras.'],
    [16.4, 21.4, 'Cada carta habla de tu propio cielo de nacimiento, y de tus propios números.'],
    [21.4, 25.6, 'Así que haz tu pregunta, y deja que las cartas guíen tu año.'],
    [25.6, 33.4, 'Baraja y reparte tus cartas, dales la vuelta a todas, y luego descarga tu lectura del año.'],
    [33.4, 35.8, 'Para aprender y reflexionar, con amor.'],
    [35.8, 37.7, 'Estas son tus Casas 2027.'],
  ],
  zh: [
    [0, 2.9, '纳玛斯得。我是沙兰巴巴。'],
    [2.9, 5.8, '2027年，可别再随便应付了。'],
    [5.8, 10, '跟着吠陀塔罗，让它成为你最棒的一年。'],
    [10, 17.9, '你的十二宫，通过每一个星座、每一颗行星，还有你的星宿来解读。'],
    [17.9, 25.3, '每一张牌，都在诉说你出生时的星空，和你自己的数字。'],
    [25.3, 30, '所以，提出你的问题，让牌来指引你的一年。'],
    [30, 34.9, '洗牌并发牌，翻开所有牌，然后下载你这一年的解读。'],
    [34.9, 37, '为了学习与反思，满怀爱意。'],
    [37, 40.4, '这就是你的2027年十二宫。'],
  ],
  ja: [
    [0, 2.8, 'ナマステ。シャラン・ジ・ババです。'],
    [2.8, 10.4, '2027年を、なんとなく過ごすのはやめましょう。'],
    [10.4, 17, 'ヴェーダ・タロットに従って、最高の一年にしましょう。'],
    [17, 22, 'あなたの十二ハウスを、すべての星座、すべての惑星、そしてナクシャトラで読み解きます。'],
    [22, 26.5, 'どのカードも、あなたが生まれた時の空と、あなた自身の数字を語ります。'],
    [26.5, 31.4, 'さあ、質問をして、カードにあなたの一年を導いてもらいましょう。'],
    [31.4, 36.7, 'カードをシャッフルして配り、すべてめくったら、あなたの一年のリーディングをダウンロードしてください。'],
    [36.7, 42, '学びと内省のために、愛をこめて。これがあなたのハウス2027です。'],
  ],
}

// Real Deaf signers' films of the video, once there are any: a square, silent MP4 as long as that language's video, in
// public/tarot-video/, for example en: '/tarot-video/houses-2027.asl.mp4'. The English one replaces the drawn hands on
// the video; in the other languages the circle appears with the film (each needs its own sign language, not ASL).
export const houses2027Signers = { en: null, es: null, zh: null, ja: null }
