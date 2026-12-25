// Moves the manga panels like a music video: every scene acts on a beat. One bar is four beats.
const MV = (() => {
const BEAT = 470, LOUD = 8, S = Sakuga
const SNAP = 'cubic-bezier(.1,.9,.25,1)', BACK = 'cubic-bezier(.3,1.7,.5,1)', FALL = 'cubic-bezier(.6,0,1,.6)'
const act = (node, frames, ms, easing = SNAP, more = {}) => node?.animate(frames, { duration: ms, easing, ...more })
const pick = list => list[Math.floor(Math.random() * list.length)]

// ---------- the camera ----------
const punch = (s, size = 1.09) => act(s.cam, [{ scale: size }, { scale: 1 }], 300)
const shake = (s, by = 8) => act(s.cam, [0, 1, 2, 3, 4, 5].map(i => ({ translate: i === 5 ? '0 0' : `${(i % 2 ? -1 : 1) * by * (1 - i / 6)}px ${(i % 3 - 1) * by * .7}px`, easing: 'steps(1)' })), 300, 'linear')
const flash = s => act(s.panel, [{ filter: 'grayscale(1) invert(1)', easing: 'steps(1)' }, { filter: 'none' }], 80, 'linear')
const drift = (s, x, y, size, beats = 16) => act(s.cam, [{ transform: 'none' }, { transform: `translate(${x}%,${y}%) scale(${size})` }, { transform: 'none' }], beats * BEAT, 'ease-in-out')
const stamp = (node, ms = 260) => act(node, [{ scale: 2.2, opacity: 0 }, { scale: 1, opacity: 1 }], ms)
const all = (s, query) => [...s.panel.querySelectorAll(query)]
const twinkle = (x, y, { n = 4, spread = 26 } = {}) => { for (let i = 0; i < n; i++) S.later(i * 70, () => S.kira(x + (Math.random() - .5) * spread * 2, y + (Math.random() - .5) * spread * 2, { r: 11 + Math.random() * 13, col: '#ffc92e', edge: S.P.ink })) }
// The place of a node in the units of the panel.
const spot = (s, node, x = .5, y = .5) => { const a = s.panel.getBoundingClientRect(), b = node.getBoundingClientRect(), unit = 500 / a.width; return [(b.left + b.width * x - a.left) * unit, (b.top + b.height * y - a.top) * unit] }

// ---------- the scenes: (scene, beat, loud) ----------
const scenes = {
  desk(s, n) {
    if (n % 16 === 0) drift(s, 0, 2, 1.12)
    if (n % 4 === 1) s.fx(() => twinkle(256, 212, { n: 3, spread: 30 }))
    if (n % 8 === 0) s.fx(() => { S.sfx('katakata', 392, 300, { size: 150, rot: .1 }); S.ticks(400, 380, { r: 26, len: 26, n: 4 }) })
    if (n % 2 === 0) act(s.cam, [{ filter: 'brightness(1.16)' }, { filter: 'none' }], 160, 'steps(2)')
  },
  code(s, n, loud) {
    if (n % 16 === 0) drift(s, 0, -2, 1.08)
    if (n % 2 === 0 || loud) s.fx(() => S.yutaponCubes(n % 2 ? 370 : 125, s.h * .74, { n: loud ? 8 : 4, size: 16, speed: 330, grav: 520, arc: 1.1, dir: n % 2 ? -1.05 : -2.1 }))
    if (n % 4 === 0) { punch(s); s.fx(() => S.focusLines(250, s.h * .45, { rx: 150, ry: 110, outer: 340, life: .5 })) }
    if (n % 8 === 4) { shake(s); s.fx(() => S.sfx('katakata', 420, s.h * .3, { size: 130, rot: .1 })) }
  },
  shadow(s, n) {
    if (n % 16 === 0) drift(s, -3, 0, 1.1)
    if (n % 8 === 0) {
      flash(s); punch(s, 1.16); shake(s, 10); stamp(s.one('.sfx'))
      s.fx(() => {
        S.slash(330, s.h * .56, { len: 330, thick: 30, ang: -.35 })
        S.impactRays(352, s.h * .42, { innerR: 40, outerR: 210 })
        S.shards(352, s.h * .42, { n: 14, speed: 330, size: 11, arc: 6.28 })
      })
    }
    if (n % 8 === 4) { punch(s, 1.05); s.fx(() => { twinkle(205, s.h * .36, { n: 4 }); S.lines(480, s.h * .5, { n: 14, len: 170, spread: 120, life: .4 }) }) }
  },
  mira(s, n) {
    const drone = s.one('.drone')
    if (n % 16 === 0) drift(s, -3, -2, 1.1)
    if (n % 8 === 0) {
      act(drone, [{ transform: 'none' }, { transform: 'translate(-46%,22%) rotate(-9deg)', offset: .3 }, { transform: 'translate(34%,-16%) rotate(12deg)', offset: .62 }, { transform: 'none' }], BEAT * 6, 'ease-in-out')
      s.fx(() => { S.windRibbon(150, s.h * .6, { len: 230, ang: -.1 }); S.later(700, () => S.windRibbon(190, s.h * .22, { len: 210, curl: -1 })) })
    }
    if (n % 8 === 4) { punch(s, 1.06); s.fx(() => { twinkle(385, s.h * .24, { n: 4, spread: 34 }); S.ticks(415, s.h * .2, { r: 40, len: 30, n: 4 }) }) }
    if (n % 2) act(drone, [{ translate: '0 0' }, { translate: '0 -7%' }, { translate: '0 0' }], BEAT, 'ease-in-out')
  },
  bolt(s, n, loud) {
    if (n % 16 === 0) drift(s, 4, 1, 1.12)
    if (n % 2 === 0) { shake(s, loud ? 5 : 3); s.fx(() => { for (const x of [55, 235, 330, 430]) S.puff(x, s.h * .82, { n: 4, size: 12, vx: (x - 165) * .2, vy: -10, life: .6 }) }) }
    if (n % 8 === 0) { punch(s, 1.12); s.fx(() => { S.focusLines(168, s.h * .34, { rx: 90, ry: 80, outer: 420, life: .5 }); S.sfx('don', 330, s.h * .3, { size: 170 }) }) }
    if (n % 8 === 4) s.fx(() => S.ticks(215, s.h * .28, { r: 14, len: 34, n: 4, dir: -.4 }))
  },
  canopy(s, n) {
    const step = n % 8
    if (step === 0) {
      const time = BEAT * 6.4, ease = 'cubic-bezier(.45,.05,.55,.95)', away = 'inset(0 100% 0 0)'
      act(s.one('.after'), [{ clipPath: away }, { clipPath: 'inset(0 0 0 0)', offset: .86 }, { clipPath: 'inset(0 0 0 0)' }], time * 1.16, ease)
      act(s.one('.scan'), [{ left: '0%' }, { left: '100%', offset: .86 }, { left: '100%' }], time * 1.16, ease)
      act(s.one('.drone'), [{ transform: 'translateX(-190%) rotate(8deg)' }, { transform: 'translateX(265%) rotate(8deg)', offset: .86 }, { transform: 'translateX(330%)' }], time * 1.16, ease)
    }
    if (step === 3) { punch(s, 1.05); s.fx(() => { S.ring(130, s.h * .2, { rx: 105, ry: 62, col: S.P.accent, w: 9 }); S.shards(130, s.h * .22, { n: 9, size: 8 }); S.sfx('bashi', 235, s.h * .3, { size: 110 }) }) }
    if (step === 5) { punch(s, 1.05); s.fx(() => { S.ring(320, s.h * .82, { rx: 100, ry: 44, col: '#ffc92e', w: 9 }); S.puff(320, s.h * .85, { n: 6, size: 16 }); S.sfx('pon', 410, s.h * .62, { size: 110, rot: .1 }) }) }
  },
  croc(s, n, loud) {
    const top = s.one('.top'), file = s.one('.file'), word = s.one('.sfx'), step = n % 4
    if (step === 0) {
      act(top, [{ rotate: '0deg' }, { rotate: '-13deg' }], BEAT * 1.6, 'ease-out', { fill: 'forwards' })
      act(file, [{ transform: 'translate(-95%,-46%) rotate(-150deg)' }, { transform: 'none' }], BEAT * 1.7, 'cubic-bezier(.3,.2,.6,1)')
      s.fx(() => S.windRibbon(90, s.h * .3, { len: 210, ang: .5 }))
    }
    if (step === 2) {
      act(top, [{ rotate: '-13deg' }, { rotate: '17deg', offset: .35 }, { rotate: '12deg', offset: .6 }, { rotate: '0deg' }], BEAT * 1.6, FALL, { fill: 'forwards' })
      act(file, [{ scale: 1 }, { scale: .1, offset: .3 }, { scale: .1, offset: .8 }, { scale: 1 }], BEAT * 1.9, 'linear')
      stamp(word); punch(s); if (loud) shake(s)
      s.fx(() => S.later(150, () => { S.burst(262, s.h * .62, { r: 74, spikes: 15 }); S.ticks(390, s.h * .5, { r: 34, len: 40, n: 5, dir: 0 }) }))
    }
  },
  smash(s, n, loud) {
    const racket = s.one('.racket'), shuttle = s.one('.shuttle'), step = n % 4
    if (step === 0) {
      act(shuttle, [{ transform: 'translate(-190%,-210%) rotate(150deg)' }, { transform: 'translate(24%,-24%) rotate(60deg)' }], BEAT, 'cubic-bezier(.3,.2,.7,1)', { fill: 'forwards' })
      act(racket, [{ transform: 'none' }, { transform: 'rotate(38deg)' }], BEAT * .8, 'ease-out', { fill: 'forwards' })
    }
    if (step === 1) {
      act(racket, [{ transform: 'rotate(38deg)' }, { transform: 'rotate(-34deg)', offset: .3 }, { transform: 'none' }], BEAT * 2, SNAP, { fill: 'forwards' })
      act(shuttle, [{ transform: 'translate(24%,-24%)' }, { transform: 'translate(-330%,250%)' }], 240, 'linear', { fill: 'forwards' })
      punch(s, 1.14); shake(s, 11); if (loud || n % 8 === 1) flash(s)
      stamp(s.one('.sfx'))
      s.fx(() => { S.inkBurst(292, s.h * .4, { r: 96, spikes: 14 }); S.focusLines(292, s.h * .4, { rx: 90, ry: 70, outer: 430, life: .5 }); S.lines(60, s.h * .92, { dir: -.62, n: 12, len: 260, spread: 40, life: .4 }) })
    }
    if (step === 3) act(shuttle, [{ transform: 'translate(-190%,-210%) rotate(150deg)' }, { transform: 'none' }], BEAT, 'ease-out', { fill: 'forwards' })
  },
  arena(s, n, loud) {
    const [scissors, paper, hammer] = all(s, '.tok'), step = n % 8
    const hit = (from, to, dx, dy, word) => {
      act(from, [{ transform: 'none' }, { transform: 'translateY(-60%) scale(1.15)', offset: .35 }, { transform: `translate(${dx}%,${dy}%)`, offset: .6 }, { transform: 'none' }], BEAT * 1.7, 'ease-in-out')
      act(to, [{ transform: 'none' }, { transform: 'none', offset: .52 }, { transform: `translate(${Math.sign(dx) * 130}%,-190%) rotate(${Math.sign(dx) * 300}deg)`, offset: .82 }, { transform: 'translateY(-300%)', offset: .83 }, { transform: 'none' }], BEAT * 1.9, 'linear')
      const [x, y] = spot(s, to)
      s.fx(() => S.later(BEAT * .95, () => { S.starNova(x, y, { r: 74 }); S.shards(x, y, { n: 10, size: 9 }); S.sfx(word, x, y - 60, { size: 130 }); shake(s, loud ? 9 : 5) }))
    }
    if (step === 0) { hit(scissors, paper, 190, 0, 'supa'); stamp(s.one('.sfx')) }
    if (step === 2) hit(paper, hammer, -140, 90, 'basa')
    if (step === 4) hit(hammer, scissors, -50, -95, 'dogon')
    if (step === 6) { act(all(s, '.tok')[3], [{ transform: 'none' }, { transform: 'translateY(-26%)' }, { transform: 'none' }], BEAT, BACK); const [x, y] = spot(s, all(s, '.tok')[3]); s.fx(() => twinkle(x, y - 30, { n: 5 })) }
    if (n % 2 === 0) all(s, '.duel').forEach(robot => act(robot, [{ translate: '0 0' }, { translate: '0 -5%' }, { translate: '0 0' }], BEAT, 'ease-out'))
  },
  cages(s, n) {
    const hits = all(s, '.hit'), step = n % 8
    if (step === 0) hits.forEach((hit, i) => {
      act(hit, [{ opacity: 0, transform: 'scale(1.7)' }, { opacity: 0, transform: 'scale(1.7)', offset: .5 }, { opacity: 1, transform: 'scale(1)' }], BEAT * (i + 1) * 1.2 + 200, 'linear')
      S.on(s.canvas(), () => S.later(BEAT * (i + 1) * 1.2 + 140, () => { const [x, y] = spot(s, hit); S.ring(x, y, { rx: 70, ry: 46, col: S.P.accent, w: 7 }); S.ticks(x, y, { r: 58, len: 26, n: 4 }); punch(s, 1.04) }))
    })
    if (n % 16 === 0) drift(s, -2, 1, 1.09)
    if (step === 6) s.fx(() => S.sfx('shakin', 250, s.h * .5, { size: 200 }))
  },
  slice(s, n) {
    const [top, low] = all(s, '.toxic'), ninja = s.one('.cast'), verdict = s.one('.verdict'), step = n % 8
    if (step < 4) for (const half of [top, low]) act(half, [0, 1, 2, 3, 4].map(i => ({ translate: i === 4 ? '0 0' : `${i % 2 ? -3 : 3}px ${i % 3 - 1}px` })), 260, 'steps(1)')
    if (step === 3) act(ninja, [{ transform: 'none' }, { transform: 'translateX(-22%) scaleX(.9)' }], BEAT, 'ease-out', { fill: 'forwards' })
    if (step === 4) {
      act(ninja, [{ transform: 'translateX(-22%)' }, { transform: 'translateX(330%) skewX(-16deg)', offset: .24 }, { transform: 'translateX(330%)', offset: .82 }, { transform: 'none' }], BEAT * 3.6, 'linear', { fill: 'forwards' })
      act(top, [{ transform: 'none' }, { transform: 'none', offset: .12 }, { transform: 'translate(-9%,-20%) rotate(-9deg)', offset: .3 }, { transform: 'translate(-10%,-22%) rotate(-10deg)', offset: .86 }, { transform: 'none' }], BEAT * 3.6)
      act(low, [{ transform: 'none' }, { transform: 'none', offset: .12 }, { transform: 'translate(8%,22%) rotate(7deg)', offset: .3 }, { transform: 'translate(9%,24%) rotate(8deg)', offset: .86 }, { transform: 'none' }], BEAT * 3.6)
      act(verdict, [{ opacity: 0, scale: 2.4 }, { opacity: 0, scale: 2.4, offset: .24 }, { opacity: 1, scale: 1, offset: .34 }, { opacity: 1, scale: 1, offset: .86 }, { opacity: 0, scale: 1 }], BEAT * 3.6, 'linear')
      s.fx(() => S.later(130, () => { flash(s); shake(s, 9); S.zSlash(325, s.h * .48, 330, 120); S.slash(325, s.h * .5, { len: 380, thick: 24, ang: -.3 }); S.sfx('zubaan', 130, s.h * .26, { size: 210 }) }))
    }
  },
  flag(s, n) {
    const text = s.one('.crack'), step = n % 8, whole = 'picoCTF{solved}'
    if (step < 4) for (let i = 0; i < 4; i++) setTimeout(() => {
      if (!text.isConnected || !running) return
      const known = step + (i === 3), glyphs = 'abcdef0123456789_$#@'
      text.textContent = step === 3 && i === 3 ? whole : `picoCTF{${[...'solved'].map((c, k) => k < known ? c : pick([...glyphs])).join('')}}`
    }, i * BEAT / 4)
    if (step === 4) { text.textContent = whole; stamp(text); stamp(s.one('.sfx')); punch(s, 1.12); shake(s); s.fx(() => { const [x, y] = spot(s, text); S.impactRays(x, y, { innerR: 80, outerR: 230 }); S.shards(x, y, { n: 12, size: 9, arc: 6.28 }); twinkle(x + 60, y - 30, { n: 5 }) }) }
    if (n % 2 === 0) act(s.one('.cast'), [{ transform: 'none' }, { transform: 'translateY(-4%) rotate(-2deg)' }, { transform: 'none' }], BEAT, 'ease-out')
  },
  evidence(s, n, loud) {
    const items = all(s, '.feed li'), item = items[n % items.length]
    act(item, [{ transform: 'translateX(-14px) scale(1.18)', background: '#ffc92e', color: '#15110f' }, { transform: 'none' }], BEAT * 1.4)
    if (n % 2 === 0 && loud) s.fx(() => S.lines(20, s.h * .5, { dir: 0, n: 7, len: 130, spread: 60 }))
    if (n % 8 === 4) { punch(s); s.fx(() => { const [x, y] = spot(s, s.one('.cast'), .45, .35); S.ticks(x, y, { r: 60, len: 32, n: 5 }); twinkle(x, y, { n: 3 }) }) }
  },
  chief(s, n) {
    if (n % 2 === 0) act(s.one('.cast'), [{ transform: 'none' }, { transform: 'translateY(-5%) rotate(3deg)' }, { transform: 'none' }], BEAT, 'ease-out')
    if (n % 8 === 0) { act(s.one('.bubble'), [{ scale: .7 }, { scale: 1 }], 340, BACK); s.fx(() => { S.ticks(190, s.h * .3, { r: 30, len: 30, n: 5, dir: -.5 }); S.puff(110, s.h * .95, { n: 6, size: 16 }) }) }
  },
  leap(s, n) {
    if (n % 8 === 0) { act(s.cam, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: .85 }, { transform: 'scale(1)' }], BEAT * 8, 'ease-in'); s.fx(() => { S.dryBrushFangs(110, 520, 260, { len: 210 }); S.dryBrushFangs(400, 560, 260, { dir: -1, len: 210 }) }) }
    if (n % 4 === 0) { shake(s, 6); s.fx(() => S.focusLines(250, 340, { rx: 170, ry: 230, outer: 560, n: 64, life: .8 })) }
    if (n % 8 === 4) s.fx(() => { S.sfx('doon', 385, 610, { size: 210, rot: -.16 }); twinkle(286, 252, { n: 4 }) })
  },
  cast(s, n) {
    const [one, two] = all(s, '.cast')
    act(n % 2 ? one : two, [{ transform: 'none' }, { transform: 'translateY(-7%) rotate(-3deg)' }, { transform: 'none' }], BEAT, 'ease-out')
    if (n % 4 === 0) s.fx(() => { S.puff(n % 8 ? 380 : 120, s.h * .96, { n: 6, size: 15 }); S.ticks(250, s.h * .3, { r: 20, len: 30, n: 5, dir: -1.57 }) })
  },
  // The title page: four panels take the whole page one after the other, then the title slams back.
  reel(s, n) {
    const cuts = all(s, '.cut'), title = s.one('.big'), index = Math.floor(n % 20 / 4), step = n % 4, one = cuts[index]
    const whole = 'polygon(0 0,100% 0,100% 100%,0 100%)'
    if (one) {
      const cam = one.querySelector('.cam'), cap = one.querySelector('.cap'), scene = { ...s, cam }
      if (step === 0) {
        const home = getComputedStyle(one).clipPath, rest = getComputedStyle(cam).transform, far = `translate(calc(-50% + ${(.5 - one.style.getPropertyValue('--focus')) * 100}%),-50%)`
        const time = BEAT * 4 - 20, out = 210 / time, back = 1 - 170 / time
        act(one, [{ clipPath: home, zIndex: 3 }, { clipPath: whole, zIndex: 3, offset: out }, { clipPath: whole, zIndex: 3, offset: back }, { clipPath: home, zIndex: 3 }], time, 'linear')
        act(cam, [{ transform: rest }, { transform: `${far} scale(1.2)`, offset: out }, { transform: `${far} scale(1.05)`, offset: back }, { transform: rest }], time, 'linear')
        act(title, [{ scale: 1, opacity: 1 }, { scale: 1.5, opacity: 0, offset: out }, { scale: 1.5, opacity: 0, offset: .999 }, { scale: 1, opacity: 1 }], time, 'linear')
        act(s.one(':scope>.ch'), [{ opacity: 0 }, { opacity: 0, offset: .999 }, { opacity: 1 }], time, 'linear')
        s.fx(() => { S.focusLines(250, 355, { rx: 190, ry: 240, outer: 560, n: 60, life: .5 }); S.lines(index % 2 ? 0 : 500, 355, { dir: index % 2 ? 0 : Math.PI, n: 22, len: 300, spread: 300, life: .36 }) })
      }
      if (step === 1) {
        act(cap, [{ opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, offset: .12 }, { opacity: 1, scale: 1.04, offset: .9 }, { opacity: 0, scale: 1.2 }], BEAT * 2.6, 'linear')
        flash(s); shake(scene, 12); punch(scene, 1.12)
        s.fx(() => [
          () => { S.windRibbon(150, 260, { len: 380, ang: -.2, thick: 20 }); twinkle(230, 250, { n: 6, spread: 60 }); S.sfx('hyun', 130, 130, { size: 230 }) },
          () => { S.yutaponCubes(250, 500, { n: 20, size: 26, speed: 620, grav: 700, arc: 2.4 }); S.sfx('dogon', 375, 455, { size: 230, rot: -.08 }) },
          () => { S.slash(290, 330, { len: 560, thick: 46, ang: -.5 }); S.shards(330, 330, { n: 18, speed: 460, size: 15, arc: 6.28 }); S.sfx('zubaan', 330, 130, { size: 290, rot: .06 }) },
          () => { S.groundSlamSmoke(250, 610, { halfW: 210, height: 170 }); S.sfx('gogo', 350, 140, { size: 270, rot: .06 }) },
        ][index]())
      }
      if (step === 2) { punch(scene, 1.07); s.fx(() => S.impactRays(250, 330, { innerR: 130, outerR: 420 })) }
    } else {
      if (step === 0) {
        cuts.forEach((node, i) => act(node, [{ translate: `${i % 2 ? 110 : -110}% 0` }, { translate: '0 0' }], 300 + i * 70))
        act(title, [{ scale: 3.4, opacity: 0 }, { scale: 3.4, opacity: 0, offset: .5 }, { scale: 1, opacity: 1 }], BEAT, 'linear')
      }
      if (step === 1) { flash(s); shake({ ...s, cam: title }, 12); s.fx(() => { S.inkBurst(250, 355, { r: 250, spikes: 22, life: .46 }); S.sfx('doon', 250, 575, { size: 300, life: 1.3 }); S.puff(70, 420, { n: 8, size: 34, vx: -60 }); S.puff(430, 420, { n: 8, size: 34, vx: 60 }) }) }
      if (step === 3) s.fx(() => twinkle(250, 330, { n: 8, spread: 160 }))
    }
  },
}

