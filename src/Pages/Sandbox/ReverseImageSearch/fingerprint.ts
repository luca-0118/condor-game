/*
  Visual fingerprints for the reverse image search.

  This file only works on raw pixels (no canvas, no DOM), so it can be tested
  outside the browser. A fingerprint consists of a few "views" of the image:
  the whole picture and windows inside it. Each view has
  - a perceptual hash (pHash): the overall layout of light and dark,
  - a difference hash (dHash): edges and brightness changes,
  - the aspect ratio,
  plus one colour histogram for the whole picture.

  Plain borders (white space around a screenshot, dark-mode backgrounds) are
  trimmed before hashing. Windows make matching work when an upload is a
  screenshot with extra page content around the picture (windows of the upload)
  or a loose crop of the picture (windows of the catalog image).

  Change FINGERPRINT_VERSION whenever the algorithm changes: stored fingerprints
  with another version are then ignored and computed again.
*/

export const FINGERPRINT_VERSION = 'v1'

const QUERY_WINDOW_SCALES = [0.85, 0.7]
const CATALOG_WINDOW_SCALES = [0.85]
const DCT_SIZE = 32
const HASH_SIZE = 8
const COLOR_BINS = 4
const COLOR_HEX_LENGTH = COLOR_BINS ** 3 * 2
const VIEW_HEX_LENGTH = 16 + 16 + 2
const BACKGROUND_TOLERANCE = 28
const MIN_TRIMMED_SIZE = 0.25

type Box = { x: number; y: number; width: number; height: number }

type View = {
  /** pHash high/low 32 bits, then dHash high/low 32 bits. */
  hashes: Uint32Array
  /** log2 of width/height, mapped to 0–255. */
  aspect: number
  colors?: Uint8Array
}

export type ImageFingerprint = {
  /** views[0] is the whole image. */
  views: View[]
  colors: Uint8Array
}

/** Fingerprint of a catalog image, as stored in fingerprints.json. */
export function createCatalogFingerprint(rgba: ArrayLike<number>, width: number, height: number): string {
  const { views, colors } = createFingerprint(rgba, width, height, CATALOG_WINDOW_SCALES, false)
  return `${FINGERPRINT_VERSION}:${views.map(viewToHex).join('')}${bytesToHex(colors)}`
}

/** Fingerprint of an uploaded image: more windows, and colours per window. */
export function createQueryFingerprint(rgba: ArrayLike<number>, width: number, height: number): ImageFingerprint {
  return createFingerprint(rgba, width, height, QUERY_WINDOW_SCALES, true)
}

/** Returns undefined for a fingerprint made by another version of this file. */
export function parseCatalogFingerprint(value: unknown): ImageFingerprint | undefined {
  const prefix = `${FINGERPRINT_VERSION}:`
  if (typeof value !== 'string' || !value.startsWith(prefix)) return undefined
  const hex = value.slice(prefix.length)
  const viewsLength = hex.length - COLOR_HEX_LENGTH
  if (!/^[0-9a-f]+$/.test(hex) || viewsLength < VIEW_HEX_LENGTH || viewsLength % VIEW_HEX_LENGTH !== 0) {
    return undefined
  }

  const views: View[] = []
  for (let offset = 0; offset < viewsLength; offset += VIEW_HEX_LENGTH) {
    const hashes = new Uint32Array(4)
    for (let part = 0; part < 4; part += 1) {
      hashes[part] = Number.parseInt(hex.slice(offset + part * 8, offset + part * 8 + 8), 16)
    }
    views.push({ hashes, aspect: Number.parseInt(hex.slice(offset + 32, offset + 34), 16) })
  }
  return { views, colors: hexToBytes(hex.slice(viewsLength)) }
}

/**
 * Similarity from 0 to 100: the best match between any view of the upload and
 * any view of the catalog image.
 */
