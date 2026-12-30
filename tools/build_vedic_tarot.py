#!/usr/bin/env python3
"""Build the website copy of Sharan's "Free Vedic Tarot - visitor copy" artifact (the 12 Houses game).

    python3 -I tools/build_vedic_tarot.py <artifact folder>

Sharan, 2026-12-27: "we need to change to the new game we came up with" - the 12 Houses Vedic Tarot replaces the
older Celtic Cross game ("Tarot with Baba Ji", tools/build_tarot.py) behind the logo on /tarot.

The artifact folder holds the artifact's index.html, vh.js (the 12 Houses spread), cards/ (78 Rider-Waite cards)
and mar/ (78 Marseille cards for the clarifiers). The output goes to public/tarot-app/, which /free-tarot frames
full screen (src/pages/FreeTarot.jsx). Do not hand-edit public/tarot-app/: change the artifact, then run this again.
To go back to the Celtic Cross game, run tools/build_tarot.py on that artifact instead (or revert this change).

What changes from the artifact (the game itself is unchanged):
- No Claude on the website: "The story" shows the game's own written reading, and the PDF downloads straight
  from the browser. The reader-only parts (records, booking settings, "Write my own") stay hidden, as they do
  for any visitor.
- Visitor wording in a few places where the artifact still speaks to a reader about "your client".
- An optional "Are you a twin?" question with a gentle note for twins (Sharan, 2026-12-23).
- The game tells the website page what happened (reading started, PDF with ticked consent box), so the lead is
  saved in Contact Us leads (form "tarot_app") and counted in Google Analytics. The tick box shows the consent
  wording the backend stores (TAROT_CONSENT_TEXT, Backend app/modules/leads/router.py); keep the two the same.
- Chinese, Japanese and Spanish copies (index.<lang>.html) from tools/vedic_tarot_i18n.py.
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vedic_tarot_i18n as i18n  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "tarot-app"

TAROT_CONSENT_TEXT = ("I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me "
                      "by email about my tarot reading.")

TWIN_NOTE = ("Twins share a birth date, but the time of birth sets each twin apart, and twins often show "
             "opposite sides of the same numbers. Add your birth time if you know it - Baba Ji looks at both "
             "charts and does his best for you.")

TITLE = "Free Vedic Tarot - My LifeChoices"

PHONE_CSS = """/* Phones (Sharan, 2026-12-30: "check thru the version for mobile phone view"): nothing wider than the screen, buttons big
   enough for a finger, and 16px date and text boxes, because an iPhone zooms in on smaller ones */
.wrap,.sky{grid-template-columns:minmax(0,1fr)}
@media (max-width:820px){
 button.small{min-height:36px}
 .sky .sky-ctrl label{flex:1 1 100%!important;display:grid!important;gap:4px}
 .sky .sky-ctrl input{font-size:16px;min-height:40px;width:100%}
}
@media (max-width:600px){ .dlg{place-items:start center;overflow-y:auto;padding-bottom:170px} } /* room to scroll clear of the signing circle */
@media (max-width:360px){
 .wrap{padding-inline:12px}
 h1{font-size:1.75rem}
 .actions button{max-width:100%}
 .bottomslot .num{left:-2em;right:-1em}
}
</style>

<div class="wrap">"""

# Code added for the website (plain ES2019, runs before vh.js).
SITE_JS = r"""
// ---------- website (my-lifechoices.com/free-tarot) ----------
// Tell the website page what happened: it saves consented leads and counts readings (never personal details here).
function toParent(msg){ try{ if(window.parent!==window) window.parent.postMessage(Object.assign({source:'tarot'},msg), location.origin); }catch(e){} }
function digitSum(n){ return String(n).split('').reduce((a,b)=>a+(+b||0),0); }
function birthCardNo(dob){ if(!dob) return null; let n=(+dob.slice(0,2))+(+dob.slice(3,5))+(+dob.slice(6,10)); while(n>21) n=digitSum(n); return n; }
function siteLead(){ const who=readClient(), nb=numbersFor(who.dob), t=($('btime')?.value||'').trim();
  return {number:nb?nb.dnr:null, birth_card:birthCardNo(who.dob), question:$('question').value.trim().slice(0,200),
          birth_time:/^([01]?\d|2[0-3]):[0-5]\d$/.test(t)?t:'', twin:$('twin')&&$('twin').value?$('twin').value==='yes':undefined}; }
