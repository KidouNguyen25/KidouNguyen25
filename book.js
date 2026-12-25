(() => {
const $ = s => document.querySelector(s)
const STRIPS = 12, CURL = 45, TURN_MS = 900, TAB_LEAF = 1, RATIO = 1.42
const REST = [0, 0, 0, 1], FACE_DOWN = [0, 1, 0, 0]
// The lamp stands up and to the left of the desk. A mirror facing GLINT sends its light to the viewer. y points down.
const LAMP = [-.4, -.4, .82], GLINT = [-.21, -.21, .955], TRAVEL = 2.2
const scene = $('#scene'), stage = $('#stage'), book = $('#book'), sky = $('#fx'), live = $('#live'), prev = $('#prev'), next = $('#next')
const still = matchMedia('(prefers-reduced-motion: reduce)')
const part = id => $(`#${id}`).content.firstElementChild
const source = [...$('#pages').content.children]
source.forEach((page, i) => { page.dataset.no = i + 1; const no = document.createElement('span'); no.className = 'no'; no.textContent = i + 1; if (!page.matches('.bleed')) page.append(no) })
const seen = new Set()

/* ---------- light and geometry ---------- */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const flip = v => v.map(n => -n)
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
const easeOut = t => 1 - (1 - t) ** 3
function brightness(normal) {
  const light = Math.max(0, dot(normal, LAMP))
  return light < LAMP[2] ? light / LAMP[2] - 1 : (light - LAMP[2]) / (1 - LAMP[2])
}
function setLight(node, [x, y, z, w]) {
  const right = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)]
  const down = [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)]
  const front = [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]
  const sides = { front, back: flip(front), right, left: flip(right), top: flip(down), bottom: down }
  for (const [name, normal] of Object.entries(sides)) {
    const value = brightness(normal)
    node.style.setProperty(`--${name}-dim`, Math.max(0, -value).toFixed(3))
    node.style.setProperty(`--${name}-lit`, Math.max(0, value).toFixed(3))
  }
  for (const [name, normal, across] of [['front', front, right], ['back', sides.back, sides.left]]) {
    const depth = dot(GLINT, normal), seenLight = depth >= .1
    node.style.setProperty(`--${name}-x`, `${seenLight ? (50 + 100 * TRAVEL * dot(GLINT, across) / depth).toFixed(1) : -900}%`)
    node.style.setProperty(`--${name}-y`, `${seenLight ? (50 + 100 * TRAVEL * dot(GLINT, down) / depth / RATIO).toFixed(1) : -900}%`)
  }
}
function paperShade(degrees) {
  const angle = degrees * Math.PI / 180, normal = [-Math.sin(angle), 0, Math.cos(angle)]
  return [normal, flip(normal)].map(side => Math.max(0, -brightness(side)) * .36 + Math.abs(Math.sin(angle)) * .12)
}
function tumble([x, y, z, w], dx, dy) {
  const distance = Math.hypot(dx, dy)
  if (!distance) return [x, y, z, w]
  const half = distance / 180, s = Math.sin(half) / distance, ax = -dy * s, ay = dx * s, aw = Math.cos(half)
  return [aw * x + ax * w + ay * z, aw * y - ax * z + ay * w, aw * z + ax * y - ay * x, aw * w - ax * x - ay * y]
}
function axisAngle([x, y, z, w]) {
  const sign = w < 0 ? -1 : 1, angle = 2 * Math.acos(Math.min(1, w * sign)) * 180 / Math.PI
  return angle < .01 ? { axis: [0, 1, 0], angle: 0 } : { axis: [x * sign, y * sign, z * sign], angle }
}

/* ---------- building ---------- */
let width = 0, spread = true, leaves = [], sides = new Map(), turned = 0, turning = null, progress = 0, attitude = REST, busy = false, raf = 0
const el = (className, ...children) => { const node = document.createElement('div'); node.className = className; node.append(...children); return node }
const sticker = back => { const node = part('tab').cloneNode(true); node.classList.add(back ? 'b' : 'f'); node.setAttribute('aria-hidden', 'true'); return node }
const gloss = side => el(`gloss ${side}`, ...[1, 2, 3].map(() => document.createElement('i')))

