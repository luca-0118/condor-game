import { extraImages } from './extraImages'
import { instagramImages } from './instagramImages'
import type { SearchImage } from './searchImage'
import { webshopImages } from './webshopImages'

export type { SearchImage } from './searchImage'

/*
  Everything the reverse image search can find. Each source lists the images of
  one part of the sandbox and where a result should lead. To make another
  platform searchable, write a function like webshopImages and add it here.
*/
const sources: Record<string, () => SearchImage[] | Promise<SearchImage[]>> = {
  webshop: webshopImages,
  instagram: instagramImages,
  'extra-images': extraImages,
}

let catalogPromise: Promise<SearchImage[]> | undefined

export function loadSearchCatalog(): Promise<SearchImage[]> {
  catalogPromise ??= buildCatalog().catch((error: unknown) => {
    catalogPromise = undefined // try again on the next search
    throw error
  })
  return catalogPromise
}

async function buildCatalog(): Promise<SearchImage[]> {
  const names = Object.keys(sources)
  const results = await Promise.allSettled(names.map(async (name) => sources[name]()))

  const images: SearchImage[] = []
  const seenPaths = new Set<string>()
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      // One broken source should not break the whole search.
      console.error(`Reverse image search: could not load "${names[index]}" images.`, result.reason)
      return
    }
    for (const image of result.value) {
      // The same file can be used twice (e.g. a post photo that is also a story);
      // show it once, with the first place it was found.
      if (seenPaths.has(image.imagePath)) continue
      seenPaths.add(image.imagePath)
      images.push(image)
    }
  })

  if (images.length === 0 && results.some((result) => result.status === 'rejected')) {
    throw new Error('No images could be loaded for the reverse image search.')
  }
  return images
}
