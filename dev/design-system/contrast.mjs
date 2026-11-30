import { COLORS, LEAGUE_COLORS } from "./tokens.mjs";
const hex = (h) => { h = h.replace("#",""); return [0,2,4].map(i => parseInt(h.slice(i,i+2),16)); };
const parse = (c) => c.startsWith("#") ? [...hex(c),1] : c.match(/[\d.]+/g).map(Number);
const lin = v => { v/=255; return v<=0.04045? v/12.92 : ((v+0.055)/1.055)**2.4; };
const L = ([r,g,b]) => 0.2126*lin(r)+0.7152*lin(g)+0.0722*lin(b);
const comp = (fg,bg) => fg[3]<1 ? fg.slice(0,3).map((v,i)=>v*fg[3]+bg[i]*(1-fg[3])) : fg;
const ratio = (a,b) => { const [x,y]=[L(a),L(b)].sort((p,q)=>q-p); return (x+.05)/(y+.05); };
const C = Object.fromEntries(COLORS.map(([n,l,d])=>[n,{light:l,dark:d}]));
const grounds = ["color-bg","color-bg-grouped","color-elevated","color-elevated-2"];
const fails = [];
for (const t of ["light","dark"]) {
  const g = (n) => parse(C[n][t]);
  for (const [txt,min] of [["color-ink",7],["color-ink-2",7],["color-ink-3",4.5],["color-accent",4.5],["color-live",4.5],["color-danger",4.5],["color-success",4.5],["color-focus",3],["signal-stakes",3],["signal-quality",3],["signal-closeness",3],["signal-spotlight",3],["signal-buzz",3]])
    for (const gr of grounds) { const r = ratio(comp(g(txt), g(gr)), g(gr)); if (r < min) fails.push(`${t} ${txt} on ${gr}: ${r.toFixed(2)} < ${min}`); }
  for (const [txt, gr, min] of [["color-on-brand","color-brand",7],["color-on-brand-2","color-brand",4.5],["color-on-signal","color-signal",4.5],["color-on-accent","color-accent-fill",4.5],["color-danger","color-danger-tint",4.5],["color-ink","color-fill-2",4.5]]) {
    let bg = g(gr); if (bg[3] < 1) bg = comp(bg, g("color-bg")); const r = ratio(comp(g(txt), bg), bg); if (r < min) fails.push(`${t} ${txt} on ${gr}: ${r.toFixed(2)} < ${min}`); }
  for (const [k,[al,ad,tl,td]] of Object.entries(LEAGUE_COLORS)) {
    const acc = parse(t==="light"?al:ad), tint = parse(t==="light"?tl:td);
    for (const gr of [...grounds.map(g), tint]) { const r = ratio(acc, gr); if (r < 4.5) fails.push(`${t} lg-${k} : ${r.toFixed(2)}`); }
  }
}
console.log(fails.length ? fails.join("\n") : "all pairs pass");
