import { loadInstagramSearchImages } from '../../Databases/instagramDatabase'
import { sandboxImageUrl, type SearchImage } from './searchImage'

// Every profile picture and post photo in the Instagram database. Profile
// pictures open the profile, post photos open the post.
export async function instagramImages(): Promise<SearchImage[]> {
  const images = await loadInstagramSearchImages()

  return images.flatMap((image): SearchImage[] => {
    const imagePath = `Insta/assets/${image.filename}`
    const imageUrl = sandboxImageUrl(imagePath)
    if (!imageUrl) return []
    const profileUrl = `/sandbox/instagram/profile/${encodeURIComponent(image.username)}`
    const common = { imagePath, imageUrl }

    if (image.postId === undefined) {
      return [{
        ...common,
        id: `instagram-profile-${image.username}`,
        title: `${image.name} (@${image.username})`,
        source: 'Instagram',
        href: profileUrl,
        kind: 'person',
      }]
    }

    return [{
      ...common,
      id: `instagram-post-${image.postId}-${image.filename}`,
      title: image.alt ?? `Post by ${image.name}`,
      source: `Instagram · @${image.username}`,
      href: `${profileUrl}/post/${image.postId}`,
      kind: 'post',
    }]
  })
}
