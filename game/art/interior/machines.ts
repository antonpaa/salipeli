import { Pixels, ink, ice, flare, chalk, gold } from './pixels'

// Shell, midtone and rim light. The same cold steel picks up different pools
// of light; lacquer and vinyl colours identify each station at phone scale.
type Paint = [number, number, number]
const steel: Paint = [0x474268, 0x8f92b2, 0xf0ebf1]
const dark: Paint = [0x231f40, 0x464567, 0x8881a4]
const red: Paint = [0x842348, 0xe43558, 0xff9166]
const blue: Paint = [0x233886, 0x2f76dc, 0x6adeff]
const mint: Paint = [0x11546a, 0x1db2b5, 0x8cf5ec]
const purple: Paint = [0x55226d, 0x9b42c5, 0xf68cff]
const amber: Paint = [0x95472c, 0xe88a27, 0xffdf71]

function shadow(p: Pixels, x: number, y: number, w: number, h: number) {
  p.oval(x, y, w, h, 0x352b50)
  p.oval(x - 1, y - 1, w - 3, h - 1, 0x211c38)
}

function glint(p: Pixels, x: number, y: number) {
  p.glow(x, y, 6, 5, chalk, 0.36)
  p.rect(x - 1, y, 3, 1, chalk); p.rect(x, y - 2, 1, 5, chalk)
}

// Square tubing. y always follows the bottom of the dark bevel.
function beam(p: Pixels, x: number, y: number, u: number, v: number, paint = steel) {
  p.line(x, y, u, v, ink, 5)
  p.line(x, y, u, v, paint[0], 3)
  p.line(x, y, u, v, paint[1], 2)
  p.line(x - 1, y - 1, u - 1, v - 1, paint[2])
}

function post(p: Pixels, x: number, y: number, h: number, paint: Paint) {
  p.rect(x - 3, y - h, 6, h, ink)
  p.rect(x - 2, y - h + 1, 4, h - 2, paint[0])
  p.rect(x - 2, y - h + 1, 3, h - 3, paint[1])
  p.rect(x - 2, y - h + 1, 1, h - 4, paint[2])
  p.rect(x - 3, y - h, 5, 1, paint[2])
}

// A turned weight plate, viewed obliquely, with machined rim and hub.
function plate(p: Pixels, x: number, y: number, r: number, paint: Paint, side: number) {
  const w = Math.round(r * 0.71)
  p.oval(x - side * 2, y - 1, w, r, ink)
  p.oval(x - side * 2, y - 1, w - 1, r - 1, paint[0])
  p.oval(x - side, y - 1, w - 1, r - 1, paint[2])
  p.oval(x, y, w, r, ink)
  p.oval(x, y, w - 1, r - 1, paint[1])
  p.oval(x, y + 1, w - 1, r - 2, paint[0])
  p.oval(x, y, w - 2, r - 3, ink)
  p.rect(x - 1, y - 1, 3, 3, steel[0])
  p.rect(x - 1, y - 1, 2, 1, chalk)
  p.pixel(x - 1, y - r + 1, paint[2]); p.pixel(x, y - r + 1, paint[2])
}

// The far plates partly mask the sleeve; the near ones catch a hard glint.
function barbell(p: Pixels, x: number, y: number, length: number, up: boolean, paint: Paint) {
  const dir = up ? 1 : -1, u = x + dir * length, v = y - length / 2
  p.line(u, v, u + dir * 6, v - 3, ink, 3)
  p.line(u, v - 1, u + dir * 6, v - 4, steel[2])
  plate(p, u, v, 7, dark, -dir)
  plate(p, u - dir * 3, v + 1, 7, paint, -dir)
  p.line(x, y, u - dir * 3, v + 2, ink, 4)
  p.line(x, y, u - dir * 3, v + 2, steel[1], 2)
  p.line(x, y - 1, u - dir * 3, v + 1, chalk)
  for (const i of [7, 12, length - 13, length - 8]) {
    p.line(x + dir * i, y - (i >> 1), x + dir * i, y - (i >> 1) - 1, steel[0])
  }
  plate(p, x + dir * 4, y - 2, 7, paint, -dir)
  plate(p, x, y, 7, dark, -dir)
  p.line(x, y, x - dir * 6, y + 3, ink, 3)
  p.line(x, y, x - dir * 6, y + 3, steel[1])
  p.line(x, y - 1, x - dir * 5, y + 1, chalk)
  glint(p, x + dir * 15, y - 9)
}

