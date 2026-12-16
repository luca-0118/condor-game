/*
  Finds known images anywhere inside an upload: the image itself, a crop of it, or
  a screenshot of a whole page. Only works on raw pixels (no canvas, no DOM).

  Of every catalog image we keep a few "cores": squares cut out of the image and
  shrunk to 16×16 grey pixels. The big one in the middle stays visible however a
  page shows the image: in full, cut to a square, or as a round profile picture.
  The small ones are for crops and for photos that are partly scrolled away.

  To search, a square window of every size slides over the upload:
  1. a 112-bit hash (which neighbouring areas are lighter?) quickly picks the few
     windows that could be a core,
  2. those are nudged into place and compared cell by cell with the core.

  After changing anything about the cores, raise FINGERPRINT_VERSION in fingerprint.ts.
*/

/** Position of the middle, and size as part of the shortest side of the image. */
const CORES = [
  { x: 0.5, y: 0.5, size: 0.7 },
  { x: 0.5, y: 0.5, size: 0.4 },
  { x: 0.27, y: 0.27, size: 0.4 },
  { x: 0.73, y: 0.27, size: 0.4 },
  { x: 0.27, y: 0.73, size: 0.4 },
  { x: 0.73, y: 0.73, size: 0.4 },
]
const GRID = 16
const HASH_GRID = 8
const MIN_WINDOW = 22
/** The small cores are only tried on windows from this size: smaller is too vague. */
const MIN_SMALL_CORE_WINDOW = 56
const WINDOW_GROWTH = 1.14
/** Windows move by this part of their size. */
const STRIDE = 1 / 9
/** Windows with less contrast than this are plain background. */
const MIN_CONTRAST = 14
/** Most bits (of 112) that may differ, and how many of the first 32 and 64. */
const MAX_DISTANCE = 34
const MAX_DISTANCE_32 = 14
const MAX_DISTANCE_64 = 23
const CANDIDATES_PER_CORE = 4
/** Candidates that start below this score are not worth nudging into place. */
const MIN_START_SCORE = 0.7
/** Cores with less fine detail than this (in grey levels) look like anything. */
const MIN_DETAIL = 4
/**
 * How well the fine detail must agree (0–1) to count as found, for the big and the
 * small cores. Tested on screenshots of the sandbox: real matches are nearly always
 * above 0.9. The small cores are stricter, because there are five times as many.
 */
const MIN_MATCH_BIG = 0.77
const MIN_MATCH_SMALL = 0.9

export const CORES_LENGTH = GRID * GRID * CORES.length

export type Pixels = { data: ArrayLike<number>; width: number; height: number }
type Core = { hash: Uint32Array; normalized: Float32Array; detail: Float32Array; usable: boolean }
/** score: 0–1, how well the image agrees. size: its shortest side in the upload, in pixels. */
export type InsideMatch = { score: number; size: number }

export function createCores(image: Pixels): Uint8Array {
  const sums = new AreaSums(image)
  const side = Math.min(image.width, image.height)
  return Uint8Array.from(CORES.flatMap((core) => {
    const size = side * core.size
    // Long images: measure from the middle square, the part a square thumbnail shows.
    const x = (image.width - side) / 2 + side * core.x - size / 2
    const y = (image.height - side) / 2 + side * core.y - size / 2
    return Array.from(sums.grid(x, y, size), Math.round)
  }))
}

function parseCores(bytes: Uint8Array): Core[] {
  return CORES.map((_, index) => {
    const pixels = Float32Array.from(bytes.subarray(index * GRID * GRID, (index + 1) * GRID * GRID))
    const small = new Float32Array(HASH_GRID * HASH_GRID)
    pixels.forEach((value, pixel) => {
      small[(Math.floor(pixel / GRID) >> 1) * HASH_GRID + ((pixel % GRID) >> 1)] += value / 4
    })
    const hash = new Uint32Array(4)
    hashGray(small, hash)
    const detail = fineDetail(pixels)
    const strength = Math.sqrt(detail.reduce((sum, value) => sum + value * value, 0) / detail.length)
    return { hash, normalized: normalize(pixels), detail: normalize(detail), usable: strength >= MIN_DETAIL }
  })
}

/**
 * Looks for every image, given its cores; the result has the same order. To spread the work over
 * workers, each worker takes one part (0 to parts - 1) and the best score wins.
 */
