import { useState } from 'react'
import { IMG, packImage } from '../lib/images.js'

export default function ProductImage({ product }) {
  const [failed, setFailed] = useState(null)
  const src = product.img && failed !== product.id ? IMG(product.img) : packImage(product)
  return <img loading="lazy" alt={product.name} src={src} onError={() => setFailed(product.id)} />
}
