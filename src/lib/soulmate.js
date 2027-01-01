// Soulmate Sketch (Sharan, 2026-12-14): a pencil "soulmate" face drawn from a birth date, for fun and reflection.
// Same drawing code as the Soulmate Sketch Studio artifact (claude.ai), so both stay in step.
// R = the birth date's digits added down to 1-9 (NumberSaySo). The draft "Venus Key": the soulmate's number S
// is the one that makes R + S come to 6 (Venus, love). S picks the planet portrait; the birth day picks the
// expression and the birth month the hair. Draws an SVG string; nothing is sent anywhere.
export const PL={1:"Sun",2:"Moon",3:"Jupiter",4:"Rahu",5:"Mercury",6:"Venus",7:"Ketu",8:"Saturn",9:"Mars"};
export const red=x=>{x=Math.abs(+x||0);while(x>9)x=String(x).split("").reduce((a,b)=>a+ +b,0);return x||9};
export const venusKey=r=>{const s=(6-r+9)%9;return s||9};
export const FACE={ /* classical planet portraits, softened */
 1:{shape:"square",w:70,jaw:.9,eye:"almond",brow:"strong",lips:"firm",look:"a strong jaw and steady, honey-warm eyes",gift:"warmth that makes you feel seen",traits:["strong jaw","steady gaze","sunlit hair"]},
 2:{shape:"round",w:72,jaw:.2,eye:"large",brow:"soft",lips:"full",look:"a round, soft face and large gentle eyes",gift:"a calm that feels like coming home",traits:["round soft face","large gentle eyes","kind mouth"]},
 3:{shape:"broad",w:76,jaw:.55,eye:"large",brow:"arched",lips:"smile",look:"a broad, open face and a wise, ready smile",gift:"good advice and a big laugh",traits:["broad open face","wise smile","learned brow"]},
 4:{shape:"oval",w:64,jaw:.4,eye:"deep",brow:"strong",lips:"firm",look:"an unusual, magnetic face with deep, searching eyes",gift:"the surprise you never planned for",traits:["magnetic eyes","unusual look","a shadow of mystery"]},
 5:{shape:"oval",w:62,jaw:.35,eye:"almond",brow:"arched",lips:"smile",look:"a youthful, expressive face with bright, quick eyes",gift:"talk that never runs dry",traits:["youthful face","quick bright eyes","half smile"]},
 6:{shape:"heart",w:66,jaw:.15,eye:"large",brow:"arched",lips:"full",look:"a heart-shaped face, full lips and beautiful eyes",gift:"beauty, comfort and romance",traits:["heart-shaped face","full lips","beautiful eyes"]},
 7:{shape:"long",w:58,jaw:.3,eye:"closed",brow:"soft",lips:"serene",look:"a fine, long face and peaceful, inward eyes",gift:"silence that says everything",traits:["fine long face","inward eyes","serene mouth"]},
 8:{shape:"long",w:60,jaw:.75,eye:"deep",brow:"strong",lips:"firm",look:"a lean, long face with deep, patient eyes",gift:"loyalty that lasts a lifetime",traits:["lean cheeks","deep patient eyes","quiet strength"]},
 9:{shape:"square",w:66,jaw:.8,eye:"almond",brow:"strong",lips:"smile",look:"sharp, bold features and fiery, direct eyes",gift:"courage and protection",traits:["sharp features","fiery eyes","a small brave scar"]}
};
export const EXPR=["gentle smile","faraway gaze","quiet laugh"];
export const HAIR={woman:["long waves","soft bun","loose curls"],man:["short swept","tousled","short with beard"]};

