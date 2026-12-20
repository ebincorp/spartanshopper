import { urlFor } from './sanity.client'
import { cjOriginalPhoto } from './cj-deal-photo'
import type { Deal } from './types'

const illustrationAlt = /\b(?:stylized|illustration)\b/i
const illustrationFile = /(?:^|[-_.])(?:illustration|editorial)(?=[-_.]|$)/i

export function dealPhotoUrl(deal: Pick<Deal, '_id' | 'store' | 'active' | 'expiryDate' | 'imageUrl' | 'image' | 'hasCardImage'>, width: number, height?: number) {
  // hasCardImage describes Sanity asset dimensions only. CJ photos are
  // displayed directly by the existing unoptimized Image components.
  if (deal.store === 'BraceAbility' && deal.imageUrl) return cjOriginalPhoto(deal)
  const image = deal.image
  if (!image?.asset || deal.hasCardImage === false) return undefined
  if (!image.attribution && (illustrationAlt.test(image.alt ?? '') || illustrationFile.test(image.originalFilename ?? ''))) {
    return undefined
  }

  const photo = urlFor(image).width(width)
  return (height ? photo.height(height) : photo).url()
}