function saveBlob(blob, filename){ const url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download=filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),4000); }
"""

PATCHES = [
    # page language and title
    ("<!doctype html><html><head>", '<!doctype html><html lang="en"><head>'),
    ("<title>Free Vedic Tarot - visitor copy</title>", f"<title>{TITLE}</title>"),
    # visitor wording
    ("one for each house of your client's Vedic chart. Each card is read through their own birth sky and numbers; "
     "the starred houses answer their question,",
     "one for each house of your Vedic chart. Each card is read through your own birth sky and numbers; "
     "the starred houses answer your question,"),
    ('<label for="question">Their question</label>', '<label for="question">Your question</label>'),
    ("<p>When all twelve houses are turned, Claude can weave them into one flowing story for your client, in your voice.</p>",
     "<p>When all twelve houses are turned, Baba Ji weaves them into one story for you, row by row.</p>"),
    ('    <p class="note">Tip: open the whole story before downloading, so it is included in your PDF.</p>\n', ""),
    # "The story" without Claude: the game's own written reading
    ("""if(!sample){ $('storyNote').textContent="Claude isn't available here, so use the Reading script tab for the full reading."; return; }""",
     """if(!sample){ const x=(typeof VH!=='undefined')?VH.scriptHTML():''; $('story').innerHTML=x?'<div class="script">'+x+'</div>':''; $('storyNote').textContent=x?'':'Turn the twelve house cards first.'; return; }"""),
    # the consent wording the backend stores with the lead
    ('<input type="checkbox" id="dConsent"> Yes, send me tips and offers from My LifeChoices by email. I can unsubscribe at any time.</label>',
     f'<input type="checkbox" id="dConsent"> {TAROT_CONSENT_TEXT}</label>'),
    # the twins note (the question itself is added next to the birth time, below in vh.js)
    ('  <label class="check"><input type="checkbox" id="reversals"> Allow reversed cards</label>\n</section>',
     '  <label class="check"><input type="checkbox" id="reversals"> Allow reversed cards</label>\n'
     f'  <p class="note" id="twinNote" hidden style="grid-column:1/-1;margin:0">{TWIN_NOTE}</p>\n</section>'),
    # website helpers
    ("// ---------- client report (PDF) ----------", SITE_JS + "\n// ---------- client report (PDF) ----------"),
    # the PDF straight from the browser, then the lead (only with the ticked box)
    ("""    if(!dl){ $('status').textContent="Downloads aren't available in this view."; return; }
    const safe=name.replace(/[^\\w\\s-]/g,'').trim()||'client';
    await dl.save({filename:`Tarot reading - ${safe} - ${new Date().toISOString().slice(0,10)}.pdf`, data:blob});""",
     """    const safe=name.replace(/[^\\w\\s-]/g,'').trim()||'client', fname=`Tarot reading - ${safe} - ${new Date().toISOString().slice(0,10)}.pdf`;
    if(dl) await dl.save({filename:fname, data:blob}); else saveBlob(blob, fname);
    if($('dConsent').checked) toParent({type:'lead', lead:{name, email, dob, details:Object.assign({action:'pdf'}, siteLead())}});"""),
]

VH_PATCHES = [
    # the reading script tab is hidden for visitors; the same reading is in "The story"
    ("read “At a glance” in the Reading script,", "read “The reading at a glance” in The story,"),
    # "Are you a twin?" (Sharan, 2026-12-23), next to the birth time and place
    ("""<input id="btz" inputmode="decimal" placeholder="8" aria-label="Hours from UTC"></span></div>`);""",
     """<input id="btz" inputmode="decimal" placeholder="8" aria-label="Hours from UTC"></span></div>
    <div class="field bxf"><label for="twin">Are you a twin? <i>(optional)</i></label><select id="twin"><option value="">Choose</option><option value="no">No</option><option value="yes">Yes</option></select></div>`);
  document.getElementById('twin').addEventListener('change',()=>{ document.getElementById('twinNote').hidden=document.getElementById('twin').value!=='yes'; });"""),
    # phones
    ("</style>\n\n<div class=\"wrap\">", PHONE_CSS),
    # a reading has started (number 1-9 only)
    ("$('shuffleBtn').disabled=true; buildGrid(); linkGrid();",
     "$('shuffleBtn').disabled=true; buildGrid(); linkGrid(); { const nb=numbersFor(who.dob); toParent({type:'reading_start', number:nb?nb.dnr:null}); }"),
]


def apply(text: str, patches, where: str) -> str:
    for old, new in patches:
        if text.count(old) != 1:
            sys.exit(f"build_vedic_tarot: expected exactly one of {old[:70]!r} in {where}, found {text.count(old)}")
        text = text.replace(old, new)
    return text


def main(src: pathlib.Path) -> None:
    html = apply((src / "index.html").read_text(encoding="utf-8"), PATCHES, "index.html")
    vh = apply((src / "vh.js").read_text(encoding="utf-8"), VH_PATCHES, "vh.js")
    used = sorted(set(re.findall(r'"img": "cards/([^"]+)"', html)))
    if len(used) != 78:
        sys.exit(f"build_vedic_tarot: expected 78 Rider-Waite cards in the artifact, found {len(used)}")
    mar = [src / "mar" / f"{i}.jpg" for i in range(78)]
    missing = [p.name for p in mar if not p.exists()] + [c for c in used if not (src / "cards" / c).exists()]
    if missing:
        sys.exit(f"build_vedic_tarot: missing pictures in {src}: {', '.join(missing[:8])}")
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "cards").mkdir(parents=True)
    (OUT / "mar").mkdir()
    for c in used:
        shutil.copy2(src / "cards" / c, OUT / "cards" / c)
    for p in mar:
        shutil.copy2(p, OUT / "mar" / p.name)
    (OUT / "index.html").write_text(html, encoding="utf-8")
    (OUT / "vh.js").write_text(vh, encoding="utf-8")
    for code, L in i18n.LANGS.items():
        page, script = build_lang(html, vh, code, L)
        (OUT / f"index.{code}.html").write_text(page, encoding="utf-8")
        (OUT / f"vh.{code}.js").write_text(script, encoding="utf-8")
    print(f"build_vedic_tarot: wrote {OUT.relative_to(ROOT)} (78 + 78 cards, EN + {', '.join(i18n.LANGS)})")


def js_literal(text, quote):
    body = text.replace("\\", "\\\\").replace("\n", "\\n").replace(quote, "\\" + quote)
    return quote + body + quote


def _load(name):
    path = ROOT / "tools" / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def swap_strings(text: str, words: dict, name: str, skip=None) -> tuple[str, int]:
    """Replace whole JavaScript strings (positions from tools/numbersayso_strings.cjs, which reads <script> blocks
    of an HTML file; a .js file is wrapped in one for it). skip: a (start, end) character range left alone."""
    is_js = name.endswith(".js")
    wrapped = f"<script>{text}</script>" if is_js else text
    off = len("<script>") if is_js else 0
    tmp = OUT / f"_{name}_tmp.html"
    tmp.write_text(wrapped, encoding="utf-8")
    frags = json.loads(subprocess.run(["node", str(ROOT / "tools" / "numbersayso_strings.cjs"), str(tmp)],
                                      check=True, capture_output=True, text=True).stdout)
    tmp.unlink()
    if skip:  # character offsets -> UTF-16 offsets
        skip = tuple(len(wrapped[:x].encode("utf-16-le")) // 2 for x in skip)
    hb, done = wrapped.encode("utf-16-le"), 0
    for f in sorted(frags, key=lambda f: f["start"], reverse=True):
        tr = words.get(f["text"])
        if tr is None or (skip and skip[0] <= f["start"] < skip[1]):
            continue
        new = js_literal(tr, f["quote"]) if f["kind"] == "s" else tr.replace("`", "'").replace("${", "$ {")
        hb = hb[: 2 * f["start"]] + new.encode("utf-16-le") + hb[2 * f["end"]:]
        done += 1
    out = hb.decode("utf-16-le")
    return (out[off:-len("</script>")] if is_js else out), done


NAME_RE = r"(\bCARDS\[[^\]]+\]|\.idx\]|\bcc|\bc|\bbc|\bbase)\.name\b"


def translate_cards(html: str, vh: str, code: str) -> tuple[str, str]:
    """The card data in this language: every display field (tools/tarot_reading_<code>.json, shared with the
    Celtic Cross game). name, img, arc and id stay English because the code looks cards up by them; dn / dn_l are
    the shown names and astro_en keeps the English astrology for cardNumber()."""
    reading = _load(f"tarot_reading_{code}.json")
    names = i18n.CARD_NAMES.get(code)
    if not reading or not names:
        return html, vh
    m = re.search(r"^const CARDS = (\[.*\]);$", html, re.M)
    if not m:
        sys.exit("build_vedic_tarot: the CARDS line was not found")
    missing = set()

    def tr_val(v, key=None):
        if key in ("name", "img", "arc", "id"):
            return v
        if isinstance(v, str):
            if v in reading:
                return reading[v]
            if re.search(r"[A-Za-z]{3}", v):
                missing.add(v)
            return v
        if isinstance(v, list):
            return [tr_val(x) for x in v]
        if isinstance(v, dict):
            return {k: tr_val(x, k) for k, x in v.items()}
        return v
    out = []
    for c in json.loads(m.group(1)):
        t = tr_val(c)
        t["astro_en"] = c["astro"]
        t["dn_l"] = names(c["name"])
        t["dn"] = t["dn_l"][:1].upper() + t["dn_l"][1:]
        out.append(t)
    html = html[: m.start(1)] + json.dumps(out, ensure_ascii=False) + html[m.end(1):]
    print(f"build_vedic_tarot: {code}: card text, {len(missing)} strings still English")
    html = apply(html, [
        ("function cardName(c){ if(c.name.startsWith('The ')) return 'the '+c.name.slice(4); return (c.arc!=='Major' || c.name==='Wheel of Fortune') ? 'the '+c.name : c.name; }",
         "function cardName(c){ return c.dn_l; }"),
        ("const m=/\\b(Sun|Moon|Jupiter|Rahu|Uranus|Mercury|Venus|Ketu|Neptune|Saturn|Mars)\\b/.exec(c.astro);",
         "const m=/\\b(Sun|Moon|Jupiter|Rahu|Uranus|Mercury|Venus|Ketu|Neptune|Saturn|Mars)\\b/.exec(c.astro_en);")],
        f"index.{code}.html")
    ce = re.search(r"^const CARDS = .*$", html, re.M).end()
    html = html[:ce] + re.sub(NAME_RE, r"\1.dn", html[ce:])
    vh = re.sub(NAME_RE, r"\1.dn", vh)
    # the suit is read from the English name
    vh = apply(vh, [("(/(Wands|Cups|Swords|Pentacles)/.exec(c.dn)", "(/(Wands|Cups|Swords|Pentacles)/.exec(c.name)")],
               f"vh.{code}.js")
    return html, vh


def display_names(vh: str, html: str, code: str) -> tuple[str, str]:
    """Show planet and sign names, and dates, in the page's language (the English names stay as keys)."""
    eng = "const ENG=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];"
    pn = json.dumps(i18n.PLANETS[code], ensure_ascii=False)
    for old, new in [
        (eng, "const ENG=" + json.dumps(i18n.SIGNS[code], ensure_ascii=False) + ";\n  const PN=n=>(" + pn + ")[n]||n;"),
        (".map(p=>p.name); }", ".map(p=>PN(p.name)); }"),        # natalIn
        ("===h); }", "===h).map(PN); }"),                          # nowIn
        ("(${p.md}–${p.ad})", "(${PN(p.md)}–${PN(p.ad)})"),        # dasha names
        ("(${c.g})</b>", "(${PN(c.g)})</b>"),                      # the card's planet
        ("Your ${c.g}, the planet", "Your ${PN(c.g)}, the planet"),
        ("ruled by ${g}, the same", "ruled by ${PN(g)}, the same"),
    ]:
        if vh.count(old) != 1:
            sys.exit(f"build_vedic_tarot ({code}): expected exactly one of {old[:60]!r}, found {vh.count(old)}")
        vh = vh.replace(old, new)
    for en, tr in i18n.PLANETS[code].items():  # the numbers grid (NUMS) in index.html
        old = f'planet:"{en}"'
        if html.count(old) != 1:
            sys.exit(f"build_vedic_tarot ({code}): expected exactly one of {old!r}")
        html = html.replace(old, f'planet:"{tr}"')
    loc = f"toLocaleDateString('{i18n.LOCALE[code]}',"
    return vh.replace("toLocaleDateString(undefined,", loc), html.replace("toLocaleDateString(undefined,", loc)