function buildLeaves() {
  const cover = () => [part('cover').cloneNode(true)], back = () => [part('back').cloneNode(true)], lining = () => [part('lining').cloneNode(true)]
  const page = i => () => [source[i].cloneNode(true), ...i === 0 ? [sticker(false)] : []]
  const blank = () => [part('blank').cloneNode(true)]
  const inner = []
  for (let i = 0; i < source.length - 1; i += spread ? 2 : 1) {
    const reverse = spread ? page(i + 1) : blank
    inner.push({ front: page(i), back: i === 0 ? () => [sticker(true), ...reverse()] : reverse })
  }
  leaves = [{ front: cover, back: lining, rigid: true, glossy: 'front' }, ...inner, { front: page(source.length - 1), back, rigid: true, glossy: 'back' }]
  sides = new Map()
}
function board() {
  const node = el('board')
  for (let z = 1; z < 5; z++) { const sheet = document.createElement('i'); sheet.style.setProperty('--z', `${z}px`); node.append(sheet) }
  for (const edge of ['er', 'et', 'eb']) { const side = document.createElement('i'); side.className = `e ${edge}`; node.append(side) }
  return node
}
// One slice of a turning page. Each slice carries the next, so equal small angles make a smooth curve.
function strip(leaf, i, n) {
  const node = el(`strip${i ? '' : ' first'}${i === n - 1 ? ' last' : ''}${leaf.rigid ? ' rigid' : ''}`)
  if (leaf.rigid) node.append(board())
  for (const [side, make, offset] of [['front', leaf.front, i], ['back', leaf.back, n - 1 - i]]) {
    const holder = el('holder', ...make())
    holder.dataset.side = side === 'front' ? 'right' : 'left'
    holder.style.setProperty('--off', offset)
    const face = el(`face ${side}`, holder)
    if (!leaf.rigid) {
      const shade = el('bent')
      shade.style.setProperty('--from', `var(--${side}-${side === 'front' ? i : i + 1})`)
      shade.style.setProperty('--to', `var(--${side}-${side === 'front' ? i + 1 : i})`)
      face.append(shade)
    } else if (leaf.glossy === side) face.append(gloss(side))
    node.append(face)
  }
  if (i < n - 1) node.append(strip(leaf, i + 1, n))
  return node
}
function half(side, index) {
  const key = `${side}${index}`
  if (!sides.has(key)) {
    const node = el(`half ${side}`, ...leaves[index][side === 'left' ? 'back' : 'front'](), el('shade'))
    node.dataset.side = side
    sides.set(key, node)
  }
  const node = sides.get(key), count = side === 'left' ? index : leaves.length - 1 - index
  node.style.setProperty('--stack', `${leaves[index].rigid ? 0 : Math.min(10, count)}px`)
  return node
}
function closedBook() {
  const front = document.createElement('button')
  front.className = 'c-front'
  front.setAttribute('aria-label', 'Open the book')
  front.append(part('cover').cloneNode(true), gloss('front'))
  front.onclick = () => turn(1)
  const spine = el('c-spine')
  spine.innerHTML = '<span>KIDOU NGUYEN</span><span>25</span>'
  const a = board(), b = board()
  a.style.transform = 'translateZ(-5px)'; b.style.transform = 'translateZ(-26px)'
  a.style.inset = b.style.inset = 0
  return el('closed', front, el('c-back', part('back').cloneNode(true), gloss('back')), el('c-tab', sticker(false)), el('c-tab b', sticker(true)),
    a, b, spine, el('c-paper r'), el('c-paper t'), el('c-paper b'))
}

/* ---------- pages in motion ---------- */
const nodesOf = page => [page, ...page.querySelectorAll('*')]
const samePages = no => [...sides.values(), ...leaves.map(leaf => leaf.node)].flatMap(node => node ? [...node.querySelectorAll(`.pg[data-no="${no}"]`)] : [])
let posed = []
// Stops the moving pictures and gives their pose to the copies on the turning leaf.
function freeze() {
  MV.stop()
  book.querySelectorAll('.half>.pg[data-no]').forEach(page => {
    const no = +page.dataset.no, rest = nodesOf(source[no - 1]), styles = nodesOf(page).map(node => node.style.cssText)
    if (styles.every((style, i) => style === (rest[i]?.style.cssText ?? ''))) return
    posed.push(no)
    for (const copy of samePages(no)) nodesOf(copy).forEach((node, i) => { if (rest[i]) node.style.cssText = styles[i] })
  })
}
function unfreeze() {
  for (const no of posed) { const rest = nodesOf(source[no - 1]); for (const copy of samePages(no)) nodesOf(copy).forEach((node, i) => { if (rest[i]) node.style.cssText = rest[i].style.cssText }) }
  posed = []
}

