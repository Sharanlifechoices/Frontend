"""Builds the website copy of Sharan's "NumberSaySo Guide" app (a claude.ai artifact) into public/numbersayso/.

Usage:  python3 -I tools/build_numbersayso.py <folder with the artifact's index.html, books/, img/>

What it changes, so the app can live on www.my-lifechoices.com:
- Book chapters are kept in full (Sharan chose this on 2026-12-05, knowing the chapter text is then public).
  To show only a preview instead, set PREVIEW_ONLY = True.
- "Buy my book" and the site link open the website's own pages instead of WhatsApp / a new tab.
- The details form uses the same consent wording as the backend and adds the optional news tick box.
- A small bridge tells the surrounding page (/free-reading) what happened, so the website can save the
  person in the CRM (only after they tick the consent box) and count readings in Google Analytics.
Run it again whenever Sharan updates the artifact.
"""
import json, re, shutil, sys
from pathlib import Path

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "numbersayso"
PREVIEW_ONLY = False
STORY_WORDS, TEACH_WORDS = 70, 90

# Must match NUMBERSAYSO_CONSENT_TEXT (backend leads router) and MARKETING_CONSENT_TEXT (backend enquiries router).
CONSENT = "I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me by email, phone or WhatsApp about my reading."
MARKETING = "Also send me occasional news about retreats, books and events. I can unsubscribe at any time."


def words(t, n):
    w = re.sub(r"\s+", " ", str(t or "")).strip().split(" ")
    return "" if not w or w == [""] else " ".join(w[:n]) + ("…" if len(w) > n else "")


def plain(t):
    # Sharan's house style: plain hyphens, no long dashes.
    return re.sub(r"\s*[—–]\s*", " - ", t)


def rep(html, old, new, count=1):
    n = html.count(old)
    if n != count:
        sys.exit(f"expected {count} x {old[:70]!r}, found {n}: the artifact changed, update this script")
    return html.replace(old, new)


def build():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "books").mkdir(parents=True)
    shutil.copytree(SRC / "img", OUT / "img")
    for f in sorted((SRC / "books").glob("*.json")):
        book = json.loads(f.read_text(encoding="utf-8"))
        short = {}
        for key, ch in book.items():
            cut = (lambda t, n: words(t, n)) if PREVIEW_ONLY else (lambda t, n: str(t or ""))
            short[key] = {"title": plain(ch.get("title", "")), "story": plain(cut(ch.get("story"), STORY_WORDS))}
            if ch.get("teach"):
                short[key]["teach"] = plain(cut(ch["teach"], TEACH_WORDS))
        (OUT / "books" / f.name).write_text(json.dumps(short, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    h = (SRC / "index.html").read_text(encoding="utf-8")
    # Site link and "Buy my book" stay on the website.
    h = rep(h, '<a class="btn" href="https://www.my-lifechoices.com" target="_blank" rel="noopener">my-lifechoices.com</a>',
            '<a class="btn" href="/" target="_top">my-lifechoices.com</a>')
    h = rep(h, '<a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/6589220656?text=${encodeURIComponent(`Hi Sharan Ji Baba, I would like to buy Book ${R}: The ${a.arch}.`)}">Buy my book</a>',
            '<a class="btn primary" target="_top" href="/books/${R}" onclick="lcPost(\'buy_book\',{number:${R}})">Buy my book</a>')
    # Chapters: after each one, the way to buy the book on the website.
    h = rep(h, '${fmt(body)}</details>`;',
            '${fmt(body)}<p><a class="btn" target="_top" href="/books/${G.R}" onclick="lcPost(\'buy_book\',{number:G.R})">${PREVIEW_LABEL}</a></p></details>`;'.replace("${PREVIEW_LABEL}", "Read the full chapter in my book" if PREVIEW_ONLY else "Get my book"))
    # The visitor cannot use an "upload your own intro video" control; hide it on the website.
    h = rep(h, '<details><summary class="note">Intro video</summary>', '<details class="hide"><summary class="note">Intro video</summary>')
    # Consent wording matches the backend; optional news tick box.
    h = rep(h, '<input type="checkbox" id="ldOk"> I agree to share these details with SharanJi Baba for my reading.</label>',
            f'<input type="checkbox" id="ldOk"> {CONSENT}</label>\n'
            f'<label class="full row" style="text-transform:none;letter-spacing:0;font-size:.85rem"><input type="checkbox" id="ldNews"> {MARKETING}</label>')
    h = rep(h, ',phone:f("ldPhone").value.trim()};', ',phone:f("ldPhone").value.trim(),news:!!(f("ldNews")&&f("ldNews").checked)};')
    # Tell the website what happened (it saves the lead and counts the reading).
    h = rep(h, 'f("pdfBtn").onclick=()=>{if(readLead())makePdf()};',
            'f("pdfBtn").onclick=()=>{if(readLead()){lcLead("pdf");makePdf()}};')
    h = rep(h, 'f("waBtn").onclick=()=>{if(readLead())sendWa()};',
            'f("waBtn").onclick=()=>{if(readLead()){lcLead("whatsapp");sendWa()}};')
    h = rep(h, 'f("deepBtn").onclick=()=>{if(readLead())sendDeep()};',
            'f("deepBtn").onclick=()=>{if(readLead()){const dt=document.getElementById("dpDate").value,tm=document.getElementById("dpTime").value;if(dt)lcLead("deep_reading",dt+" "+tm+" (Singapore time)");sendDeep()}};')
    h = rep(h, 'start(d,m,y);startTimer();narrateFrom(0);',
            'start(d,m,y);startTimer();narrateFrom(0);lcPost("reading_start",{mode:MODE,number:G.R});')
    bridge = """<script>
/* ---------- website bridge (added by tools/build_numbersayso.py) ----------
   The website page around this app (/free-reading) saves the person in the CRM, only after they tick the
   consent box, and counts readings in Google Analytics. Outside the website this does nothing. */
function lcPost(type,data){try{if(window.parent&&window.parent!==window)window.parent.postMessage(Object.assign({source:"numbersayso",type:type},data||{}),location.origin)}catch(e){}}
function lcLead(action,slot){
  if(!LEAD||!LEAD.ok)return;
  const p=String(LEAD.dob||"").match(/^(\\d{1,2})\\/(\\d{1,2})\\/(\\d{4})$/);
  lcPost("lead",{action:action,lead:{name:LEAD.name,email:LEAD.email,phone:LEAD.wa,dob:p?`${p[3]}-${p[2].padStart(2,"0")}-${p[1].padStart(2,"0")}`:"",
    marketing_consent:!!LEAD.news,details:{action:action,mode:MODE,number:G?G.R:null,country:LEAD.country||"",birth_time:LEAD.time||"",birth_place:LEAD.place||"",preferred_slot:slot||""}}});
}
</script>
</body>"""
    h = rep(h, "</body>", bridge)
    h = h.replace("<title>NumberSaySo Guide</title>", "<title>NumberSaySo Guide - Free Reading | My LifeChoices</title>")
    # Plain hyphens in the visible text, but leave the PDF maker's character clean-up line as it is.
    h = "\n".join(line if "const clean=" in line else plain(line) for line in h.split("\n"))
    (OUT / "index.html").write_text(h, encoding="utf-8")
    print("built", OUT)


build()
