// Draw in native cartridge pixels. A single copy into ImageData doubles the
// artwork without any antialiased seams along the isometric diagonals.
export const ink = 0x141129, chalk = 0xfff6d9, ice = 0x64ebed, gold = 0xffcd49, flare = 0xff547c
export type Point = [number, number]

export function mix(a: number, b: number, t: number) {
  const s = 1 - t
  return (((a >> 16) * s + (b >> 16) * t) << 16) |
    ((((a >> 8) & 255) * s + ((b >> 8) & 255) * t) << 8) |
    ((a & 255) * s + (b & 255) * t)
}

export class Pixels {
  readonly data: Int32Array
  constructor(readonly width: number, readonly height: number) {
    this.data = new Int32Array(width * height).fill(-1)
  }

  pixel(x: number, y: number, c: number) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) this.data[x + y * this.width] = c
  }

  rect(x: number, y: number, w: number, h: number, c: number) {
    const l = Math.max(x, 0), r = Math.min(this.width, x + w)
    if (l >= r) return
    for (let j = Math.max(y, 0); j < Math.min(this.height, y + h); j++) {
      this.data.fill(c, j * this.width + l, j * this.width + r)
    }
  }

  line(x: number, y: number, endX: number, endY: number, c: number, size = 1) {
    const dx = endX - x, dy = endY - y
    const n = Math.max(Math.abs(dx), Math.abs(dy), 1)
    const offset = size >> 1
    for (let i = 0; i <= n; i++) {
      const u = x + Math.round(i * dx / n), v = y + Math.round(i * dy / n)
      if (size === 1) this.pixel(u, v, c)
      else this.rect(u - offset, v - offset, size, size, c)
    }
  }

  oval(x: number, y: number, rx: number, ry: number, c: number) {
    for (let i = -ry; i <= ry; i++) {
      const r = Math.floor(Math.sqrt(1 - (i / (ry + 0.25)) ** 2) * (rx + 0.25))
      this.rect(x - r, y + i, 2 * r + 1, 1, c)
    }
  }

  poly(c: number, ...points: Point[]) {
    const ys = points.map(p => p[1])
    const top = Math.max(0, Math.min(...ys)), bottom = Math.min(this.height, Math.max(...ys))
    for (let y = top; y < bottom; y++) {
      const row: number[] = []
      let [x0, y0] = points[points.length - 1]
      for (const [x1, y1] of points) {
        if ((y0 <= y) !== (y1 <= y)) row.push(Math.round(x0 + (x1 - x0) * (y + 0.5 - y0) / (y1 - y0)))
        x0 = x1; y0 = y1
      }
      row.sort((a, b) => a - b)
      for (let i = 0; i < row.length; i += 2) this.rect(row[i], y, row[i + 1] - row[i], 1, c)
    }
  }

  // A shaped pool of reflected light, restricted to pixels already painted.
  glow(x: number, y: number, rx: number, ry: number, c: number, strength: number) {
    for (let v = Math.max(0, y - ry); v < Math.min(y + ry, this.height); v++) {
      for (let u = Math.max(0, x - rx); u < Math.min(x + rx, this.width); u++) {
        const d = 1 - ((u - x) / rx) ** 2 - ((v - y) / ry) ** 2
        const i = v * this.width + u
        if (d > 0 && this.data[i] >= 0) this.data[i] = mix(this.data[i], c, d * d * strength)
      }
    }
  }

  canvas() {
    const canvas = document.createElement('canvas')
    canvas.width = this.width * 2
    canvas.height = this.height * 2
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(canvas.width, canvas.height)
    const rgba = image.data
    for (let y = 0; y < this.height; y++) {
      let i = y * canvas.width * 8
      const start = i
      for (let x = 0; x < this.width; x++) {
        const c = this.data[y * this.width + x]
        if (c >= 0) {
          rgba[i] = rgba[i + 4] = c >> 16
          rgba[i + 1] = rgba[i + 5] = (c >> 8) & 255
          rgba[i + 2] = rgba[i + 6] = c & 255
          rgba[i + 3] = rgba[i + 7] = 255
        }
        i += 8
      }
      rgba.copyWithin(i, start, i)
    }
    ctx.putImageData(image, 0, 0)
    return canvas
  }
}
