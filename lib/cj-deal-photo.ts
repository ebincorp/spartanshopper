import { endTime } from './offerExpiry'

// Exact CJ Account Manager image sources. Never construct a URL from a
// merchant name, use a click URL as an image, or normalize the version query.
const originalPhotos = new Map([
  ['deal.cj-5725175-7679076073525', 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/03k19-plus-size-large-compression-knee-sleeve-6xl_800x.jpg?v=1710532613'],
  ['deal.cj-5725175-7678469144629', 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/03k0501-neoprene-open-patella-open-back-athletic-knee-sleeve_800x.jpg?v=1738967282'],
  ['deal.cj-5725175-7694285799477', 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/06k0501-elastic-cotton-slip-on-knee-sleeve-main_800x.jpg?v=1710533390'],
  ['deal.cj-5725175-51977890660718', 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/10a18-cheap-medical-socks-for-inside-walker-shoes_800x.jpg?v=1756909326'],
  ['deal.cj-5725175-43312346923061', 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/11a12-black-braceability-compression-neuropathy-socks_800x.jpg?v=1739993406'],
])

interface PhotoSource {
  _id: string
  store?: string
  imageUrl?: string
  active: boolean
  expiryDate?: string
}

export function cjOriginalPhoto(deal: PhotoSource) {
  if (!deal.active || deal.store !== 'BraceAbility' || !deal.imageUrl) return undefined
  if (deal.expiryDate && (endTime(deal.expiryDate) ?? 0) <= Date.now()) return undefined
  return originalPhotos.get(deal._id) === deal.imageUrl ? deal.imageUrl : undefined
}
