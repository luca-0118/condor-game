# Reverse image search

The player uploads an image; the page shows the sandbox images that look like it
and links to the page each one belongs to. Everything runs in the browser.

## Which images can be found

The search catalog builds itself; there is no list to keep up to date.

| Images | Comes from | A result opens |
|---|---|---|
| Webshop products | `producten` in `Webshop/data.ts` | the product page |
| Instagram profile pictures | `users` in `Databases/Instagram.sql` | the profile |
| Instagram post photos | `post_media` in `Databases/Instagram.sql` | the post |
| Anything else | files in `extra-images/` | the page set in `extra-images/extraImageInfo.ts` |

So a new webshop product or Instagram user/post is searchable as soon as it
exists there. For an image that belongs nowhere else, put it in
`extra-images/` and, if it should lead somewhere, describe it in
`extra-images/extraImageInfo.ts`.

To make another platform searchable, write a source like
`catalog/webshopImages.ts` and add it to `sources` in `catalog/index.ts`.

## How matching works

`fingerprint.ts` turns an image into a small fingerprint (perceptual hash,
difference hash, aspect ratio and colours, for the whole image and for windows
inside it). Plain borders are trimmed first, so screenshots, dark-mode
screenshots, recompressed copies and loose crops still match. Results below
60% similarity are hidden.

## fingerprints.json

Fingerprinting every image in the browser would mean downloading all of them
(about 50 MB), so fingerprints are kept in `fingerprints.json`, together with a
hash of each image file. **Nobody edits that file by hand.**

- An image that is new or changed has no valid fingerprint there; the browser
  computes it during the search.
- During `npm run dev` the browser sends those new fingerprints to the dev
  server (`scripts/reverseImageSearchFingerprints.ts`), which saves them in
  `fingerprints.json`. Commit that file along with your new images.
- After changing the algorithm in `fingerprint.ts`, raise
  `FINGERPRINT_VERSION`; old fingerprints are then ignored and rebuilt by the
  next search in dev.
