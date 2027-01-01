"""Builds the website copy of Sharan's "NumberSaySo Guide" app (a claude.ai artifact) into public/numbersayso/.

Usage:  python3 -I tools/build_numbersayso.py <folder with the artifact's index.html, books/, img/>

What it changes, so the app can live on www.my-lifechoices.com:
- Book chapters show only a preview (about 70-90 words each), so the full books can't be copied from the site
  (Sharan, 2026-12-23, security fixes; earlier, 2026-12-05, they were shown in full). PREVIEW_ONLY = False shows them in full.
- "Buy my book" and the site link open the website's own pages instead of WhatsApp / a new tab.
- The details form uses the same consent wording as the backend and adds the optional news tick box.
- A small bridge tells the surrounding page (/free-reading) what happened, so the website can save the
  person in the CRM (only after they tick the consent box) and count readings in Google Analytics.
- Calmer screen (Sharan, 2026-12-05): the guide speaks each chapter, so the screen shows only the chapter title,
  the hook, the number circles and pictures, up to 3 short key points and anything to tap (forms, buttons,
  booking). The rest moves behind "Read the full text". The caption under the guide shows the sentence being
  spoken instead of the whole chapter. Set CALM = False to show everything as in the artifact.
- Simplified Chinese copy (Sharan, 2026-12-05): index.zh.html, opened from /zh/free-reading. Every piece of text
  in the app's scripts is looked up in tools/numbersayso_zh.json (English -> Chinese) and swapped in place, so the
  code stays the same; anything missing there simply stays English. The guide picks a Chinese female voice, the
  PDF is drawn as pictures so Chinese characters print, planet and element names are shown in Chinese, and the
  long book passages stay English (the books are English), as Sharan chose.
Run it again whenever Sharan updates the artifact.
"""
import json
import os, re, shutil, subprocess, sys
from pathlib import Path

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "numbersayso"
PREVIEW_ONLY = True
CALM = True
STORY_WORDS, TEACH_WORDS = 70, 90

# Must match NUMBERSAYSO_CONSENT_TEXT (backend leads router) and MARKETING_CONSENT_TEXT (backend enquiries router).
CONSENT = "I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me by email, phone or WhatsApp about my reading."
MARKETING = "Also send me occasional news about retreats, books and events. I can unsubscribe at any time."


CALM_CSS = """
/* calmer screen on the website (tools/build_numbersayso.py) */
#reading .chak>span:last-child{display:none}
#reading .chak{grid-template-columns:22px 1fr 36px}
#reading .bookhead .story{display:none}
.keypts{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px}
.keypts li::marker{color:var(--gold)}
.caption{max-height:12.5em;overflow:auto}
details.fulltext{border-top:1px solid var(--line);padding-top:10px}
details.fulltext>summary{cursor:pointer;color:var(--gold);font-weight:700;font-size:.9rem;list-style:none}
details.fulltext>summary::-webkit-details-marker{display:none}
details.fulltext>summary::before{content:"+ "}
details.fulltext[open]>summary::before{content:"- "}
details.fulltext>.ft{display:flex;flex-direction:column;gap:12px;margin-top:10px}
"""

