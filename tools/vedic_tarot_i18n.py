"""Chinese, Japanese and Spanish words for the Free Vedic Tarot (12 Houses) game.

Used by tools/build_vedic_tarot.py, which writes public/tarot-app/index.<lang>.html and vh.<lang>.js next to the
English files. Stage 1 (27 Dec 2026, as for the earlier game): the screens, buttons, forms and messages. The
reading itself (card meanings, house texts, the written story, the stars panel) and the PDF stay English for now.
The PDF maker only prints plain Latin letters, so nothing the PDF uses goes here (house names, areas of life).

PAGE: visible text and attributes in the page's markup, matched as whole text (">text<" or attr="text").
CODE: whole JavaScript strings in index.html and vh.js (positions from tools/numbersayso_strings.cjs). Only display
text: never a word the code compares or looks up (card names, 'Major', planet names, 'House').
TEMPLATE_PATCHES: exact pieces of longer template strings, replaced as they stand.
Each value is (Chinese, Japanese, Spanish).
"""

LANGS = {
    "zh": {"index": 0, "html": "zh-Hans", "title": "免费吠陀塔罗 - My LifeChoices"},
    "ja": {"index": 1, "html": "ja", "title": "無料ヴェーダ・タロット - My LifeChoices"},
    "es": {"index": 2, "html": "es", "title": "Tarot védico gratis - My LifeChoices"},
}

PAGE = {
    "Free Vedic Tarot": ("免费吠陀塔罗", "無料ヴェーダ・タロット", "Tarot védico gratis"),
    "Free Vedic Tarot - for a limited time": ("免费吠陀塔罗 - 限时提供", "無料ヴェーダ・タロット - 期間限定", "Tarot védico gratis - por tiempo limitado"),
    "✦ Your personal number frequency in each card ✦": (
        "✦ 每张牌里都有您个人的数字频率 ✦", "✦ 一枚一枚のカードに、あなたの数字の周波数 ✦", "✦ Tu frecuencia numérica personal en cada carta ✦"),
    "The 12 Houses: twelve cards in four rows, one for each house of your Vedic chart. Each card is read through your own birth sky and numbers; the starred houses answer your question, two clarifying cards drop onto the houses you choose, and the bottom of the deck reveals the hidden undercurrent.": (
        "十二宫：十二张牌排成四行，对应您吠陀星盘的每一宫。每张牌都通过您自己出生时的星空和数字来解读；带星号的宫位回答您的问题，两张澄清牌会落在您选择的宫位上，而牌堆最底下的那张牌揭示隐藏的暗流。",
        "12ハウス：12枚のカードを4列に並べ、あなたのヴェーダ・チャートの各ハウスに1枚ずつ対応させます。どのカードも、あなた自身の生まれた日の空と数字を通して読み解きます。星印のハウスが質問に答え、選んだハウスに2枚の補足カードが置かれ、山札の一番下のカードが隠れた底流を明かします。",
        "Las 12 Casas: doce cartas en cuatro filas, una para cada casa de tu carta védica. Cada carta se lee a través de tu propio cielo natal y tus números; las casas con estrella responden a tu pregunta, dos cartas aclaratorias caen sobre las casas que elijas y la carta del fondo de la baraja revela la corriente oculta."),
    "Your first name": ("您的名字", "お名前（名）", "Tu nombre"),
    "Date of birth": ("出生日期", "生年月日", "Fecha de nacimiento"),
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
        "双胞胎的出生日期相同，但出生时间让每个人各不相同，双胞胎也常常呈现同一组数字的两个相反面。如果知道出生时间，请填写 - Baba Ji 会参看两张星盘，尽力为您解读。",
        "双子は誕生日が同じでも、生まれた時刻がそれぞれを分け、同じ数字の正反対の面を見せることがよくあります。出生時刻がわかれば入力してください - Baba Ji が両方のチャートを見て、精一杯読み解きます。",
        "Los gemelos comparten fecha de nacimiento, pero la hora de nacimiento distingue a cada uno, y a menudo muestran lados opuestos de los mismos números. Añade tu hora de nacimiento si la sabes - Baba Ji mira las dos cartas y hace lo mejor para ti."),
    "e.g. Maria": ("例如：Maria", "例：Maria", "p. ej., María"),
    "dd/mm/yyyy": ("日/月/年", "日/月/年", "dd/mm/aaaa"),
    "e.g. What do I need to know about my new business?": (
        "例如：关于我的新事业，我需要知道什么？", "例：新しいビジネスについて知っておくべきことは？", "p. ej., ¿Qué necesito saber sobre mi nuevo negocio?"),
    "Shuffle &amp; deal": ("洗牌并发牌", "シャッフルして配る", "Barajar y repartir"),
    "Turn all cards": ("翻开所有牌", "すべてのカードをめくる", "Dar la vuelta a todas"),
    "Download my reading (PDF)": ("下载我的解读（PDF）", "リーディングをダウンロード（PDF）", "Descargar mi lectura (PDF)"),
    "New reading": ("重新解读", "新しいリーディング", "Nueva lectura"),
    "Welcome. Enter your name, date of birth and question, then shuffle and deal.": (
        "欢迎。请输入您的名字、出生日期和问题，然后洗牌并发牌。",
        "ようこそ。お名前、生年月日、質問を入力して、シャッフルして配ってください。",
        "Bienvenido. Escribe tu nombre, tu fecha de nacimiento y tu pregunta, y luego baraja y reparte."),
    "Your free reading": ("您的免费解读", "あなたの無料リーディング", "Tu lectura gratuita"),
    "Email address": ("电子邮件地址", "メールアドレス", "Correo electrónico"),
    "I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me by email about my tarot reading.": (
        "我同意与 SharanJi Baba 分享这些信息，并同意 My LifeChoices 就我的塔罗解读通过电子邮件与我联系。",
        "これらの情報を SharanJi Baba と共有し、My LifeChoices がタロット・リーディングについてメールで連絡することに同意します。",
        "Acepto compartir estos datos con SharanJi Baba y que My LifeChoices me contacte por correo sobre mi lectura de tarot."),
    "Create PDF": ("生成 PDF", "PDFを作成", "Crear PDF"),
    "Cancel": ("取消", "キャンセル", "Cancelar"),
    "Bottom card": ("底牌", "一番下のカード", "Carta del fondo"),
    "The card": ("这张牌", "カード", "La carta"),
    "The story": ("完整故事", "ストーリー", "La historia"),
    "Numbers": ("数字", "数字", "Números"),
    "Deal the cards, then tap any card in the spread to turn it and read it here.": (
        "发牌后，点击牌阵中的任意一张牌，把它翻开并在这里阅读。",
        "カードを配ったら、並んだカードのどれかをタップしてめくり、ここで読んでください。",
        "Reparte las cartas y luego toca cualquier carta de la tirada para darle la vuelta y leerla aquí."),
    "When all twelve houses are turned, Baba Ji weaves them into one story for you, row by row.": (
        "当十二宫全部翻开后，Baba Ji 会逐行把它们编织成一个属于您的故事。",
        "12のハウスがすべてめくられたら、Baba Ji が列ごとに、あなたのための一つの物語に織り上げます。",
        "Cuando las doce casas estén al descubierto, Baba Ji las teje en una sola historia para ti, fila por fila."),
    "Tell the whole story": ("讲述完整故事", "物語をすべて語る", "Contar toda la historia"),
    "Stop": ("停止", "停止", "Parar"),
    "Enter your date of birth at the top to see your numbers.": (
        "请在上方输入出生日期，查看您的数字。", "上に生年月日を入力すると、あなたの数字が表示されます。", "Escribe arriba tu fecha de nacimiento para ver tus números."),
    "© 2026 Sharan Ji Baba · All rights reserved": (
        "© 2026 Sharan Ji Baba · 版权所有", "© 2026 Sharan Ji Baba · 無断転載禁止", "© 2026 Sharan Ji Baba · Todos los derechos reservados"),
}