def build_lang(html: str, vh: str, code: str, L: dict) -> tuple[str, str]:
    """The game in another language (see tools/vedic_tarot_i18n.py)."""
    i = L["index"]
    html, vh = translate_cards(html, vh, code)
    parts = re.split(r"(<script[\s\S]*?</script>)", html)
    for n in range(0, len(parts), 2):
        seg = parts[n]
        for en, tr in i18n.PAGE.items():
            seg = re.sub(r">(\s*)" + re.escape(en) + r"(\s*)<", lambda m: ">" + m.group(1) + tr[i] + m.group(2) + "<", seg)
            for attr in ("placeholder", "aria-label", "title", "alt"):
                seg = seg.replace(f'{attr}="{en}"', f'{attr}="{tr[i]}"')
        parts[n] = seg
    html = "".join(parts)
    vh, html = display_names(vh, html, code)  # before the swap: it looks for the English code
    if code in ("zh", "ja"):  # a sentence may end in 。 here, not only in a full stop
        vh = vh.replace("replace(/\\.$/,'')", "replace(/[.。]$/,'')")
    for old, new in L.get("pre_patches", []):  # whole English templates whose word order changes
        if vh.count(old) == 1:
            vh = vh.replace(old, new)
        elif html.count(old) == 1:
            html = html.replace(old, new)
        else:
            sys.exit(f"build_vedic_tarot ({code}): pre-patch expected exactly one of {old[:60]!r}")
    words = {en: tr[i] for en, tr in i18n.CODE.items()}
    words.update(_load(f"vedic_tarot_glue_{code}.json"))  # the reading text in the scripts
    cl = re.search(r"^const CARDS = .*$", html, re.M)
    html, n1 = swap_strings(html, words, f"{code}.html", skip=cl.span() if cl else None)
    vh, n2 = swap_strings(vh, words, f"{code}.vh.js")
    for old, new in i18n.TEMPLATE_PATCHES.get(code, []) + L.get("patches", []):
        if vh.count(old) == 1:
            vh = vh.replace(old, new)
        elif html.count(old) == 1:
            html = html.replace(old, new)
        elif new in vh or new in html:
            pass  # already done by the glue
        else:
            sys.exit(f"build_vedic_tarot ({code}): expected exactly one of {old[:60]!r}")
    for old, new in [('<html lang="en">', f'<html lang="{L["html"]}">'),
                     (f"<title>{TITLE}</title>", f"<title>{L['title']}</title>"),
                     ('<script src="vh.js"></script>', f'<script src="vh.{code}.js"></script>')]:
        if html.count(old) != 1:
            sys.exit(f"build_vedic_tarot ({code}): expected exactly one of {old[:60]!r}, found {html.count(old)}")
        html = html.replace(old, new)
    print(f"build_vedic_tarot: {code}: {n1 + n2} script strings translated")
    return html, vh


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(pathlib.Path(sys.argv[1]).resolve())
