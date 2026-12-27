"""Chinese, Japanese and Spanish words for the Tarot with Baba Ji game (Sharan, 2026-12-27: "4 languages pls").

Used by tools/build_tarot.py, which writes public/tarot-app/index.<lang>.html next to the English index.html.
Stage 1 (27 Dec 2026): the game's own screens, buttons, forms and messages, and Baba Ji's welcome clips in the
visitor's language. The reading itself (card meanings, positions, the story, the stars panel) and the PDF are
still English; their sentences are added to READING below as they are translated, and the build picks them up.

PAGE: visible text and attributes in the page's markup, matched as whole text (">text<" or attr="text").
CODE: text inside the game's scripts, matched as a whole JavaScript string by tools/numbersayso_strings.cjs.
Only display text goes in CODE: never a word the code compares or looks up (card names, 'Major', planet keys).
Each value is (Chinese, Japanese, Spanish).
"""

PAGE = {
    "Your reading with Baba Ji": ("与 Baba Ji 一起解读", "Baba Ji とのリーディング", "Tu lectura con Baba Ji"),
    "✦ Your personal number frequency in each card ✦": ("✦ 每张牌里都有您个人的数字频率 ✦", "✦ 一枚一枚のカードに、あなたの数字の周波数 ✦", "✦ Tu frecuencia numérica personal en cada carta ✦"),
    "Give Baba Ji your date of birth, and your birth time and place if you know them. He reads your numbers, your birth card and the planets for today. Then hold your question, shuffle, pick ten cards with your own hand and turn them one by one.": (
        "告诉 Baba Ji 您的出生日期，如果知道，也告诉他出生时间和地点。他会解读您的数字、您的生日牌和今天的行星。然后心中想着您的问题，洗牌，亲手选出十张牌，再一张一张翻开。",
        "Baba Ji に生年月日を、わかれば出生時刻と出生地も教えてください。あなたの数字、誕生カード、今日の惑星を読み解きます。それから質問を心に抱き、シャッフルして、ご自身の手で10枚のカードを選び、1枚ずつめくってください。",
        "Dale a Baba Ji tu fecha de nacimiento, y tu hora y lugar de nacimiento si los sabes. Él lee tus números, tu carta de nacimiento y los planetas de hoy. Luego ten presente tu pregunta, baraja, elige diez cartas con tu propia mano y dales la vuelta una a una."),
    "Your first name": ("您的名字", "お名前（名）", "Tu nombre"),
    "Date of birth": ("出生日期", "生年月日", "Fecha de nacimiento"),
    "Birth time": ("出生时间", "出生時刻", "Hora de nacimiento"),
    "if known": ("如果知道", "わかれば", "si la sabes"),
    "Birth place": ("出生地点", "出生地", "Lugar de nacimiento"),
    "Are you a twin?": ("您是双胞胎吗？", "双子ですか？", "¿Eres gemelo o gemela?"),
    "optional": ("可选", "任意", "opcional"),
    "Choose": ("请选择", "選択してください", "Elige"),
    "No": ("不是", "いいえ", "No"),
    "Yes": ("是", "はい", "Sí"),
    "Your question": ("您的问题", "あなたの質問", "Tu pregunta"),
    "Area of life": ("生活领域", "人生の分野", "Área de la vida"),
    "General": ("综合", "総合", "General"),
    "Love": ("爱情", "恋愛", "Amor"),
    "Work &amp; purpose": ("工作与使命", "仕事と目的", "Trabajo y propósito"),
    "Money": ("金钱", "お金", "Dinero"),
    "Body &amp; wellbeing": ("身体与健康", "体と健康", "Cuerpo y bienestar"),
    "Spirit": ("灵性", "スピリット", "Espíritu"),
    "Self &amp; growth": ("自我与成长", "自分と成長", "Uno mismo y crecimiento"),
    "Allow reversed cards": ("允许逆位牌", "逆位置のカードを含める", "Permitir cartas invertidas"),
    "Twins share a birth date, but the time of birth sets each twin apart, and twins often show opposite sides of the same numbers. Add your birth time if you know it - Baba Ji looks at both charts and does his best for you.": (
        "双胞胎的出生日期相同，但出生时间让每个人各不相同，双胞胎也常常呈现同一组数字的两个相反面。如果知道出生时间，请填写 - Baba Ji 会参看两张命盘，尽力为您解读。",
        "双子は誕生日が同じでも、生まれた時刻がそれぞれを分け、同じ数字の正反対の面を見せることがよくあります。出生時刻がわかれば入力してください - Baba Ji が両方のチャートを見て、できる限り読み解きます。",
        "Los gemelos comparten fecha de nacimiento, pero la hora de nacimiento distingue a cada uno, y a menudo muestran lados opuestos de los mismos números. Añade tu hora de nacimiento si la sabes - Baba Ji mira las dos cartas y hace lo mejor que puede por ti."),
    "▶ Baba Ji's welcome": ("▶ Baba Ji 的欢迎", "▶ Baba Ji の歓迎", "▶ La bienvenida de Baba Ji"),
    "Skip": ("跳过", "スキップ", "Saltar"),
    "Your stars today": ("您今天的星象", "今日のあなたの星", "Tus estrellas hoy"),
    "Enter your date of birth above. Baba Ji reads your number, your birth card in both decks, your birth sky and your star for today.": (
        "请在上方输入您的出生日期。Baba Ji 会解读您的数字、两副牌中的生日牌、您出生时的星空和您今天的星宿。",
        "上に生年月日を入力してください。Baba Ji があなたの数字、2つのデッキでの誕生カード、生まれた日の空、そして今日のあなたの星を読み解きます。",
        "Escribe arriba tu fecha de nacimiento. Baba Ji lee tu número, tu carta de nacimiento en las dos barajas, tu cielo natal y tu estrella de hoy."),
    "Shuffle the deck": ("洗牌", "シャッフルする", "Barajar"),
    "Turn all cards": ("翻开所有牌", "すべてのカードをめくる", "Dar la vuelta a todas"),
    "Download my reading (PDF)": ("下载我的解读（PDF）", "リーディングをダウンロード（PDF）", "Descargar mi lectura (PDF)"),
    "New reading": ("重新解读", "新しいリーディング", "Nueva lectura"),
    "Enter your name and date of birth, hold your question, then shuffle the deck.": (
        "输入您的名字和出生日期，心中想着您的问题，然后洗牌。",
        "お名前と生年月日を入力し、質問を心に抱いて、シャッフルしてください。",
        "Escribe tu nombre y tu fecha de nacimiento, ten presente tu pregunta y baraja."),
    "Email for the report": ("接收解读报告的电子邮件", "レポート送付用のメールアドレス", "Correo para el informe"),
    "Email address": ("电子邮件地址", "メールアドレス", "Correo electrónico"),
    "I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me by email about my tarot reading.": (
        "我同意与 SharanJi Baba 分享这些资料，并同意 My LifeChoices 就我的塔罗解读通过电子邮件联系我。",
        "これらの情報を SharanJi Baba と共有すること、また My LifeChoices が私のタロット・リーディングについてメールで連絡することに同意します。",
        "Acepto compartir estos datos con SharanJi Baba y que My LifeChoices me contacte por correo sobre mi lectura de tarot."),
    "Create PDF": ("生成 PDF", "PDF を作成", "Crear PDF"),
    "Cancel": ("取消", "キャンセル", "Cancelar"),
    "Hold your question in your heart and pick ten cards": ("心中想着您的问题，选出十张牌", "質問を心に抱いて、10枚のカードを選んでください", "Ten presente tu pregunta y elige diez cartas"),
    "Let Baba Ji deal for me": ("让 Baba Ji 替我发牌", "Baba Ji に配ってもらう", "Que Baba Ji reparta por mí"),
    "78 cards": ("78 张牌", "78枚", "78 cartas"),
    "Bottom card": ("底牌", "ボトムカード", "Carta del fondo"),
    "The card": ("这张牌", "カード", "La carta"),
    "Step by step": ("逐步解读", "ステップごと", "Paso a paso"),
    "Baba Ji's story": ("Baba Ji 的故事", "Baba Ji のストーリー", "La historia de Baba Ji"),
    "Your numbers": ("您的数字", "あなたの数字", "Tus números"),
    "Ask one more": ("再问一张", "もう1枚尋ねる", "Pregunta una más"),
    "Deal the cards, then tap any card in the spread to turn it and read it here.": (
        "发牌后，点击牌阵中的任意一张牌，把它翻开并在这里阅读。",
        "カードを配ったら、スプレッドの好きなカードをタップしてめくり、ここで読んでください。",
        "Reparte las cartas y toca cualquier carta de la tirada para darle la vuelta y leerla aquí."),
    "The reading script appears here as you turn the cards: what to say for each position, in order.": (
        "翻牌时，解读稿会显示在这里：按顺序说明每个位置的含义。",
        "カードをめくると、ここにリーディングの台本が表示されます：各ポジションで伝えることを順番に。",
        "El guion de la lectura aparece aquí a medida que das la vuelta a las cartas: qué decir en cada posición, en orden."),
    "When all ten cards are turned, Baba Ji weaves them, your numbers and your stars into one story for you.": (
        "十张牌全部翻开后，Baba Ji 会把它们、您的数字和星象编织成一个属于您的故事。",
        "10枚すべてをめくると、Baba Ji がカード、あなたの数字、星をひとつのストーリーに紡ぎます。",
        "Cuando las diez cartas estén boca arriba, Baba Ji las teje con tus números y tus estrellas en una sola historia para ti."),
    "When all ten cards are turned, Baba Ji gathers them, your numbers and your stars into one story for you.": (
        "十张牌全部翻开后，Baba Ji 会把它们、您的数字和星象汇成一个属于您的故事。",
        "10枚すべてをめくると、Baba Ji がカード、あなたの数字、星をひとつのストーリーにまとめます。",
        "Cuando las diez cartas estén boca arriba, Baba Ji las reúne con tus números y tus estrellas en una sola historia para ti."),
    "Tell the whole story": ("讲述完整的故事", "ストーリー全体を語る", "Contar toda la historia"),
    "Stop": ("停止", "停止", "Parar"),
    "🔊 Hear Baba Ji": ("🔊 听 Baba Ji 讲", "🔊 Baba Ji の声を聞く", "🔊 Escuchar a Baba Ji"),
    "Tip: let Baba Ji tell the story before you download your reading, so the story is in your PDF too.": (
        "提示：下载解读前先让 Baba Ji 讲完故事，这样故事也会出现在您的 PDF 中。",
        "ヒント：ダウンロードの前に Baba Ji にストーリーを語ってもらうと、PDF にもストーリーが入ります。",
        "Consejo: deja que Baba Ji cuente la historia antes de descargar tu lectura, así la historia también estará en tu PDF."),
    "Enter your date of birth at the top to see your numbers.": ("在顶部输入您的出生日期，查看您的数字。", "上に生年月日を入力すると、あなたの数字が表示されます。", "Escribe tu fecha de nacimiento arriba para ver tus números."),
    "Choose a card you want to understand better and type your question. The remaining cards are shuffled and one more is drawn for you.": (
        "选择一张您想更深入了解的牌，并输入您的问题。剩下的牌会被洗匀，再为您抽出一张。",
        "もっと深く知りたいカードを選び、質問を入力してください。残りのカードをシャッフルし、もう1枚引きます。",
        "Elige una carta que quieras entender mejor y escribe tu pregunta. Se barajan las cartas restantes y se saca una más para ti."),
    "Clarify which card": ("要澄清哪张牌", "どのカードを掘り下げますか", "¿Qué carta aclarar?"),
    "Shuffle &amp; draw": ("洗牌并抽牌", "シャッフルして引く", "Barajar y sacar"),
    "No clarifications yet.": ("还没有补充牌。", "まだ補足カードはありません。", "Aún no hay aclaraciones."),
    "Learn to read like this": ("学会这样解读", "このように読めるようになる", "Aprende a leer así"),
    "Tarot Learning Package": ("塔罗学习套装", "タロット学習パッケージ", "Paquete de Aprendizaje de Tarot"),
    "See the Tarot book set": ("查看塔罗书籍套装", "タロットのブックセットを見る", "Ver el set de libros de Tarot"),
    "Book a personal reading": ("预约个人解读", "個人リーディングを予約", "Reservar una lectura personal"),
    "© 2026 Sharan Ji Baba · All rights reserved": ("© 2026 Sharan Ji Baba · 版权所有", "© 2026 Sharan Ji Baba · 無断転載禁止", "© 2026 Sharan Ji Baba · Todos los derechos reservados"),
    # attributes
    "Your details": ("您的资料", "あなたの情報", "Tus datos"),
    "e.g. Maria": ("例如：Maria", "例：Maria", "p. ej. María"),
    "dd/mm/yyyy": ("日/月/年 dd/mm/yyyy", "日/月/年 dd/mm/yyyy", "dd/mm/aaaa"),
    "hh:mm, 24-hour": ("时:分，24 小时制", "時:分（24時間制）", "hh:mm, 24 horas"),
    "Start typing a city": ("输入城市名称", "都市名を入力", "Empieza a escribir una ciudad"),
    "e.g. What do I need to know about my new business?": ("例如：关于我的新事业，我需要知道什么？", "例：新しいビジネスについて知っておくべきことは？", "p. ej. ¿Qué necesito saber sobre mi nuevo negocio?"),
    "Baba Ji's welcome and your stars": ("Baba Ji 的欢迎和您的星象", "Baba Ji の歓迎とあなたの星", "La bienvenida de Baba Ji y tus estrellas"),
    "Pick your cards": ("选择您的牌", "カードを選ぶ", "Elige tus cartas"),
    "Celtic Cross spread": ("凯尔特十字牌阵", "ケルト十字スプレッド", "Tirada de la Cruz Celta"),
    "e.g. What is blocking this?": ("例如：是什么在阻碍这件事？", "例：何が妨げになっていますか？", "p. ej. ¿Qué está bloqueando esto?"),
    "Learn to read the tarot": ("学习解读塔罗", "タロットの読み方を学ぶ", "Aprende a leer el tarot"),
}

