#!/usr/bin/env python3
"""Build the website copy of Sharan's "Tarot with Baba Ji - reading game" artifact.

    python3 -I tools/build_tarot.py <artifact folder>

The artifact folder holds the artifact's index.html, cards/ (78 Rider-Waite cards + 22 Marseille majors) and
cover.jpg. The output goes to public/tarot-app/, which /free-tarot frames full screen (src/pages/FreeTarot.jsx).
Do not hand-edit public/tarot-app/index.html: change the artifact, then run this again.

What changes from the artifact (the game itself is unchanged):
- Baba Ji's clips and poster come from the site's own public/baba/ (the same files as the free reading app).
- Website mode is on whenever Claude is not around (also on Vercel test links), so the book links stay on the site.
- The tick box in the PDF form shows the consent wording the backend stores (TAROT_CONSENT_TEXT, Backend
  app/modules/leads/router.py); keep the two the same.
"""
import pathlib
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "tarot-app"

TAROT_CONSENT_TEXT = ("I agree to share these details with SharanJi Baba, and that My LifeChoices may contact me "
                      "by email about my tarot reading.")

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
    print(f"build_tarot: wrote {OUT.relative_to(ROOT)} ({len(cards)} cards)")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(pathlib.Path(sys.argv[1]).resolve())
