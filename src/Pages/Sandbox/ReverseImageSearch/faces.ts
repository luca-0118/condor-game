import type { NeuralNetwork } from '@vladmandic/face-api'
import detectorManifest from '@vladmandic/face-api/model/ssd_mobilenetv1_model-weights_manifest.json'
import detectorUrl from '@vladmandic/face-api/model/ssd_mobilenetv1_model.bin?url'
import landmarkManifest from '@vladmandic/face-api/model/face_landmark_68_model-weights_manifest.json'
import landmarkUrl from '@vladmandic/face-api/model/face_landmark_68_model.bin?url'
import recognitionManifest from '@vladmandic/face-api/model/face_recognition_model-weights_manifest.json'
import recognitionUrl from '@vladmandic/face-api/model/face_recognition_model.bin?url'

/*
  Finds faces and turns each one into 128 numbers (face-api, runs in the browser).
  Photos of the same person give almost the same numbers, also when a photo is
  mirrored, filtered, tilted or cropped. The models are about 12 MB, so they are
  only downloaded once someone searches.
*/

/** Two faces closer than this look alike. Lower = stricter. */
export const MAX_FACE_DISTANCE = 0.48
/** Smaller faces (in pixels) are too vague: they all start to look like each other. */
const MIN_FACE_WIDTH = 48
/** Lower finds more real faces, but also "faces" in pizzas and bracelets. */
const MIN_CONFIDENCE = 0.65
/** The detector misses small faces in a big screenshot, so that is searched in overlapping tiles. */
const TILE = 640
const TILE_OVERLAP = 0.2

let faceApiPromise: ReturnType<typeof loadFaceApi> | undefined

async function loadFaceApi() {
  const faceApi = await import('@vladmandic/face-api')
  const { tf, nets } = faceApi

  const load = async (net: NeuralNetwork<unknown>, manifest: typeof detectorManifest, url: string) => {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`Could not load a face model: HTTP ${response.status}`)
    const specs = manifest.flatMap(({ weights }) => weights) as Parameters<typeof tf.io.decodeWeights>[1]
    net.loadFromWeightMap(tf.io.decodeWeights(await response.arrayBuffer(), specs))
  }
  await Promise.all([
    load(nets.ssdMobilenetv1, detectorManifest, detectorUrl),
    load(nets.faceLandmark68Net, landmarkManifest as typeof detectorManifest, landmarkUrl),
    load(nets.faceRecognitionNet, recognitionManifest as typeof detectorManifest, recognitionUrl),
  ])
  return faceApi
}

export async function findFaces(image: HTMLCanvasElement): Promise<Float32Array[]> {
  faceApiPromise ??= loadFaceApi().catch((error: unknown) => {
    faceApiPromise = undefined // try again on the next search
    throw error
  })
  const faceApi = await faceApiPromise
  const options = new faceApi.SsdMobilenetv1Options({ minConfidence: MIN_CONFIDENCE })

  const faces: Float32Array[] = []
  for (const part of [image, ...tilesOf(image)]) {
    const found = await faceApi.detectAllFaces(part, options).withFaceLandmarks().withFaceDescriptors()
    for (const { detection, descriptor } of found) {
      if (detection.box.width >= MIN_FACE_WIDTH) faces.push(descriptor)
    }
  }
  return faces
}

export function faceDistance(left: Float32Array, right: Float32Array): number {
  let sum = 0
  for (let index = 0; index < left.length; index += 1) sum += (left[index] - right[index]) ** 2
  return Math.sqrt(sum)
}

function tilesOf(image: HTMLCanvasElement): HTMLCanvasElement[] {
  if (image.width <= TILE && image.height <= TILE) return []
  return tileStarts(image.height).flatMap((y) =>
    tileStarts(image.width).map((x) => {
      const tile = document.createElement('canvas')
      tile.width = Math.min(TILE, image.width)
      tile.height = Math.min(TILE, image.height)
      tile.getContext('2d')?.drawImage(image, -x, -y)
      return tile
    }),
  )
}

/** Start positions that cover the whole length with tiles that overlap a bit. */
function tileStarts(length: number): number[] {
  if (length <= TILE) return [0]
  const count = Math.ceil((length - TILE * TILE_OVERLAP) / (TILE * (1 - TILE_OVERLAP)))
  return Array.from({ length: count }, (_, index) => Math.round((index * (length - TILE)) / (count - 1)))
}