CALM_JS = """<script>
/* Calmer screen (added by tools/build_numbersayso.py): keep the title, hook, circles, pictures, a few key points
   and everything to tap; move the rest behind "Read the full text". The voice still reads the whole chapter. */
let LC_FULL=false;
function lcFirst(t){t=String(t||"").replace(/\\s+/g," ").trim();const m=t.match(/^.{20,}?[.!?](\\s|$)/);t=m?m[0].trim():t;return t.length>130?t.slice(0,127).replace(/\\s\\S*$/,"")+"…":t}
function lcCalm(el){
  if(!el)return;const kids=[...el.children],keep=[],hide=[];
  const tappable=n=>!n.matches("details")&&(n.matches("form,.card,.dob,.bookhead,.stars")||n.querySelector("a,button,input,select,textarea"));
  kids.forEach((n,i)=>{
    const prev=kids[i-1];
    if(n.matches(".eyebrow,h2,p.story,.pair,.chak")||tappable(n)||(prev&&prev.matches(".dob"))||(n.matches("p.note")&&prev&&prev.matches(".stars"))||(n.matches("h3")&&kids[i+1]&&kids[i+1].matches(".stars")))keep.push(n);else hide.push(n)});
  if(!hide.length)return;
  const visual=keep.some(n=>n.matches(".pair,.chak,.bookhead,form,.dob"));
  const pts=[];
  if(!visual)hide.forEach(n=>{if(pts.length>=3||n.matches("details,p.note,h3")||n.querySelector("svg"))return;
    const items=n.matches("ul")?[...n.children].slice(0,2):[n];items.forEach(x=>{const t=lcFirst(x.textContent);if(t&&!/^•/.test(t)&&pts.length<3)pts.push(t)})});
  const d=document.createElement("details");d.className="fulltext";d.open=LC_FULL;
  d.innerHTML='<summary>Read the full text</summary><div class="ft"></div>';d.addEventListener("toggle",()=>{LC_FULL=d.open});
  const ft=d.lastChild;hide.forEach(n=>{if(n.matches("details.book"))n.open=false;ft.appendChild(n)});
  let anchor=[...keep].reverse().find(n=>n.matches(".eyebrow,h2,p.story,.pair,.chak,.stars,p.note"));
  if(pts.length){const ul=document.createElement("ul");ul.className="keypts";pts.forEach(t=>{const li=document.createElement("li");li.textContent=t;ul.appendChild(li)});
    if(anchor)anchor.after(ul);else el.prepend(ul);anchor=ul}
  if(anchor&&!keep.slice(keep.indexOf(anchor)+1).length)anchor.after(d);else el.appendChild(d);
}
window.lcCalm=lcCalm;try{if(G)render()}catch(e){}
</script>
"""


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

    # The free reading app (index.html) and, when the artifact has it, the Numerology page's widget grid
    # (widget.html). Both go through the same steps and languages. Sharan 2026-12-20: the free reading app shows
    # the same widget sky as the Numerology page ("keep everything consistent"), so after both are built the
    # widget's sky block is copied into each app file (tools/numbersayso_widget_to_app.py).
    def make(stem):
        h = (SRC / f"{stem}.html").read_text(encoding="utf-8")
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
        # Sharan (2026-12-11): Talk with Baba Ji. The website shows Baba's ElevenLabs button (BabaWidget.jsx)
        # with the visitor's first name and the number of the birth date in their blueprint.
        h = rep(h, '<button id="babaSkip" type="button">Skip ›</button></div>',
                '<button id="babaSkip" type="button">Skip ›</button><button id="babaTalk" type="button" class="primary">Talk with Baba Ji</button></div>')
        h = rep(h, "</body>", '<script>{const bt=document.getElementById("babaTalk");if(bt)bt.onclick=()=>{lcPost("baba_talk",{number:(typeof G!=="undefined"&&G)?G.R:null,name:NAME||""})};}</script></body>')
        h = rep(h, 'start(d,m,y);babaLabel();playBaba(',
                'start(d,m,y);babaLabel();lcPost("reading_start",{mode:MODE,number:G.R});playBaba(')
        # Sharan (2026-12-05): clients don't need the letter labels (A B C, L-Z, 9) beside the number circles.
        # Since 2026-12-11 the artifact itself has no letter labels; these only apply to an older artifact.
        for old in ['<text x="${x}" y="${y-r-5}" text-anchor="middle" font-size="9" fill="var(--muted)">${k}</text>',
                    '<text x="${x}" y="${y+28}" text-anchor="middle" font-size="9" fill="var(--muted)">${k==="F"?"9":k}</text>']:
            if old in h:
                h = rep(h, old, '')
        # Sharan (2026-12-05): no grid letters in what clients read or hear; sentences reworded to stay correct.
        for a, b in [
            ("The top four are your destiny numbers, L M N O. Each pair below them adds up into the next circle, until everything meets in Y, Z and the 9 at the base.",
             "The top four are your destiny numbers. Each pair below them adds up into the next circle, until everything meets in the last two circles and the 9 at the base."),
            ("and your central number R is <b>${R}</b>", "and your central number is <b>${R}</b>"),
            ('pairRow("Behaviour · LM"', 'pairRow("Behaviour"'),
            ('pairRow("Behaviour · NO"', 'pairRow("Behaviour"'),
            ('pairRow("Personality · PQ"', 'pairRow("Personality"'),
            ('pairRow("Outcome challenges · ST"', 'pairRow("Outcome challenges"'),
            ('pairRow("Outcome strengths · UV"', 'pairRow("Outcome strengths"'),
            ('pairRow("Destination · WX"', 'pairRow("Destination"'),
            ('pairRow("Destiny success · YZ9"', 'pairRow("Destiny success"'),
            ("P = ${g.P} is your personality's growth area; Q = ${g.Q} is your personality's strength.",
             "Your personality's growth area is ${g.P}, and its strength is ${g.Q}."),
            ("<b>Mother · H3 = ${g.H3}</b>", "<b>Mother's line · ${g.H3}</b>"),
            ("<b>Father · H4 = ${g.H4}</b>", "<b>Father's line · ${g.H4}</b>"),
            ('why.push("ST golden "+g.S+g.T)', 'why.push("golden challenge pair "+g.S+g.T)'),
            ('why.push("UV golden "+g.U+g.V)', 'why.push("golden strength pair "+g.U+g.V)'),
            ('why.push("YZ9 golden "+g.Y+g.Z+"9")', 'why.push("golden success code "+g.Y+g.Z+"9")'),
            ('why.push("PQ golden "+g.P+g.Q)', 'why.push("golden personality pair "+g.P+g.Q)'),
            ('why.push("WXCYZ holds all five elements")', 'why.push("all five elements in your destiny circles")'),
            ("your day sits at <b>${sl} = ${td[sl]}</b>", "your day sits at <b>${td[sl]}</b>"),
            ('para(gridLine(G),10.5,', 'para(lcGridPlain(G),10.5,'),
        ]:
            # Since 2026-12-11 the artifact already has these rewordings (all but the PDF line); apply what is left.
            if a in h:
                h = rep(h, a, b)
        # Sharan (2026-12-05): the default browser voice sounded droning and slow. Put the clearest voices first
        # (Microsoft "Natural"/"Online" neural voices, Google UK/US English, Apple Daniel/Samantha), pick the best one
        # automatically. Sharan (later 2026-12-05): use the lady's voice (Google UK English Female, else a female
        # neural voice) and slow her a little, to rate 1.0.
        h = rep(h, 'if(window.speechSynthesis){speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).forEach(v=>opts.push({v:"web:"+v.name,l:v.name}))}',
                'if(window.speechSynthesis){lcRankVoices(speechSynthesis.getVoices()).forEach(v=>opts.push({v:"web:"+v.name,l:v.name.replace(/^Microsoft |^Google /,"").replace(/ - English.*| Online \\(Natural\\)/,"")}))}')
        h = rep(h, 'const keep=voiceSel.value;voiceSel.innerHTML=',
                'const keep=voiceSel.dataset.picked?voiceSel.value:(opts[0]&&opts[0].v);voiceSel.innerHTML=')
        # Sharan (2026-12-05): in the Relationships chapter give the reader about 7 seconds to type the other
        # person's date of birth before the guide moves on, and keep waiting while they are still typing (max 1 min).
        h = rep(h, '    await sleep(700);\n',
                '    if(CH[k].id==="love"){const t0=Date.now();while(id===NARR&&(Date.now()-t0<7000||(["pd","pm","py"].includes((document.activeElement||{}).id)&&Date.now()-t0<60000)))await sleep(250)}\n'
                '    await sleep(700);\n')
        h = rep(h, 'u.rate=.95;', 'u.rate=1.0;')  # Sharan: the lady's voice, a touch slower than 1.06
        h = rep(h, 'if(window.speechSynthesis){speechSynthesis.onvoiceschanged=fillVoices}',
                'voiceSel.addEventListener("change",()=>{voiceSel.dataset.picked="1"});\n'
                'function lcRankVoices(list){const en=list.filter(v=>/^en/i.test(v.lang));'
                'const score=v=>{const n=v.name;if(/Google UK English Female/i.test(n))return 0;if(/(Libby|Sonia|Maisie|Natasha|Aria|Jenny|Emma|Ava|Michelle|Clara|Neerja).*(Natural|Online)/i.test(n))return 1;if(/Natural|Online/i.test(n))return 2;if(/Serena|Kate|Stephanie|Samantha|Karen|Moira|Tessa/i.test(n))return 2.5;if(/Google UK English Male/i.test(n))return 3;'
                'if(/Google US English/i.test(n))return 3.5;if(/Daniel/i.test(n))return 4;if(/Google/i.test(n))return 5;'
                'if(/David|Zira|Mark|Hazel|George|Susan|eSpeak|Fred|Albert/i.test(n))return 9;return 6};'
                'return en.map((v,i)=>[score(v),i,v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}\n'
                'if(window.speechSynthesis){speechSynthesis.onvoiceschanged=fillVoices}')
        if CALM:
            h = rep(h, 'document.getElementById("reading").innerHTML=c.h;',
                    'document.getElementById("reading").innerHTML=c.h;if(window.lcCalm)lcCalm(document.getElementById("reading"));')
            h = rep(h, 'function speakText(text,id){\n  setCaption(text);',
                    'function speakText(text,id){\n  {const v0=voiceSel.value||"";setCaption(window.speechSynthesis&&v0!=="none"&&!v0.startsWith("claude:")?((text.match(/[^.!?]+[.!?]*/)||[text])[0]).trim():text)}')
            h = rep(h, 'u.onstart=()=>speaking=true;', 'u.onstart=()=>{speaking=true;setCaption(p.trim())};')
            h = rep(h, "</style>", CALM_CSS + "</style>")
            h = rep(h, "</body>", CALM_JS + "</body>")
        bridge = """<script>
/* ---------- website bridge (added by tools/build_numbersayso.py) ----------
   The website page around this app (/free-reading) saves the person in the CRM, only after they tick the
   consent box, and counts readings in Google Analytics. Outside the website this does nothing. */
function lcGridPlain(g){return `Destiny numbers ${g.L} ${g.M} ${g.N} ${g.O} · Central number ${g.R} · Personality ${g.P}${g.Q} · Outcome ${g.S}${g.T} and ${g.U}${g.V} · Destination ${g.W}${g.X} · Success code ${g.Y}${g.Z}9`}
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
        (OUT / f"{stem}.html").write_text(h, encoding="utf-8")
        for L in (ZH, JA, ES):
            (OUT / f"{stem}.{L['code']}.html").write_text(build_lang(h, L), encoding="utf-8")
    make("index")
    if (SRC / "widget.html").exists():
        make("widget")
        import subprocess
        for sfx in ("", ".zh", ".ja", ".es"):
            subprocess.run([sys.executable, "-I", str(Path(__file__).with_name("numbersayso_widget_to_app.py")),
                            str(OUT / f"widget{sfx}.html"), str(OUT / f"index{sfx}.html")], check=True)
    # Sharan 2026-12-23: the optional "Are you a twin?" question beside the birth time (tools/numbersayso_twin.py).
    for lang, sfx in (("en", ""), ("zh", ".zh"), ("ja", ".ja"), ("es", ".es")):
        subprocess.run([sys.executable, "-I", str(Path(__file__).with_name("numbersayso_twin.py")),
                        str(OUT / f"index{sfx}.html"), lang], check=True)
        # Sharan 2026-12-28: Baba Ji's video plays smoothly (tools/numbersayso_smooth_video.py).
        subprocess.run([sys.executable, "-I", str(Path(__file__).with_name("numbersayso_smooth_video.py")),
                        str(OUT / f"index{sfx}.html")], check=True)
        # Sharan 2026-12-29: Baba Ji starts as soon as the page opens (tools/numbersayso_autoplay.py).
        subprocess.run([sys.executable, "-I", str(Path(__file__).with_name("numbersayso_autoplay.py")),
                        str(OUT / f"index{sfx}.html")], check=True)
    print("built", OUT)


# ---------- Simplified Chinese copy (index.zh.html) ----------
ZH_FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif'

# Code changes made before the text is swapped, so Chinese word order works (English connectors such as
# "at", "in", "to" are not translated on their own).
ZH_BEFORE = [
    # name's blueprint
    ('esc(NAME)+"\'s":"Your"} blueprint</h2>', 'esc(NAME)+"的":"您的"} blueprint</h2>'),
    # the book passages are English: no English story on screen and no English read aloud by a Chinese voice
    ('${B?`<p class="story">${esc(firstWords(B.prologue.story,90))}</p>`:\'<p class="note">Opening your book…</p>\'}',
     '${\'<p class="note">这本书目前只有英文版。</p>\'}'),
    # what the deeper reading covers, in Chinese instead of the English book chapter titles
    ('${["vedic","houses","signs","nakshatras","grid","cycles","code"].map(k=>`<li>${esc(BOOKS[R][k].title)}</li>`).join("")}',
     '${["吠陀占星","十二宫","星座","星宿（nakshatra）","九宫格","人生周期","您的成功密码"].map(k=>`<li>${k}</li>`).join("")}'),
    ('t.textContent=`${m}:${String(sec).padStart(2,"0")} left`', 't.textContent=`剩余 ${m}:${String(sec).padStart(2,"0")}`'),
    ('the cosmic blueprint of ${a.book}. `+(B?firstWords(B.prologue.story,80):"")', 'the cosmic blueprint of ${a.book}。`'),
    ('function bookSpeak(key,n=170){', 'function bookSpeak(key,n=170){return "";'),
    # deeper reading word order
    ('${b.y} at ${esc(b.tlabel)} in ${esc(b.place)} (UTC', '${b.y} ${esc(b.tlabel)}，${esc(b.place)} (UTC'),
    ('${k} brings ${NUM[PNUM[k]].kw} here.', '${k}把${NUM[PNUM[k]].kw} here.'),
    ('${x.lord} from ${fmtD(x.start)}', '${x.lord}，始于 ${fmtD(x.start)}'),
    ('for ${now.getFullYear()} is ${py.n}.', 'for ${now.getFullYear()}）是 ${py.n}。'),
    ('${tr.Jupiter.house} expands ${', '${tr.Jupiter.house}，扩展 ${'),
    # PDF: Chinese chakra line, no English remedy passage
    ('para("Chakras: "+chakLine(G)', 'para("Chakras: "+zChak(G)'),
    ('para("Your remedy",13,"bold",[150,110,20],2);para(firstWords(BK.remedy.teach,230))', ''),
]
ZH_BEFORE_ALL = [
    (')} to ${fmtD(', ')} 至 ${fmtD('),
    ('.split(",")[0]', '.split(/[,，、]/)[0]'),
    ('d.st.split(",").slice(0,10).join(",")', 'd.st.split(/[,，、]/).slice(0,10).join("、")'),
    ('[^.!?]+[.!?]*', '[^.!?。！？]+[.!?。！？]*'),
    ('${g.N} and ${g.O}', '${g.N} 和 ${g.O}'),
]

# Code changes made after the text is swapped. The same for every CJK copy, apart from the voice, the
# language and date codes, the PDF font, the PDF welcome line and the word "and".
def cjk_after(L):
    font = L.get("font", "").replace('"', "'")
    common = [
    ('const en=list.filter(v=>/^en/i.test(v.lang));const score=v=>{const n=v.name;if(/Google UK English Female/i.test(n))return 0;',
     'const en=list.filter(v=>' + L["voice_filter"] + '.test(v.lang));const score=v=>{const n=v.name;' + L["voice_score"] + 'if(/Google UK English Female/i.test(n))return 0;'),
    ('.replace(/ - English.*| Online \\(Natural\\)/,"")', '.replace(/ - (English|' + L["label"] + ').*| Online \\(Natural\\)/,"")'),
    ('const u=new SpeechSynthesisUtterance(p.trim());', 'const u=new SpeechSynthesisUtterance(p.trim());u.lang="' + L["locale"] + '";'),
    ('function speakText(text,id){', 'function speakText(text,id){text=ZT(text);'),
    ("d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})", "d.toLocaleDateString('" + L["locale"] + "',{day:'numeric',month:'short',year:'numeric'})"),
    ('const fmtD=d=>d.toLocaleDateString("en-GB",', 'const fmtD=d=>d.toLocaleDateString("' + L["locale"] + '",'),
    ("toLocaleTimeString(undefined,", "toLocaleTimeString('" + L["locale"] + "',"),
    ("toLocaleDateString(undefined,", "toLocaleDateString('" + L["locale"] + "',"),
    ('${g.S}${g.T} and ${g.U}${g.V}', '${g.S}${g.T} ' + L["and_word"] + ' ${g.U}${g.V}'),
    ]
    if not L.get("cjk", True):
        # Spanish and other Latin-script languages: jsPDF's own fonts print the accents, so only the planet
        # names and the welcome line change in the PDF.
        return common + [
            ('doc.splitTextToSize(clean(t),W-2*M)', 'doc.splitTextToSize(clean(ZT(t)),W-2*M)'),
            ('doc.text("Welcome dear traveller to the abode of Cosmic Knowledge & your personal Quantum Roadmap",M,66)',
             'doc.text("' + L["welcome"] + '",M,66)'),
        ]
    return common + [
    ('function lcFirst(t){t=String(t||"").replace(/\\s+/g," ").trim();const m=t.match(/^.{20,}?[.!?](\\s|$)/);t=m?m[0].trim():t;return t.length>130?t.slice(0,127)',
     'function lcFirst(t){t=String(t||"").replace(/\\s+/g," ").trim();const m=t.match(/^.{8,}?([.!?](\\s|$)|[。！？])/);t=m?m[0].trim():t;return t.length>70?t.slice(0,68)'),
    # PDF drawn on a canvas page by page, so the browser's own fonts are used (jsPDF's fonts have no Chinese or Japanese)
    ('const need=h=>{if(y+h>Hh-M){doc.addPage();y=M}};',
     'let zcv=null,zcx=null,zpg=0;const zFlush=()=>{if(!zcv)return;if(zpg++)doc.addPage();doc.addImage(zcv.toDataURL("image/jpeg",.9),"JPEG",0,0,W,Hh);zcv=null};'
     'const zPage=()=>{zFlush();zcv=document.createElement("canvas");zcv.width=W*2;zcv.height=Hh*2;zcx=zcv.getContext("2d");zcx.scale(2,2);zcx.fillStyle="#fff";zcx.fillRect(0,0,W,Hh);zcx.textBaseline="top"};zPage();'
     'const need=h=>{if(y+h>Hh-M){zPage();y=M}};'
     'const zWrap=(t,mw)=>{const out=[];String(t).split("\\n").forEach(par=>{let line="";(par.match(/[\\u2E80-\\u9FFF\\uFF00-\\uFFEF\\u3000-\\u303F]|[^\\s\\u2E80-\\u9FFF\\uFF00-\\uFFEF\\u3000-\\u303F]+|\\s+/g)||[""]).forEach(tk=>{if(line&&zcx.measureText(line+tk).width>mw){out.push(line.trimEnd());line=/^\\s+$/.test(tk)?"":tk}else line+=tk});out.push(line)});return out};'),
    ('const para=(t,size=10.5,style="normal",color=[40,40,60],gap=6)=>{doc.setFont("helvetica",style);doc.setFontSize(size);doc.setTextColor(...color);doc.splitTextToSize(clean(t),W-2*M).forEach(l=>{need(size*1.35);doc.text(l,M,y);y+=size*1.35});y+=gap};',
     'const para=(t,size=10.5,style="normal",color=[40,40,60],gap=6)=>{zcx.font=(style.includes("italic")?"italic ":"")+(style.includes("bold")?"700 ":"")+size+"px ' + font + '";zcx.fillStyle=`rgb(${color.join(",")})`;zWrap(ZT(t),W-2*M).forEach(l=>{need(size*1.5);zcx.fillText(l,M,y);y+=size*1.5});y+=gap};'),
    ('doc.setFillColor(13,15,36);doc.rect(0,0,W,86,"F");const hx=DELIV[G.R].acc;doc.setFillColor(parseInt(hx.slice(1,3),16),parseInt(hx.slice(3,5),16),parseInt(hx.slice(5,7),16));doc.rect(0,86,W,5,"F");doc.setTextColor(232,196,106);doc.setFont("times","normal");doc.setFontSize(24);doc.text("NumberSaySo",M,46);',
     'zcx.fillStyle="#0d0f24";zcx.fillRect(0,0,W,86);const hx=DELIV[G.R].acc;zcx.fillStyle=hx;zcx.fillRect(0,86,W,5);zcx.fillStyle="rgb(232,196,106)";zcx.font="24px Marcellus,Georgia,serif";zcx.fillText("NumberSaySo",M,24);'),
    ('doc.setFontSize(10);doc.setTextColor(200,200,225);doc.text("Welcome dear traveller to the abode of Cosmic Knowledge & your personal Quantum Roadmap",M,66);y=116;',
     'zcx.font="10px ' + font + '";zcx.fillStyle="rgb(200,200,225)";zcx.fillText("' + L["welcome"] + '",M,60);y=116;'),
    ('const name=(MODE==="deep"', 'zFlush();const name=(MODE==="deep"'),
]


# Shown text for the planet and element names, which stay English inside the code (the code looks things
# up by them), plus the chakra line for the PDF and words that send a typed question to the right topic.
CJK_JS = """<script>
/* __NAME__ copy (added by tools/build_numbersayso.py): planet and element names stay English inside the code,
   because the code looks things up by them, so they are shown and spoken in __NAME__ here. */