function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export function sketchSvg(o){
 const R=rng(o.seed),j=(a)=>(R()-.5)*a,f=FACE[o.s],cx=150,top=o.s===7||o.s===8?86:94,chin=o.s===7||o.s===8?306:296,w=f.w,jw=.42+f.jaw*.42;
 const ln=(d,wd,op)=>`<path d="${d}" stroke="#262422" stroke-width="${wd||1.2}" opacity="${op||.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const twice=(d,wd)=>ln(d,wd,.78)+`<g transform="translate(${j(2.4)} ${j(2.4)})">${ln(d,(wd||1.2)*.6,.45)}</g>`;
 const L=cx-w,Rr=cx+w,cy=(f.shape==="heart"?176:188);
 const face=`M${cx} ${top}C${cx+w*.95} ${top} ${Rr} ${top+44} ${Rr} ${cy}C${Rr} ${cy+44+f.jaw*12} ${cx+w*jw} ${chin-14} ${cx} ${chin}C${cx-w*jw} ${chin-14} ${L} ${cy+44+f.jaw*12} ${L} ${cy}C${L} ${top+44} ${cx-w*.95} ${top} ${cx} ${top}`;
 let g="";
 /* neck and shoulders */
 const nk=w*.42;g+=twice(`M${cx-nk} ${chin-20}C${cx-nk+2} ${chin+20} ${cx-nk-4} ${chin+40} ${cx-nk-30} ${chin+52}C${cx-90} ${chin+60} ${cx-128} ${chin+70} ${cx-140} ${380}`,1.1);
 g+=twice(`M${cx+nk} ${chin-20}C${cx+nk-2} ${chin+20} ${cx+nk+4} ${chin+40} ${cx+nk+30} ${chin+52}C${cx+90} ${chin+60} ${cx+128} ${chin+70} ${cx+140} ${380}`,1.1);
 g+=ln(`M${cx-26} ${chin+50}Q${cx} ${chin+60} ${cx+26} ${chin+50}`,.9,.5);
 /* hair behind */
 const hs=o.hair,strands=[];
 if(o.to==="woman"&&hs!=="soft bun"){const curl=hs==="loose curls";for(let i=0;i<26;i++){const side=i%2?1:-1,k=R(),sx=cx+side*(8+k*30),ex=cx+side*(w+18+k*26),ey=300+R()*60;
  strands.push(curl?`M${sx} ${top-10}C${ex+side*10} ${top+40} ${ex-side*16} ${190} ${ex+side*6} ${230}S${ex-side*10} ${ey-20} ${ex+side*4} ${ey}`:`M${sx} ${top-8}C${cx+side*(w+30)} ${top+10+k*20} ${ex+j(14)} ${200} ${ex+side*j(10)} ${ey}`)}}
 strands.forEach(d=>g+=ln(d,.8+R()*.6,.35+R()*.35));
 /* face */
 g+=twice(face,1.5);
 /* ears */
 g+=ln(`M${L+2} ${cy-6}C${L-12} ${cy-12} ${L-12} ${cy+18} ${L+2} ${cy+22}`,1.1,.7)+ln(`M${Rr-2} ${cy-6}C${Rr+12} ${cy-12} ${Rr+12} ${cy+18} ${Rr-2} ${cy+22}`,1.1,.7);
 /* hair front */
 const fr=[];
 if(o.to==="woman"){for(let i=0;i<18;i++){const side=i%2?1:-1,k=R();fr.push(`M${cx+side*(2+k*6)} ${top-4}C${cx+side*(18+k*20)} ${top-14} ${cx+side*(w*.8)} ${top+10} ${cx+side*(w+4+k*6)} ${top+54+k*40}`)}
  if(hs==="soft bun"){fr.push(`M${L-2} ${cy-20}C${L-6} ${top-12} ${Rr+6} ${top-12} ${Rr+2} ${cy-20}`);for(let i=0;i<14;i++){const rx=20+R()*7,ry=14+R()*5,y=top-16+j(4);fr.push(`M${cx-rx} ${y}a${rx} ${ry} 0 1 1 ${rx*2} 0a${rx} ${ry} 0 1 1 ${-rx*2} 0`)}for(let i=0;i<20;i++){const t=i/19,x0=L+6+t*(w*2-12);fr.push(`M${x0} ${top+22+Math.pow((t-.5)*2,2)*26}Q${(x0+cx)/2} ${top-4} ${cx+j(14)} ${top-10}`)}}}
 else{const beard=hs==="short with beard",tou=hs==="tousled",hl=top+30,cr=top-(tou?16:12);
  fr.push(`M${L-3} ${cy-26}C${L-8} ${cr-6} ${Rr+8} ${cr-6} ${Rr+3} ${cy-26}`);
  for(let i=0;i<46;i++){const t=i/45,x0=L+4+t*(w*2-8),y0=hl+Math.pow((t-.5)*2,2)*30-(tou?R()*6:0),ang=(t-.5)*Math.PI*.9,ex=cx+Math.sin(ang)*(w+4)+j(tou?9:6)+(tou?4:10),ey=cr+(1-Math.cos(ang))*30+j(tou?7:5);
   fr.push(`M${x0} ${y0}Q${(x0+ex)/2+(tou?6+j(10):8)} ${(y0+ey)/2-14} ${ex} ${ey}`)}
  if(beard){for(let i=0;i<40;i++){const t=R(),x=cx-w*.85+t*w*1.7,dx=Math.abs(x-cx)/w,yb=cy+24+dx*dx*-12+(1-dx)*36;fr.push(`M${x} ${yb+R()*8}l${j(4)} ${8+R()*12}`)}}}
 fr.forEach(d=>g+=ln(d,.8+R()*.7,.45+R()*.35));
 /* brows */
 const by=cy-30,ba=f.brow==="arched"?9:f.brow==="strong"?4:6,bw=f.brow==="strong"?2.6:1.6;
 [-1,1].forEach(sd=>{const x=cx+sd*28;g+=ln(`M${x-sd*20} ${by+4}Q${x} ${by-ba} ${x+sd*18} ${by+2}`,bw,.85);g+=ln(`M${x-sd*18} ${by+6}Q${x} ${by-ba+3} ${x+sd*16} ${by+4}`,.8,.5)});
 /* eyes */
 const ey=cy-8,es=f.eye==="large"?1.2:f.eye==="deep"?.95:1,lookDown=o.e===1?3:0;
 [-1,1].forEach(sd=>{const x=cx+sd*28;
  if(f.eye==="closed"||o.e===1&&f.eye!=="deep"){g+=ln(`M${x-16} ${ey}Q${x} ${ey+9} ${x+16} ${ey}`,1.6,.9);for(let k=0;k<6;k++){const t=-12+k*5;g+=ln(`M${x+t} ${ey+5-Math.abs(t)*.12}l${sd*1.5} ${5}`,.8,.7)}g+=ln(`M${x-15} ${ey-6}Q${x} ${ey-12} ${x+15} ${ey-6}`,.7,.4)}
  else{g+=twice(`M${x-16*es} ${ey}Q${x} ${ey-11*es} ${x+16*es} ${ey}Q${x} ${ey+8*es} ${x-16*es} ${ey}`,1.3);
   g+=`<circle cx="${x+sd*1}" cy="${ey+lookDown}" r="${5.6*es}" fill="#3a3632" opacity=".85"/><circle cx="${x+sd*1+1.5}" cy="${ey-1.5+lookDown}" r="1.6" fill="#f3ede0"/>`;
   g+=ln(`M${x-15*es} ${ey-9*es}Q${x} ${ey-17*es} ${x+15*es} ${ey-8*es}`,.8,.45);
   if(f.eye==="deep")g+=ln(`M${x-14} ${ey+11}Q${x} ${ey+16} ${x+14} ${ey+10}`,.7,.4)}});
 /* nose */
 const ny=cy+34;g+=ln(`M${cx-4} ${ey+6}C${cx-6} ${ey+22} ${cx-10} ${ny-6} ${cx-8} ${ny}`,1.1,.7)+ln(`M${cx-14} ${ny}Q${cx-10} ${ny+6} ${cx-3} ${ny+3}M${cx+3} ${ny+3}Q${cx+10} ${ny+6} ${cx+14} ${ny}`,1.2,.8);
 /* lips */
 const ly=ny+24,sm=f.lips==="smile"||o.e===2?5:f.lips==="serene"?1.5:2,lw=f.lips==="full"?20:17,lf=f.lips==="full"?11:7;
 g+=twice(`M${cx-lw} ${ly}Q${cx} ${ly+sm+3} ${cx+lw} ${ly}`,1.5);
 g+=ln(`M${cx-lw+2} ${ly-1}Q${cx-8} ${ly-7} ${cx} ${ly-3}Q${cx+8} ${ly-7} ${cx+lw-2} ${ly-1}`,1,.7);
 g+=ln(`M${cx-lw+5} ${ly+4}Q${cx} ${ly+lf+5} ${cx+lw-5} ${ly+4}`,.9,.55);
 if(sm>=5)g+=ln(`M${cx-lw-4} ${ly-4}q2 4 4 5M${cx+lw+4} ${ly-4}q-2 4 -4 5`,.8,.5);
 /* shading hatch on the far cheek and under the chin */
 for(let i=0;i<16;i++){const y=cy-10+i*6.5,x=Rr-8-Math.max(0,(i-8))*3;g+=ln(`M${x-10} ${y+8}l${12} ${-12}`,.7,.28)}
 for(let i=0;i<12;i++){const x=cx-nk+6+i*(nk*2-12)/11;g+=ln(`M${x} ${chin+2}l${-6} ${14}`,.7,.3)}
 if(o.s===9)g+=ln(`M${cx+w*.55} ${cy-36}l9 12`,1,.6);
 if(f.shape==="long"||o.s===8)g+=ln(`M${L+14} ${cy+16}Q${L+22} ${cy+40} ${L+30} ${cy+54}`,.8,.4);
 return `<svg viewBox="0 0 300 380" role="img" aria-label="Pencil sketch of a face"><defs><filter id="pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${o.seed%97}"/><feDisplacementMap in="SourceGraphic" scale="3.2"/></filter><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .18 0 0 0 0 .15 0 0 0 .08 0"/></filter></defs><rect width="300" height="380" fill="#f3ede0"/><rect width="300" height="380" filter="url(#grain)"/><g filter="url(#pen)" transform="rotate(${j(4)} 150 190)">${g}</g></svg>`;
}


/** Everything the page needs from a name, an ISO birth date (YYYY-MM-DD) and who they are drawn to. */
export function soulmateFor(isoDob, drawnTo) {
  const [y, mo, d] = String(isoDob).split('-').map(Number)
  if (!y || !mo || !d) return null
  const r = red(`${d}${mo}${y}`.split('').reduce((a, b) => a + +b, 0))
  const s = venusKey(r)
  const to = drawnTo === 'any' ? ((d + mo) % 2 ? 'woman' : 'man') : drawnTo
  const e = (d - 1) % 3
  const hair = HAIR[to][(mo - 1) % 3]
  const seed = d * 1000 + mo * 37 + y
  return { r, s, together: red(r + s), to, e, hair, expr: EXPR[e], planet: PL[s], myPlanet: PL[r], face: FACE[s],
    svg: sketchSvg({ s, to, e, hair, seed }) }
}
