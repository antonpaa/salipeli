import { Pixels, ice, ink, mix } from './pixels'

// Back corner (240, 46.5), projected sides (208, 104). In floor space
// each 32 units along u or v is exactly one 64x32 game tile.
export const base = (x: number) => 46 + Math.floor(Math.abs(x - 240) / 2)

export function deck(p: Pixels) {
  // Loft cutaway, with a second storey of latticework in deep shadow.
  for (let x = 0; x < p.width; x++) {
    const k = Math.abs(240 - x), side = x < 240
    const edge = 255 - (k >> 1)
    p.rect(x, edge, 1, 136, 0x0d0b20)
    if (k > 208) continue
    const dx = k % 52
    p.rect(x, edge + 11, 1, 85, side ? 0x1b1532 : 0x12112c)
    for (let i = 0; i < 2; i++) {
      const y = edge + 9 + (i ? dx : 52 - dx) + (i ? 0 : -1)
      p.rect(x, y, 1, 5, 0x0e0d21)
      p.pixel(x, y, 0x27203f)
    }
    if (dx < 5) {
      p.rect(x, edge, 1, 92, dx === 0 ? 0x272242 : 0x0a0919)
    }
    for (let y = edge + 20; y < p.height; y++) {
      const i = y * p.width + x
      p.data[i] = mix(p.data[i], 0x100d23, Math.min(1, (y - edge - 20) / 58))
    }
    p.rect(x, edge, 1, 12, 0x09091a)
    p.rect(x, edge + 3, 1, 6, side ? 0x342d56 : 0x25214a)
    if (dx < 1 || dx >= 51) p.rect(x, edge + 2, 1, 8, ink)
    if (dx === 4 || dx === 47) p.pixel(x, edge + 5, 0x8e7ba0)
    if (dx >= 12 && dx < 40) {
      p.rect(x, edge + 4, 1, 3, 0x0d0c20)
      p.pixel(x, edge + 5, side ? 0xaf477e : 0x408aaa)
    }
    p.pixel(x, edge, side ? 0xed698b : 0x6ecbec)
  }

  // Mat seams, sunset through the west windows, and inlaid court paint.
  for (let x = 32; x < 448; x++) {
    const dx = x - 240
    for (let y = base(x); y < 255 - (Math.abs(dx) >> 1); y++) {
      const dy = 2 * y - 92
      const u = dy + dx, v = dy - dx
      const wall = Math.min(u, v), rim = 415 - Math.max(u, v)
      const texture = (Math.imul(x * 19 + y * 1097, 0x7feb352d) ^ Math.imul(y * x, 0x297a2d39)) >>> 20
      const variation = ((u >> 5) * 13 + (v >> 5) * 7) % 5
      const light = Math.max(0, 1 - ((u - 190) / 310) ** 2 - ((v - 200) / 300) ** 2)
      let c = mix(0x22234b, 0x655990, 0.17 + light * 0.68 + variation * 0.021)
      if (dx > 0) c = mix(c, 0x347dae, Math.min(0.5, dx / 355))
      const w = v - (u >> 3)
      if (w >= 152 && w < 416 && u < 238) {
        const hot = (w - 152) % 66 < 56 && u > 23 && u < 175
        const t = Math.max(0, 1 - (Math.abs(u - 64) / 164) ** 2)
        c = mix(c, hot ? 0xff886e : 0xe96591, (hot ? 0.38 : 0.18) * t)
      }
      if (texture < 24) c = mix(c, 0xb8b6d7, 0.16)
      if (texture > 4075) c = mix(c, ink, 0.28)
      if (wall >= 13 && rim >= 8) {
        const d = Math.sqrt(dx ** 2 + (dy - 208) ** 2)
        const angle = Math.atan2(dy - 208, dx) + Math.PI
        const outer = d >= 65 && d < 68 && (angle * 10) % (Math.PI / 2) > 0.47
        const ring = d >= 58 && d < 61 && Math.abs(Math.sin(angle * 2)) > 0.22
        const marker = d >= 57 && d < 63 && Math.abs(Math.sin(angle * 2)) < 0.14
        const stripe = rim < 11 || wall < 16 || (rim === 16 && (Math.min(u, v) & 31) < 21)
        if (stripe || outer || ring || marker) c = mix(c, 0xb7d8de, stripe ? 0.43 : 0.29)
      }
      if (rim <= 4) c = mix(c, ink, 0.55)
      if ((u & 31) < 2 || (v & 31) < 2) c = mix(c, 0x14132d, 0.34)
      else if ((u & 31) < 4 || (v & 31) < 4) c = mix(c, 0xe6d0fa, 0.067)
      if (wall < 36) c = mix(c, 0x110e2a, Math.min(0.82, (1 - wall / 36) ** 2 * 0.81))
      p.pixel(x, y, c)
    }
  }
  p.glow(380, 135, 80, 25, ice, 0.16)
  p.glow(122, 146, 94, 39, 0xff767e, 0.18)
}