/* ---------- painting ---------- */
function markFresh() {
  book.querySelectorAll('.pg[data-no]').forEach(page => {
    page.classList.toggle('fresh', !still.matches && !seen.has(page.dataset.no))
    page.classList.remove('play')
  })
}
function render() {
  const closed = turning === null && turned === 0
  scene.classList.toggle('open', !closed)
  if (closed) book.replaceChildren(closedBook())
  else {
    const left = (turning ?? turned) - 1, right = turning === null ? turned : turning + 1, parts = []
    if (TAB_LEAF < left) parts.push(tab('left'))
    if (TAB_LEAF > right) parts.push(tab('right'))
    if (leaves[left]) parts.push(half('left', left))
    if (leaves[right]) parts.push(half('right', right))
    if (turning !== null) {
      const leaf = leaves[turning], n = leaf.rigid ? 1 : STRIPS
      leaf.node ??= strip(leaf, 0, n)
      const holder = el('half right tab', leaf.node)
      holder.style.cssText = `--n:${n};transform-style:preserve-3d`
      holder.inert = true
      parts.push(holder)
    }
    book.replaceChildren(...parts)
    markFresh()
  }
  paint()
  if (closed) setLight(book, attitude)
  prev.disabled = turned === 0 && turning === null
}
function tab(side) { const node = el(`half ${side} tab`, sticker(side === 'left')); return node }
function paint() {
  const total = leaves.length, rigid = turning !== null && leaves[turning].rigid
  const lift = Math.sin(Math.PI * progress), lead = rigid ? 0 : CURL * lift
  const spine = -(180 * progress + lead), bend = rigid ? 0 : 2 * lead / (STRIPS - 1)
  const opened = turning === 0 ? progress : turning === null && turned === 0 ? 0 : 1
  const ended = turning === total - 1 ? progress : 0
  const set = (name, value) => book.style.setProperty(name, value)
  set('--shift', spread ? (opened - 1 + ended) / 2 : ended - .5)
  if (turning === null) return set('--lift', 0)
  set('--spine', `${spine}deg`)
  set('--bend', `${bend}deg`)
  set('--lift', lift)
  // A board turns about its lower face at the start and its upper face at the end, so it lands flat.
  set('--sink', `${rigid ? 5 * (progress - 1) : 0}px`)
  if (rigid) {
    const angle = -Math.PI * progress / 2
    setLight(book, [0, Math.sin(angle), 0, Math.cos(angle)])
  } else for (let edge = 0; edge <= STRIPS; edge++) {
    const [front, back] = paperShade((edge - .5) * -bend - spine)
    set(`--front-${edge}`, front.toFixed(3))
    set(`--back-${edge}`, back.toFixed(3))
  }
}
function drawPages() {
  book.querySelectorAll('.half>.fresh').forEach(page => {
    seen.add(page.dataset.no)
    page.classList.remove('fresh')
    page.classList.add('play')
  })
  const pages = [...book.querySelectorAll('.half>.pg[data-no]')], numbers = pages.map(page => page.dataset.no)
  if (!still.matches) MV.play(pages, pages.some(page => page.matches('.play')) ? 1150 : 260)
  live.textContent = numbers.length ? `Page ${numbers.sort((a, b) => a - b).join(' and ')} of ${source.length}` : ''
}

/* ---------- effects ---------- */
const effect = run => { if (!still.matches) Sakuga.on(sky, run) }
function announce(leaf, target) {
  const x = innerWidth / 2, y = innerHeight / 2, h = width * RATIO, S = Sakuga
  if (leaf === 0 && target) effect(() => {
    S.focusLines(x, y, { rx: width * 1.1, ry: h * .62, outer: Math.max(innerWidth, innerHeight) * .75, n: 70, life: .7 })
    S.later(TURN_MS * .72, () => {
      const left = spread ? x - width * .9 : x
      S.sfx('doon', left, y - h * .34, { size: width * .8, life: 1.1 })
      for (const side of [-.36, 0, .36]) S.puff(left, y + h * side, { n: 7, size: width * .075, vx: -90, life: .8 })
      S.shards(left, y, { n: 12, speed: 420, size: width * .02, dir: Math.PI, arc: 2.4 })
    })
  })
  else if (leaves[leaf].rigid) effect(() => S.later(TURN_MS * .7, () => { S.sfx('don', x, y - h * .5, { size: width * .5 }); S.puff(x, y + h * .5, { n: 9, size: width * .07, vy: 6 }) }))
  else effect(() => {
    const way = target ? -1 : 1
    S.windRibbon(x - way * width * .5, y - h * .46, { len: width * .9, ang: way > 0 ? .12 : Math.PI - .12, curl: -way, thick: width * .03, life: .6 })
    S.later(TURN_MS * .74, () => { const edge = spread ? x + way * width * .98 : x + way * width * .5; S.sfx('basa', edge, y - h * .47, { size: width * .3, rot: way * .12, life: .7 }); S.puff(edge, y + h * .48, { n: 5, size: width * .035, vx: way * 40, life: .6 }) })
  })
}

