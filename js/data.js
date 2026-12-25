// All the facts about the game live here: easy to read, easy to change.
const EL = {
  spike:     { name: 'Spike',     c: '#b98a5e', d: '#7d5638', l: '#f3dcb8' },
  leaf:      { name: 'Leaf',      c: '#5fbf5a', d: '#2f7d44', l: '#d3f5a8' },
  water:     { name: 'Water',     c: '#48a6ee', d: '#2563b8', l: '#c4ecff' },
  ice:       { name: 'Ice',       c: '#8fdcf5', d: '#4a93cf', l: '#f0fcff' },
  lightning: { name: 'Lightning', c: '#ffd22e', d: '#e08a00', l: '#fffbc8' },
  lava:      { name: 'Lava',      c: '#ff6a2b', d: '#b3261e', l: '#ffd25a' },
  crystal:   { name: 'Crystal',   c: '#b77bf0', d: '#6b3fb5', l: '#f3dcff' },
}
// attacker -> what it is strong against. Nothing is strong against lightning: it is the strongest!
const STRONG = { spike: [], leaf: ['water'], water: ['lava'], ice: ['leaf'], lightning: ['water', 'ice', 'crystal'], lava: ['ice', 'leaf'], crystal: ['ice', 'lava'] }
// Stones: every one evolves Hedgy, except the Fire Stone.
const STONES = {
  ice: 'Ice Stone', lightning: 'Lightning Stone', lava: 'Lava Stone', water: 'Water Stone', leaf: 'Leaf Stone', crystal: 'Crystal Stone', fire: 'Fire Stone' }
