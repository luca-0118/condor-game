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

1. **Images** (`findInside.ts`): of every sandbox image we keep six small grey
   squares. A window of every size slides over the upload to find them back. That
   works for the image itself, a crop, or a screenshot of a whole page with many
   images on it. The work is split over a few web workers, so it takes 1 to 2
   seconds.
2. **Faces** (`faces.ts`): [face-api](https://github.com/vladmandic/face-api)
   finds faces and turns each one into 128 numbers, which are almost the same for
   photos of the same person. That also works when a photo is mirrored, filtered
   or tilted. The models (12 MB) are downloaded on the first search.

`imageSimilarity.ts` runs both and puts the results together.

What it can not do: recognise a *different* photo of the same kind of thing
(another gold ring), find pictures smaller than about 35 pixels, or recognise
faces smaller than about 50 pixels. Sometimes it sees a face in a dog or a pizza.

Too many wrong results, or too few? Change `MIN_MATCH_BIG` / `MIN_MATCH_SMALL` in
`findInside.ts` for images and `MAX_FACE_DISTANCE` in `faces.ts` for faces.

## fingerprints.json

Making the squares and face numbers in the browser would mean downloading every
image (about 50 MB), so they are kept in `fingerprints.json`, together with a
hash of each image file. **Nobody edits that file by hand.**

- An image that is new or changed has no valid fingerprint there; the browser
  computes it during the search.
- During `npm run dev` the browser sends those new fingerprints to the dev
  server (`scripts/reverseImageSearchFingerprints.ts`), which saves them in
  `fingerprints.json`. Commit that file along with your new images.
- After changing how the squares or face numbers are made, raise
  `FINGERPRINT_VERSION` in `fingerprint.ts`; old fingerprints are then ignored and
  made again by the next search in dev (takes about a minute).