CODE = {
    "Please enter your name first.": ("请先输入您的名字。", "まずお名前を入力してください。", "Primero escribe tu nombre."),
    "Please enter the date of birth as dd/mm/yyyy, for example 15/04/1985.": (
        "请按 日/月/年 输入出生日期，例如 15/04/1985。", "生年月日を 日/月/年 で入力してください（例：15/04/1985）。",
        "Escribe la fecha de nacimiento como dd/mm/aaaa, por ejemplo 15/04/1985."),
    "Shuffling the deck with your question in mind…": ("正在带着您的问题洗牌…", "あなたの質問を心に、シャッフルしています…", "Barajando con tu pregunta en mente…"),
    "First, your journey: past, present and future…": ("首先，是您的旅程：过去、现在和未来…", "まずは、あなたの旅：過去、現在、未来…", "Primero, tu camino: pasado, presente y futuro…"),
    "Now the twelve houses, row by row…": ("现在是十二宫，一行一行…", "次に12のハウスを、1列ずつ…", "Ahora las doce casas, fila por fila…"),
    "Your journey is turned face up on the left – tap Past, Present or Future to read it. Now open the twelve houses in any order you like. The ★ houses answer the question most directly. Double-tap a turned card to drop the two clarifiers onto it.": (
        "您的旅程已在左边翻开 - 点击过去、现在或未来来阅读。现在按您喜欢的顺序翻开十二宫。带 ★ 的宫位最直接地回答您的问题。双击一张已翻开的牌，放上两张澄清牌。",
        "左側にあなたの旅が表向きに並びました - 過去・現在・未来をタップして読んでください。次に、好きな順番で12のハウスをめくりましょう。★のハウスが質問に最も直接答えます。めくったカードをダブルタップすると、2枚の補足カードが置かれます。",
        "Tu camino está boca arriba a la izquierda: toca Pasado, Presente o Futuro para leerlo. Ahora abre las doce casas en el orden que quieras. Las casas con ★ responden más directamente a la pregunta. Toca dos veces una carta abierta para dejar caer sobre ella las dos cartas aclaratorias."),
    "Reshuffle & deal": ("重新洗牌并发牌", "シャッフルし直して配る", "Volver a barajar y repartir"),
    "Shuffle & deal": ("洗牌并发牌", "シャッフルして配る", "Barajar y repartir"),
    "double-tap any turned card to drop its 2 Marseille clarifiers": (
        "双击任意已翻开的牌，放上 2 张马赛澄清牌", "めくったカードをダブルタップすると、マルセイユの補足カードが2枚置かれます", "toca dos veces una carta abierta para dejar caer sus 2 aclaratorias de Marsella"),
    "undercurrent turned": ("暗流已翻开", "底流をめくりました", "corriente oculta descubierta"),
    "tap the hidden undercurrent beside the deck": ("点击牌堆旁边的隐藏暗流", "山札の横の隠れた底流をタップ", "toca la corriente oculta junto a la baraja"),
    "All twelve houses are turned. Double-tap the house you want clarified, read “The reading at a glance” in The story, and tap the hidden undercurrent card beside the deck.": (
        "十二宫已全部翻开。双击您想澄清的宫位，在“完整故事”里阅读“一览”，再点击牌堆旁边的隐藏暗流牌。",
        "12のハウスがすべてめくられました。補足したいハウスをダブルタップし、「ストーリー」で「ひと目でわかる」を読み、山札の横の隠れた底流のカードをタップしてください。",
        "Las doce casas están al descubierto. Toca dos veces la casa que quieras aclarar, lee «De un vistazo» en La historia y toca la carta de la corriente oculta junto a la baraja."),
    "Hidden undercurrent": ("隐藏的暗流", "隠れた底流", "Corriente oculta"),
    "Shuffling the fresh Marseille deck for the hidden undercurrent…": (
        "正在为隐藏的暗流洗一副新的马赛牌…", "隠れた底流のために、新しいマルセイユ・デッキをシャッフルしています…", "Barajando una baraja de Marsella nueva para la corriente oculta…"),
    "Two Marseille clarifiers for the hidden undercurrent.": ("隐藏暗流的两张马赛澄清牌。", "隠れた底流のためのマルセイユ補足カード2枚。", "Dos aclaratorias de Marsella para la corriente oculta."),
    "<p class=\"empty\">Shuffle & deal the twelve houses, then tap any card to turn it and read it here.</p>": (
        "<p class=\"empty\">洗牌并发出十二宫，然后点击任意一张牌，把它翻开并在这里阅读。</p>",
        "<p class=\"empty\">12のハウスをシャッフルして配り、どれかのカードをタップしてめくり、ここで読んでください。</p>",
        "<p class=\"empty\">Baraja y reparte las doce casas, y luego toca cualquier carta para darle la vuelta y leerla aquí.</p>"),
    "Enter your name, date of birth, question and area of life, then shuffle and deal your twelve houses.": (
        "请输入您的名字、出生日期、问题和生活领域，然后洗牌并发出您的十二宫。",
        "お名前、生年月日、質問、人生の分野を入力して、12のハウスをシャッフルして配ってください。",
        "Escribe tu nombre, tu fecha de nacimiento, tu pregunta y el área de la vida, y luego baraja y reparte tus doce casas."),
    "Birth time/place changed – reshuffle & deal to read with the new chart.": (
        "出生时间或地点已更改 - 请重新洗牌发牌，用新的星盘解读。", "出生時刻・出生地が変わりました - 新しいチャートで読むには、シャッフルし直して配ってください。",
        "Cambió la hora o el lugar de nacimiento: vuelve a barajar y repartir para leer con la nueva carta."),
    "Please check your name and date of birth at the top first.": ("请先检查上方的名字和出生日期。", "まず上のお名前と生年月日を確認してください。", "Primero revisa arriba tu nombre y tu fecha de nacimiento."),
    "Please enter a valid email address.": ("请输入有效的电子邮件地址。", "有効なメールアドレスを入力してください。", "Escribe un correo electrónico válido."),
    "Preparing your reading…": ("正在准备您的解读…", "リーディングを準備しています…", "Preparando tu lectura…"),
    "Tell it again": ("再讲一次", "もう一度語る", "Contarla otra vez"),
    "Tell the whole story": ("讲述完整故事", "物語をすべて語る", "Contar toda la historia"),
    "Turn the twelve house cards first.": ("请先翻开十二宫的牌。", "まず12のハウスのカードをめくってください。", "Primero da la vuelta a las doce cartas de las casas."),
    "The PDF maker couldn't load. Check your internet connection and try again.": (
        "PDF 生成工具无法加载。请检查网络连接后再试。", "PDF作成ツールを読み込めませんでした。インターネット接続を確認して、もう一度お試しください。",
        "No se pudo cargar el creador de PDF. Revisa tu conexión a internet e inténtalo de nuevo."),
}