export function compareFingerprints(query: ImageFingerprint, candidate: ImageFingerprint): number {
  let best = 0
  for (const queryView of query.views) {
    const colors = colorSimilarity(queryView.colors ?? query.colors, candidate.colors)
    for (const candidateView of candidate.views) {
      best = Math.max(best, compareViews(queryView, candidateView, colors))
    }
  }
  return Math.round(best * 100)
}

function compareViews(left: View, right: View, colors: number) {
  // Two unrelated images differ in about half of their 64 bits: that counts as 0.
  const perceptual = clamp01(
    1 - (countBits(left.hashes[0] ^ right.hashes[0]) + countBits(left.hashes[1] ^ right.hashes[1])) / 32,
  )
  const difference = clamp01(
    1 - (countBits(left.hashes[2] ^ right.hashes[2]) + countBits(left.hashes[3] ^ right.hashes[3])) / 32,
  )
  const aspect = clamp01(1 - Math.abs(left.aspect - right.aspect) / 64)
  return perceptual * 0.5 + difference * 0.3 + colors * 0.15 + aspect * 0.05
}

function colorSimilarity(left: Uint8Array, right: Uint8Array) {
  let overlap = 0
  for (let index = 0; index < left.length; index += 1) overlap += Math.min(left[index], right[index])
  // Most photos share some colours; 30% overlap is treated as no similarity.
  return clamp01((overlap / 255 - 0.3) / 0.7)
}

function createFingerprint(
  rgba: ArrayLike<number>,
  width: number,
  height: number,
  windowScales: number[],
  colorsPerView: boolean,
): ImageFingerprint {
  if (width < 1 || height < 1 || rgba.length < width * height * 4) {
    throw new Error('Cannot fingerprint an empty image.')
  }
  const rgb = flattenOnWhite(rgba, width * height)

  const regions: Box[] = [{ x: 0, y: 0, width, height }]
  for (const scale of windowScales) {
    const windowWidth = Math.round(width * scale)
    const windowHeight = Math.round(height * scale)
    for (const fy of [0, 0.5, 1]) {
      for (const fx of [0, 0.5, 1]) {
        regions.push({
          x: Math.round((width - windowWidth) * fx),
          y: Math.round((height - windowHeight) * fy),
          width: windowWidth,
          height: windowHeight,
        })
      }
    }
  }

  const views = regions.map((region, index) => {
    const box = trimBorders(rgb, width, region)
    const view: View = { hashes: hashBox(rgb, width, box), aspect: aspectOf(box) }
    if (colorsPerView || index === 0) view.colors = colorHistogram(resample(rgb, width, box, 16, 16))
    return view
  })

  const colors = views[0].colors as Uint8Array
  if (!colorsPerView) delete views[0].colors
  return { views, colors }
}

function hashBox(rgb: Float32Array, width: number, box: Box): Uint32Array {
  const hashes = new Uint32Array(4)
  const perceptual = perceptualBits(toGray(resample(rgb, width, box, DCT_SIZE, DCT_SIZE)))
  const gray9x8 = toGray(resample(rgb, width, box, HASH_SIZE + 1, HASH_SIZE))
  for (let bit = 0; bit < 64; bit += 1) {
    const x = bit % HASH_SIZE
    const y = Math.floor(bit / HASH_SIZE)
    const index = y * (HASH_SIZE + 1) + x
    const part = bit < 32 ? 0 : 1
    const mask = (1 << (31 - (bit % 32))) >>> 0
    if (perceptual[bit]) hashes[part] |= mask
    if (gray9x8[index] < gray9x8[index + 1]) hashes[2 + part] |= mask
  }
  return hashes
}

function aspectOf(box: Box) {
  const aspectLog = Math.max(-2, Math.min(2, Math.log2(box.width / box.height)))
  return Math.round(((aspectLog + 2) / 4) * 255)
}