/* ---------- turning ---------- */
function animate(duration, step, done) {
  cancelAnimationFrame(raf)
  const start = performance.now()
  const tick = now => {
    const time = Math.min(1, Math.max(0, (now - start) / duration))
    step(time)
    if (time < 1) raf = requestAnimationFrame(tick)
    else done()
  }
  raf = requestAnimationFrame(tick)
}
function tilt(value, scale = 1) {
  const { axis, angle } = axisAngle(value)
  book.style.setProperty('--tumble', `${axis.join(',')},${angle * scale}deg`)
  const halfAngle = angle * scale * Math.PI / 360, share = Math.sin(halfAngle) / Math.hypot(...axis)
  setLight(book, [axis[0] * share, axis[1] * share, axis[2] * share, Math.cos(halfAngle)])
}
function sendHome(from) {
  attitude = from
  tilt(from)
  animate(900, time => tilt(from, 1 - ease(time)), () => { attitude = REST })
}
function begin(direction) {
  const leaf = direction > 0 ? turned : turned - 1
  if (turning !== null || !leaves[leaf]) return false
  cancelAnimationFrame(raf)
  attitude = REST
  book.style.removeProperty('--tumble')
  freeze()
  progress = direction > 0 ? 0 : 1
  turning = leaf
  render()
  return true
}
const settle = (target, duration = TURN_MS, curve = ease, quiet = false) => new Promise(resolve => {
  const from = progress, leaf = turning
  if (!quiet && Math.abs(target - from) > .3) announce(leaf, target)
  animate(Math.max(160, duration * Math.abs(target - from)), time => {
    progress = from + (target - from) * curve(time)
    paint()
  }, () => {
    const over = leaf + target === leaves.length
    turned = over ? 0 : leaf + target
    turning = null
    progress = 0
    unfreeze()
    render()
    // The back cover is up. Turn the whole book over to its front.
    if (over) sendHome(FACE_DOWN)
    resolve()
  })
})
async function turn(direction) { await goTo((turned + direction) % leaves.length || 0) }
async function goTo(target) {
  if (busy || turning !== null) return
  busy = true
  const last = target === 0 && turned === leaves.length - 1
  const direction = last || target > turned ? 1 : -1, far = last ? 1 : Math.abs(target - turned), steps = Math.min(far, 4)
  if (still.matches) { turned = target; render() }
  else for (let i = 0; i < steps; i++) {
    // A long way is one leaf, then the last three. The pages between them stay shut.
    if (i === 1 && far > steps) turned = target - direction * 3
    begin(direction); await settle(direction > 0 ? 1 : 0, steps > 1 ? Math.max(170, 1100 / steps) : TURN_MS, ease, steps > 1)
  }
  drawPages()
  busy = false
}
// Leaves on the left side when a page is visible. Page 1 lies alone on the right.
const leavesBefore = page => spread ? Math.floor(page / 2) + 1 : page
const firstPage = () => turned === 0 ? 0 : spread ? Math.max(1, turned * 2 - 2) : Math.min(turned, source.length)

