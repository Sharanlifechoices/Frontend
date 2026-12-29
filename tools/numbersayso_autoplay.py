#!/usr/bin/env python3
"""Baba Ji starts speaking as soon as the free reading app opens (public/numbersayso/index[.lang].html).

    python3 -I tools/numbersayso_autoplay.py <built app file>

tools/build_numbersayso.py runs this for each language after numbersayso_smooth_video.py. Sharan (2026-12-29):
"it must start when they open. dont wait. they can mute when they feel like it."
Browsers refuse sound before the visitor has touched the page, so when playing with sound is refused he starts
muted, a gold "Tap for sound" button shows over the video, and the visitor's first tap anywhere turns the sound on.
"""
import pathlib
import sys

ANCHOR = 'document.getElementById("babaSkip").onclick=()=>stopBaba(true);\n'
LABEL = {"zh": "点击开启声音", "ja": "タップして音声をオン", "es": "Toca para activar el sonido"}


def autoplay(html: str, lang: str) -> str:
    if "function babaAutoplay(" in html:
        return html
    if html.count(ANCHOR) != 1:
        sys.exit("numbersayso_autoplay: babaSkip line not found exactly once")
    label = LABEL.get(lang, "Tap for sound")
    code = (
        "/* Sharan, 2026-12-29: Baba Ji starts as soon as the page opens (tools/numbersayso_autoplay.py). */\n"
        "function babaAutoplay(){const v=document.getElementById(\"vid\");if(!v||BABA_ON)return;\n"
        "  const on=()=>{v.muted=false;const b=document.getElementById(\"babaSound\");if(b)b.remove();"
        "document.removeEventListener(\"pointerdown\",on,true);document.removeEventListener(\"keydown\",on,true)};\n"
        "  v.muted=false;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{});\n"
        "    if(document.getElementById(\"babaSound\"))return;const b=document.createElement(\"button\");b.id=\"babaSound\";b.type=\"button\";\n"
        f"    b.textContent=\"\\u{{1F50A}} {label}\";b.onclick=on;\n"
        "    b.style.cssText=\"position:absolute;top:10px;right:10px;z-index:5;border:0;border-radius:20px;padding:8px 14px;"
        "font:600 14px system-ui,sans-serif;color:#1a1240;background:#f2b93b;box-shadow:0 4px 14px rgba(0,0,0,.45);cursor:pointer\";\n"
        "    const p=v.parentElement;if(getComputedStyle(p).position===\"static\")p.style.position=\"relative\";p.appendChild(b);\n"
        "    document.addEventListener(\"pointerdown\",on,true);document.addEventListener(\"keydown\",on,true)})}\n"
        "if(document.readyState===\"complete\")setTimeout(babaAutoplay,400);else addEventListener(\"load\",()=>setTimeout(babaAutoplay,400));\n"
    )
    return html.replace(ANCHOR, ANCHOR + code)


if __name__ == "__main__":
    path = pathlib.Path(sys.argv[1])
    parts = path.name.split(".")
    lang = parts[1] if len(parts) == 3 else "en"
    path.write_text(autoplay(path.read_text(encoding="utf-8"), lang), encoding="utf-8")
    print("autoplay:", path)
