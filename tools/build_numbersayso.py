"""Builds the website copy of Sharan's "NumberSaySo Guide" app (a claude.ai artifact) into public/numbersayso/.

Usage:  python3 -I tools/build_numbersayso.py <folder with the artifact's index.html, books/, img/>

What it changes, so the app can live on www.my-lifechoices.com:
- Book chapters are kept in full (Sharan chose this on 2026-12-05, knowing the chapter text is then public).
  To show only a preview instead, set PREVIEW_ONLY = True.
- "Buy my book" and the site link open the website's own pages instead of WhatsApp / a new tab.
- The details form uses the same consent wording as the backend and adds the optional news tick box.
- A small bridge tells the surrounding page (/free-reading) what happened, so the website can save the
  person in the CRM (only after they tick the consent box) and count readings in Google Analytics.
- Calmer screen (Sharan, 2026-12-05): the guide speaks each chapter, so the screen shows only the chapter title,
  the hook, the number circles and pictures, up to 3 short key points and anything to tap (forms, buttons,
  booking). The rest moves behind "Read the full text". The caption under the guide shows the sentence being
  spoken instead of the whole chapter. Set CALM = False to show everything as in the artifact.
Run it again whenever Sharan updates the artifact.
"""
import json, re, shutil, sys
from pathlib import Path

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / "public" / "numbersayso"
PREVIEW_ONLY = False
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
  if(!visual)hide.forEach(n=>{if(pts.length>=3||n.matches("details,p.note,h3"))return;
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
    # Sharan (2026-12-05): clients don't need the letter labels (A B C, L-Z, 9) beside the number circles.
    h = rep(h, '<text x="${x}" y="${y-r-5}" text-anchor="middle" font-size="9" fill="var(--muted)">${k}</text>', '')
    h = rep(h, '<text x="${x}" y="${y+28}" text-anchor="middle" font-size="9" fill="var(--muted)">${k==="F"?"9":k}</text>', '')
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
    (OUT / "index.html").write_text(h, encoding="utf-8")
    print("built", OUT)


build()
