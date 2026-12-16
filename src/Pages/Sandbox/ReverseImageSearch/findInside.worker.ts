import { findInside, type Pixels } from './findInside'

/** One part of the search: several workers share the job and the page stays smooth. */
export type FindInsideRequest = { upload: Pixels; cores: Uint8Array[]; part: number; parts: number }

self.onmessage = ({ data }: MessageEvent<FindInsideRequest>) => {
  self.postMessage(findInside(data.upload, data.cores, data.part, data.parts))
}