/** Transparent pixels are treated as white, like on a web page. */
function flattenOnWhite(rgba: ArrayLike<number>, pixelCount: number): Float32Array {
  const rgb = new Float32Array(pixelCount * 3)
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const alpha = rgba[pixel * 4 + 3] / 255
    for (let channel = 0; channel < 3; channel += 1) {
      rgb[pixel * 3 + channel] = rgba[pixel * 4 + channel] * alpha + 255 * (1 - alpha)
    }
  }
  return rgb
}

/**
 * Trims plain borders, repeatedly: a product photo on white inside a dark
 * screenshot border needs two passes to end up at the same box as the photo.
 */
function trimBorders(rgb: Float32Array, width: number, region: Box): Box {
  let box = region
  for (let pass = 0; pass < 3; pass += 1) {
    const trimmed = findContentBox(rgb, width, box)
    if (trimmed === box) break
    box = trimmed
  }
  return box
}

/**
 * Finds the picture inside a plain border within region. The border colour comes
 * from the region's corners; when they disagree there is no border.
 */
function findContentBox(rgb: Float32Array, width: number, region: Box): Box {
  const left0 = region.x
  const top0 = region.y
  const right0 = left0 + region.width - 1
  const bottom0 = top0 + region.height - 1
  const corners = [
    top0 * width + left0,
    top0 * width + right0,
    bottom0 * width + left0,
    bottom0 * width + right0,
  ]
  const background = [0, 1, 2].map((channel) =>
    corners.reduce((sum, pixel) => sum + rgb[pixel * 3 + channel], 0) / corners.length,
  )
  const isBackground = (pixel: number) =>
    Math.abs(rgb[pixel * 3] - background[0]) <= BACKGROUND_TOLERANCE &&
    Math.abs(rgb[pixel * 3 + 1] - background[1]) <= BACKGROUND_TOLERANCE &&
    Math.abs(rgb[pixel * 3 + 2] - background[2]) <= BACKGROUND_TOLERANCE

  if (!corners.every(isBackground)) return region

  // A row or column counts as content when more than 2% of it is not
  // background, so JPEG noise in the border is ignored.
  const rowHasContent = (y: number) => {
    let count = 0
    for (let x = left0; x <= right0; x += 1) if (!isBackground(y * width + x)) count += 1
    return count > region.width * 0.02
  }
  const columnHasContent = (x: number, top: number, bottom: number) => {
    let count = 0
    for (let y = top; y <= bottom; y += 1) if (!isBackground(y * width + x)) count += 1
    return count > (bottom - top + 1) * 0.02
  }

  let top = top0
  while (top < bottom0 && !rowHasContent(top)) top += 1
  let bottom = bottom0
  while (bottom > top && !rowHasContent(bottom)) bottom -= 1
  let left = left0
  while (left < right0 && !columnHasContent(left, top, bottom)) left += 1
  let right = right0
  while (right > left && !columnHasContent(right, top, bottom)) right -= 1

  const box = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
  if (box.width < region.width * MIN_TRIMMED_SIZE || box.height < region.height * MIN_TRIMMED_SIZE) {
    return region
  }
  if (box.width === region.width && box.height === region.height) return region
  return box
}

/** Area-average resize of the box to outWidth × outHeight (RGB floats). */
function resample(rgb: Float32Array, width: number, box: Box, outWidth: number, outHeight: number) {
  const horizontal = new Float32Array(outWidth * box.height * 3)
  const scaleX = box.width / outWidth
  for (let y = 0; y < box.height; y += 1) {
    const row = (box.y + y) * width + box.x
    for (let outX = 0; outX < outWidth; outX += 1) {
      const target = (y * outWidth + outX) * 3
      forEachOverlap(outX * scaleX, (outX + 1) * scaleX, (sourceX, weight) => {
        const source = (row + sourceX) * 3
        horizontal[target] += rgb[source] * weight
        horizontal[target + 1] += rgb[source + 1] * weight
        horizontal[target + 2] += rgb[source + 2] * weight
      })
      for (let channel = 0; channel < 3; channel += 1) horizontal[target + channel] /= scaleX
    }
  }

  const output = new Float32Array(outWidth * outHeight * 3)
  const scaleY = box.height / outHeight
  const rowLength = outWidth * 3
  for (let outY = 0; outY < outHeight; outY += 1) {
    forEachOverlap(outY * scaleY, (outY + 1) * scaleY, (sourceY, weight) => {
      for (let index = 0; index < rowLength; index += 1) {
        output[outY * rowLength + index] += horizontal[sourceY * rowLength + index] * weight
      }
    })
  }
  for (let index = 0; index < output.length; index += 1) output[index] /= scaleY
  return output
}