function rack(loaded: boolean) {
  const p = new Pixels(66, 50)
  shadow(p, 32, 38, 29, 8)
  for (const [x, y] of [[45, 32], [18, 43]]) {
    beam(p, x - 9, y - 4, x + 10, y + 4, steel)
    post(p, x, y + 1, 31, red)
    p.rect(x + 1, y - 28, 2, 26, red[0])
    for (let i = 3; i <= 28; i += 3) p.pixel(x - 1, y - i, ink)
    beam(p, x, y - 8, x + 10, y - 4, red)
    p.rect(x - 2, y - 17, 8, 4, ink)
    p.rect(x + 2, y - 18, 3, 4, gold)
    p.rect(x + 8, y + 3, 6, 4, ink)
    p.rect(x + 8, y + 3, 5, 1, steel[1])
  }
  p.line(18, 14, 45, 3, ink, 5)
  p.line(18, 13, 45, 2, red[1], 2); p.line(18, 12, 45, 1, red[2])
  p.line(28, 10, 35, 7, ink, 4); p.line(28, 9, 35, 6, gold)
  for (const [x, y] of [[18, 14], [45, 3]]) {
    p.rect(x - 2, y - 1, 4, 4, dark[0]); p.rect(x - 1, y, 2, 1, steel[2])
  }
  if (loaded) barbell(p, 11, 32, 44, true, red)
  return p
}

function bench(loaded: boolean) {
  const p = new Pixels(66, 46)
  shadow(p, 33, 34, 30, 9)
  beam(p, 22, 21, 46, 33, dark)
  for (const [x, y] of [[20, 21], [46, 34]]) {
    beam(p, x - 6, y + 3, x + 6, y - 3)
    post(p, x, y, 18, steel)
    p.rect(x - 4, y - 19, 7, 4, ink)
    p.rect(x - 3, y - 18, 5, 1, red[1])
  }
  beam(p, 10, 35, 25, 42, dark)
  beam(p, 18, 34, 39, 24)
  post(p, 18, 40, 12, steel)
  // A broad stitched cushion, separate from the bar supports.
  p.poly(ink, [9, 27], [37, 13], [51, 20], [51, 26], [23, 40], [9, 33])
  p.poly(blue[0], [10, 28], [37, 14], [50, 20], [50, 25], [23, 38], [10, 32])
  p.poly(blue[1], [10, 28], [37, 14], [50, 20], [23, 34])
  p.line(10, 28, 36, 15, blue[2]); p.line(10, 28, 22, 34, blue[2])
  p.line(24, 34, 49, 21, 0x559df7); p.line(20, 25, 31, 30, blue[0])
  p.line(20, 24, 31, 29, blue[2]); p.rect(13, 31, 3, 2, chalk)
  if (loaded) barbell(p, 53, 28, 40, false, amber)
  return p
}

function platform(loaded: boolean) {
  const p = new Pixels(78, 42)
  p.poly(ink, [0, 19], [39, 0], [78, 19], [78, 23], [39, 42], [0, 23])
  for (let x = 1; x < 77; x++) {
    const edge = 39 - (Math.abs(x - 39) >> 1)
    p.rect(x, edge - 1, 1, 3, x < 39 ? 0x603548 : 0x372543)
    for (let y = 2; y < edge; y++) {
      const u = 2 * y + x - 39, v = 2 * y - x + 39
      if (u < 2 || v < 2 || u > 76 || v > 76) continue
      const rim = Math.min(u, v, 78 - u, 78 - v)
      const wood = [0xe49854, 0xffbe72, 0xec9e5b, 0xe9934b, 0xfdae63]
      let c = v > 18 && v < 60 ? wood[Math.floor((v - 19) / 5) % 5] : 0x312c4c
      if (v > 18 && v < 60) {
        if ((v - 19) % 5 === 0 || (u + ((v / 5) | 0) * 13) % 45 === 0) c = 0xc57549
        else if ((u * v) % 31 === 0) c = 0xffd484
      } else if (rim > 4 && (x + y * 7) % 9 < 2) c = 0x47425f
      if (v === 18 || v === 60) c = 0xffd690
      if (rim <= 3) c = gold
      if (rim <= 4 && v < 18 && (u & 7) >= 5) c = ink
      p.pixel(x, y, c)
    }
  }
  if (loaded) {
    p.line(20, 32, 60, 12, 0x753d52, 3)
    p.oval(19, 30, 7, 3, ink); p.oval(58, 11, 7, 3, ink)
    barbell(p, 19, 27, 38, true, red)
  }
  return p
}

