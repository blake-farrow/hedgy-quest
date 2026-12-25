// Every creature and person is drawn with curves, so it stays smooth at any size.
const INK = '#2a1f3d', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos
let X = null // the canvas we are drawing on
const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const path = f => { X.beginPath(); f(X) }
const ell = (x, y, rx, ry = rx, r = 0) => c => c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, TAU)
function curve(pts, open) { return c => { const n = pts.length, g = i => pts[(i + n) % n], h = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (open) { c.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(...pts[i], ...(i === n - 2 ? pts[n - 1] : h(pts[i], pts[i + 1]))); return } c.moveTo(...h(g(-1), g(0))); for (let i = 0; i < n; i++) c.quadraticCurveTo(...g(i), ...h(g(i), g(i + 1))); c.closePath() } }
const poly = pts => c => { pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath() }
// filled shape with outline and soft light from the top left
function S(f, col, o = {}) {
  path(f); X.fillStyle = col; X.fill()
  if (o.sh !== 0) { X.save(); X.clip(); X.globalAlpha *= o.sh || .22; X.fillStyle = o.shc || INK; path(c => { c.rect(-400, -400, 800, 800); X.save(); X.translate(-(o.off || 9), -(o.off || 9)); f(c); X.restore() }); X.fill('evenodd'); X.restore() }
  if (o.line !== 0) { path(f); X.strokeStyle = o.ink || INK; X.lineWidth = o.line || 4.5; X.lineJoin = X.lineCap = 'round'; X.stroke() }
}
const L = (f, w = 4, col = INK) => { path(f); X.strokeStyle = col; X.lineWidth = w; X.lineCap = X.lineJoin = 'round'; X.stroke() }
const dot = (x, y, rx, ry, col, r) => { path(ell(x, y, rx, ry, r)); X.fillStyle = col; X.fill() }
function eyes(x, y, gap, s, o) {
  for (const k of [-1, 1]) { const ex = x + k * gap
    if (o.ko) { L(c => { c.moveTo(ex - s * .6, y - s * .6); c.lineTo(ex + s * .6, y + s * .6); c.moveTo(ex + s * .6, y - s * .6); c.lineTo(ex - s * .6, y + s * .6) }, 4); continue }
    if (o.happy) { L(c => c.arc(ex, y + s * .35, s * .8, Math.PI * 1.1, Math.PI * 1.9), 4); continue }
    if (o.blink) { L(c => { c.moveTo(ex - s * .8, y); c.lineTo(ex + s * .8, y) }, 4); continue }
    dot(ex, y, s * .82, s, INK); dot(ex - s * .22, y - s * .35, s * .34, s * .38, '#fff'); dot(ex + s * .28, y + s * .35, s * .17, s * .17, '#fff')
    if (o.brave) L(c => { c.moveTo(ex - k * s * .9, y - s * 1.05); c.lineTo(ex + k * s * .8, y - s * 1.5) }, 4)
  }
  if (o.cheek !== 0) for (const k of [-1, 1]) { X.globalAlpha *= .55; dot(x + k * gap * 1.62, y + s * 1.15, s * .72, s * .42, o.cheek || '#ff7d8f'); X.globalAlpha /= .55 }
}
const smile = (x, y, w, open) => open ? S(c => { c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 2.1, x + w, y); c.quadraticCurveTo(x, y + w * .35, x - w, y) }, '#c8384e', { line: 3.5, sh: 0 }) : L(c => { c.moveTo(x - w, y); c.quadraticCurveTo(x - w * .5, y + w * .8, x, y); c.quadraticCurveTo(x + w * .5, y + w * .8, x + w, y) }, 3.5)
const spikePal = { spike: ['#8a5a3a', '#f6e2bd'], ice: ['#6cc3ee', '#ffffff'], lightning: ['#ffc71f', '#fff7a8'], lava: ['#e33d1c', '#ffd049'], water: ['#3f97ea', '#c9f1ff'], leaf: ['#3f9d4c', '#c5ef86'], crystal: ['#9b5be6', '#f7d9ff'] }
function spike(el, x, y, a, len, w) {
  const [base, tip] = spikePal[el]; X.save(); X.translate(x, y); X.rotate(a) // points along +x
  const g = X.createLinearGradient(0, 0, len, 0); g.addColorStop(.1, base); g.addColorStop(1, tip)
  let f = c => { c.moveTo(-4, -w); c.quadraticCurveTo(len * .5, -w * .55, len, 0); c.quadraticCurveTo(len * .5, w * .55, -4, w); c.closePath() }
  if (el === 'ice') f = poly([[-4, -w], [len * .72, -w * .72], [len * 1.12, 0], [len * .72, w * .72], [-4, w]])
  if (el === 'crystal') f = poly([[-4, -w * .7], [len * .5, -w * 1.15], [len * 1.05, 0], [len * .5, w * 1.15], [-4, w * .7]])
  if (el === 'lightning') f = poly([[-4, -w], [len * .55, -w * .95], [len * .45, -w * .1], [len * 1.25, -w * .2], [len * .4, w * 1.1], [len * .5, w * .25], [-4, w]])
  if (el === 'lava') f = c => { c.moveTo(-4, -w); c.bezierCurveTo(len * .5, -w * 1.5, len * .6, w * .4, len * 1.15, -w * .7); c.bezierCurveTo(len * .9, w * 1.2, len * .4, w * 1.3, -4, w); c.closePath() }
  if (el === 'water') f = c => { c.moveTo(-4, -w * .5); c.bezierCurveTo(len * .3, -w * .4, len * .5, -w * 1.3, len * .85, -w * .75); c.bezierCurveTo(len * 1.2, 0, len * 1.1, w, len * .8, w * .8); c.bezierCurveTo(len * .5, w * 1.2, len * .3, w * .4, -4, w * .5); c.closePath() }
  if (el === 'leaf') f = c => { c.moveTo(-4, 0); c.bezierCurveTo(len * .25, -w * 1.9, len * .8, -w * 1.2, len * 1.1, 0); c.bezierCurveTo(len * .8, w * 1.2, len * .25, w * 1.9, -4, 0); c.closePath() }
  path(f); X.fillStyle = g; X.fill(); X.strokeStyle = INK; X.lineWidth = 3.2; X.lineJoin = 'round'; X.stroke()
  if (el === 'leaf') L(c => { c.moveTo(2, 0); c.lineTo(len * .7, 0) }, 2, '#2f7d44'); X.restore()
}
function hedgy(el, t, o) {
  const evo = el !== 'spike', br = sin(t * 3) * 2, k = evo ? 1.08 : 1; X.save(); X.scale(k, k)
  const fur = { spike: '#9c6b45', ice: '#5ba9dd', lightning: '#f0a511', lava: '#7a2a2c', water: '#2f7fd6', leaf: '#4b8f45', crystal: '#7a48c2' }[el]
  const skin = { spike: '#ffe6c2', ice: '#eefaff', lightning: '#fff3bf', lava: '#ffcf9c', water: '#dff5ff', leaf: '#f3f7cf', crystal: '#f8e8ff' }[el]
  const cy = -78 + br, wig = i => sin(t * 4 + i * 1.7) * .05 + (o.bristle ? sin(t * 40 + i) * .07 : 0), grow = (o.bristle ? 1.25 : 1) * (evo ? 1.15 : 1)
  if (el === 'lava' || el === 'lightning') { const g = X.createRadialGradient(0, cy, 40, 0, cy, 135); g.addColorStop(0, EL[el].c + 'aa'); g.addColorStop(1, EL[el].c + '00'); X.fillStyle = g; if (!o.mono) X.fillRect(-140, cy - 140, 280, 280) }
  // feet
  for (const q of [-1, 1]) S(ell(q * 25, -8 + (o.walk ? -Math.max(0, sin(t * 12) * q) * 9 : 0), 20, 11), skin)
  // outer ring of tiny spikes, then body, then inner rows
  const N = 21; for (let i = 0; i < N; i++) { const a = Math.PI * .78 + (i / (N - 1)) * Math.PI * 1.44; spike(el, cos(a) * 50, cy + sin(a) * 62, a + wig(i), 27 * grow, 8.5) }
  S(ell(0, cy, 58, 70), fur)
  for (const [r, n, y0] of [[.86, 13, 0], [.66, 9, -3]]) for (let i = 0; i < n; i++) { const a = Math.PI * 1.06 + (i / (n - 1)) * Math.PI * .88; spike(el, cos(a) * 52 * r, cy + y0 + sin(a) * 66 * r, a + wig(i + n), 20 * grow, 7.5) }
  // belly and face
  S(ell(0, cy + 28, 39, 40), skin, { off: 6, sh: .12 }); for (const q of [-1, 1]) { S(ell(q * 41, cy - 34, 11, 12), fur); dot(q * 41, cy - 33, 5, 6, '#ff9fa8') }
  S(curve([[-46, cy - 8], [-34, cy - 38], [-10, cy - 30], [0, cy - 40], [10, cy - 30], [34, cy - 38], [46, cy - 8], [30, cy + 20], [0, cy + 26], [-30, cy + 20]]), skin, { off: 5, sh: .1 })
  eyes(0, cy - 10, 19, 9.5, { ...o, brave: evo && !o.happy })
  S(ell(0, cy + 3, 8, 6), INK, { sh: 0 }); dot(-2.5, cy + 1, 2.4, 1.6, '#fff'); smile(0, cy + 10, 8, o.open || o.happy)
  // arms
  const up = o.cheer ? -1.9 : .5 + sin(t * 3) * .06; for (const q of [-1, 1]) { X.save(); X.translate(q * 40, cy + 20); X.scale(q, 1); X.rotate(up); S(ell(12, 0, 16, 9), skin, { off: 4 }); X.restore() }
  if (el === 'leaf') { for (let i = 0; i < 5; i++) dot(30 + cos(i * TAU / 5) * 9, cy - 56 + sin(i * TAU / 5) * 9, 7, 7, '#ff9ec4'); dot(30, cy - 56, 5, 5, '#ffe14d') }
  if (el === 'ice') { S(curve([[-38, cy + 20], [0, cy + 32], [38, cy + 20], [40, cy + 34], [0, cy + 47], [-40, cy + 34]]), '#ff6f7f', { off: 4 }); S(curve([[14, cy + 38], [32, cy + 36], [34, cy + 68], [18, cy + 68]]), '#ff6f7f', { off: 4 }) }
  if (el === 'crystal') S(poly([[0, cy - 48], [10, cy - 37], [0, cy - 24], [-10, cy - 37]]), '#ff8be0', { off: 4, line: 3 })
  if (el === 'lightning') { S(poly([[-3, cy + 18], [12, cy + 18], [5, cy + 32], [14, cy + 32], [-7, cy + 58], [-1, cy + 39], [-11, cy + 39]]), '#ffc71f', { sh: 0, line: 3 }); if (!o.mono) for (let i = 0; i < 3; i++) { const a = Math.floor(t * 9 + i * 5) * 2.4, x = cos(a) * 88, y = cy + sin(a) * 88; L(poly([[x, y], [x + 9, y + 6], [x + 3, y + 10], [x + 13, y + 19], [x + 3, y + 10], [x + 9, y + 6]]), 3, '#fff7a8') } }
  if (el === 'lava') { L(c => { c.moveTo(-20, cy + 34); c.lineTo(-9, cy + 44); c.lineTo(-13, cy + 54); c.moveTo(20, cy + 30); c.lineTo(12, cy + 42); c.lineTo(20, cy + 50) }, 4, '#ff6a2b') }
  if (el === 'water') for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; L(ell(-64 + i * 62 + sin(p * 9) * 5, cy + 30 - p * 110, 4 + i * 2), 2.5, '#8fd8ff') }
  X.restore()
}
const DRAW = {
  hedgy: (t, o) => hedgy('spike', t, o), hedgyIce: (t, o) => hedgy('ice', t, o), hedgyLightning: (t, o) => hedgy('lightning', t, o), hedgyLava: (t, o) => hedgy('lava', t, o), hedgyWater: (t, o) => hedgy('water', t, o), hedgyLeaf: (t, o) => hedgy('leaf', t, o), hedgyCrystal: (t, o) => hedgy('crystal', t, o),
  puddlop(t, o) { const b = sin(t * 3) * 3; S(ell(0, -8, 82, 15), '#6cc8f5', { sh: .1 }); dot(-30, -11, 20, 3.5, '#dff6ff')
    for (const q of [-1, 1]) { S(ell(q * 46, -24, 24, 17, q * .3), '#3fae8e'); S(ell(q * 30, -106 - b, 20, 20), '#55c9a2') }
    S(curve([[-62, -20], [-60, -78 - b], [-26, -106 - b], [26, -106 - b], [60, -78 - b], [62, -20], [0, -4]]), '#55c9a2'); S(ell(0, -34, 40, 25), '#e6fbd9', { sh: .1, line: 0 })
    eyes(0, -104 - b, 30, 11, { ...o, cheek: 0 }); dot(-44, -66 - b, 9, 6, '#ff9fa8'); dot(44, -66 - b, 9, 6, '#ff9fa8'); L(c => { c.moveTo(-26, -70 - b); c.quadraticCurveTo(0, -52 - b, 26, -70 - b) }, 4); S(curve([[-4, -128 - b], [0, -150 - b], [5, -128 - b], [0, -120 - b]]), '#6cc8f5', { line: 3 }) },
  mossnail(t, o) { const b = sin(t * 2) * 3; S(curve([[-88, -4], [-60, -26], [40, -30], [56, -84 - b], [84, -92 - b], [96, -66 - b], [84, -16], [60, -2]]), '#f2d79b')
    for (const q of [0, 1]) { L(c => { c.moveTo(66 + q * 18, -92 - b); c.quadraticCurveTo(62 + q * 24, -108 - b, 60 + q * 30, -118 - b) }, 5); dot(60 + q * 30, -120 - b, 6, 6, INK) }
    S(ell(-14, -66, 58, 54), '#a5714a'); L(c => { for (let a = 0; a < 13; a += .3) { const r = 44 - a * 3.2; c.lineTo(-14 + cos(a) * r, -60 + sin(a) * r * .92) } }, 5, '#6e452b')
    S(curve([[-72, -80], [-60, -122], [-14, -134], [34, -118], [44, -82], [24, -94], [6, -80], [-14, -96], [-36, -80], [-52, -94]]), '#68b34f'); for (const [x, y, s] of [[-40, -118, 1], [-8, -130, 1.25], [22, -116, .9]]) { X.save(); X.translate(x, y); X.scale(s, s); L(c => { c.moveTo(0, 4); c.lineTo(0, -8) }, 5, '#6e452b'); S(curve([[-13, -6], [0, -36], [13, -6]]), '#3f8f46', { line: 3, off: 4 }); X.restore() }
    eyes(77, -66 - b, 10, 6.5, { ...o, cheek: 0 }); smile(78, -54 - b, 6) },
  bumbuzz(t, o) { const b = sin(t * 5) * 5 - 14, f = sin(t * 40) * .35; for (const q of [-1, 1]) { X.save(); X.translate(q * 34, -104 + b); X.scale(q, 1); X.rotate(-.7 + f); X.globalAlpha *= .85; S(ell(30, 0, 36, 19), '#dff4ff', { sh: .08 }); X.restore() }
    S(poly([[-9, -20 + b], [0, 4 + b], [9, -20 + b]]), '#4a3a55'); S(ell(0, -66 + b, 62, 54), '#ffcf3f'); X.save(); path(ell(0, -66 + b, 60, 52)); X.clip(); for (const y of [-44, -16]) { path(c => { c.moveTo(-70, y + b); c.quadraticCurveTo(0, y + 20 + b, 70, y + b); c.lineTo(70, y + 14 + b); c.quadraticCurveTo(0, y + 34 + b, -70, y + 14 + b) }); X.fillStyle = '#4a3a55'; X.fill() } X.restore()
    for (const q of [-1, 1]) { L(c => { c.moveTo(q * 14, -116 + b); c.quadraticCurveTo(q * 18, -136 + b, q * 30, -138 + b) }, 4); dot(q * 31, -138 + b, 6, 6, INK) } eyes(0, -80 + b, 22, 10, o); smile(0, -66 + b, 8, o.open || o.happy) },
  snowbun(t, o) { const b = sin(t * 3) * 3; for (const q of [-1, 1]) { X.save(); X.translate(q * 20, -104 - b); X.rotate(q * (.16 + sin(t * 2 + q) * .05)); S(ell(0, -34, 14, 40), '#f7fbff', { shc: '#4a93cf' }); S(ell(0, -32, 6, 27), '#ffc0cf', { line: 0, sh: 0 }); X.restore() }
    S(ell(0, -44, 62, 44), '#f7fbff', { shc: '#4a93cf' }); S(ell(0, -84 - b, 46, 38), '#ffffff', { shc: '#4a93cf' }); for (const q of [-1, 1]) S(ell(q * 34, -8, 22, 11), '#ffffff', { shc: '#4a93cf' })
    S(ell(0, -26, 16, 15), '#dff2ff', { sh: .1, line: 3 }); eyes(0, -86 - b, 19, 9.5, o); S(ell(0, -74 - b, 5, 4), '#ff8fa3', { sh: 0, line: 3 }); smile(0, -68 - b, 7); S(curve([[-44, -58], [0, -44], [44, -58], [46, -46], [0, -31], [-46, -46]]), '#4aa3e8', { off: 4 }) },
  frostowl(t, o) { const b = sin(t * 2.4) * 3, f = sin(t * 3) * .12; for (const q of [-1, 1]) { X.save(); X.translate(q * 48, -82 - b); X.scale(q, 1); X.rotate(.5 + f + (o.cheer ? -1.2 : 0)); S(curve([[-6, -18], [34, -14], [44, 26], [22, 46], [-6, 26]]), '#7cb2e6'); X.restore(); S(ell(q * 20, -6, 14, 8), '#ffb347') }
    S(curve([[-52, -20], [-58, -90 - b], [-50, -140 - b], [-22, -124 - b], [22, -124 - b], [50, -140 - b], [58, -90 - b], [52, -20], [0, 0]]), '#a9d3f5'); S(ell(0, -42, 34, 34), '#f4fbff', { line: 0, sh: .1 }); for (let i = 0; i < 5; i++) L(c => c.arc(-20 + (i % 3) * 20, -50 + Math.floor(i / 3) * 16, 7, .2, Math.PI - .2), 3, '#7cb2e6')
    for (const q of [-1, 1]) S(ell(q * 21, -96 - b, 22, 22), '#ffffff', { sh: .1, line: 3.5 }); eyes(0, -96 - b, 20, 11, { ...o, cheek: 0 }); S(poly([[-8, -84 - b], [8, -84 - b], [0, -70 - b]]), '#ffb347', { off: 3, line: 3.5 }) },
  cloudle(t, o) { const b = sin(t * 2.2) * 6 - 22; if (Math.floor(t * 3) % 4 === 0 || o.mono) S(poly([[-12, -40 + b], [14, -40 + b], [4, -18 + b], [18, -18 + b], [-12, 20 + b], [-3, -8 + b], [-18, -8 + b]]), '#ffd22e', { off: 4 })
    S(c => { for (const [x, y, r] of [[-54, -66, 30], [-28, -96, 34], [14, -106, 38], [50, -80, 32], [28, -58, 34], [-20, -52, 34]]) { c.moveTo(x + r, y + b); c.arc(x, y + b, r, 0, TAU) } }, '#8d93b8', { line: 9 }); X.save(); for (const [x, y, r] of [[-54, -66, 30], [-28, -96, 34], [14, -106, 38], [50, -80, 32], [28, -58, 34], [-20, -52, 34]]) dot(x, y + b, r, r, '#a4aace'); for (const [x, y, r] of [[-34, -104, 20], [8, -118, 22], [46, -90, 16]]) dot(x, y + b, r, r * .8, '#cdd2ea'); X.restore()
    eyes(0, -78 + b, 22, 10, { ...o, brave: !o.happy }); L(c => { c.moveTo(-9, -56 + b); c.quadraticCurveTo(0, o.happy ? -48 + b : -64 + b, 9, -56 + b) }, 4) },
  zaptoad(t, o) { const b = sin(t * 3) * 3; for (const q of [-1, 1]) { S(ell(q * 54, -26, 26, 22, q * .3), '#8a7ad0'); S(ell(q * 58, -6, 22, 8), '#8a7ad0'); S(ell(q * 34, -88 - b, 17, 17), '#a593e6') } S(curve([[-74, -14], [-76, -58 - b], [-40, -92 - b], [40, -92 - b], [76, -58 - b], [74, -14], [0, -2]]), '#a593e6'); S(ell(0, -22, 46, 20), '#fff0b8', { sh: .1, line: 0 })
    for (const [x, y, r] of [[-14, -78, 7], [10, -84, 5], [-52, -44, 5]]) dot(x, y - b, r, r * .8, '#ffd22e'); const g = 14 + sin(t * 6) * 3; for (const q of [-1, 1]) S(ell(q * 50, -50 - b, g, g), '#ffd22e', { off: 4 }); eyes(0, -88 - b, 33, 9.5, { ...o, cheek: 0 }); L(c => { c.moveTo(-30, -54 - b); c.quadraticCurveTo(0, -38 - b, 30, -54 - b) }, 4) },
  magmole(t, o) { const b = sin(t * 3) * 3; for (const q of [-1, 1]) S(ell(q * 26, -8, 22, 11), '#ffb199'); S(curve([[-56, -14], [-60, -80 - b], [-30, -122 - b], [30, -122 - b], [60, -80 - b], [56, -14], [0, -2]]), '#6a4a52'); S(ell(0, -38, 34, 32), '#ff8a3d', { sh: .15, line: 0 }); L(c => { c.moveTo(-18, -50); c.lineTo(-6, -36); c.lineTo(-14, -22); c.moveTo(16, -52); c.lineTo(8, -38); c.lineTo(18, -26) }, 4, '#ffd25a')
    for (const q of [-1, 1]) { X.save(); X.translate(q * 52, -58 + sin(t * 4 + q) * 4); X.scale(q, 1); X.rotate(o.cheer ? -1 : .3); S(ell(8, 0, 20, 16), '#ffb199'); for (const k of [-1, 0, 1]) S(poly([[20, k * 9 - 4], [38, k * 13], [20, k * 9 + 4]]), '#fff4dc', { sh: 0, line: 3 }); X.restore() } eyes(0, -92 - b, 20, 7.5, o); S(ell(0, -78 - b, 17, 12), '#ffb199', { off: 4 }); S(ell(0, -83 - b, 8, 5.5), '#e2441f', { sh: 0, line: 3 }); S(curve([[-34, -112 - b], [0, -142 - b], [34, -112 - b], [0, -118 - b]]), '#ffcf3f', { off: 5 }); dot(0, -124 - b, 6, 5, '#fff') },
  shellava(t, o) { const b = sin(t * 2) * 2; for (const [x, q] of [[-46, 1], [22, 1]]) S(ell(x, -10, 19, 13), '#8fbf6a'); S(curve([[34, -34], [50, -72 - b], [78, -84 - b], [100, -66 - b], [92, -42 - b], [62, -26]]), '#9fd077'); S(curve([[-84, -20], [-62, -72], [-30, -118], [10, -118], [44, -72], [60, -20], [-10, -8]]), '#6b4b50'); S(curve([[-36, -106], [-30, -124], [10, -124], [18, -104], [12, -76], [4, -96], [-6, -62], [-16, -96], [-26, -80]]), '#ff7a2f', { line: 3.5 }); dot(-10, -117, 20, 5, '#ffd25a')
    if (!o.mono) for (let i = 0; i < 4; i++) { const p = (t * .6 + i / 4) % 1; X.globalAlpha *= 1 - p; dot(-10 + sin(i * 9) * 24 * p, -122 - p * 46, 6 - p * 4, 6 - p * 4, i % 2 ? '#ff7a2f' : '#ffd25a'); X.globalAlpha /= Math.max(.001, 1 - p) } L(c => { c.moveTo(-72, -34); c.quadraticCurveTo(-10, -20, 52, -34) }, 4, '#ff7a2f'); eyes(80, -66 - b, 10, 7, { ...o, cheek: 0 }); smile(82, -52 - b, 6) },
  gemfox(t, o) { const b = sin(t * 3) * 3; X.save(); X.translate(-34, -34); X.rotate(sin(t * 2.5) * .12); S(curve([[0, 14], [-46, 6], [-72, -46], [-44, -72], [-22, -36], [10, -12]]), '#c79bf5'); S(poly([[-72, -40], [-64, -78], [-46, -92], [-34, -66], [-50, -46]]), '#ffd9fb'); X.restore()
    for (const q of [-1, 1]) S(ell(q * 20, -7, 16, 9), '#8f62d1'); S(curve([[-38, -10], [-34, -60], [34, -60], [38, -10], [0, -2]]), '#b27fee'); S(curve([[-20, -14], [-18, -52], [18, -52], [20, -14]]), '#fdf0ff', { line: 0, sh: .08 }); for (const q of [-1, 1]) { S(poly([[q * 14, -118 - b], [q * 46, -156 - b], [q * 52, -98 - b]]), '#b27fee'); S(poly([[q * 26, -118 - b], [q * 42, -140 - b], [q * 45, -108 - b]]), '#ffc8f3', { sh: 0, line: 0 }) }
    S(curve([[-58, -92 - b], [-36, -126 - b], [36, -126 - b], [58, -92 - b], [28, -58 - b], [0, -50 - b], [-28, -58 - b]]), '#c79bf5'); S(curve([[-50, -84 - b], [-18, -80 - b], [0, -92 - b], [18, -80 - b], [50, -84 - b], [26, -58 - b], [0, -50 - b], [-26, -58 - b]]), '#fdf0ff', { line: 0, sh: 0 }); eyes(0, -90 - b, 23, 10, o); S(ell(0, -70 - b, 5.5, 4.5), INK, { sh: 0 }); smile(0, -65 - b, 6); S(poly([[0, -134 - b], [11, -119 - b], [0, -104 - b], [-11, -119 - b]]), '#7ff0e4', { off: 4, line: 3.5 }) },
  moonmoth(t, o) { const b = sin(t * 3) * 6 - 18, f = .82 + sin(t * 6) * .18; for (const q of [-1, 1]) { X.save(); X.translate(q * 10, -74 + b); X.scale(q * f, 1); S(curve([[0, 6], [40, 12], [66, 40], [40, 58], [8, 36]]), '#8a78e0'); S(curve([[0, 0], [22, -56], [82, -68], [98, -28], [62, 10], [10, 14]]), '#c3b4ff'); S(ell(64, -34, 17, 17), '#fff3b0', { off: 4, line: 3.5 }); dot(70, -38, 12, 12, '#c3b4ff'); dot(40, 34, 7, 7, '#fff3b0'); X.restore() }
    S(ell(0, -56 + b, 22, 36), '#fdf3ff'); for (const y of [-46, -34]) L(c => { c.moveTo(-15, y + b); c.quadraticCurveTo(0, y + 8 + b, 15, y + b) }, 3.5, '#b9a4ec'); S(ell(0, -96 + b, 31, 28), '#fdf3ff'); for (const q of [-1, 1]) { L(c => { c.moveTo(q * 10, -120 + b); c.quadraticCurveTo(q * 16, -146 + b, q * 38, -146 + b) }, 4); for (let i = 0; i < 3; i++) L(c => { c.moveTo(q * (18 + i * 7), -138 - i * 3 + b); c.lineTo(q * (16 + i * 7), -152 - i * 2 + b) }, 3) } eyes(0, -96 + b, 14, 8.5, o); smile(0, -84 + b, 6) },
}
// draw a creature: x,y = where its feet are, s = size (1 is about 170 px tall)
function creature(ctx, id, x, y, s, t, o = {}) {
  const old = X; X = ctx; ctx.save(); ctx.translate(x, y); if (o.rot) { ctx.translate(0, -75 * s); ctx.rotate(o.rot); ctx.translate(0, 75 * s) }
  ctx.scale(s * (o.flip ? -1 : 1) * (o.sx || 1), s * (o.sy || 1)); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; const bl = (t + id.length * .37) % 3.7
  DRAW[id](t, { blink: bl < .13, ...o }); ctx.restore(); X = old
}
function person(ctx, look, x, y, s, t, o = {}) { // look = [shirt, hair, trousers]
  const old = X; X = ctx; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const w = o.walk ? sin(t * 11) : 0, b = o.walk ? -Math.abs(w) * 5 : sin(t * 2.4) * 1.2, d = o.dir || 'down', sd = d === 'left' ? -1 : d === 'right' ? 1 : 0, skin = o.skin || '#ffd9b8'
  for (const q of [-1, 1]) S(ell(q * 13 + sd * w * q * 8, -7 - Math.max(0, w * q) * 8, 13, 9), look[2])
  if (o.pack && d !== 'up') S(ell(-sd * 14, -50 + b, 27, 25), '#f2643d')
  S(curve([[-28, -14 + b], [-24, -58 + b], [24, -58 + b], [28, -14 + b], [0, -8 + b]]), look[0]); for (const q of [-1, 1]) S(ell(q * 27 + sd * 4, -36 + b + w * q * 5, 9, 14, -q * .3), look[0], { off: 4 })
  if (o.pack && d === 'up') { S(ell(0, -40 + b, 24, 24), '#f2643d'); S(ell(0, -32 + b, 13, 10), '#ffd166', { line: 3.5, off: 3 }) }
  if (o.captain) for (const y of [-46, -34, -22]) dot(0, y + b, 3, 3, '#ffd22e')
  const hy = -88 + b; S(ell(0, hy, 38, 35), d === 'up' ? look[1] : skin); if (d !== 'up') { S(curve([[-40, hy - 2], [-38, hy - 38], [0, hy - 48], [38, hy - 38], [40, hy - 2], [26, hy - 16], [sd * 8, hy - 12], [-26, hy - 16]]), look[1]); eyes(sd * 11, hy + 3, 14, 7, { blink: t % 4 < .12, happy: o.happy }); smile(sd * 11, hy + 14, 5, o.happy) }
  if (o.pack) { S(curve([[-40, hy - 12], [-34, hy - 44], [0, hy - 54], [34, hy - 44], [40, hy - 12], [0, hy - 22]]), '#ffd22e'); if (d !== 'up') S(ell(sd * 22, hy - 16, sd ? 24 : 34, 8), '#ffb300', { off: 3 }) }
  if (o.captain) { S(curve([[-46, hy - 26], [-42, hy - 56], [0, hy - 66], [42, hy - 56], [46, hy - 26], [0, hy - 32]]), '#f7f9ff'); S(curve([[-40, hy - 22], [-38, hy - 34], [0, hy - 40], [38, hy - 34], [40, hy - 22], [0, hy - 26]]), '#22315c', { off: 3 }); dot(0, hy - 44, 6, 6, '#ffd22e') }
  ctx.restore(); X = old
}
function stone(ctx, k, x, y, s, t) {
  const old = X; X = ctx; ctx.save(); ctx.translate(x, y + sin(t * 3 + x) * 3 * s); ctx.scale(s, s); const e = k === 'fire' ? { c: '#e8413a', l: '#ffb38a', d: '#8c1d2b' } : EL[k]
  S(poly([[-24, -14], [-12, -38], [14, -40], [27, -18], [16, 0], [-14, 0]]), e.c, { off: 6 }); path(poly([[-12, -36], [12, -38], [4, -22], [-16, -16]])); X.fillStyle = e.l; X.globalAlpha *= .8; X.fill(); X.globalAlpha /= .8
  X.translate(2, -17); const w = '#fff'
  if (k === 'lightning') { path(poly([[2, -13], [-9, 3], [-1, 3], [-4, 14], [9, -3], [1, -3]])); X.fillStyle = w; X.fill() } else if (k === 'ice') for (let i = 0; i < 3; i++) L(c => { const a = i * Math.PI / 3; c.moveTo(cos(a) * 11, sin(a) * 11); c.lineTo(-cos(a) * 11, -sin(a) * 11) }, 3.5, w)
  else if (k === 'fire' || k === 'lava') { path(curve([[-9, 6], [-5, -5], [0, -14], [4, -4], [9, 4], [0, 14]])); X.fillStyle = w; X.fill(); if (k === 'lava') dot(0, 5, 4, 5, e.d) } else if (k === 'water') { path(curve([[0, -15], [9, 4], [0, 14], [-9, 4]])); X.fillStyle = w; X.fill() } else if (k === 'leaf') { path(curve([[-10, 9], [-8, -8], [11, -12], [7, 7]])); X.fillStyle = w; X.fill(); L(c => { c.moveTo(-9, 10); c.lineTo(5, -5) }, 2.5, e.d) } else { path(poly([[0, -13], [9, -2], [0, 13], [-9, -2]])); X.fillStyle = w; X.fill() }
  ctx.restore(); X = old
}
function bubble(ctx, x, y, r, rot = 0) { const old = X; X = ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(r / 30, r / 30); S(ell(0, 0, 30), '#9be7ff', { off: 7 }); path(c => { c.arc(0, 0, 28, 0, Math.PI) }); X.fillStyle = '#ffd22e'; X.fill(); L(c => { c.moveTo(-29, 0); c.quadraticCurveTo(0, 9, 29, 0) }, 4); S(poly([[0, -9], [4, -1], [12, 1], [5, 6], [7, 14], [0, 9], [-7, 14], [-5, 6], [-12, 1], [-4, -1]]), '#fff', { line: 3, sh: 0 }); dot(-11, -15, 7, 4, '#fff', -.6); ctx.restore(); X = old }