CODE = {
    "Please write your first name at the top first.": ("请先在顶部填写您的名字。", "まず上にお名前を入力してください。", "Primero escribe tu nombre arriba."),
    "Please enter the date of birth as dd/mm/yyyy, for example 15/04/1985.": ("请按 日/月/年 格式输入出生日期，例如 15/04/1985。", "生年月日を 日/月/年 の形式で入力してください（例：15/04/1985）。", "Escribe la fecha de nacimiento como dd/mm/aaaa, por ejemplo 15/04/1985."),
    "Shuffling the deck…": ("正在洗牌…", "シャッフル中…", "Barajando…"),
    "Reshuffle": ("重新洗牌", "シャッフルし直す", "Volver a barajar"),
    "All ten cards are turned. Open “The story” to weave them together.": ("十张牌都已翻开。打开“故事”，把它们串联起来。", "10枚すべてめくりました。「ストーリー」を開いて、ひとつにつなげましょう。", "Las diez cartas están boca arriba. Abre «La historia» para unirlas."),
    "All ten cards are turned. Tap the deck to turn over the bottom card, or open “The story”.": ("十张牌都已翻开。点击牌堆翻开底牌，或打开“故事”。", "10枚すべてめくりました。デッキをタップしてボトムカードをめくるか、「ストーリー」を開いてください。", "Las diez cartas están boca arriba. Toca la baraja para ver la carta del fondo, o abre «La historia»."),
    "Turn over the bottom card of the deck": ("翻开牌堆的底牌", "デッキのボトムカードをめくる", "Dar la vuelta a la carta del fondo de la baraja"),
    "Tell it again": ("再讲一次", "もう一度語る", "Contarla otra vez"),
    "The deck is empty.": ("牌已经抽完了。", "デッキが空です。", "La baraja está vacía."),
    "Shuffling the remaining cards for your clarifier…": ("正在洗剩下的牌，为您抽补充牌…", "補足カードのために残りのカードをシャッフル中…", "Barajando las cartas restantes para tu aclaración…"),
    "Baba Ji is reading your extra card…": ("Baba Ji 正在解读您的补充牌…", "Baba Ji が追加のカードを読んでいます…", "Baba Ji está leyendo tu carta extra…"),
    "Please check your name and date of birth at the top first.": ("请先检查顶部的名字和出生日期。", "まず上のお名前と生年月日をご確認ください。", "Primero revisa tu nombre y tu fecha de nacimiento arriba."),
    "Please enter a valid email address.": ("请输入有效的电子邮件地址。", "有効なメールアドレスを入力してください。", "Escribe un correo electrónico válido."),
    "Preparing your reading…": ("正在准备您的解读…", "リーディングを準備しています…", "Preparando tu lectura…"),
    "Download cancelled.": ("下载已取消。", "ダウンロードをキャンセルしました。", "Descarga cancelada."),
    "The PDF maker couldn't load. Check your internet connection and try again.": ("PDF 生成工具无法加载。请检查网络连接后重试。", "PDF 作成ツールを読み込めませんでした。インターネット接続を確認して、もう一度お試しください。", "No se pudo cargar el creador de PDF. Revisa tu conexión a internet e inténtalo de nuevo."),
    "Something went wrong. Please try again.": ("出了点问题，请重试。", "問題が発生しました。もう一度お試しください。", "Algo salió mal. Inténtalo de nuevo."),
    "Shuffle the deck": ("洗牌", "シャッフルする", "Barajar"),
    "Enter your name and date of birth, hold your question, then shuffle the deck.": (
        "输入您的名字和出生日期，心中想着您的问题，然后洗牌。",
        "お名前と生年月日を入力し、質問を心に抱いて、シャッフルしてください。",
        "Escribe tu nombre y tu fecha de nacimiento, ten presente tu pregunta y baraja."),
    "Tell the whole story": ("讲述完整的故事", "ストーリー全体を語る", "Contar toda la historia"),
    "When all ten cards are turned, Baba Ji gathers them, your numbers and your stars into one story for you.": (
        "十张牌全部翻开后，Baba Ji 会把它们、您的数字和星象汇成一个属于您的故事。",
        "10枚すべてをめくると、Baba Ji がカード、あなたの数字、星をひとつのストーリーにまとめます。",
        "Cuando las diez cartas estén boca arriba, Baba Ji las reúne con tus números y tus estrellas en una sola historia para ti."),
    "▶ Play again": ("▶ 再播放一次", "▶ もう一度再生", "▶ Ver otra vez"),
    "▶ Baba Ji's welcome": ("▶ Baba Ji 的欢迎", "▶ Baba Ji の歓迎", "▶ La bienvenida de Baba Ji"),
}