function press() {
  const p = new Pixels(66, 48)
  shadow(p, 32, 37, 30, 9)
  beam(p, 7, 32, 43, 26, dark); beam(p, 7, 32, 25, 41)
  beam(p, 41, 26, 58, 35)
  beam(p, 24, 41, 59, 35, dark)
  beam(p, 44, 27, 42, 5); beam(p, 14, 34, 42, 5)
  // Bucket seat and angled backrest.
  beam(p, 17, 34, 8, 16)
  p.poly(ink, [3, 17], [15, 11], [24, 24], [32, 24], [36, 30], [22, 39], [15, 37])
  p.poly(mint[0], [4, 17], [14, 12], [22, 25], [31, 25], [34, 30], [22, 37], [16, 36])
  p.poly(mint[1], [5, 17], [14, 12], [22, 25], [14, 30])
  p.poly(mint[1], [15, 31], [23, 26], [29, 25], [32, 28], [22, 34])
  p.line(5, 17, 14, 12, mint[2]); p.line(6, 18, 14, 29, mint[2]); p.line(15, 31, 21, 34, mint[2])
  beam(p, 27, 41, 55, 12); beam(p, 58, 33, 55, 12)
  p.line(32, 34, 50, 15, chalk)
  // Footboard, guide block and a single heavily loaded carriage axle.
  p.poly(ink, [27, 10], [37, 4], [50, 13], [44, 23], [38, 26], [31, 20])
  p.poly(dark[1], [28, 10], [37, 6], [48, 13], [38, 19])
  p.poly(mint[0], [29, 12], [38, 19], [47, 15], [42, 22], [38, 24], [32, 19])
  for (let i = 0; i < 3; i++) p.line(30 + 3 * i, 10 + i * 2, 37 + i * 3, 7 + i * 2, steel[1])
  plate(p, 45, 15, 9, mint, 1); plate(p, 49, 17, 9, dark, 1)
  plate(p, 53, 19, 8, dark, 1)
  p.line(53, 19, 59, 22, ink, 4); p.line(53, 18, 59, 21, chalk)
  p.rect(56, 31, 5, 3, gold); p.rect(27, 39, 3, 2, mint[1])
  return p
}

function dumbbells() {
  const p = new Pixels(66, 46)
  shadow(p, 32, 35, 30, 9)
  for (const [x, y] of [[18, 26], [52, 43]]) {
    beam(p, x - 11, y, x + 6, y - 8, steel)
    beam(p, x - 5, y - 3, x + 4, y - 20, steel)
    p.rect(x - 12, y, 5, 3, ink)
  }
  for (const [x, y] of [[19, 11], [12, 24]]) {
    beam(p, x - 8, y, x + 30, y + 19, steel)
    p.line(x - 8, y + 1, x + 30, y + 20, steel[1])
    for (let k = 0; k < 4; k++) {
      const u = x + k * 11, v = y + Math.floor(k * 5.5)
      const paint = y > 11 ? dark : [mint, blue, red, amber][k]
      for (const [a, b] of [[u + 6, v - 6], [u - 5, v - 1]]) {
        if (a < u) {
          p.line(a, b, a + 11, b - 5, ink, 4)
          p.line(a, b, a + 11, b - 5, steel[1], 2)
          p.line(a, b - 1, a + 11, b - 6, chalk)
        }
        p.oval(a, b, 4, 5, ink); p.oval(a, b, 3, 4, paint[0])
        p.oval(a, b - 1, 3, 3, paint[1]); p.oval(a, b, 2, 3, ink)
        p.rect(a - 1, b - 4, 3, 1, paint[2]); p.rect(a - 1, b - 1, 2, 2, paint[2])
      }
    }
  }
  return p
}