TEMPLATE_PATCHES = {
    "zh": [
        ('<label for="btime">Time of birth <i>(optional)</i></label>', '<label for="btime">出生时间 <i>（可选）</i></label>'),
        ('<label for="bplace">Place of birth <i>(optional)</i></label>', '<label for="bplace">出生地点 <i>（可选）</i></label>'),
        ('<option value="">– choose –</option>', '<option value="">– 请选择 –</option>'),
        ('<label for="twin">Are you a twin? <i>(optional)</i></label><select id="twin"><option value="">Choose</option><option value="no">No</option><option value="yes">Yes</option></select>',
         '<label for="twin">您是双胞胎吗？ <i>（可选）</i></label><select id="twin"><option value="">请选择</option><option value="no">不是</option><option value="yes">是</option></select>'),
        ('<b>Your journey</b><span>past · present · future</span>', '<b>您的旅程</b><span>过去 · 现在 · 未来</span>'),
        ('<span class="hkey">★ answers the question</span>', '<span class="hkey">★ 回答您的问题</span>'),
        ("`Your reading has been saved, ${name}. Thank you for playing.`", "`${name}，您的解读已保存。谢谢参与。`"),
        ("`Report for ${who.name}, born ${who.dob}.`", "`${who.name} 的解读报告，出生于 ${who.dob}。`"),
    ],
    "ja": [
        ('<label for="btime">Time of birth <i>(optional)</i></label>', '<label for="btime">出生時刻 <i>（任意）</i></label>'),
        ('<label for="bplace">Place of birth <i>(optional)</i></label>', '<label for="bplace">出生地 <i>（任意）</i></label>'),
        ('<option value="">– choose –</option>', '<option value="">– 選択 –</option>'),
        ('<label for="twin">Are you a twin? <i>(optional)</i></label><select id="twin"><option value="">Choose</option><option value="no">No</option><option value="yes">Yes</option></select>',
         '<label for="twin">双子ですか？ <i>（任意）</i></label><select id="twin"><option value="">選択してください</option><option value="no">いいえ</option><option value="yes">はい</option></select>'),
        ('<b>Your journey</b><span>past · present · future</span>', '<b>あなたの旅</b><span>過去 · 現在 · 未来</span>'),
        ('<span class="hkey">★ answers the question</span>', '<span class="hkey">★ 質問に答える</span>'),
        ("`Your reading has been saved, ${name}. Thank you for playing.`", "`${name}さん、リーディングを保存しました。ご参加ありがとうございます。`"),
        ("`Report for ${who.name}, born ${who.dob}.`", "`${who.name}さんのレポート（${who.dob} 生まれ）。`"),
    ],
    "es": [
        ('<label for="btime">Time of birth <i>(optional)</i></label>', '<label for="btime">Hora de nacimiento <i>(opcional)</i></label>'),
        ('<label for="bplace">Place of birth <i>(optional)</i></label>', '<label for="bplace">Lugar de nacimiento <i>(opcional)</i></label>'),
        ('<option value="">– choose –</option>', '<option value="">– elige –</option>'),
        ('<label for="twin">Are you a twin? <i>(optional)</i></label><select id="twin"><option value="">Choose</option><option value="no">No</option><option value="yes">Yes</option></select>',
         '<label for="twin">¿Eres gemelo o gemela? <i>(opcional)</i></label><select id="twin"><option value="">Elige</option><option value="no">No</option><option value="yes">Sí</option></select>'),
        ('<b>Your journey</b><span>past · present · future</span>', '<b>Tu camino</b><span>pasado · presente · futuro</span>'),
        ('<span class="hkey">★ answers the question</span>', '<span class="hkey">★ responde a la pregunta</span>'),
        ("`Your reading has been saved, ${name}. Thank you for playing.`", "`Tu lectura se ha guardado, ${name}. Gracias por jugar.`"),
        ("`Report for ${who.name}, born ${who.dob}.`", "`Informe para ${who.name}, nacido el ${who.dob}.`"),
    ],
}
