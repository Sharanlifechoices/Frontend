#!/usr/bin/env python3
"""Keep Baba Ji's video smooth in the built free reading app (public/numbersayso/index[.lang].html).

    python3 -I tools/numbersayso_smooth_video.py <built app file>

tools/build_numbersayso.py runs this for each language after building. Sharan (2026-12-28): the video and voice
were jerky. The recordings are clean; the page got in their way, so while Baba Ji speaks:
- the sky redraws 6 times a second instead of 60 (it turns slowly, so it still moves) and its gentle up-and-down
  float rests, leaving the computer free;
- the old chakra-circles picture is not drawn at all while the video covers it;
- pressing play lets the welcome run on, instead of stopping and loading it again a moment later;
- the next clip is loaded ahead, so he does not stop between clips.
"""
import pathlib
import re
import sys

EDITS = [
    # The sky: at most 6 redraws a second while Baba Ji is speaking.
    ("function cosmosLoop(now){COS.raf=0;if(document.hidden||cosmosFrame(now))",
     'function babaSpeaking(){const v=document.getElementById("vid");return !!v&&!v.paused&&!v.ended}\n'
     "function cosmosLoop(now){COS.raf=0;const wait=babaSpeaking()&&now-(COS.last||0)<155;if(!wait)COS.last=now;"
     "if(document.hidden||wait||cosmosFrame(now))"),
    # The floating pictures rest while he speaks and float on afterwards.
    ("@keyframes fl{", ".baba-speaking .float{animation-play-state:paused}\n@keyframes fl{"),
    ('  v.addEventListener("timeupdate",',
     '  ["play","pause","ended","emptied"].forEach(e=>v.addEventListener(e,()=>document.body.classList.toggle("baba-speaking",babaSpeaking())));\n'
     '  v.addEventListener("timeupdate",'),
    # The chakra-circles picture: check twice a second whether it is shown, draw only then.
    ("  function frame(t){\n    x.clearRect(0,0,W,H);",
     '  function frame(t){\n    if(cv.style.display==="none"){setTimeout(()=>requestAnimationFrame(frame),500);return}\n'
     "    x.clearRect(0,0,W,H);"),
    # Pressing play on the resting video: carry on with the welcome that is already running.
    ('{v.pause();playBaba(null)}});', "{playBaba(null,true)}});"),
    ("function playBaba(after){", "function playBaba(after,running){"),
    # Pressing play starts the video before the app knows Baba Ji is on, so hush() leaves it alone (BABA_ON is false).
    ("  v.onended=next;next();", "  v.onended=next;next(running);"),
    ("  const next=()=>{", "  const next=(running)=>{"),
]
# The language folder ("", "es/", ...) is already in the built file, so keep whatever is there.
LOAD = re.compile(r'v\.src=(BABA_DIR\+(?:"[a-z]+/"\+)?)c\+"\.mp4";v\.play\(\)\.catch\(\(\)=>\{\}\)\};')


def smooth(html: str) -> str:
    if "function babaSpeaking(" in html:
        return html
    for old, new in EDITS:
        if html.count(old) != 1:
            sys.exit(f"numbersayso_smooth_video: expected exactly one of {old[:60]!r}, found {html.count(old)}")
        html = html.replace(old, new)
    html, n = LOAD.subn(
        lambda m: (f'const url=n=>{m[1]}n+".mp4";if(running!==true)v.src=url(c);v.play().catch(()=>{{}});'
                   'if(i<list.length){const u=url(list[i]),ahead=()=>{if(BABA_ON&&!v.src.endsWith(u)){'
                   'BABA_NEXT=document.createElement("video");BABA_NEXT.preload="auto";BABA_NEXT.muted=true;BABA_NEXT.src=u}};'
                   'if(v.readyState>3)ahead();else v.addEventListener("canplaythrough",ahead,{once:true})}};'), html)
    if n != 1:
        sys.exit(f"numbersayso_smooth_video: expected one clip loader, found {n}")
    old = "let BABA_ON=false,"
    if html.count(old) != 1:
        sys.exit("numbersayso_smooth_video: BABA_ON not found")
    return html.replace(old, "let BABA_NEXT=null,BABA_ON=false,")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    p = pathlib.Path(sys.argv[1])
    p.write_text(smooth(p.read_text(encoding="utf-8")), encoding="utf-8")
