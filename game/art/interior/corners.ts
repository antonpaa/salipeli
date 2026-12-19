import { Pixels, chalk, flare, ice, ink } from './pixels'

// Small service landings outside the walkable diamond. The same steel posts
// carry the weight of the deck into the shadows on the level below.
function landing(p: Pixels, right: boolean) {
  for (let i = 0; i < 32; i++) {
    const x = right ? 479 - i : i, y = 166 - (i >> 1)
    p.rect(x, 134 + (i >> 1), 1, 34 - i, 0x2e2847)
    p.rect(x, y, 1, 10, ink)
    p.rect(x, y + 1, 1, 3, 0x524969)
    p.rect(x, y + 5, 1, 4, 0x302948)
    if (i % 5 === 2) p.pixel(x, y + 2, 0x9884a7)
    if (i >= 6 && i < 24) {
      p.rect(x, y + 10, 1, 100, i < 9 || i > 20 ? 0x1c1733 : 0x14112a)
    }
  }
  const x = right ? 416 : 64
  for (let i = 0; i < 19; i++) {
    p.rect(x - 2, 164 + 6 * i, 5, 5, 0x0a081b)
    p.rect(x - 1, 165 + 6 * i, 3, 3, 0x292042)
    p.rect(x, 167 + 6 * i, 1, 5, 0x0b091e)
  }
  const wall = right ? 464 : 15
  p.rect(wall - 2, 161, 5, 48, 0x08091d)
  p.rect(wall - 1, 163, 3, 41, right ? 0x284365 : 0x713253)
  p.glow(wall, 176, 35, 58, right ? 0x32558d : 0x9f325e, 0.15)
}

export function corners(p: Pixels) {
  landing(p, false); landing(p, true)
  // A slightly battered water cooler with a sleeve of paper cups.
  p.oval(19, 153, 16, 5, ink)
  p.poly(ink, [6, 122], [19, 116], [32, 122], [32, 148], [20, 155], [6, 148])
  p.poly(0x45476c, [7, 123], [20, 128], [20, 153], [7, 147])
  p.poly(0x9c9bb7, [20, 128], [31, 122], [31, 147], [20, 153])
  p.poly(0xeadcee, [7, 122], [19, 117], [31, 122], [20, 128])
  p.poly(ink, [21, 131], [30, 126], [30, 138], [21, 142])
  p.rect(22, 131, 3, 3, 0x36addf); p.rect(26, 129, 3, 3, flare)
  p.rect(23, 135, 2, 1, chalk); p.rect(27, 133, 2, 1, chalk)
  p.line(22, 144, 29, 140, chalk); p.rect(9, 126, 2, 20, 0x79779c)
  p.oval(19, 121, 9, 4, ink); p.rect(10, 107, 19, 15, ink)
  p.oval(19, 108, 9, 5, ink); p.rect(11, 108, 17, 13, 0x284a8b)
  p.oval(19, 120, 8, 4, 0x284a8b); p.oval(19, 108, 8, 4, 0x6cb8df)
  for (const y of [112, 117]) {
    p.oval(19, y, 8, 4, 0x3a75ae); p.oval(19, y - 1, 8, 4, 0x5aa6cd)
  }
  p.rect(14, 107, 2, 11, 0x83d1e0); p.rect(13, 107, 4, 2, 0xb9f6ec)
  p.oval(19, 106, 5, 2, 0x4278b3); p.rect(16, 105, 5, 1, 0x83d1e0)
  p.pixel(17, 111, chalk); p.pixel(15, 119, ice)
  p.rect(20, 113, 2, 2, 0x93d9ed); p.pixel(22, 111, 0xc2efff)
  p.rect(25, 109, 2, 8, 0x4278b3); p.pixel(25, 113, 0x81b9de)
  p.rect(5, 125, 8, 13, ink); p.rect(6, 126, 6, 9, 0xa887a2)
  for (let i = 0; i < 4; i++) p.rect(6, 125 + 2 * i, 5, 1, 0xffcab1)
  // A palm thriving on spilled shakes. Split leaves catch the mirror light.
  p.oval(462, 154, 17, 5, ink)
  p.poly(ink, [449, 135], [475, 135], [471, 154], [453, 154])
  p.poly(0x714267, [450, 136], [474, 136], [470, 153], [454, 153])
  p.poly(0xc96a75, [450, 137], [461, 137], [461, 153], [454, 153])
  p.oval(462, 136, 13, 5, ink); p.oval(462, 135, 12, 4, 0xf59a7a)
  p.oval(462, 134, 10, 3, 0x241d39)
  for (const [x, y, s] of [[443, 119, -1], [477, 116, 1], [452, 109, -1], [471, 106, 1], [462, 99, -1], [478, 128, 1], [441, 130, -1], [459, 123, 1]]) {
    const u = 462 + s * 2, v = 135
    p.line(u, v, x, y, ink, 3)
    p.line(u, v, x, y, 0x307277)
    p.poly(ink, [x + 3 * s, y - 3], [x - 4 * s, y - 2], [x - 9 * s, y + 6], [x - 5 * s, y + 12], [x + 2 * s, y + 7])
    p.poly(0x1e5b65, [x + 2 * s, y - 2], [x - 3 * s, y - 1], [x - 8 * s, y + 6], [x - 5 * s, y + 11], [x + s, y + 6])
    p.poly(0x318982, [x + 2 * s, y - 2], [x - 3 * s, y - 1], [x - 8 * s, y + 6], [x - 5 * s, y + 8])
    p.line(x - 2 * s, y - 1, x - 7 * s, y + 4, 0x71c7ac)
  }
}