// ---------- the director ----------
let running = [], timer = 0
function scene(panel) {
  let canvas
  const s = {
    panel, cam: panel.querySelector('.cam') ?? panel, h: 500 * panel.clientHeight / panel.clientWidth,
    one: query => panel.querySelector(query),
    canvas: () => { if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'fx'; canvas.dataset.units = 'panel'; canvas.setAttribute('aria-hidden', 'true'); panel.append(canvas) } return canvas },
    fx: run => S.on(s.canvas(), run),
    end: () => canvas?.remove(),
  }
  return s
}
function play(pages, wait) {
  stop()
  running = pages.flatMap(page => [page, ...page.querySelectorAll('[data-mv]')]).filter(node => node.dataset.mv).map(scene)
  if (!running.length) return
  let n = 0
  const beat = () => {
    timer = setTimeout(beat, BEAT)
    if (document.hidden) return
    // A page is loud when it opens. After that it plays one bar in two, so the text stays easy to read.
    for (const s of running) if (s.panel.matches('.bleed') || n < LOUD * 2 || n % 16 < LOUD) scenes[s.panel.dataset.mv](s, n, n < LOUD)
    n++
  }
  timer = setTimeout(beat, wait)
}
// Stops the scenes. The pictures keep the pose they had, so a page can turn in the middle of a move.
function stop() {
  clearTimeout(timer)
  for (const s of running) {
    s.end()
    for (const animation of s.panel.getAnimations({ subtree: true })) {
      if (!(animation instanceof CSSAnimation)) { try { animation.commitStyles() } catch { /* The node is not on the screen. */ } }
      animation.cancel()
    }
  }
  running = []
}
return { play, stop }
})()
