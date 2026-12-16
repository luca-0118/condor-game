import { loadSearchCatalog, type SearchImage } from './catalog'
import { faceDistance, findFaces, MAX_FACE_DISTANCE } from './faces'
import { createCores, type InsideMatch, type Pixels } from './findInside'
import type { FindInsideRequest } from './findInside.worker'
import { encodeFingerprint, parseFingerprint, type Fingerprint } from './fingerprint'

/** match: the image itself is in the upload, or someone with a similar face. */
export type ImageMatch = SearchImage & { match: 'image' | 'face'; similarity: number }

const MAX_IMAGE_RESULTS = 24
const MAX_FACE_RESULTS = 8
const MAX_RESULTS_PER_FACE = 3
// Images are shrunk to at most these sizes. An upload can be a whole page, so it needs more detail.
const MAX_UPLOAD_SIDE = 1400
const MAX_CATALOG_SIDE = 640
const MAX_WORKERS = 8
const PARALLEL_DOWNLOADS = 6

const fingerprintCache = new Map<string, Fingerprint>()

/**
 * Finds the sandbox images that are in the upload, then people with a similar
 * face. Faces take longer, so onImagesFound already gets the images.
 */
export async function findSimilarImages(
  file: Blob,
  onImagesFound?: (matches: ImageMatch[]) => void,
): Promise<ImageMatch[]> {
  const upload = await readImage(file, MAX_UPLOAD_SIDE)
  const catalog = await loadSearchCatalog()
  await loadFingerprints(catalog)
  const searchable = catalog.filter((image) => fingerprintCache.has(image.imagePath))

  const images = await findImages(upload, searchable)
  onImagesFound?.(images)

  try {
    const found = new Set(images.map((image) => image.id))
    const people = await findPeople(
      upload,
      searchable.filter((image) => !found.has(image.id) && image.kind !== 'product'),
    )
    return [...images, ...people]
  } catch (error) {
    // Without faces (e.g. the models did not load) the images are still useful.
    console.warn('Reverse image search: could not search for faces.', error)
    return images
  }
}

async function findImages(upload: HTMLCanvasElement, catalog: SearchImage[]): Promise<ImageMatch[]> {
  const cores = catalog.map((image) => cachedFingerprint(image).cores)
  const matches = await findInsideWithWorkers(readPixels(upload), cores)

  return catalog
    .flatMap((image, index) => {
      const match = matches[index]
      return match ? [{ image, match }] : []
    })
    // The biggest picture on a page is most likely the one someone is looking for.
    .sort((left, right) => right.match.size - left.match.size)
    .slice(0, MAX_IMAGE_RESULTS)
    .map(({ image, match }) => ({ ...image, match: 'image', similarity: Math.round(match.score * 100) }))
}

async function findInsideWithWorkers(upload: Pixels, cores: Uint8Array[]): Promise<(InsideMatch | undefined)[]> {
  const parts = Math.max(1, Math.min(MAX_WORKERS, (navigator.hardwareConcurrency || 2) - 1))
  const results = await Promise.all(
    Array.from({ length: parts }, (_, part) => {
      const worker = new Worker(new URL('./findInside.worker.ts', import.meta.url), { type: 'module' })
      return new Promise<(InsideMatch | undefined)[]>((resolve, reject) => {
        worker.onmessage = ({ data }: MessageEvent<(InsideMatch | undefined)[]>) => resolve(data)
        worker.onerror = (event) => reject(new Error(event.message || 'The image search could not start.'))
        worker.postMessage({ upload, cores, part, parts } satisfies FindInsideRequest)
      }).finally(() => worker.terminate())
    }),
  )
  // Every worker searched a part of the upload: keep the best match per image.
  return cores.map((_, index) =>
    results
      .map((matches) => matches[index])
      .reduce((best, match) => (match && match.score > (best?.score ?? 0) ? match : best), undefined),
  )
}

async function findPeople(upload: HTMLCanvasElement, catalog: SearchImage[]): Promise<ImageMatch[]> {
  const distances = new Map<SearchImage, number>()
  for (const face of await findFaces(upload)) {
    catalog
      .map((image) => ({
        image,
        distance: Math.min(...cachedFingerprint(image).faces.map((other) => faceDistance(face, other))),
      }))
      .filter(({ distance }) => distance <= MAX_FACE_DISTANCE)
      .sort((left, right) => left.distance - right.distance)
      .slice(0, MAX_RESULTS_PER_FACE)
      .forEach(({ image, distance }) => distances.set(image, Math.min(distance, distances.get(image) ?? Infinity)))
  }

  return [...distances]
    .sort(([, left], [, right]) => left - right)
    .slice(0, MAX_FACE_RESULTS)
    .map(([image, distance]) => ({
      ...image,
      match: 'face',
      // The same face is 100%, the furthest we still accept 60%.
      similarity: Math.round(100 - (distance / MAX_FACE_DISTANCE) * 40),
    }))
}

function cachedFingerprint(image: SearchImage) {
  return fingerprintCache.get(image.imagePath) as Fingerprint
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
      const fingerprint = parseFingerprint(value)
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
      const picture = await readImage(await response.blob(), MAX_CATALOG_SIDE)
      const value = encodeFingerprint({ cores: createCores(readPixels(picture)), faces: await findFaces(picture) })
      fingerprintCache.set(image.imagePath, parseFingerprint(value) as Fingerprint)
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

/** Decodes an image and shrinks it so its longest side is at most maxSide. */
async function readImage(source: Blob, maxSide: number): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(source)
  try {
    let current: CanvasImageSource = bitmap
    let width = bitmap.width
    let height = bitmap.height
    const scale = Math.min(1, maxSide / Math.max(width, height))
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
      const context = canvasContext(canvas)
      // Transparent images get a white background, like on a web page.
      context.fillStyle = 'white'
      context.fillRect(0, 0, nextWidth, nextHeight)
      context.imageSmoothingQuality = 'high'
      context.drawImage(current, 0, 0, nextWidth, nextHeight)
      current = canvas
      width = nextWidth
      height = nextHeight
    } while (width > targetWidth || height > targetHeight)

    return current as HTMLCanvasElement
  } finally {
    bitmap.close()
  }
}

function readPixels(canvas: HTMLCanvasElement): Pixels {
  const { data, width, height } = canvasContext(canvas).getImageData(0, 0, canvas.width, canvas.height)
  return { data, width, height }
}

function canvasContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('The browser could not prepare the image for comparison.')
  return context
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
