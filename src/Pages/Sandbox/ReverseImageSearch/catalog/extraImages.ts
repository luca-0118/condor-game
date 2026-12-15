import { extraImageInfo } from '../extra-images/extraImageInfo'
import type { SearchImage } from './searchImage'

const files = import.meta.glob<string>('../extra-images/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}', {
  eager: true,
  import: 'default',
  query: '?url',
})

// Images dropped in ReverseImageSearch/extra-images, described by extraImageInfo.ts.
export function extraImages(): SearchImage[] {
  const images = Object.entries(files).map(([path, imageUrl]) => {
    const filename = path.slice('../extra-images/'.length)
    const info = extraImageInfo[filename] ?? {}
    const image: SearchImage = {
      id: `extra-${filename}`,
      imagePath: `ReverseImageSearch/extra-images/${filename}`,
      imageUrl,
      title: info.title ?? titleFromFilename(filename),
      source: info.source ?? 'Image',
      kind: info.kind ?? 'other',
    }
    if (info.href) image.href = info.href
    return image
  })

  for (const filename of Object.keys(extraImageInfo)) {
    if (!files[`../extra-images/${filename}`]) {
      console.warn(`extraImageInfo.ts describes "${filename}", but that file is not in extra-images.`)
    }
  }

  return images
}

// 'beach-day_2.jpg' -> 'Beach day 2'
function titleFromFilename(filename: string) {
  const words = filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}
