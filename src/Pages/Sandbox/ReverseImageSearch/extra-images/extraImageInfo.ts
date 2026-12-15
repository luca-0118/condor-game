import type { SearchImageKind } from '../catalog/searchImage'

/*
  Images in this folder are found by the reverse image search, next to the
  webshop products and Instagram photos (those are added automatically).

  Use this folder for an image that is not part of the webshop or Instagram,
  e.g. a photo that should lead to a Google result or a fake website.

  1. Put the image in this folder (jpg, jpeg, png or webp).
  2. Optional: describe it below, keyed by its file name. Without an entry the
     title comes from the file name and the result is not clickable.

  Example:
    'beach-scheveningen.jpg': {
      title: 'Beach in Scheveningen',
      source: 'Google',
      href: '/sandbox/web/scheveningen',
      kind: 'place',
    },
*/

export type ExtraImageInfo = {
  title?: string
  /** Website name shown above the title. Default: 'Image'. */
  source?: string
  /** Sandbox page the result opens, e.g. '/sandbox/instagram/profile/sofia.vale'. */
  href?: string
  kind?: SearchImageKind
}

export const extraImageInfo: Record<string, ExtraImageInfo> = {}
