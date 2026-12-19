export type Point = [number, number]
export type Ramp = [number, number, number, number]
export const ink = 0x141129, chalk = 0xfff6d9, ice = 0x64ebed, gold = 0xffcd49

// Sprite coordinates: x = 0 on the spine, y = 35 on the floor. Extra room for a split jerk.
const width = 64, height = 54, origin = width * (height - 36) + width / 2

export class Sprite {
  private pixels = new Uint32Array(width * height)

  rect(x: number, y: number, color: number, w = 1, h = 1) {
    const start = origin + y * width + x
    for (let i = start; i < start + h * width; i += width) this.pixels.fill(color, i, i + w)
  }

  stamp(x: number, y: number, colors: Record<string, number>, rows: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = colors[row[i]]
        if (color) this.rect(x + i, y + j, color)
      }
    })
  }

  dot([x, y]: Point, r: number, color: number) {
    for (let dy = -r; dy <= r; dy++) {
      const half = Math.floor(Math.sqrt((r + 0.3) ** 2 - dy * dy))
      this.rect(x - half, y + dy, color, 2 * half + 1)
    }
  }

  line([x, y]: Point, [u, v]: Point, color: number, r = 0) {
    const n = Math.max(Math.abs(u - x), Math.abs(v - y), 1)
    for (let i = 0; i <= n; i++) {
      this.dot([Math.round(x + (u - x) * i / n), Math.round(y + (v - y) * i / n)], r, color)
    }
  }

  // One continuous outline around the whole figure, including the moving gear.
  finish() {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')!
    const image = ctx.createImageData(width, height)
    const p = this.pixels
    const edge = (c: number) => c && c !== ink
    for (let i = 0; i < p.length; i++) {
      const color = p[i] || ((edge(p[i-1]) || edge(p[i+1]) || edge(p[i-width]) || edge(p[i+width])) && ink)
      if (!color) continue
      image.data[4 * i] = color >> 16
      image.data[4 * i + 1] = (color >> 8) & 255
      image.data[4 * i + 2] = color & 255
      image.data[4 * i + 3] = 255
    }
    ctx.putImageData(image, 0, 0)
    return canvas
  }
}
