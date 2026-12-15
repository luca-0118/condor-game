import { loadSearchCatalog, type SearchImage } from './catalog'
import {
  compareFingerprints,
  createCatalogFingerprint,
  createQueryFingerprint,
  parseCatalogFingerprint,
  type ImageFingerprint,
} from './fingerprint'

export type ImageMatch = SearchImage & { similarity: number }

const MAX_RESULTS = 8
// Tested on all sandbox images: real matches (screenshots, crops of ~10%,
// recompressed copies) score above this; unrelated images almost never do.
const MIN_SIMILARITY = 60
// Images are shrunk to at most this size before fingerprinting.
const MAX_PIXELS_SIDE = 160
const PARALLEL_DOWNLOADS = 6

const fingerprintCache = new Map<string, ImageFingerprint>()

export async function findSimilarImages(file: Blob): Promise<ImageMatch[]> {
  const pixels = await readPixels(file)
  const query = createQueryFingerprint(pixels.data, pixels.width, pixels.height)

  const catalog = await loadSearchCatalog()
  await loadFingerprints(catalog)

  return catalog
    .flatMap((image) => {
      const fingerprint = fingerprintCache.get(image.imagePath)
      return fingerprint ? [{ ...image, similarity: compareFingerprints(query, fingerprint) }] : []
    })
    .filter((match) => match.similarity >= MIN_SIMILARITY)
    .sort((left, right) => right.similarity - left.similarity)
    .slice(0, MAX_RESULTS)
}

/**
 * Fingerprints come from fingerprints.json (made in advance, so players do not
 * download every image). An image without one, e.g. a photo added since, is
 * fingerprinted here; during development the result is saved to fingerprints.json.
 */
async function loadFingerprints(catalog: SearchImage[]) {
  if (fingerprintCache.size === 0) {
    const { default: stored } = await import('virtual:reverse-image-search-fingerprints')
    for (const [imagePath, value] of Object.entries(stored)) {
      const fingerprint = parseCatalogFingerprint(value)
      if (fingerprint) fingerprintCache.set(imagePath, fingerprint)
    }
  }

  const missing = catalog.filter((image) => !fingerprintCache.has(image.imagePath))
  if (missing.length === 0) return

  const computed: Record<string, string> = {}
  await forEachInParallel(missing, PARALLEL_DOWNLOADS, async (image) => {
    try {
      const response = await fetch(image.imageUrl)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const pixels = await readPixels(await response.blob())
      const value = createCatalogFingerprint(pixels.data, pixels.width, pixels.height)
      fingerprintCache.set(image.imagePath, parseCatalogFingerprint(value) as ImageFingerprint)
      computed[image.imagePath] = value
    } catch (error) {
      // Skip this image; the search still works for the others.
      console.warn(`Reverse image search: could not read ${image.imagePath}.`, error)
    }
  })

  if (import.meta.env.DEV && Object.keys(computed).length > 0) {
    fetch('/api/reverse-image-search/fingerprints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(computed),
    }).catch((error: unknown) => {
      console.warn('Reverse image search: could not save fingerprints.json.', error)
    })
  }
}

/** Decodes an image and shrinks it so its longest side is at most MAX_PIXELS_SIDE. */
async function readPixels(source: Blob) {
  const bitmap = await createImageBitmap(source)
  try {
    let current: CanvasImageSource = bitmap
    let width = bitmap.width
    let height = bitmap.height
    const scale = Math.min(1, MAX_PIXELS_SIDE / Math.max(width, height))
    const targetWidth = Math.max(1, Math.round(width * scale))
    const targetHeight = Math.max(1, Math.round(height * scale))

    // Halve the size step by step: one big jump would skip most pixels and
    // make the result depend on which pixels happened to be picked.
    do {
      const nextWidth = Math.max(targetWidth, Math.round(width / 2))
      const nextHeight = Math.max(targetHeight, Math.round(height / 2))
      const canvas = document.createElement('canvas')
      canvas.width = nextWidth
      canvas.height = nextHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('The browser could not prepare the image for comparison.')
      context.imageSmoothingQuality = 'high'
      context.drawImage(current, 0, 0, nextWidth, nextHeight)
      current = canvas
      width = nextWidth
      height = nextHeight
    } while (width > targetWidth || height > targetHeight)

    const context = (current as HTMLCanvasElement).getContext('2d', { willReadFrequently: true })
    if (!context) throw new Error('The browser could not prepare the image for comparison.')
    return context.getImageData(0, 0, width, height)
  } finally {
    bitmap.close()
  }
}

async function forEachInParallel<T>(items: T[], limit: number, task: (item: T) => Promise<void>) {
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const item = items[next]
      next += 1
      await task(item)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}
