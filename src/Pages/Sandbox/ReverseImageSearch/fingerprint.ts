import { CORES_LENGTH } from './findInside.ts'

/*
  What we remember about a catalog image, so players do not have to download it:
  - cores: small grey squares, to find the image back (see findInside.ts),
  - faces: 128 numbers per face, to recognise the person (see faces.ts).

  Stored as one line of text in fingerprints.json. Raise FINGERPRINT_VERSION
  whenever the cores or faces are made differently: old fingerprints are then
  ignored and made again.
*/

const FINGERPRINT_VERSION = 'v2'
const FACE_LENGTH = 128
/** Face numbers lie between about -0.5 and 0.5; this makes them fit in a byte. */
const FACE_SCALE = 200

export type Fingerprint = { cores: Uint8Array; faces: Float32Array[] }

export function encodeFingerprint({ cores, faces }: Fingerprint): string {
  const faceBytes = faces.map((face) =>
    Uint8Array.from(face, (value) => Math.max(0, Math.min(255, Math.round(value * FACE_SCALE) + 128))),
  )
  return [FINGERPRINT_VERSION, ...[cores, ...faceBytes].map(toBase64)].join(':')
}

/** Returns undefined for a fingerprint of another version, or a damaged one. */
export function parseFingerprint(value: unknown): Fingerprint | undefined {
  if (typeof value !== 'string') return undefined
  const [version, ...parts] = value.split(':')
  if (version !== FINGERPRINT_VERSION || parts.length === 0) return undefined
  try {
    const [cores, ...faces] = parts.map(fromBase64)
    if (cores.length !== CORES_LENGTH || faces.some((face) => face.length !== FACE_LENGTH)) return undefined
    return { cores, faces: faces.map((face) => Float32Array.from(face, (byte) => (byte - 128) / FACE_SCALE)) }
  } catch {
    return undefined // not base64
  }
}

function toBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
}

function fromBase64(text: string) {
  return Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
}
