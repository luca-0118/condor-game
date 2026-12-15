export type SearchImageKind = 'product' | 'person' | 'post' | 'place' | 'other'

/** One image the reverse image search can find. */
export type SearchImage = {
  id: string
  /** Path of the image file inside src/Pages/Sandbox, e.g. 'Webshop/assets/ring-goud.webp'. */
  imagePath: string
  imageUrl: string
  title: string
  source: string
  /** The sandbox page a result opens. Without it the result is not clickable. */
  href?: string
  kind: SearchImageKind
}

// Every image anywhere under src/Pages/Sandbox. Vite turns them into URLs at build time.
const sandboxImages = import.meta.glob<string>('../../**/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}', {
  eager: true,
  import: 'default',
  query: '?url',
})

/** URL of an image, from its path inside src/Pages/Sandbox; undefined when the file is missing. */
export function sandboxImageUrl(imagePath: string): string | undefined {
  const url = sandboxImages[`../../${imagePath}`]
  if (!url) console.warn(`Reverse image search: "src/Pages/Sandbox/${imagePath}" does not exist.`)
  return url
}
