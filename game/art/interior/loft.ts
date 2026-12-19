import { Pixels, chalk, flare, gold, ice, ink, mix } from './pixels'
import { base } from './deck'

// The harbour is level, even though the sash and the sill are in projection.
function harbour(p: Pixels, random: () => number) {
  const stops = [0x523073, 0x8a4487, 0xe74a89, 0xff6474, 0xff945c, 0xffc967, 0xff8380]
  for (let y = 0; y < 84; y++) {
    const band = Math.floor(y / 14)
    p.rect(21, y, 139, 1, mix(stops[band], stops[band + 1], (y % 14) / 14))
  }
  p.glow(73, 58, 48, 37, gold, 0.55)
  for (let i = 0; i < 36; i++) {
    const x = 21 + random() * 117 | 0, y = random() * 50 + 17 | 0
    const w = random() * 16 + 3 | 0
    const c = y < 38 ? 0xfb5d8e : 0xffab78
    p.rect(x, y, w, 1, c)
    if (i % 4 === 0) {
      p.rect(x + 4, y - 2, w >> 1, 2, c)
      p.rect(x + 2, y + 1, w - 1, 1, 0xffdb86)
    }
  }
  p.oval(73, 57, 18, 18, 0xffea8e)
  p.oval(73, 56, 17, 17, chalk)
  for (let i = 0; i < 4; i++) p.rect(53, 60 + 4 * i, 42, 1 + (i >> 1), 0xffb267)
  p.rect(21, 80, 139, 64, 0xa94e86)
  for (let i = 0; i < 150; i++) {
    const x = 21 + random() * 124 | 0, y = 81 + random() * 39 | 0
    p.rect(x, y, 1 + (random() * 12 | 0), 1, i % 3 ? 0xda568a : 0xf17783)
  }
  for (let i = 0; i < 21; i++) {
    const spread = 2 + (i % 4) * 2 + (random() * 3 | 0)
    p.rect(73 - spread, 81 + i, spread * 2 - (i % 2) * 6, 1, i % 2 ? 0xffbc75 : 0xff9074)
  }
  // Distant islands, a cathedral dome and the smokestacks on the quay.
  for (let x = 22; x < 157; x += 3) {
    const h = 4 + (random() * 8 | 0)
    p.rect(x, 79 - h, 4, h, 0xc55d81)
  }
  const mauve = 0x8b4479, plum = 0x572e65, near = 0x322359
  p.rect(23, 78, 136, 3, mauve)
  p.rect(96, 64, 18, 12, mauve)
  p.rect(101, 57, 8, 8, mauve)
  p.oval(105, 57, 4, 5, mauve)
  p.rect(105, 47, 1, 8, mauve); p.rect(104, 49, 3, 1, mauve)
  for (const x of [98, 112]) {
    p.rect(x - 1, 61, 3, 4, mauve); p.oval(x, 61, 1, 2, mauve); p.pixel(x, 58, mauve)
  }
  for (let x = 24; x < 154; x += 6) {
    const h = 1 + (random() * 8 | 0)
    p.rect(x, 78 - h, 6, h, mauve)
    p.rect(x, 79, 2, 1, 0xffcd88)
  }
  for (const [x, y] of [[26, 47], [34, 52], [45, 61], [137, 38], [142, 51]]) {
    p.rect(x, y, 3, 30, plum); p.rect(x - 1, y, 5, 2, plum)
    p.rect(x + 2, y + 2, 1, 25, mauve)
    p.rect(x, y + 4, 3, 2, 0xc76179)
    p.pixel(x, y - 1, gold)
  }
  for (let x = 21; x < 158; x += 5) {
    if (x > 55 && x < 93) continue
    const h = 6 + (random() * 19 | 0)
    p.rect(x, 84 - h, 6, h, plum)
    for (let j = 3; j < h; j += 4) p.rect(x + 1, 84 - j, 2, 1, random() > 0.4 ? 0xff936b : mauve)
  }
  for (const [x, y] of [[96, 43], [103, 40], [112, 46]]) {
    p.rect(x - 2, y, 2, 1, plum); p.pixel(x, y + 1, plum); p.rect(x + 1, y, 2, 1, plum)
  }
  // Foreground factory roofs, vents and a guyed radio mast.
  p.line(36, 77, 49, 100, near); p.line(36, 77, 21, 101, near)
  p.rect(35, 73, 2, 31, near); p.pixel(35, 72, flare)
  for (let x = 21; x < 150; x += 9) {
    const y = 93 + (random() * 8 | 0) - (x < 47 ? 7 : 0)
    p.rect(x, y, 10, 45, near); p.rect(x, y - 1, 10, 1, 0x67386a)
    p.rect(x + 2, y - 4, 4, 4, near)
    p.rect(x + 4, y + 4, 2, 1, 0xfc9278)
  }
}