/* ---------- input ---------- */
let drag = null, dragged = false
stage.addEventListener('pointerdown', event => {
  dragged = false
  if (event.button || busy || turning !== null) return
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, time: event.timeStamp, speed: 0, mode: 'idle', from: 0 }
})
stage.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return
  const dx = event.clientX - drag.x
  if (drag.mode === 'idle') {
    if (Math.hypot(dx, event.clientY - drag.y) < 6) return
    if (turned === 0) { cancelAnimationFrame(raf); drag.mode = 'tumble' }
    else if (begin(dx < 0 ? 1 : -1)) { drag.mode = 'turn'; drag.from = progress }
    else return
    dragged = true
    stage.setPointerCapture(event.pointerId)
  }
  if (drag.mode === 'tumble') { attitude = tumble(attitude, event.clientX - drag.lastX, event.clientY - drag.lastY); tilt(attitude) }
  else { progress = Math.min(1, Math.max(0, drag.from - dx / (width * 1.6))); paint() }
  drag.speed = (event.clientX - drag.lastX) / Math.max(1, event.timeStamp - drag.time)
  drag.time = event.timeStamp; drag.lastX = event.clientX; drag.lastY = event.clientY
})
const release = event => {
  if (!drag || drag.id !== event.pointerId) return
  const { mode, speed } = drag
  drag = null
  if (mode === 'turn') settle(Math.abs(speed) > .35 ? (speed < 0 ? 1 : 0) : progress > .5 ? 1 : 0, TURN_MS, easeOut).then(drawPages)
  else if (mode === 'tumble') sendHome(attitude)
}
stage.addEventListener('pointerup', release)
stage.addEventListener('pointercancel', release)
stage.addEventListener('dragstart', event => event.preventDefault())
stage.addEventListener('click', event => { if (dragged) { dragged = false; event.preventDefault(); event.stopPropagation() } }, true)
scene.addEventListener('click', event => {
  const target = event.target.closest('[data-page]')
  if (target) goTo(leavesBefore(+target.dataset.page))
})
scene.addEventListener('pointermove', event => {
  if (still.matches) return
  scene.style.setProperty('--mx', (event.clientX / innerWidth * 2 - 1).toFixed(3))
  scene.style.setProperty('--my', (event.clientY / innerHeight * 2 - 1).toFixed(3))
})
for (const figure of document.querySelectorAll('.fig')) for (const type of ['pointerenter', 'focus']) figure.addEventListener(type, () => {
  const box = figure.getBoundingClientRect(), x = box.left + box.width / 2, S = Sakuga
  effect(() => {
    S.ticks(x, box.top + box.height * .3, { r: box.width * .5, len: box.width * .3, n: 5, dir: -1.57 })
    S.later(410, () => { for (const way of [-1, 1]) S.puff(x + way * box.width * .3, box.bottom - 6, { n: 5, size: box.width * .1, vx: way * 40, vy: -6, life: .6 }) })
  })
})
prev.onclick = () => turn(-1)
next.onclick = () => turn(1)
addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') turn(1)
  else if (event.key === 'ArrowLeft' && turned > 0) turn(-1)
})

/* ---------- size ---------- */
function measure() {
  const wide = innerWidth >= 740 && innerWidth / innerHeight > .9
  const fit = Math.min(innerHeight * (wide ? .76 : .62) / RATIO, wide ? Math.min(540, innerWidth * .37) : innerWidth * .86)
  const size = Math.max(16, Math.floor(fit / STRIPS)) * STRIPS
  if (size === width && wide === spread) return
  const page = firstPage()
  if (!width || wide !== spread) {
    cancelAnimationFrame(raf)
    spread = wide; turning = null; progress = 0
    buildLeaves()
    turned = page ? leavesBefore(page) : 0
  }
  width = size
  scene.style.setProperty('--page-w', `${width}px`)
  render()
  if (turned) drawPages()
}
measure()
addEventListener('resize', () => { if (!busy && turning === null) measure() })
// Decodes every picture and word ahead of time, so the first turn does not stop.
const pictures = [...new Set([...document.querySelectorAll('template')].flatMap(node => [...node.content.querySelectorAll('img')].map(image => image.getAttribute('src'))))]
  .map(src => { const image = new Image(); image.src = src; return image })
const ready = Promise.all(pictures.map(image => image.decode().catch(() => {}))).then(() => {
  Sakuga.warm()
  // The first drawing on the canvas is slow, so it happens off the screen.
  effect(() => { Sakuga.sfx('doon', -900, -900, { size: 300 }); Sakuga.puff(-900, -900) })
})
// Links from the profile open the book at a page, for example #page-4.
const wanted = +location.hash.match(/^#page-(\d+)$/)?.[1]
if (wanted >= 1 && wanted <= source.length) ready.then(() => goTo(leavesBefore(wanted)))
})()