// Selector plates, two guide rods and the conspicuously NOT re-set pin.
function stack(p: Pixels, x: number, y: number, h: number, paint: Paint) {
  p.rect(x, y - h, 18, h, ink)
  p.poly(ink, [x + 2, y - h], [x + 8, y - h - 3], [x + 24, y - h + 2], [x + 24, y - 3], [x + 17, y + 1])
  p.poly(paint[0], [x + 18, y - h + 5], [x + 23, y - h + 3], [x + 23, y - 4], [x + 18, y - 1])
  p.line(x + 20, y - h + 6, x + 20, y - 5, paint[1])
  p.poly(paint[0], [x + 3, y - h + 1], [x + 8, y - h - 2], [x + 22, y - h + 2], [x + 17, y - h + 5])
  p.rect(x + 1, y - h + 2, 16, 3, paint[1]); p.rect(x + 2, y - h + 1, 14, 1, paint[2])
  p.rect(x + 5, y - h + 2, 8, 2, dark[0]); p.rect(x + 6, y - h + 2, 4, 1, steel[1])
  for (const i of [2, 14]) {
    p.rect(x + i, y - h + 6, 2, h - 8, steel[1]); p.rect(x + i, y - h + 6, 1, h - 8, chalk)
  }
  for (let i = 0; i < Math.min(7, (h - 8) / 3); i++) {
    const v = y - i * 3 - 4
    p.rect(x + 2, v, 14, 2, dark[1]); p.rect(x + 2, v, 9, 1, steel[1])
    p.pixel(x + 8, v, ink)
  }
  p.rect(x + 8, y - 13, 4, 2, gold); p.rect(x + 10, y - 14, 2, 1, chalk)
}

function cable() {
  const p = new Pixels(62, 50)
  shadow(p, 31, 41, 28, 7)
  beam(p, 9, 30, 42, 46, steel); beam(p, 38, 46, 56, 37)
  beam(p, 4, 35, 22, 26)
  stack(p, 33, 45, 38, purple)
  post(p, 29, 41, 36, steel)
  beam(p, 21, 4, 42, 4, purple)
  p.line(23, 5, 23, 35, ink, 3); p.line(23, 6, 23, 35, steel[1])
  p.line(23, 4, 42, 4, ink, 2); p.line(42, 4, 42, 22, steel[1])
  p.line(23, 35, 15, 24, ink, 3); p.line(23, 35, 15, 24, steel[2])
  for (const [x, y] of [[23, 5], [42, 5], [23, 35]]) {
    p.oval(x, y, 4, 4, ink); p.oval(x, y, 3, 3, dark[1]); p.oval(x, y, 2, 2, ink); p.pixel(x, y, gold)
  }
  p.line(7, 16, 20, 23, ink, 4); p.line(7, 16, 20, 23, chalk)
  p.line(7, 16, 5, 19, ink, 4); p.line(20, 23, 18, 26, ink, 4)
  p.rect(6, 16, 2, 2, gold); p.rect(19, 22, 2, 2, gold)
  p.line(14, 20, 16, 24, steel[2])
  post(p, 11, 36, 9, steel)
  p.poly(ink, [3, 27], [11, 23], [21, 28], [21, 33], [13, 37], [3, 32])
  p.poly(purple[0], [4, 27], [11, 24], [20, 28], [20, 32], [13, 36], [4, 31])
  p.poly(purple[1], [4, 27], [11, 24], [20, 28], [13, 32])
  p.line(4, 27, 13, 32, purple[2]); p.line(13, 32, 19, 29, purple[2])
  p.rect(22, 9, 3, 4, gold)
  return p
}

function extension() {
  const p = new Pixels(62, 46)
  shadow(p, 31, 36, 28, 8)
  beam(p, 6, 30, 28, 41, dark); beam(p, 26, 41, 54, 27)
  stack(p, 32, 33, 28, amber)
  beam(p, 15, 34, 14, 8); beam(p, 13, 31, 31, 34)
  // Upright backrest, tilted thigh pad and pivoting shin roller.
  p.poly(ink, [5, 10], [17, 4], [22, 6], [25, 20], [21, 27], [10, 31])
  p.poly(amber[0], [6, 11], [17, 5], [21, 7], [24, 20], [20, 25], [11, 29])
  p.poly(amber[1], [8, 12], [20, 6], [22, 19], [11, 26])
  p.line(7, 11, 17, 6, amber[2]); p.line(9, 13, 11, 24, amber[2])
  p.poly(ink, [10, 25], [23, 18], [38, 25], [38, 30], [25, 37], [10, 30])
  p.poly(amber[0], [11, 25], [23, 19], [37, 25], [37, 29], [25, 35], [11, 29])
  p.poly(amber[1], [11, 25], [23, 19], [36, 25], [25, 31])
  p.line(12, 25, 24, 31, amber[2]); p.line(25, 31, 35, 26, gold)
  beam(p, 30, 31, 48, 38)
  plate(p, 29, 31, 6, dark, -1)
  p.rect(28, 30, 3, 3, gold)
  for (const [x, y] of [[51, 35], [41, 40]]) {
    p.line(x, y, x + 5, y - 3, ink, 9)
    p.line(x, y, x + 5, y - 3, dark[1], 7)
    p.line(x - 2, y - 2, x + 4, y - 5, dark[2])
    p.oval(x, y, 4, 5, ink); p.oval(x, y, 3, 4, dark[0]); p.oval(x, y, 2, 2, amber[1]); p.pixel(x, y, chalk)
  }
  return p
}