const POWER = [100, 200, 300, 400], COST = [0, 1, 2, 3]
const ANIM = ['shoot', 'catapult', 'smash', 'crash']
const MON = {
  hedgy:       { name: 'Hedgy', el: 'spike', easy: 1, bio: 'Stands up tall. Covered in tiny spikes. Loves riding the bus.', moves: ['Spikes', 'Spike Catapult', 'Super Spike', 'Spike Crash'] },
  hedgyIce:    { name: 'Hedgy Frost', el: 'ice', boost: 1.2, evo: 1, bio: 'Its icicle spikes never melt, not even in soup.', moves: ['Ice Spikes', 'Icicle Catapult', 'Super Ice Spike', 'Blizzard Crash'] },
  hedgyLightning: { name: 'Hedgy Thunder', el: 'lightning', boost: 1.5, evo: 1, bio: 'The strongest Hedgy of all. Can charge a phone by hugging it.', moves: ['Lightning Spikes', 'Thunder Catapult', 'Super Lightning Spike', 'Thunder Crash'] },
  hedgyLava:   { name: 'Hedgy Magma', el: 'lava', boost: 1.2, evo: 1, bio: 'Makes toast from across the room.', moves: ['Lava Spikes', 'Fire Catapult', 'Super Lava Spike', 'Volcano Crash'] },
  hedgyWater:  { name: 'Hedgy Splash', el: 'water', boost: 1.2, evo: 1, bio: 'Its spikes are water balloons. Mostly.', moves: ['Water Spikes', 'Splash Catapult', 'Super Water Spike', 'Tidal Crash'] },
  hedgyLeaf:   { name: 'Hedgy Bloom', el: 'leaf', boost: 1.2, evo: 1, bio: 'Take a nap next to it and you wake up in a garden.', moves: ['Leaf Spikes', 'Thorn Catapult', 'Super Leaf Spike', 'Jungle Crash'] },
  hedgyCrystal:{ name: 'Hedgy Gem', el: 'crystal', boost: 1.2, evo: 1, bio: 'So sparkly that magpies follow it home.', moves: ['Crystal Spikes', 'Gem Catapult', 'Super Crystal Spike', 'Diamond Crash'] },
  puddlop:  { name: 'Puddlop', el: 'water', bio: 'A frog that carries its own puddle, just in case.', moves: ['Splish', 'Puddle Toss', 'Belly Flop', 'Big Wave'] },
  mossnail: { name: 'Mossnail', el: 'leaf', bio: 'There is a whole tiny forest on its shell.', moves: ['Leaf Flick', 'Moss Toss', 'Shell Spin', 'Forest Stomp'] },
  bumbuzz:  { name: 'Bumbuzz', el: 'spike', bio: 'Too round to fly. Nobody has told it.', moves: ['Bop', 'Honey Lob', 'Buzz Dive', 'Bumble Boom'] },
  snowbun:  { name: 'Snowbun', el: 'ice', bio: 'Half bunny, half snowball. Throws the snowball half.', moves: ['Snowball', 'Snow Lob', 'Bunny Bounce', 'Avalanche'] },
  frostowl: { name: 'Frostowl', el: 'ice', bio: 'Says "hoo" and it comes out as snow.', moves: ['Chilly Peck', 'Feather Flurry', 'Frost Dive', 'Winter Storm'] },
  cloudle:  { name: 'Cloudle', el: 'lightning', bio: 'A grumpy little storm that just wants a cuddle.', moves: ['Static', 'Rumble', 'Zap Drop', 'Big Storm'] },
  zaptoad:  { name: 'Zaptoad', el: 'lightning', bio: 'Its cheeks hum. Do not lick.', moves: ['Tingle', 'Spark Spit', 'Volt Jump', 'Thunder Croak'] },
  magmole:  { name: 'Magmole', el: 'lava', bio: 'Digs straight through volcanoes looking for snacks.', moves: ['Hot Scratch', 'Lava Fling', 'Drill Drop', 'Eruption'] },
  shellava: { name: 'Shellava', el: 'lava', bio: 'A turtle with a volcano for a hat. Very calm about it.', moves: ['Ember', 'Rock Toss', 'Shell Slam', 'Mega Volcano'] },
  gemfox:   { name: 'Gemfox', el: 'crystal', bio: 'Only comes out when nobody says "wow". Good luck.', moves: ['Glint', 'Gem Throw', 'Prism Pounce', 'Rainbow Beam'] },
  moonmoth: { name: 'Moonmoth', el: 'crystal', bio: 'Collects moonlight in its wings and sneezes glitter.', moves: ['Dust', 'Star Toss', 'Moon Dive', 'Eclipse'] },
}
const DEX = Object.keys(MON)
const evoOf = s => 'hedgy' + s[0].toUpperCase() + s.slice(1)
const AREAS = [
  { id: 'town', name: 'Bus Stop Town', seed: 3, g: ['#a5dd7a', '#8ccb66'], path: ['#f2dca6', '#d9b877'], pool: ['#66c3f2', '#3b92d6'], tree: 'round', lv: [3, 4], wild: ['hedgy', 'hedgy', 'bumbuzz'], stones: ['ice', 'lightning', 'lava', 'water', 'leaf', 'crystal', 'fire'], sky: ['#8ed8ff', '#e6f9ff'], song: 0 },
  { id: 'meadow', name: 'Spiky Meadow', seed: 11, g: ['#8fd46b', '#78c057'], path: ['#f0d79a', '#d3b06c'], pool: ['#5bbcf0', '#3488cf'], tree: 'pine', lv: [4, 7], wild: ['hedgy', 'hedgy', 'hedgy', 'puddlop', 'mossnail', 'bumbuzz'], stones: ['leaf', 'water', 'lightning', 'fire', 'ice'], sky: ['#7fd0ff', '#dff7d8'], song: 0,
    leader: { name: 'Ranger Moss', look: ['#3f8f4f', '#6b4a2b', '#2f6b3a'], team: [['mossnail', 7], ['hedgyLeaf', 8]], hi: 'I look after this meadow. Show me how you look after your buddies!', bye: 'Wonderful! The road to Frosty Peak is open.' },
    kids: [['Bug Kid Jo', [['bumbuzz', 5]], 'My Bumbuzz thinks it can fly. Watch!'], ['Puddle Kid Sam', [['puddlop', 6]], 'Splash battle!']] },
  { id: 'frost', name: 'Frosty Peak', seed: 25, g: ['#eef6ff', '#d9e9fa'], path: ['#cfdcf0', '#aabfdd'], pool: ['#a9e4fa', '#6fbfe6'], tree: 'snow', lv: [8, 11], wild: ['hedgy', 'hedgy', 'snowbun', 'snowbun', 'frostowl', 'hedgyIce'], stones: ['ice', 'ice', 'crystal', 'fire', 'lightning'], sky: ['#9cc6f5', '#f4faff'], song: 1, fx: 'snow',
    leader: { name: 'Icy Ivy', look: ['#7fc9ee', '#f2f2ff', '#3f7fc0'], team: [['snowbun', 11], ['frostowl', 12], ['hedgyIce', 13]], hi: 'Brrr-ave of you to come up here! Ready to chill?', bye: 'You warmed my heart! Thunder Hills is this way.' },
    kids: [['Sled Kid Max', [['snowbun', 9]], 'Snowball fight! No taking turns! Okay, taking turns.'], ['Mitten Kid Ada', [['frostowl', 10], ['snowbun', 10]], 'I have two buddies AND two mittens.']] },
  { id: 'thunder', name: 'Thunder Hills', seed: 37, g: ['#b9bf6a', '#a0a657'], path: ['#d8cda6', '#b0a070'], pool: ['#6d86c9', '#4a5fa3'], tree: 'autumn', lv: [13, 16], wild: ['hedgy', 'hedgy', 'cloudle', 'cloudle', 'zaptoad', 'zaptoad', 'hedgyLightning'], stones: ['lightning', 'lightning', 'water', 'fire'], sky: ['#5d6a9e', '#c9c6e0'], song: 1, fx: 'rain',
    leader: { name: 'Volt Val', look: ['#ffcf2e', '#33334d', '#5a4bb0'], team: [['cloudle', 15], ['zaptoad', 16], ['hedgyLightning', 17]], hi: 'Lightning is the strongest! Can you prove me wrong?', bye: 'SHOCKING! Go on, the Lava Caves are waiting.' },
    kids: [['Kite Kid Bo', [['cloudle', 14]], 'I came to fly my kite. In a storm. I know.'], ['Puddle Kid Rae', [['puddlop', 14], ['zaptoad', 15]], 'Water plus lightning! What could go wrong?']] },
  { id: 'lava', name: 'Lava Caves', seed: 48, g: ['#8a6a68', '#785957'], path: ['#b89a8a', '#92756a'], pool: ['#ff8a34', '#e2441f'], tree: 'rock', lv: [18, 21], wild: ['hedgy', 'hedgy', 'magmole', 'magmole', 'shellava', 'shellava', 'hedgyLava'], stones: ['lava', 'lava', 'fire', 'fire', 'crystal', 'ice'], sky: ['#4a2030', '#ff9a56'], song: 2, fx: 'ember',
    leader: { name: 'Magma Meg', look: ['#e2441f', '#2b2030', '#7d1f1f'], team: [['magmole', 20], ['shellava', 21], ['hedgyLava', 22]], hi: 'It is 900 degrees in here and I am wearing a SWEATER. Let us battle!', bye: 'You are on fire! Not really. Check though. The Stadium is ahead!' },
    kids: [['Marshmallow Kid Lu', [['magmole', 19]], 'Best place ever to toast marshmallows.'], ['Rock Kid Ty', [['shellava', 20], ['magmole', 20]], 'This rock is my friend. This one too.']] },
  { id: 'stadium', name: 'Star Stadium', seed: 59, g: ['#a99be0', '#9587d0'], path: ['#f4e6ff', '#cdb6ea'], pool: ['#7f6df0', '#5443c4'], tree: 'crystal', lv: [23, 26], wild: ['hedgy', 'hedgy', 'gemfox', 'gemfox', 'moonmoth', 'moonmoth', 'hedgyCrystal', 'hedgyWater'], stones: ['crystal', 'lightning', 'ice', 'lava', 'water', 'leaf', 'fire'], sky: ['#2c2466', '#c7a4f5'], song: 2, fx: 'star',
    leader: { name: 'The Bus Captain', captain: 1, look: ['#2f4a8c', '#5b4030', '#22315c'], team: [['hedgyIce', 25], ['hedgyLava', 26], ['hedgyLightning', 28]], hi: 'Surprise! I drove the bus here. I knew you and Hedgy could make it. One last battle!', bye: 'You are the new CHAMPION! Hedgy always knew you were special.' },
    kids: [['Star Kid Kit', [['moonmoth', 24]], 'Make a wish! I wished for a battle.'], ['Shiny Kid Zed', [['gemfox', 25], ['gemfox', 25]], 'Two Gemfoxes. Do not say wow.']] },
]
const MW = 40, MH = 26, G0 = 0, GRASS = 1, POOL = 2, PATH = 3, SOLID = 4
// Makes the same map every time from an area's seed.
function makeMap(i) {
  const A = AREAS[i]; let s = A.seed * 7919 + 17
  const R = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, ri = (a, b) => a + Math.floor(R() * (b - a + 1))
  const m = Array.from({ length: MH }, () => Array(MW).fill(G0)), set = (x, y, v, over) => { if (x > 1 && y > 1 && x < MW - 2 && y < MH - 2 && (over || m[y][x] === G0)) m[y][x] = v }
  const mid = 13, pts = [[0, mid], [5, mid], [12, ri(5, 9)], [19, ri(15, 20)], [27, ri(5, 10)], [34, mid], [MW - 1, mid]]
  const put = (x, y) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) if (y + b < MH && x + a < MW) m[y + b][x + a] = PATH }
  for (let k = 0; k < pts.length - 1; k++) { let [x, y] = pts[k]; const [tx, ty] = pts[k + 1]; while (x !== tx || y !== ty) { put(x, y); if (x !== tx && (y === ty || R() < .55)) x += Math.sign(tx - x); else y += Math.sign(ty - y) } put(x, y) }
  const blob = (v, n, r0, r1) => { for (let k = 0; k < n; k++) { const cx = ri(4, MW - 5), cy = ri(4, MH - 5), rx = ri(r0, r1), ry = ri(r0, Math.max(r0, r1 - 1)); for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) set(cx + x, cy + y, v) } }
  const objs = [], free = []
  if (i === 0) { // town: clear squares for the houses and the bus
    for (const [x, y, k] of [[8, 16, 'tent'], [15, 3, 'house'], [27, 17, 'house2'], [21, 8, 'bus']]) { const w = k === 'bus' ? 5 : 4; for (let b = 0; b < 3; b++) for (let a = 0; a < w; a++) m[y + b][x + a] = SOLID; objs.push({ k, x: x + w / 2, y: y + 3 }) }
  } else { const y = 16; for (let b = 0; b < 3; b++) for (let a = 0; a < 4; a++) m[y + b][4 + a] = SOLID; objs.push({ k: 'tent', x: 6, y: y + 3 }) }
  blob(POOL, i === 0 ? 1 : 3, 2, 3); blob(GRASS, i === 0 ? 5 : 11, 2, 4)
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const edge = x < 2 || y < 2 || x >= MW - 2 || y >= MH - 2
    if (m[y][x] === PATH) continue
    if (edge ? 1 : m[y][x] === G0 && R() < .1) { m[y][x] = SOLID; objs.push({ k: 'tree', x: x + .5 + (R() - .5) * .3, y: y + .85 + (R() - .5) * .2, s: .85 + R() * .35 }) }
  }
  if (i === 0) for (let y = mid; y < mid + 2; y++) for (let x = 0; x < 2; x++) if (m[y][x] === PATH) { m[y][x] = SOLID; if (x === 1) objs.push({ k: 'tree', x: x + .5, y: y + .9, s: 1 }) }
  if (i === AREAS.length - 1) for (let y = mid; y < mid + 2; y++) for (let x = MW - 2; x < MW; x++) { m[y][x] = SOLID; objs.push({ k: 'tree', x: x + .5, y: y + .9, s: 1 }) }
  // where can you actually walk?
  const seen = new Set(), q = [[3, mid]]; seen.add(mid * MW + 3)
  while (q.length) { const [x, y] = q.pop(); free.push([x, y]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, c = Y * MW + X; if (X < 2 || Y < 2 || X >= MW - 2 || Y >= MH - 2 || seen.has(c) || m[Y][X] === POOL || m[Y][X] === SOLID) continue; seen.add(c); q.push([X, Y]) } }
  const spots = free.filter(([x, y]) => m[y][x] !== PATH && x > 4 && x < MW - 5), grass = free.filter(([x, y]) => m[y][x] === GRASS)
  const npcs = []
  if (i === 0) npcs.push({ k: 'captain', name: 'The Bus Captain', x: 23.5, y: 12.4, look: AREAS[5].leader.look, captain: 1 }, { k: 'talk', name: 'Granny Pin', x: 16.5, y: 7.2, look: ['#c57bb0', '#e6e6ee', '#8a4f8a'], say: 'Stones evolve Hedgy! Any stone at all. Except the Fire Stone. That one just makes Hedgy sneeze.' }, { k: 'talk', name: 'Mayor Bristle', x: 29.5, y: 21.3, look: ['#8c5a3c', '#3a2a20', '#54341f'], say: 'Lightning is the strongest Hedgy of all. Shhh. I did not tell you.' })
  else {
    ;(A.kids || []).forEach((k, n) => { const f = free.filter(([x, y]) => m[y][x] === PATH && Math.abs(x - (n ? 26 : 14)) < 3); const c = f[Math.floor(f.length / 2)] || [12, 13]; npcs.push({ k: 'kid', id: A.id + n, name: k[0], team: k[1], say: k[2], x: c[0] + .5, y: c[1] + .7, look: [['#e8615a', '#6b4a2b', '#3d5a9e'], ['#4db6a0', '#e0a050', '#7a4a9e'], ['#f0a040', '#222233', '#3f7f5f'], ['#8f7be0', '#a05a2c', '#444466']][(i * 2 + n) % 4] }) })
    npcs.push({ k: 'leader', id: A.id, ...A.leader, x: 35.5, y: mid + .4 })
  }
  return { m, objs, npcs, free, spots, grass }
}
if (typeof module !== 'undefined') module.exports = { EL, STRONG, STONES, POWER, COST, ANIM, MON, DEX, AREAS, MW, MH, makeMap, evoOf }