export function findInside(upload: Pixels, imageCores: Uint8Array[], part = 0, parts = 1): (InsideMatch | undefined)[] {
  const { width, height } = upload
  const sums = new AreaSums(upload)
  const images = imageCores.map(parseCores)
  // Big cores first, so that small windows can stop after those.
  const cores = CORES.flatMap((_, core) =>
    images.map((image, index) => ({ ...image[core], core, image: index })).filter(({ usable }) => usable),
  )
  const bigCores = cores.filter(({ core }) => core === 0).length
  const hashes = new Uint32Array(cores.length * 4)
  cores.forEach((core, index) => hashes.set(core.hash, index * 4))
  const candidates = cores.map(() => [] as { distance: number; x: number; y: number; size: number }[])

  const gray = new Float32Array(HASH_GRID * HASH_GRID)
  const hash = new Uint32Array(4)
  let row = 0
  for (let size = MIN_WINDOW; size <= Math.min(width, height); size *= WINDOW_GROWTH) {
    const step = Math.max(2, size * STRIDE)
    const end = (size < MIN_SMALL_CORE_WINDOW ? bigCores : cores.length) * 4
    for (let y = 0; y + size <= height; y += step) {
      row += 1
      if (row % parts !== part) continue
      for (let x = 0; x + size <= width; x += step) {
        if (sums.contrast(x, y, size) < MIN_CONTRAST) continue
        sums.grid(x, y, size, gray, HASH_GRID)
        hashGray(gray, hash)
        const [h0, h1, h2, h3] = hash
        for (let offset = 0; offset < end; offset += 4) {
          let distance = countBits(h0 ^ hashes[offset])
          if (distance > MAX_DISTANCE_32) continue
          distance += countBits(h1 ^ hashes[offset + 1])
          if (distance > MAX_DISTANCE_64) continue
          distance += countBits(h2 ^ hashes[offset + 2]) + countBits(h3 ^ hashes[offset + 3])
          if (distance > MAX_DISTANCE) continue
          const list = candidates[offset >> 2]
          if (list.length === CANDIDATES_PER_CORE && list[list.length - 1].distance <= distance) continue
          list.push({ distance, x, y, size })
          list.sort((left, right) => left.distance - right.distance)
          if (list.length > CANDIDATES_PER_CORE) list.pop()
        }
      }
    }
  }

  const best: (InsideMatch | undefined)[] = images.map(() => undefined)
  cores.forEach((core, index) => {
    for (const candidate of candidates[index]) {
      const match = refine(sums, core, candidate)
      if (match.score < (core.core === 0 ? MIN_MATCH_BIG : MIN_MATCH_SMALL)) continue
      if (match.score > (best[core.image]?.score ?? 0)) {
        best[core.image] = { score: match.score, size: match.size / CORES[core.core].size }
      }
    }
  })
  return best
}

/** Nudges a window (position and size) for as long as the pixels agree better. */
function refine(sums: AreaSums, core: Core, start: { x: number; y: number; size: number }) {
  let { x, y, size } = start
  const scoreAt = (atX: number, atY: number, atSize: number) =>
    atX < 0 || atY < 0 || atX + atSize > sums.width || atY + atSize > sums.height
      ? -1
      : correlation(core.normalized, normalize(sums.grid(atX, atY, atSize)))
  let score = scoreAt(x, y, size)
  if (score < MIN_START_SCORE) return { score: 0, size }
  for (let step = size * 0.06; step >= size * 0.01; step /= 2) {
    for (let tries = 0; tries < 6; tries += 1) {
      let moved = false
      const moves = [[step, 0, 0], [-step, 0, 0], [0, step, 0], [0, -step, 0], [-step / 2, -step / 2, step], [step / 2, step / 2, -step]]
      for (const [dx, dy, dSize] of moves) {
        const next = scoreAt(x + dx, y + dy, size + dSize)
        if (next <= score) continue
        score = next
        x += dx
        y += dy
        size += dSize
        moved = true
      }
      if (!moved) break
    }
  }
  return { score: correlation(core.detail, normalize(fineDetail(sums.grid(x, y, size)))), size }
}

/** Same average and contrast for every picture, so brightness and dimming do not matter. */
function normalize(pixels: Float32Array): Float32Array {
  let sum = 0
  for (let index = 0; index < pixels.length; index += 1) sum += pixels[index]
  const mean = sum / pixels.length
  let squares = 0
  for (let index = 0; index < pixels.length; index += 1) squares += (pixels[index] - mean) ** 2
  const length = Math.sqrt(squares) || 1
  const output = new Float32Array(pixels.length)
  for (let index = 0; index < pixels.length; index += 1) output[index] = (pixels[index] - mean) / length
  return output
}

