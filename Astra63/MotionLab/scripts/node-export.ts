import { crc32, deflateSync } from 'node:zlib'

// Only the RGBA DataTexture path used by the knight and weapons is needed.
// This adapter writes their actual pixels to lossless, self-contained PNGs.
class BlobReader {
  result?: ArrayBuffer
  onloadend?: () => void
  async readAsArrayBuffer(blob: Blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend?.()
  }
}

class Pixels {
  readonly data: Uint8ClampedArray
  constructor(data: Uint8ClampedArray) { this.data = data }
}

class PaletteCanvas {
  width = 1
  height = 1
  pixels?: Pixels
  getContext() {
    return { putImageData: (pixels: Pixels) => { this.pixels = pixels } }
  }
  async convertToBlob() {
    const { width, height, pixels } = this
    if (!pixels || pixels.data.length !== 4 * width * height) {
      throw new Error('Expected an RGBA palette for GLB export')
    }
    const word = (n: number) => {
      const bytes = Buffer.alloc(4)
      bytes.writeUInt32BE(n)
      return bytes
    }
    const chunk = (name: string, bytes: Buffer) => {
      const body = Buffer.concat([Buffer.from(name), bytes])
      return Buffer.concat([word(bytes.length), body, word(crc32(body))])
    }
    const stride = 4 * width
    const rows = Buffer.alloc(height * (stride + 1)) // Filter 0 before each RGBA row.
    for (let y = 0; y < height; y++) {
      rows.set(pixels.data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1)
    }
    const png = Buffer.concat([
      Buffer.from('89504e470d0a1a0a', 'hex'),
      chunk('IHDR', Buffer.concat([word(width), word(height), Buffer.from([8, 6, 0, 0, 0])])),
      chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0)),
    ])
    return new Blob([Uint8Array.from(png)], { type: 'image/png' })
  }
}

/** Supply the browser APIs that Three.js needs for binary export under Node.
 * Tests may pass their context to undo the globals when the case finishes. */
export function enableNodeExport(t?: { after: (fn: () => void) => void }) {
  const shims = { FileReader: BlobReader, ImageData: Pixels, OffscreenCanvas: PaletteCanvas }
  for (const [key, value] of Object.entries(shims)) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t?.after(() => {
      if (saved) Object.defineProperty(globalThis, key, saved)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
}