# Reading sentences (card meanings, positions, the story) go here as they are translated, in the same shape.
READING = {}

# Shown card names (the code keeps looking cards up by their English name). Each function gives the name as it
# reads inside a sentence, with its article ("el Nueve de Bastos"); the build capitalises it for titles.
_ES_MAJOR = {"The Fool": "el Loco", "The Magician": "el Mago", "The High Priestess": "la Sacerdotisa",
             "The Empress": "la Emperatriz", "The Emperor": "el Emperador", "The Hierophant": "el Hierofante",
             "The Lovers": "los Enamorados", "The Chariot": "el Carro", "Strength": "la Fuerza",
             "The Hermit": "el Ermitaño", "Wheel of Fortune": "la Rueda de la Fortuna", "Justice": "la Justicia",
             "The Hanged Man": "el Colgado", "Death": "la Muerte", "Temperance": "la Templanza",
             "The Devil": "el Diablo", "The Tower": "la Torre", "The Star": "la Estrella", "The Moon": "la Luna",
             "The Sun": "el Sol", "Judgement": "el Juicio", "The World": "el Mundo"}
_ES_RANK = {"Ace": "el As", "Two": "el Dos", "Three": "el Tres", "Four": "el Cuatro", "Five": "el Cinco",
            "Six": "el Seis", "Seven": "el Siete", "Eight": "el Ocho", "Nine": "el Nueve", "Ten": "el Diez",
            "Page": "la Sota", "Knight": "el Caballero", "Queen": "la Reina", "King": "el Rey"}
_ES_SUIT = {"Wands": "Bastos", "Cups": "Copas", "Swords": "Espadas", "Pentacles": "Oros"}


def _es_name(name):
    if name in _ES_MAJOR:
        return _ES_MAJOR[name]
    rank, suit = name.split(" of ")
    return f"{_ES_RANK[rank]} de {_ES_SUIT[suit]}"


CARD_NAMES = {"es": _es_name}

# The PDF keeps only plain letters (asc()); Spanish needs its accents, which jsPDF's own fonts can print.
_ES_PATCHES = [
    ("replace(/[^\\x20-\\x7E\\n]/g,'');", "replace(/[^\\x20-\\x7E\\xA0-\\xFF\\n]/g,'');"),
    ("${name?name+', y':'Y'}us cartas", "${name?name+', t':'T'}us cartas"),
]

LANGS = {
    "zh": {"index": 0, "html": "zh-Hans", "title": "与 Baba Ji 读塔罗 - My LifeChoices"},
    "ja": {"index": 1, "html": "ja", "title": "Baba Ji とタロット - My LifeChoices"},
    "es": {"index": 2, "html": "es", "title": "Tarot con Baba Ji - My LifeChoices", "patches": _ES_PATCHES},
}