function bar() {
  const p = new Pixels(66, 50)
  shadow(p, 33, 42, 31, 7)
  // Counter, canopy supports and the chilled display.
  p.poly(ink, [4, 27], [16, 20], [61, 25], [61, 39], [49, 48], [4, 43])
  p.poly(0x84335e, [48, 31], [59, 26], [59, 38], [48, 45])
  p.poly(0xcb3663, [6, 28], [48, 32], [48, 46], [6, 41])
  for (let i = 0; i < 7; i++) {
    const y = 31 + i * 0.6 | 0
    p.rect(7 + i * 6, y, 5, 9, i % 2 ? 0xfa6276 : 0xffbb8b)
    p.rect(7 + i * 6, y, 5, 1, 0x973055)
  }
  p.poly(ink, [2, 27], [14, 20], [63, 25], [63, 28], [50, 35], [2, 30])
  p.poly(0xf8b687, [3, 27], [14, 21], [61, 25], [49, 32])
  p.line(3, 28, 49, 33, chalk); p.line(50, 32, 61, 26, 0xe07a71)
  post(p, 12, 24, 18, dark); post(p, 56, 29, 18, dark)
  p.rect(15, 10, 37, 14, ink); p.rect(16, 11, 35, 11, 0x3a3272)
  p.rect(16, 14, 35, 1, ice); p.rect(16, 21, 35, 1, ice)
  for (let i = 0; i < 7; i++) {
    p.rect(17 + 5 * i, 17, 3, 4, [flare, gold, ice][i % 3])
    p.pixel(18 + 5 * i, 16, chalk); p.pixel(17 + 5 * i, 18, chalk)
  }
  // Candy-striped vinyl awning with scalloped fringe.
  p.poly(ink, [4, 7], [13, 1], [61, 6], [61, 12], [51, 18], [4, 13])
  for (let i = 0; i < 9; i++) {
    const x = 5 + i * 5, y = 7 + (i >> 1)
    p.poly(i % 2 ? chalk : flare, [x, y], [x + 8, y - 5], [x + 14, y - 4], [x + 5, y + 1])
    p.rect(x, y, 5, 4, i % 2 ? 0xffcda4 : 0xcf275d)
    p.rect(x, y, 5, 1, i % 2 ? chalk : 0xff9a80)
    p.rect(x + 1, y + 4, 3, 1, ink)
  }
  // Oversized strawberry shake sign with bent straw and a bolt.
  p.poly(ink, [12, 10], [35, 10], [31, 33], [17, 33])
  p.poly(0xf33067, [14, 11], [33, 11], [29, 31], [19, 31])
  p.line(16, 15, 19, 29, 0xffac9c, 2)
  p.oval(24, 13, 12, 5, ink); p.oval(24, 13, 10, 3, chalk); p.rect(14, 13, 21, 2, 0xffdbb8)
  p.oval(24, 12, 7, 2, 0xfc7093)
  p.line(25, 12, 29, 4, ink, 5); p.line(29, 4, 36, 2, ink, 5)
  p.line(25, 12, 29, 4, ice, 2); p.line(29, 4, 36, 2, ice, 2)
  p.poly(chalk, [24, 18], [30, 18], [26, 22], [29, 22], [21, 30], [23, 25], [20, 25])
  for (const x of [38, 45]) {
    p.rect(x, 23, 6, 8, ink); p.rect(x + 1, 24, 4, 6, x === 38 ? ice : gold)
    p.rect(x + 1, 23, 4, 2, chalk); p.rect(x + 1, 26, 1, 2, chalk)
  }
  return p
}

export function equipment(station: string) {
  switch (station) {
    // Active variants share the exact canvas and anchor; the moving bar
    // belongs to the actor's animation while the station is in use.
    case 'rack': return rack(true)
    case 'rack-active': return rack(false)
    case 'bench': return bench(true)
    case 'bench-active': return bench(false)
    case 'platform': return platform(true)
    case 'platform-active': return platform(false)
    case 'press': return press()
    case 'cable': return cable()
    case 'extension': return extension()
    case 'dumbbells': return dumbbells()
    case 'bar': return bar()
    default: return new Pixels(1, 1)
  }
}