/** How much each cell differs from its surroundings: what is left without the big light and dark areas. */
function fineDetail(pixels: Float32Array): Float32Array {
  const output = new Float32Array((GRID - 2) * (GRID - 2))
  for (let y = 1; y < GRID - 1; y += 1) {
    for (let x = 1; x < GRID - 1; x += 1) {
      const index = y * GRID + x
      const around = pixels[index - 1] + pixels[index + 1] + pixels[index - GRID] + pixels[index + GRID]
      output[(y - 1) * (GRID - 2) + x - 1] = pixels[index] - around / 4
    }
  }
  return output
}

function correlation(left: Float32Array, right: Float32Array) {
  let sum = 0
  for (let index = 0; index < left.length; index += 1) sum += left[index] * right[index]
  return sum
}

/** One bit per pair of neighbouring cells: 56 left-right and 56 top-bottom. */
function hashGray(gray: Float32Array, hash: Uint32Array) {
  hash.fill(0)
  let bit = 0
  for (let y = 0; y < HASH_GRID; y += 1) {
    for (let x = 0; x < HASH_GRID - 1; x += 1, bit += 1) {
      if (gray[y * HASH_GRID + x] < gray[y * HASH_GRID + x + 1]) hash[bit >> 5] |= 1 << (bit & 31)
    }
  }
  for (let y = 0; y < HASH_GRID - 1; y += 1) {
    for (let x = 0; x < HASH_GRID; x += 1, bit += 1) {
      if (gray[y * HASH_GRID + x] < gray[(y + 1) * HASH_GRID + x]) hash[bit >> 5] |= 1 << (bit & 31)
    }
  }
}

/** Running totals of the grey pixels: the average of any rectangle in four lookups. */
class AreaSums {
  readonly width: number
  readonly height: number
  private readonly row: number
  private readonly gray: Float64Array
  private readonly squares: Float64Array

  constructor({ data, width, height }: Pixels) {
    if (width < 1 || height < 1) throw new Error('Cannot search an empty image.')
    this.width = width
    this.height = height
    this.row = width + 1
    this.gray = new Float64Array((width + 1) * (height + 1))
    this.squares = new Float64Array((width + 1) * (height + 1))
    for (let y = 0; y < height; y += 1) {
      let total = 0
      let totalSquares = 0
      for (let x = 0; x < width; x += 1) {
        const source = (y * width + x) * 4
        const value = data[source] * 0.299 + data[source + 1] * 0.587 + data[source + 2] * 0.114
        total += value
        totalSquares += value * value
        const target = (y + 1) * this.row + x + 1
        this.gray[target] = this.gray[target - this.row] + total
        this.squares[target] = this.squares[target - this.row] + totalSquares
      }
    }
  }

  /** Standard deviation of the grey values in a square. */
  contrast(x: number, y: number, size: number) {
    const left = Math.round(x)
    const top = Math.round(y)
    const right = Math.min(this.width, Math.round(x + size))
    const bottom = Math.min(this.height, Math.round(y + size))
    const area = (right - left) * (bottom - top)
    const mean = this.sum(this.gray, left, top, right, bottom) / area
    return Math.sqrt(Math.max(0, this.sum(this.squares, left, top, right, bottom) / area - mean * mean))
  }

  /** Average grey of cells × cells areas in a square. */
  grid(x: number, y: number, size: number, output = new Float32Array(GRID * GRID), cells = GRID) {
    const cell = size / cells
    for (let row = 0; row < cells; row += 1) {
      const top = Math.max(0, Math.min(this.height - 1, Math.round(y + row * cell)))
      const bottom = Math.min(this.height, Math.max(top + 1, Math.round(y + (row + 1) * cell)))
      for (let column = 0; column < cells; column += 1) {
        const left = Math.max(0, Math.min(this.width - 1, Math.round(x + column * cell)))
        const right = Math.min(this.width, Math.max(left + 1, Math.round(x + (column + 1) * cell)))
        output[row * cells + column] = this.sum(this.gray, left, top, right, bottom) / ((right - left) * (bottom - top))
      }
    }
    return output
  }

  private sum(table: Float64Array, left: number, top: number, right: number, bottom: number) {
    return table[bottom * this.row + right] - table[top * this.row + right] - table[bottom * this.row + left] + table[top * this.row + left]
  }
}

function countBits(value: number) {
  value -= (value >>> 1) & 0x55555555
  value = (value & 0x33333333) + ((value >>> 2) & 0x33333333)
  return (((value + (value >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}