/** Calls visit for every pixel overlapping [start, end), with the size of the overlap. */
function forEachOverlap(start: number, end: number, visit: (index: number, weight: number) => void) {
  for (let index = Math.floor(start); index < Math.ceil(end); index += 1) {
    const weight = Math.min(end, index + 1) - Math.max(start, index)
    if (weight > 0) visit(index, weight)
  }
}

function toGray(rgb: Float32Array): Float32Array {
  const gray = new Float32Array(rgb.length / 3)
  for (let index = 0; index < gray.length; index += 1) {
    gray[index] = rgb[index * 3] * 0.299 + rgb[index * 3 + 1] * 0.587 + rgb[index * 3 + 2] * 0.114
  }
  return gray
}

const cosines = Array.from({ length: HASH_SIZE }, (_, frequency) =>
  Float64Array.from({ length: DCT_SIZE }, (_, position) =>
    Math.cos(((2 * position + 1) * frequency * Math.PI) / (2 * DCT_SIZE)),
  ),
)

/**
 * 2D DCT of the 32×32 grey image. Its lowest 8×8 frequencies, apart from the
 * average brightness, become bits: above or below their median. 63 bits.
 */
function perceptualBits(gray: Float32Array): boolean[] {
  const rows = Array.from({ length: DCT_SIZE }, (_, y) =>
    cosines.map((cosine) => {
      let sum = 0
      for (let x = 0; x < DCT_SIZE; x += 1) sum += gray[y * DCT_SIZE + x] * cosine[x]
      return sum
    }),
  )

  const coefficients: number[] = []
  for (let v = 0; v < HASH_SIZE; v += 1) {
    for (let u = 0; u < HASH_SIZE; u += 1) {
      if (u === 0 && v === 0) continue
      let sum = 0
      for (let y = 0; y < DCT_SIZE; y += 1) sum += rows[y][u] * cosines[v][y]
      coefficients.push(sum)
    }
  }

  const sorted = [...coefficients].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]
  return coefficients.map((value) => value > median)
}

function colorHistogram(rgb: Float32Array): Uint8Array {
  const counts = new Array<number>(COLOR_BINS ** 3).fill(0)
  const pixelCount = rgb.length / 3
  const bin = (value: number) => Math.min(COLOR_BINS - 1, Math.floor((value / 256) * COLOR_BINS))
  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const r = bin(rgb[pixel * 3])
    const g = bin(rgb[pixel * 3 + 1])
    const b = bin(rgb[pixel * 3 + 2])
    counts[r * COLOR_BINS * COLOR_BINS + g * COLOR_BINS + b] += 1
  }
  return Uint8Array.from(counts, (count) => Math.round((count / pixelCount) * 255))
}

function viewToHex(view: View) {
  return (
    Array.from(view.hashes, (part) => part.toString(16).padStart(8, '0')).join('') +
    view.aspect.toString(16).padStart(2, '0')
  )
}

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (value) => value.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string) {
  return Uint8Array.from({ length: hex.length / 2 }, (_, index) =>
    Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16),
  )
}

function countBits(value: number) {
  value -= (value >>> 1) & 0x55555555
  value = (value & 0x33333333) + ((value >>> 2) & 0x33333333)
  return (((value + (value >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}