const ZT_MAP=__MAP__;
Object.keys(ZT_MAP).forEach(k=>{ZT_MAP[k.toUpperCase()]=ZT_MAP[k].toUpperCase()});
const ZT_RE=new RegExp("\\\\b("+Object.keys(ZT_MAP).join("|")+")\\\\b","g");
function ZT(s){return String(s).replace(ZT_RE,m=>ZT_MAP[m])}
function zChak(g){return `__CHAK__`}
function zWalk(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){const p=n.parentElement;if(!p||p.closest("details.book,script,style,option,textarea"))continue;const t=ZT(n.data);if(t!==n.data)n.data=t}}
let zQ=false;new MutationObserver(()=>{if(zQ)return;zQ=true;requestAnimationFrame(()=>{zQ=false;zWalk()})}).observe(document.body,{subtree:true,childList:true,characterData:true});
zWalk();
ROUTE.unshift(__ROUTE__);
</script>
"""

ZH = dict(
    code="zh", name="Chinese", file="numbersayso_zh.json", before=ZH_BEFORE, before_all=ZH_BEFORE_ALL,
    font=ZH_FONT, locale="zh-CN", label="Chinese", voice_filter="/^(zh|cmn)/i",
    # lady first: Microsoft Xiaoxiao/Xiaoyi (Edge, Windows), Google Mandarin (Chrome), Tingting (Apple)
    voice_score='if(/Xiaoxiao|Xiaoyi|Xiaochen|Xiaohan|Xiaomo|Xiaoxuan/i.test(n))return 0;if(/Google/i.test(n)&&/CN|Hans/i.test(v.lang))return 0.5;if(/Tingting|Ting-Ting|Lili|Huihui|Yaoyao/i.test(n))return 1;if(/Yunxi|Yunyang|Yunjian|Kangkang/i.test(n))return 7;if(!/CN|Hans/i.test(v.lang))return 6.5;',
    welcome="欢迎您，亲爱的旅人，来到宇宙知识的殿堂，开启您个人的量子路线图", and_word="与",
    map='{Sun:"太阳",Moon:"月亮",Jupiter:"木星",Rahu:"罗睺",Mercury:"水星",Venus:"金星",Ketu:"计都",Saturn:"土星",Mars:"火星",Metal:"金",Water:"水",Fire:"火",Wood:"木",Earth:"土"}',
    chak="海底轮 ${g.H2} · 脐轮 ${g.R} · 太阳神经丛轮 ${g.H5} · 心轮 ${g.H6} · 喉轮 ${g.H1} · 眉心轮 ${g.H7} · 顶轮 ${g.SAH} · 母亲 ${g.H3} · 父亲 ${g.H4}",
    route='[/事业|工作|职业|学习|教育|读书|生意|投资|钱|财/,"career"],[/爱|伴侣|婚|关系|配偶|老公|老婆|丈夫|妻子|朋友|契合/,"love"],[/脉轮|能量|母亲|父亲/,"chakras"],[/星|今天|幸运|颜色|元素|方位/,"element"],[/未来|命运|成功|晚年/,"destiny"],[/挑战|优势/,"outcome"],[/性格|个性|我是谁/,"archetype"],[/预约|咨询|价格|书|联系/,"book"]',
)

# ---------- Japanese copy (index.ja.html) ----------
JA_FONT = '"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif'
JA_BEFORE = [
    ('esc(NAME)+"\'s":"Your"} blueprint</h2>', 'esc(NAME)+"の":"あなたの"} blueprint</h2>'),
    ('${B?`<p class="story">${esc(firstWords(B.prologue.story,90))}</p>`:\'<p class="note">Opening your book…</p>\'}',
     '${\'<p class="note">この本は現在、英語版のみです。</p>\'}'),
    ('${["vedic","houses","signs","nakshatras","grid","cycles","code"].map(k=>`<li>${esc(BOOKS[R][k].title)}</li>`).join("")}',
     '${["ヴェーダ占星術","12のハウス","星座","ナクシャトラ","誕生グリッド","人生のサイクル","あなたの成功コード"].map(k=>`<li>${k}</li>`).join("")}'),
    ('t.textContent=`${m}:${String(sec).padStart(2,"0")} left`', 't.textContent=`残り ${m}:${String(sec).padStart(2,"0")}`'),
    ('the cosmic blueprint of ${a.book}. `+(B?firstWords(B.prologue.story,80):"")', 'the cosmic blueprint of ${a.book}。`'),
    ('function bookSpeak(key,n=170){', 'function bookSpeak(key,n=170){return "";'),
    ('${b.y} at ${esc(b.tlabel)} in ${esc(b.place)} (UTC', '${b.y} ${esc(b.tlabel)}、${esc(b.place)} (UTC'),
    ('${k} brings ${NUM[PNUM[k]].kw} here.', '${k}は${NUM[PNUM[k]].kw} here.'),
    ('${x.lord} from ${fmtD(x.start)}', '${x.lord}（${fmtD(x.start)}から）'),
    ('for ${now.getFullYear()} is ${py.n}.', 'for ${now.getFullYear()}年）は ${py.n} です。'),
    ('${tr.Jupiter.house} expands ${', '${tr.Jupiter.house} にあり、広げるのは ${'),
    ('para("Chakras: "+chakLine(G)', 'para("Chakras: "+zChak(G)'),
    ('para("Your remedy",13,"bold",[150,110,20],2);para(firstWords(BK.remedy.teach,230))', ''),
]
JA_BEFORE_ALL = [
    (')} to ${fmtD(', ')}〜${fmtD('),
    ('.split(",")[0]', '.split(/[,，、]/)[0]'),
    ('d.st.split(",").slice(0,10).join(",")', 'd.st.split(/[,，、]/).slice(0,10).join("、")'),
    ('[^.!?]+[.!?]*', '[^.!?。！？]+[.!?。！？]*'),
    ('${g.N} and ${g.O}', '${g.N} と ${g.O}'),
]
JA = dict(
    code="ja", name="Japanese", file="numbersayso_ja.json", before=JA_BEFORE, before_all=JA_BEFORE_ALL,
    font=JA_FONT, locale="ja-JP", label="Japanese", voice_filter="/^ja/i",
    # lady first: Microsoft Nanami/Mayu/Aoi/Shiori (Edge, Windows), Google 日本語 (Chrome), Kyoko/O-ren (Apple), Haruka/Ayumi (Windows)
    voice_score='if(/Nanami|Mayu|Aoi|Shiori/i.test(n))return 0;if(/Google/i.test(n))return 0.5;if(/Kyoko|O-ren|Haruka|Ayumi|Sayaka/i.test(n))return 1;if(/Keita|Ichiro|Otoya|Daichi|Naoki|Hattori/i.test(n))return 7;',
    welcome="ようこそ、旅する方へ。宇宙の知恵の住まいと、あなただけの量子ロードマップへ", and_word="と",
    map='{Sun:"太陽",Moon:"月",Jupiter:"木星",Rahu:"ラーフ",Mercury:"水星",Venus:"金星",Ketu:"ケートゥ",Saturn:"土星",Mars:"火星",Metal:"金",Water:"水",Fire:"火",Wood:"木",Earth:"土"}',
    chak="ルート ${g.H2} · 仙骨 ${g.R} · 太陽神経叢 ${g.H5} · ハート ${g.H6} · 喉 ${g.H1} · 第三の目 ${g.H7} · クラウン ${g.SAH} · 母 ${g.H3} · 父 ${g.H4}",
    route='[/仕事|キャリア|職業|勉強|学び|教育|ビジネス|投資|お金|金運|財/,"career"],[/恋|愛|パートナー|結婚|夫|妻|彼氏|彼女|相性|友達|関係/,"love"],[/チャクラ|エネルギー|母|父/,"chakras"],[/星|今日|ラッキー|幸運|色|エレメント|方角/,"element"],[/未来|運命|成功|老後/,"destiny"],[/課題|強み/,"outcome"],[/性格|個性|私は誰/,"archetype"],[/予約|相談|料金|値段|本|連絡/,"book"]',
)


# ---------- Spanish copy (index.es.html) ----------
ES_BEFORE = [
    ('${NAME?esc(NAME)+"\'s":"Your"} blueprint</h2>', '${NAME?"El mapa de "+esc(NAME):"Tu mapa"} blueprint</h2>'),
    ('${B?`<p class="story">${esc(firstWords(B.prologue.story,90))}</p>`:\'<p class="note">Opening your book…</p>\'}',
     '${\'<p class="note">Por ahora este libro solo está en inglés.</p>\'}'),
    ('${["vedic","houses","signs","nakshatras","grid","cycles","code"].map(k=>`<li>${esc(BOOKS[R][k].title)}</li>`).join("")}',
     '${["Astrología védica","Las doce casas","Los signos","Los nakshatras","La cuadrícula de nacimiento","Los ciclos de la vida","Tu código del éxito"].map(k=>`<li>${k}</li>`).join("")}'),
    ('t.textContent=`${m}:${String(sec).padStart(2,"0")} left`', 't.textContent=`quedan ${m}:${String(sec).padStart(2,"0")}`'),
    ('the cosmic blueprint of ${a.book}. `+(B?firstWords(B.prologue.story,80):"")', 'the cosmic blueprint of ${a.book}. `'),
    ('function bookSpeak(key,n=170){', 'function bookSpeak(key,n=170){return "";'),
    ('<b>Book your ${DEEP.minutes}-minute deeper reading${', '<b>Book your ${"lectura profunda de "+DEEP.minutes+" minutos"}${'),
    ('${b.y} at ${esc(b.tlabel)} in ${esc(b.place)} (UTC', '${b.y}, ${esc(b.tlabel)}, en ${esc(b.place)} (UTC'),
    ('${x.lord} from ${fmtD(x.start)}', '${x.lord} desde ${fmtD(x.start)}'),
    ('${PNUM[md.lord]}, The ${NUM[PNUM[md.lord]].arch}', '${PNUM[md.lord]}, El ${NUM[PNUM[md.lord]].arch}'),
    ('for ${now.getFullYear()} is ${py.n}.', 'for ${now.getFullYear()} es ${py.n}.'),
    ('${tr.Jupiter.house} expands ${', '${tr.Jupiter.house} amplía ${'),
    ('para("Chakras: "+chakLine(G)', 'para("Chakras: "+zChak(G)'),
    ('para("Your remedy",13,"bold",[150,110,20],2);para(firstWords(BK.remedy.teach,230))', ''),
]
ES_BEFORE_ALL = [
    (')} to ${fmtD(', ')} a ${fmtD('),
    ('${g.N} and ${g.O}', '${g.N} y ${g.O}'),
    ('${NUM[a].arch} with ${NUM[b].arch}', '${NUM[a].arch} con ${NUM[b].arch}'),
    ('why.push(n+" present")', 'why.push(n+" presente")'),
]
ES = dict(
    code="es", name="Spanish", file="numbersayso_es.json", before=ES_BEFORE, before_all=ES_BEFORE_ALL, cjk=False,
    locale="es-ES", label="Spanish", voice_filter="/^es/i",
    # lady first: Microsoft Elvira/Dalia/Ximena... (Edge), Google español (Chrome), Monica/Paulina (Apple), Helena/Laura/Sabina (Windows)
    voice_score='if(/Elvira|Dalia|Ximena|Paloma|Salome|Elena|Camila|Larissa|Andrea|Vera|Abril|Irene|Triana|Lia/i.test(n)&&/Natural|Online/i.test(n))return 0;if(/Google/i.test(n))return 0.5;if(/M[oó]nica|Paulina|Marisol|Helena|Laura|Sabina|Elvira|Dalia/i.test(n))return 1;if(/[AÁ]lvaro|Jorge|Diego|Juan|Pablo|Ra[uú]l|Carlos|Gonzalo|Tom[aá]s|Alonso|Arnau|Gerardo|Emilio|Andr[eé]s/i.test(n))return 7;',
    welcome="Bienvenido, querido viajero, a la morada del Conocimiento Cósmico y a tu Hoja de Ruta Cuántica personal", and_word="y",
    map='{Sun:"Sol",Moon:"Luna",Jupiter:"Júpiter",Rahu:"Rahu",Mercury:"Mercurio",Venus:"Venus",Ketu:"Ketu",Saturn:"Saturno",Mars:"Marte",Metal:"Metal",Water:"Agua",Fire:"Fuego",Wood:"Madera",Earth:"Tierra"}',
    chak="Raíz ${g.H2} · Sacro ${g.R} · Plexo solar ${g.H5} · Corazón ${g.H6} · Garganta ${g.H1} · Tercer ojo ${g.H7} · Corona ${g.SAH} · Madre ${g.H3} · Padre ${g.H4}",
    route='[/trabajo|carrera|profesi|estudi|educaci|negocio|invers|dinero|finanz/i,"career"],[/amor|pareja|matrimonio|casad|espos|novi|relaci|amig|compatib/i,"love"],[/chakra|energ|madre|padre/i,"chakras"],[/estrella|hoy|suerte|color|elemento|direcci/i,"element"],[/futuro|destino|[eé]xito|vejez/i,"destiny"],[/desaf|fortalez/i,"outcome"],[/personalidad|car[aá]cter|qui[eé]n soy/i,"archetype"],[/reserv|cita|consulta|precio|libro|contact/i,"book"]',
)


def zh_literal(text, quote):
    body = text.replace("\\", "\\\\").replace("\n", "\\n").replace(quote, "\\" + quote)
    return quote + body + quote


def build_lang(h, L):
    tr = json.loads((Path(__file__).resolve().parent / L["file"]).read_text(encoding="utf-8"))
    for a, b in L["before"]:
        h = rep(h, a, b)
    for a, b in L["before_all"]:
        if a not in h:
            raise SystemExit(f"{L['name']} build: could not find {a!r}")
        h = h.replace(a, b)
    tmp = OUT / f"_{L['code']}_tmp.html"
    tmp.write_text(h, encoding="utf-8")
    frags = json.loads(subprocess.run(["node", str(Path(__file__).resolve().parent / "numbersayso_strings.cjs"), str(tmp)],
                                      check=True, capture_output=True, text=True).stdout)
    tmp.unlink()
    # Positions from the JavaScript parser count UTF-16 units, so swap the text in UTF-16.
    hb = h.encode("utf-16-le")
    strings, done, missing = tr["strings"], 0, set()
    for f in sorted(frags, key=lambda f: f["start"], reverse=True):
        t = strings.get(f["text"])
        if t is None:
            if re.search(r"[A-Za-z]{3,} [A-Za-z]{3,}", f["text"]) and "<" not in f["text"]:
                missing.add(f["text"])
            continue
        new = zh_literal(t, f["quote"]) if f["kind"] == "s" else t.replace("`", "'").replace("${", "$ {")
        hb = hb[: 2 * f["start"]] + new.encode("utf-16-le") + hb[2 * f["end"]:]
        done += 1
    h = hb.decode("utf-16-le")
    for a, b in tr["html"]:
        h = rep(h, a, b)
    for a, b in cjk_after(L):
        h = rep(h, a, b)
    # Baba's clips in this language (HeyGen Video Translate, Sharan 2026-12-11), in /baba/<code>/.
    # Their captions are already on the picture, so no English caption cues here.
    c = L["code"]
    h = rep(h, 'function babaCues(name){', 'function babaCues(name){return Promise.resolve([]);')
    h = rep(h, 'v.src=BABA_DIR+"welcome.mp4"', f'v.src=BABA_DIR+"{c}/welcome.mp4"')
    h = rep(h, 'v.src=BABA_DIR+c+".mp4"', f'v.src=BABA_DIR+"{c}/"+c+".mp4"')
    h = h.replace('href="/books/', f'href="/{L["code"]}/books/')
    js = CJK_JS.replace("__NAME__", L["name"]).replace("__MAP__", L["map"]).replace("__CHAK__", L["chak"]).replace("__ROUTE__", L["route"])
    h = rep(h, "</body>", js + "</body>")
    print(f"{L['name']}: {done} text pieces translated; {len(missing)} English sentences left as they are")
    if os.environ.get("SHOW_MISSING"):
        print("\n".join(sorted(m[:100] for m in missing)))
    return h


build()
