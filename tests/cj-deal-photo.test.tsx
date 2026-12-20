import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import DealCard from '../components/DealCard'
import { dealPhotoUrl } from '../lib/deal-photo'

const pairs = [
  {
    _id: 'deal.cj-5725175-7679076073525',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/03k19-plus-size-large-compression-knee-sleeve-6xl_800x.jpg?v=1710532613',
  },
  {
    _id: 'deal.cj-5725175-7678469144629',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/03k0501-neoprene-open-patella-open-back-athletic-knee-sleeve_800x.jpg?v=1738967282',
  },
  {
    _id: 'deal.cj-5725175-7694285799477',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/06k0501-elastic-cotton-slip-on-knee-sleeve-main_800x.jpg?v=1710533390',
  },
  {
    _id: 'deal.cj-5725175-51977890660718',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/10a18-cheap-medical-socks-for-inside-walker-shoes_800x.jpg?v=1756909326',
  },
  {
    _id: 'deal.cj-5725175-43312346923061',
    imageUrl: 'https://cdn.shopify.com/s/files/1/0011/7958/2517/files/11a12-black-braceability-compression-neuropathy-socks_800x.jpg?v=1739993406',
  },
].map(pair => ({ ...pair, store: 'BraceAbility', active: true, hasCardImage: false }))

test('CJ images are direct, unchanged and allowed by the image policy', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const policy: string = config.headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value
  const sources = policy.split(';').find(s => s.trim().startsWith('img-src '))!.split(' ')
  assert.ok(!sources.includes('https://cdn.shopify.com'))
  for (const pair of pairs) {
    assert.ok(sources.includes(pair.imageUrl.split('?')[0]))
    assert.equal(dealPhotoUrl(pair, 800), pair.imageUrl)
    const html = renderToStaticMarkup(createElement(DealCard, {
      title: 'One pair', store: pair.store, slug: 'pair', affiliateUrl: '/example',
      image: dealPhotoUrl(pair, 400),
    }))
    assert.ok(html.includes('src="' + pair.imageUrl + '"'))
    assert.doesNotMatch(html, /_next\/image|srcSet=|cdn\.sanity\.io/i)
  }
})

test('reject substitutions, unexpected parameters, inactive and expired records', () => {
  for (const pair of pairs) {
    for (const invalid of [
      { _id: 'drafts.' + pair._id }, { active: false }, { expiryDate: '2020-01-01' },
      { store: 'Another store' }, { imageUrl: pair.imageUrl + '&tracking=1' },
      { imageUrl: pair.imageUrl.replace('cdn.shopify.com', 'example.org') },
      { imageUrl: pairs.find(p => p._id !== pair._id)!.imageUrl },
    ]) assert.equal(dealPhotoUrl({ ...pair, ...invalid }, 400), undefined)
  }
})
