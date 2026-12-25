// Buttons, talking, menus and saving.
const $ = id => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d')
let W = 0, H = 0, DPR = 1, FAST = false, mode = 'title'
const wait = ms => new Promise(r => setTimeout(r, FAST ? 1 : ms)), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v))
function resize() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR } addEventListener('resize', resize); resize()
const KEY = 'hedgy-quest-1'
let D = null
const fresh = () => ({ mons: [], stones: {}, bub: 10, beat: {}, seen: {}, got: {}, area: 0, x: 20, y: 14, easy: true, snd: soundOn })
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)) } catch {} }
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && Array.isArray(d.mons) && d.mons.every(m => MON[m.s]) ? d : null } catch { return null } }
const maxHp = m => 500 + 30 * m.l, need = m => m.l * 17, nm = m => m.nick || MON[m.s].name
const newMon = (s, l) => ({ s, l, x: 0, hp: 500 + 30 * l }), team = () => D.mons.slice(0, 6), isHedgy = s => s.startsWith('hedgy'), healAll = () => D.mons.forEach(m => m.hp = maxHp(m))
const got = s => { D.seen[s] = D.got[s] = 1 }
let toastT; function toast(s) { $('toast').textContent = s; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2200) }
const fade = async f => { $('fade').classList.add('on'); await wait(320); await f(); $('fade').classList.remove('on'); await wait(200) }
const btn = (label, fn, cls = '') => { const b = document.createElement('button'); b.innerHTML = label; b.className = cls; b.onclick = e => { e.stopPropagation(); wake(); SFX.tap(); fn() }; return b }
// say something; with options it waits for a choice and returns its number
let talkGo = null
function say(who, text, opts) {
  return new Promise(res => {
    const b = $('talk'); b.hidden = false; $('who').textContent = who || ''; $('opts').innerHTML = ''; $('next').hidden = !!opts; let n = FAST ? text.length : 0; $('line').textContent = ''
    const show = () => { n = text.length; $('line').textContent = text; if (opts) { if (!$('opts').children.length) opts.forEach((o, i) => $('opts').append(btn(o, () => done(i), i ? '' : 'go'))) } }
    const done = i => { clearInterval(tm); talkGo = null; b.hidden = true; res(i) }
    const tm = setInterval(() => { n += 2; $('line').textContent = text.slice(0, n); if (n >= text.length) { clearInterval(tm); show() } }, 22)
    talkGo = () => { if (n < text.length) { clearInterval(tm); show() } else if (!opts) done(0) }; b.onclick = () => { wake(); talkGo && talkGo() }; if (FAST) { show(); if (!opts) done(0) }
  })
}
function thumb(id, dark) { const c = document.createElement('canvas'); c.width = c.height = 168; const g = c.getContext('2d'); if (STONES[id]) stone(g, id, 84, 122, 2.2, 0); else { creature(g, id, 84, 152, .8, 1); if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#b9aecb'; g.fillRect(0, 0, 168, 168) } } return c }
const elTag = e => `<span class="tag" style="background:${EL[e].c}">${EL[e].name}</span>`
function item(id, html, buttons = [], dark) { const d = document.createElement('div'); d.className = 'it'; d.append(thumb(id, dark)); const t = document.createElement('div'); t.innerHTML = html; buttons.forEach(b => t.append(b)); d.append(t); return d }
const esc = s => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))
// generic picker sheet used by the menu and inside battles. Returns the chosen value or null.
function sheet(title, items, empty) { return new Promise(res => { const m = $('menu'); m.hidden = false; m.innerHTML = '<div class="sheet"><div class="tabs"><b style="padding:8px"></b></div><div class="body"></div></div>'; m.querySelector('b').textContent = title; const close = v => { m.hidden = true; m.innerHTML = ''; res(v) }; m.querySelector('.tabs').append(btn('Back', () => close(null), 'x')); const b = m.querySelector('.body'); if (!items.length) b.innerHTML = `<p>${empty}</p>`; items.forEach(i => b.append(item(i.id, i.html, i.off ? [] : [btn(i.label || 'Pick', () => close(i.v), 'go')]))) }) }
const stoneList = () => Object.keys(STONES).filter(k => D.stones[k] > 0)
const pickStone = title => sheet(title, stoneList().map(k => ({ id: k, v: k, label: 'Use', html: `<b>${STONES[k]}</b> × ${D.stones[k]}<p>${k === 'fire' ? 'Does not evolve Hedgy. Achoo!' : 'Turns Hedgy into ' + MON[evoOf(k)].name + '.'}</p>` })), 'No stones yet. They are lying around everywhere!')
const monHtml = (m, i) => `<b>${esc(nm(m))}</b> <span class="lv">Lv ${m.l}</span><br>${elTag(MON[m.s].el)}<div class="bar"><i style="width:${m.hp / maxHp(m) * 100}%"></i></div>`
const pickHedgy = title => sheet(title, D.mons.map((m, i) => ({ m, i })).filter(o => isHedgy(o.m.s)).map(o => ({ id: o.m.s, v: o.i, html: monHtml(o.m) })), 'No Hedgys here yet.')
async function useStone(k, i) { // from the menu
  const m = D.mons[i], to = evoOf(k); if (k === 'fire') { D.stones.fire--; mode = 'evolve'; await sneeze(m); mode = 'world'; save(); return }
  if (m.s === to) { toast(nm(m) + ' already has that power!'); return } D.stones[k]--; await evolveScene(m.s, to, nm(m)); m.s = to; m.hp = maxHp(m); got(to); save()
}
async function openMenu(tab = 'Buddies') {
  if (mode !== 'world') return; mode = 'menu'; const m = $('menu'); m.hidden = false
  const close = () => { m.hidden = true; m.innerHTML = ''; mode = 'world'; save() }; openMenu.close = close
  const draw = t => { m.innerHTML = '<div class="sheet"><div class="tabs"></div><div class="body"></div></div>'; const T = m.querySelector('.tabs'), b = m.querySelector('.body'); for (const n of ['Buddies', 'Stones', 'Book', 'Options']) { const q = btn(n, () => draw(n)); q.setAttribute('aria-selected', n === t); T.append(q) } T.append(btn('Close', close, 'x'))
    if (t === 'Buddies') { D.mons.forEach((o, i) => { if (i === 0) b.insertAdjacentHTML('beforeend', '<h3>Your team</h3>'); if (i === 6) b.insertAdjacentHTML('beforeend', '<h3>Resting at the tent</h3>'); const bs = []; if (i) bs.push(btn('Go first', () => { D.mons.unshift(D.mons.splice(i, 1)[0]); draw(t) })); if (isHedgy(o.s)) bs.push(btn('Stone', async () => { close(); mode = 'menu'; const k = await pickStone('Which stone?'); mode = 'world'; if (k) await useStone(k, i) })); bs.push(btn('Name', () => { const v = prompt('New name?', nm(o)); if (v !== null) { o.nick = v.trim().slice(0, 12); draw(t) } })); b.append(item(o.s, monHtml(o) + `<p>${o.hp}/${maxHp(o)} HP</p>`, bs)) }); if (!D.mons.length) b.innerHTML = '<p>No buddies yet. Go and talk to the Bus Captain!</p>' }
    if (t === 'Stones') { b.innerHTML = '<p>Any stone evolves Hedgy, except the Fire Stone. You can change to a different stone any time.</p>'; for (const k of stoneList()) b.append(item(k, `<b>${STONES[k]}</b> × ${D.stones[k]}<p>${k === 'fire' ? 'Hedgy is allergic.' : 'Makes ' + MON[evoOf(k)].name}</p>`, [btn('Use', async () => { close(); mode = 'menu'; const i = await pickHedgy('Give it to who?'); mode = 'world'; if (i !== null) await useStone(k, i) }, 'go')])) }
    if (t === 'Book') { b.innerHTML = `<p>${DEX.filter(s => D.got[s]).length} of ${DEX.length} buddies found</p>`; for (const s of DEX) b.append(item(s, D.got[s] ? `<b>${MON[s].name}</b> ${elTag(MON[s].el)}<p>${MON[s].bio}</p>` : `<b>${D.seen[s] ? MON[s].name : '???'}</b><p>${D.seen[s] ? 'Seen, but not a buddy yet.' : MON[s].evo ? 'A Hedgy with a special stone...' : 'Not found yet.'}</p>`, [], !D.got[s])) }
    if (t === 'Options') { const r = (a, h, f) => { const d = document.createElement('div'); d.className = 'it'; d.append(btn(a, f)); d.insertAdjacentHTML('beforeend', `<div><p>${h}</p></div>`); b.append(d) }; r('Sound: ' + (soundOn ? 'on' : 'off'), 'Music and noises', () => { setSound(!soundOn); D.snd = soundOn; draw(t) }); r('Battles: ' + (D.easy ? 'easy' : 'tricky'), 'How hard the others hit', () => { D.easy = !D.easy; draw(t) }); r('Back to town', 'Take the bus home', async () => { close(); D.x = 20; D.y = 14; await enter(0) }) }
  }; draw(tab)
}
