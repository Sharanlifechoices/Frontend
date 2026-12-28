#!/usr/bin/env python3
"""Add the optional "Are you a twin?" question to the built free reading app (public/numbersayso/index[.lang].html).

    python3 -I tools/numbersayso_twin.py <built app file> <language: en, zh, ja or es>

tools/build_numbersayso.py runs this for each language after building. Sharan (2026-12-23): twins share a birth
date but are told apart by their time of birth, and one twin often shows the opposite of the other, so we ask
whether the reader is a twin, read both charts and do our best. The question sits beside the birth time and place
on the reading form; a reader who answers Yes sees a gentle note. The answer goes with the lead (details.twin),
next to the birth time the app already sends, and shows in the Contact Us lead note (backend AppDetails).
"""
import pathlib
import sys

TEXT = {
    "en": ("Are you a twin? (optional)", "Choose", "No", "Yes",
           "Twins share a birth date, but the time of birth sets each twin apart, and twins often show opposite "
           "sides of the same numbers. Add your birth time if you know it - Sharan Ji Baba looks at both charts "
           "and does his best for you."),
    "zh": ("您是双胞胎吗？（可选）", "请选择", "不是", "是",
           "双胞胎的出生日期相同，但出生时间让每个人各不相同，双胞胎也常常呈现同一组数字的两个相反面。如果知道出生时间，"
           "请填写 - Sharan Ji Baba 会参看两张命盘，尽力为您解读。"),
    "ja": ("双子ですか？（任意）", "選択してください", "いいえ", "はい",
           "双子は誕生日が同じでも、生まれた時刻がそれぞれを分け、同じ数字の正反対の面を見せることがよくあります。"
           "出生時刻がわかれば入力してください - Sharan Ji Baba が両方のチャートを見て、できる限り読み解きます。"),
    "es": ("¿Eres gemelo o gemela? (opcional)", "Elige", "No", "Sí",
           "Los gemelos comparten fecha de nacimiento, pero la hora de nacimiento distingue a cada uno, y a menudo "
           "muestran lados opuestos de los mismos números. Añade tu hora de nacimiento si la sabes - Sharan Ji Baba "
           "mira las dos cartas y hace lo mejor que puede por ti."),
}

ANCHOR = '<input id="bOff" inputmode="decimal"></div>'
LEAD_OLD = 'preferred_slot:slot||""}}});'
LEAD_NEW = ('preferred_slot:slot||"",twin:(document.getElementById("bTwin")||{}).value?'
            'document.getElementById("bTwin").value==="1":null}}});')
TOGGLE = ('<script>{const t=document.getElementById("bTwin"),n=document.getElementById("twinNote");'
          'if(t&&n)t.onchange=()=>n.classList.toggle("hide",t.value!=="1");}</script>\n</body>')


def add_twin(html: str, lang: str) -> str:
    if 'id="bTwin"' in html:
        return html
    label, choose, no, yes, note = TEXT[lang]
    field = (f'\n        <div class="field"><label for="bTwin">{label}</label><select id="bTwin">'
             f'<option value="">{choose}</option><option value="0">{no}</option><option value="1">{yes}</option></select></div>'
             f'\n        <p class="note full hide" id="twinNote" style="margin:0">{note}</p>')
    for old, new in [(ANCHOR, ANCHOR + field), (LEAD_OLD, LEAD_NEW), ("</body>", TOGGLE)]:
        if html.count(old) != 1:
            sys.exit(f"numbersayso_twin: expected exactly one of {old[:60]!r}, found {html.count(old)}")
        html = html.replace(old, new)
    return html


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[2] not in TEXT:
        sys.exit(__doc__)
    p = pathlib.Path(sys.argv[1])
    p.write_text(add_twin(p.read_text(encoding="utf-8"), sys.argv[2]), encoding="utf-8")
