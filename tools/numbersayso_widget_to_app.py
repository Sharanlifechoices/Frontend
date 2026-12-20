"""Sharan 2026-12-20: the free reading app shows the same widget as the Numerology page.
Copies the widget's sky (viewBox, hidden boxes, rings, compass, Hartmann-Curry grid) into an app index file.
Usage: python3 -I transplant.py <widget.html> <index.html>"""
import sys
w=open(sys.argv[1],encoding='utf-8').read(); p=sys.argv[2]; s=open(p,encoding='utf-8').read()
S='const BOX_HIDDEN=new Set('; E='function cosmosLoop(now){'
def block(t):
    i=t.index(S); j=t.index('\n',t.index(E))+1; return i,j
wi,wj=block(w); si,sj=block(s)
s=s[:si]+w[wi:wj]+s[sj:]
VA='<svg id="matrix" viewBox="0 -44 400 512"'; VB='<svg id="matrix" viewBox="0 -108 400 472"'
s=s.replace(VA,VB); assert s.count(VB)==1
open(p,'w',encoding='utf-8').write(s); print('ok',p)