export function loft(p: Pixels) {
  let seed = 317
  const random = () => (seed = Math.imul(seed, 48271) >>> 0) / 4294967296
  harbour(p, random)
  // Wall strips: h is elevation of the top edge above the floor.
  function strip(x: number, h: number, width: number, height: number, c: number) {
    for (let i = x; i < x + width; i++) p.rect(i, base(i) - h, 1, height, c)
  }
  function tube(x: number, h: number, w: number, c: number) {
    strip(x - 2, h + 1, w + 4, 6, ink)
    strip(x, h, w, 3, c)
    strip(x, h, w, 1, chalk)
    for (let i = x; i < x + w; i += 6) p.glow(i, base(i) - h, 13, 11, c, 0.26)
  }
  const bricks = [0x3a2c58, 0x402e59, 0x382952, 0x342851, 0x39294d]
  for (let x = 0; x < 480; x++) {
    const y = base(x), sash = x >= 21 && x < 160
    p.rect(x, sash ? y - 15 : 0, 1, sash ? 15 : y, 0x241e3b)
    for (let h = 0; h < 168; h += 7) {
      if (sash && h > 14) break
      const k = Math.floor((x + (h % 14 ? 7 : 0)) / 15)
      if ((x + (h % 14 ? 7 : 0)) % 15 !== 0) {
        const c = bricks[(k * h + k + h * 3) % bricks.length]
        p.rect(x, y - h, 1, 6, x < 240 ? c : mix(c, 0x192649, 0.3))
        p.pixel(x, y - h, mix(c, 0xa66786, 0.15))
        if (random() < 0.19) p.pixel(x, y - h + 2, mix(c, ink, 0.23))
      }
    }
  }
  // West glazing, steel I-beams and the pipes that follow the wall.
  for (const x of [54, 89, 124]) {
    p.rect(x, 0, 3, base(x) - 15, 0x332047)
    p.rect(x, 0, 1, base(x) - 15, 0x6b3963)
    p.rect(x + 3, 0, 1, base(x) - 15, 0xde6866)
  }
  for (const h of [54, 95]) {
    strip(21, h, 139, 3, 0x332043)
    strip(21, h + 1, 139, 1, 0xd7616e)
    strip(21, h - 3, 139, 1, 0x562e5d)
  }
  strip(21, 19, 139, 6, ink)
  strip(21, 19, 139, 2, 0xe57076)
  strip(21, 17, 139, 2, 0x77406c)
  for (const x of [13, 157, 236, 331, 421, 458]) {
    const y = base(x)
    p.rect(x - 1, 0, 11, y, ink)
    p.rect(x, 0, 6, y, x > 236 ? 0x30365b : 0x492853)
    p.rect(x + 6, 0, 1, y, x > 236 ? 0x596890 : 0x995070)
    p.rect(x, 0, 1, y, x > 236 ? 0x535e8e : 0xa45777)
    for (let j = y - 5; j > 0; j -= 36) {
      p.rect(x - 1, j - 6, 10, 7, ink)
      p.rect(x, j - 6, 6, 5, 0x484365)
      p.rect(x, j - 6, 6, 1, 0x6d6281)
      p.pixel(x + 1, j - 4, 0xb39aba); p.pixel(x + 4, j - 4, 0xb39aba)
    }
  }
  for (const [x, w] of [[0, 240], [240, 240]]) {
    strip(x, 7, w, 7, ink)
    strip(x, 7, w, 1, x ? 0x62739b : 0x915681)
    strip(x, 5, w, 3, 0x282444)
  }
  for (const [x, w, h] of [[169, 66, 48], [244, 87, 68], [340, 81, 86], [431, 46, 94]]) {
    strip(x, h, w, 7, ink); strip(x, h - 1, w, 4, 0x47456e); strip(x, h - 1, w, 1, 0x7a6b90)
    for (let i = x + 9; i < x + w; i += 22) {
      strip(i, h + 1, 4, 9, 0x18152e); strip(i, h, 2, 6, 0x554a70)
    }
  }
  // Bundled cables over the windows, industrial fluorescents.
  for (const [x, y, w, sag] of [[14, 32, 111, 19], [16, 31, 110, 12], [395, 6, 68, 26], [398, 7, 65, 18]]) {
    for (let i = 0; i < w; i++) {
      const t = i / w
      p.rect(x + i, Math.round(y + 4 * t * (1 - t) * sag - (x < 200 ? 36 : -38) * t), 1, 2, ink)
    }
  }
  tube(169, 18, 61, flare); tube(249, 20, 49, ice); tube(432, 88, 23, ice)
  p.glow(78, 84, 92, 65, 0xff663d, 0.17)
  p.glow(239, 35, 26, 35, 0x0a081e, 0.52)

  // Framed athletic pennant and enamel analogue clock.
  strip(174, 43, 28, 22, ink)
  strip(175, 42, 26, 18, 0x987894)
  strip(176, 41, 24, 15, 0xf7c8ba)
  strip(183, 41, 4, 15, 0x31468c); strip(176, 35, 24, 4, 0x31468c)
  p.oval(218, 33, 9, 10, ink); p.oval(218, 32, 8, 9, 0x756e92)
  p.oval(218, 32, 7, 8, 0xe3bfd3); p.oval(218, 32, 6, 6, 0xf8d3c3)
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6
    p.pixel(218 + Math.round(Math.cos(angle) * 6), 32 + Math.round(Math.sin(angle) * 7), 0x875478)
  }
  p.line(218, 32, 218, 26, ink); p.line(218, 32, 214, 35, ink); p.pixel(218, 32, flare)

  // Ventilation grille and championship pennants.
  strip(295, 60, 26, 23, ink); strip(296, 59, 24, 19, 0x65638e)
  for (let i = 0; i < 5; i++) {
    strip(298, 57 - i * 3, 20, 2, 0x25233f); strip(298, 57 - i * 3, 20, 1, 0x10112b)
  }
  for (const [x, color] of [[271, 0xd13c6a], [287, 0x357f99], [303, 0xcb3965]]) {
    strip(x - 1, 35, 16, 2, ink)
    for (let i = 0; i < 14; i++) {
      const h = 17 + (Math.min(i, 13 - i) >> 1)
      strip(x + i, 33, 1, h + 2, ink); strip(x + i, 33, 1, h + 1, gold)
      strip(x + i, 33, 1, h, color)
    }
    strip(x + 4, 29, 6, 5, gold); strip(x + 6, 24, 2, 3, gold); strip(x + 4, 21, 6, 1, gold)
  }

  // Three silver-backed mirror panes with a reflected railing, skyline and
  // stepped specular swipes. The centre pane faces the pose spot at (9,0).
  strip(346, 51, 73, 46, ink); strip(347, 50, 71, 43, 0x8ab8d4)
  for (let x = 349; x < 417; x++) {
    const y = base(x)
    const roof = 20 + (Math.floor(x / 4) * 13) % 7
    for (let h = 10; h <= 48; h++) {
      let c = mix(0x495288, 0x83c0d8, h / 51)
      if (h < roof) c = mix(c, 0x393465, 0.42)
      if (h === 14 || h === 15 || x % 18 === 15) c = mix(c, 0x36366c, 0.5)
      const k = (x - Math.floor(h * 0.43)) % 32
      if (k === 6 || (k >= 9 && k < 14)) c = mix(c, 0xdcfffe, 0.38)
      if (x === 371 || x === 394) c = 0x393763
      if (x === 372 || x === 395) c = 0xa4e1eb
      p.pixel(x, y - h, c)
    }
  }
  strip(346, 10, 73, 2, 0x464572)
  tube(352, 51, 60, ice)

  // Neon tubing on a hand-lettered wall sign, not HUD type.
  strip(344, 72, 75, 19, ink)
  strip(345, 71, 73, 17, 0x502349)
  strip(346, 70, 71, 15, 0x231631)
  const sign = [
    ' 1111 11  1111 11  11',
    '11    11 11    11  11',
    '11    11 11    11  11',
    ' 111  11  111  11  11',
    '   11 11    11 11  11',
    '   11 11    11 11  11',
    '1111  11 1111   1111 ',
  ]
  for (const [pad, c] of [[1, 0xd73864], [0, 0xffdcd2]]) {
    sign.forEach((row, j) => [...row].forEach((px, i) => {
      if (px === '1') strip(352 + i * 3 - (j >> 1) - pad, 70 - j * 2 + pad, 3 + 2 * pad, 2 + 2 * pad, c)
    }))
  }
  for (let x = 349; x <= 416; x += 8) p.glow(x, base(x) - 63, 20, 14, flare, 0.19)

  // The old steam risers, with red shutoff wheels and service labels.
  for (const x of [4, 432, 442, 469]) {
    const y = base(x) - 2
    p.rect(x, 0, 7, y, ink); p.rect(x + 1, 0, 4, y, 0x48456d)
    p.rect(x + 2, 0, 1, y, 0x7b7293)
    for (let i = y - 16; i > 0; i -= 32) {
      p.rect(x - 1, i, 9, 4, ink); p.rect(x, i, 6, 2, 0x62587d)
      p.rect(x, i, 3, 1, 0xa687a5)
    }
  }
  p.oval(436, 95, 6, 6, ink); p.oval(436, 94, 5, 5, 0xc83662); p.oval(436, 94, 3, 3, ink)
  p.rect(432, 94, 9, 1, flare); p.rect(436, 90, 1, 9, flare); p.pixel(436, 94, chalk)
}
