#!/usr/bin/env python3
"""Build the website copy of Sharan's "Tarot with Baba Ji - reading game" artifact.

    python3 -I tools/build_tarot.py <artifact folder>

The artifact folder holds the artifact's index.html, cards/ (78 Rider-Waite cards + 22 Marseille majors) and
cover.jpg. The output goes to public/tarot-app/, which /free-tarot frames full screen (src/pages/FreeTarot.jsx).
Do not hand-edit public/tarot-app/index.html: change the artifact, then run this again.

What changes from the artifact (the game itself is unchanged):
- Baba Ji's clips and poster come from the site's own public/baba/ (the same files as the free reading app).
- Website mode is on whenever Claude is not around (also on Vercel test links), so the book links stay on the site.
- An optional "Are you a twin?" question with a gentle note for twins; the answer and the birth time go with
  the lead (Sharan, 2026-12-23).
- The tick box in the PDF form shows the consent wording the backend stores (TAROT_CONSENT_TEXT, Backend
  app/modules/leads/router.py); keep the two the same.
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tarot_i18n  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "tarot-app"

TAROT_CONSENT_TEXT = ("I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me "
                      "by email about my tarot reading.")

TWIN_NOTE = ("Twins share a birth date, but the time of birth sets each twin apart, and twins often show "
             "opposite sides of the same numbers. Add your birth time if you know it - Baba Ji looks at both "
             "charts and does his best for you.")

PATCHES = [
    # Baba Ji's welcome video: the site's own clips
    ('poster="baba/poster.jpg"', 'poster="/baba/poster.jpg"'),
    ("vid.src=`baba/${name}.mp4`", "vid.src=`/baba/${name}.mp4`"),
    ("fetch(`baba/${name}.json`)", "fetch(`/baba/${name}.json`)"),
    # website mode wherever Claude is not around (my-lifechoices.com, localhost and the Vercel test links)
    ("const ON_SITE=/(^|\\.)my-lifechoices\\.com$/.test(location.hostname)||/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)&&!window.claude;",
     "const ON_SITE=!window.claude;"),
    # the consent wording the backend stores with the lead
    ('<input type="checkbox" id="dConsent"> Happy to receive follow-up emails from My LifeChoices</label>',
     f'<input type="checkbox" id="dConsent"> {TAROT_CONSENT_TEXT}</label>'),
    # "Are you a twin?" (Sharan, 2026-12-23): twins share a birth date but differ by birth time, so both
    # charts are read and Baba Ji does his best. Optional; saved with the lead (twin, birth_time).
    ('<datalist id="placeList"></datalist></div>\n',
     '<datalist id="placeList"></datalist></div>\n'
     '  <div class="field"><label for="twin">Are you a twin? <span class="opt">optional</span></label>'
     '<select id="twin"><option value="">Choose</option><option value="no">No</option><option value="yes">Yes</option></select></div>\n'),
    ('  <label class="check"><input type="checkbox" id="reversals"> Allow reversed cards</label>\n</section>',
     '  <label class="check"><input type="checkbox" id="reversals"> Allow reversed cards</label>\n'
     f'  <p class="note" id="twinNote" hidden style="grid-column:1/-1;margin:0">{TWIN_NOTE}</p>\n</section>'),
    ("// Tell the website page what happened",
     "// Twins: show the gentle note when the reader says they are a twin.\n"
     "$('twin').addEventListener('change',()=>{ $('twinNote').hidden=$('twin').value!=='yes'; });\n"
     "// Tell the website page what happened"),
    ("question:$('question').value.trim().slice(0,200)}",
     "question:$('question').value.trim().slice(0,200),"
     "birth_time:(/^([01]?\\d|2[0-3]):[0-5]\\d$/.test($('btime').value.trim())?$('btime').value.trim():''),"
     "twin:$('twin').value?$('twin').value==='yes':undefined}"),
    # page language and title for the website
    ("<!doctype html><html><head>", '<!doctype html><html lang="en"><head><title>Tarot with Baba Ji - My LifeChoices</title>'),
    ("<title>Tarot with Baba Ji – Vedic · NumberSaySo · Tarot</title>\n", ""),
]


def main(src: pathlib.Path) -> None:
    html = (src / "index.html").read_text(encoding="utf-8")
    for old, new in PATCHES:
        if html.count(old) != 1:
            sys.exit(f"build_tarot: expected exactly one of {old[:70]!r} in the artifact, found {html.count(old)}")
        html = html.replace(old, new)
    cards = sorted((src / "cards").glob("*.jpg"))
    if len(cards) != 100:
        sys.exit(f"build_tarot: expected 100 card pictures in {src / 'cards'}, found {len(cards)}")
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "cards").mkdir(parents=True)
    for c in cards:
        shutil.copy2(c, OUT / "cards" / c.name)
    shutil.copy2(src / "cover.jpg", OUT / "cover.jpg")
    (OUT / "index.html").write_text(html, encoding="utf-8")
    for code, L in tarot_i18n.LANGS.items():
        (OUT / f"index.{code}.html").write_text(build_lang(html, code, L), encoding="utf-8")
    print(f"build_tarot: wrote {OUT.relative_to(ROOT)} ({len(cards)} cards, EN + {', '.join(tarot_i18n.LANGS)})")


def _load(name):
    path = ROOT / "tools" / name
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def js_literal(text, quote):
    body = text.replace("\\", "\\\\").replace("\n", "\\n").replace(quote, "\\" + quote)
    return quote + body + quote


def build_lang(html: str, code: str, L: dict) -> str:
    """The game in another language (Sharan, 2026-12-27): see tools/tarot_i18n.py for what is translated."""
    i = L["index"]
    reading = _load(f"tarot_reading_{code}.json")  # card meanings: English -> this language
    glue = _load(f"tarot_glue_{code}.json")        # the rest of the reading text in the scripts
    names = tarot_i18n.CARD_NAMES.get(code)
    # 0. The card data: every display field in this language. name, img, arc and id stay English (the code looks
    #    cards up by them); dn / dn_l are the shown names and astro_en keeps the English astrology for cardNumber().
    m = re.search(r"^const CARDS = (\[.*\]);$", html, re.M)
    if not m:
        sys.exit("build_tarot: the CARDS line was not found")
    cards, missing = json.loads(m.group(1)), set()

    def tr_val(v, key=None):
        if key in ("name", "img", "arc", "id"):
            return v
        if isinstance(v, str):
            if v in reading:
                return reading[v]
            if reading and re.search(r"[A-Za-z]{3}", v):
                missing.add(v)
            return v
        if isinstance(v, list):
            return [tr_val(x) for x in v]
        if isinstance(v, dict):
            return {k: tr_val(x, k) for k, x in v.items()}
        return v
    out = []
    for c in cards:
        t = tr_val(c)
        if names:
            t["astro_en"] = c["astro"]
            t["dn_l"] = names(c["name"])
            t["dn"] = t["dn_l"][:1].upper() + t["dn_l"][1:]
        out.append(t)
    html = html[: m.start(1)] + json.dumps(out, ensure_ascii=False) + html[m.end(1):]
    if reading:
        print(f"build_tarot: {code}: card text {len(missing)} strings still English")
    if names:
        # shown card names in this language; lookups keep the English name
        for old, new in [
            ("function cardName(c){ if(c.name.startsWith('The ')) return 'the '+c.name.slice(4); return (c.arc!=='Major' || c.name==='Wheel of Fortune') ? 'the '+c.name : c.name; }",
             "function cardName(c){ return c.dn_l; }"),
            ("const m=/\\b(Sun|Moon|Jupiter|Rahu|Uranus|Mercury|Venus|Ketu|Neptune|Saturn|Mars)\\b/.exec(c.astro);",
             "const m=/\\b(Sun|Moon|Jupiter|Rahu|Uranus|Mercury|Venus|Ketu|Neptune|Saturn|Mars)\\b/.exec(c.astro_en);")]:
            if html.count(old) != 1:
                sys.exit(f"build_tarot ({code}): expected exactly one of {old[:60]!r}, found {html.count(old)}")
            html = html.replace(old, new)
        cs, ce = re.search(r"^const CARDS = .*$", html, re.M).span()
        rest = re.sub(r"(\bCARDS\[[^\]]+\]|\.idx\]|\bc|\bbc|\bbase)\.name\b", r"\1.dn", html[ce:])
        html = html[:ce] + rest
    # 1. Text in the page's markup (outside the scripts).
    parts = re.split(r"(<script[\s\S]*?</script>)", html)
    for n in range(0, len(parts), 2):
        seg = parts[n]
        for en, tr in tarot_i18n.PAGE.items():
            seg = re.sub(r">(\s*)" + re.escape(en) + r"(\s*)<", lambda m: ">" + m.group(1) + tr[i] + m.group(2) + "<", seg)
            for attr in ("placeholder", "aria-label", "title", "alt"):
                seg = seg.replace(f'{attr}="{en}"', f'{attr}="{tr[i]}"')
        parts[n] = seg
    html = "".join(parts)
    # 2. Text inside the scripts, as whole JavaScript strings (positions from tools/numbersayso_strings.cjs).
    words = {en: tr[i] for en, tr in {**tarot_i18n.CODE, **tarot_i18n.READING}.items()}
    words.update(glue)
    tmp = OUT / f"_{code}_tmp.html"
    tmp.write_text(html, encoding="utf-8")
    frags = json.loads(subprocess.run(["node", str(ROOT / "tools" / "numbersayso_strings.cjs"), str(tmp)],
                                      check=True, capture_output=True, text=True).stdout)
    tmp.unlink()
    hb, done = html.encode("utf-16-le"), 0
    cs, ce = re.search(r"^const CARDS = .*$", html, re.M).span()
    cs, ce = len(html[:cs].encode("utf-16-le")) // 2, len(html[:ce].encode("utf-16-le")) // 2
    for f in sorted(frags, key=lambda f: f["start"], reverse=True):
        tr = words.get(f["text"])
        if tr is None or cs <= f["start"] < ce:  # the card data is done above (its names are lookups)
            continue
        new = js_literal(tr, f["quote"]) if f["kind"] == "s" else tr.replace("`", "'").replace("${", "$ {")
        hb = hb[: 2 * f["start"]] + new.encode("utf-16-le") + hb[2 * f["end"]:]
        done += 1
    html = hb.decode("utf-16-le")
    # 3. Baba Ji speaks this language (public/baba/<lang>/, HeyGen Video Translate); his captions are already
    #    in the picture, so no English caption cues.
    for old, new in L.get("patches", []) + [("vid.src=`/baba/${name}.mp4`", f"vid.src=`/baba/{code}/${{name}}.mp4`"),
                     ("fetch(`/baba/${name}.json`)", "Promise.resolve({ok:false})"),
                     ('<html lang="en">', f'<html lang="{L['html']}">'),
                     ("<title>Tarot with Baba Ji - My LifeChoices</title>", f"<title>{L['title']}</title>")]:
        if html.count(old) != 1:
            sys.exit(f"build_tarot ({code}): expected exactly one of {old[:60]!r}, found {html.count(old)}")
        html = html.replace(old, new)
    print(f"build_tarot: {code}: {done} script strings translated")
    return html


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(pathlib.Path(sys.argv[1]).resolve())
