import { producten } from '../../Webshop/data'
import { sandboxImageUrl, type SearchImage } from './searchImage'

// Every product in the webshop, linked to its product page.
export function webshopImages(): SearchImage[] {
  return producten.flatMap((product): SearchImage[] => {
    const imagePath = `Webshop/assets/${product.foto}.webp`
    const imageUrl = sandboxImageUrl(imagePath)
    if (!imageUrl) return []
    return [{
      id: `webshop-${product.id}`,
      imagePath,
      imageUrl,
      title: product.naam,
      source: 'Mona Jewelry',
      href: `/sandbox/monajewelry/product/${product.id}`,
      kind: 'product',
    }]
  })
}
