import { FACE } from '../data/face.js'
import { apiUrl } from './api.js'

/* A photo's address: uploaded photos are served by the API (/api/images/...), the site's own from public/images. */
export const IMG = path => /^(https?:|data:)/.test(path) ? path : path.startsWith('/api/') ? apiUrl(path) : import.meta.env.BASE_URL + 'images/' + path

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const wrapWords = (text, max) => String(text || '').split(' ').reduce((lines, w) => {
  const joined = lines.length ? lines[lines.length - 1] + ' ' + w : w
  if (lines.length && joined.length <= max) lines[lines.length - 1] = joined
  else lines.push(w)
  return lines
}, [])

/* Illustrated pack label, used when a product has no photo. */
export function packImage(p) {
  const u = 'f' + p.id
  const ln = wrapWords(p.name, 14).slice(0, 3)
  const fs = ln.length > 2 ? 27 : Math.max(...ln.map(x => x.length)) > 12 ? 30 : 35
  const bh = ln.length * fs * 1.18 + 30
  const ing = wrapWords(p.ingredients, 46).slice(0, 2)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 700"><defs><linearGradient id="lt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FADBB0"/><stop offset="1" stop-color="#F1AE6E"/></linearGradient>
<linearGradient id="lf${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3E8A3A"/><stop offset=".5" stop-color="#2F7A2E"/><stop offset="1" stop-color="#1F5A22"/></linearGradient>
<radialGradient id="mh${u}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="${p.color}"/><stop offset="1" stop-color="#3a1d12" stop-opacity=".6"/></radialGradient></defs>
<rect width="520" height="700" fill="#5A2E1A"/><rect x="18" y="0" width="484" height="300" fill="url(#lt${u})"/>
<g fill="none" stroke="#C9783A" stroke-opacity=".22" stroke-width="3"><path d="M250 40 q30 -30 60 0 t60 0"/><path d="M240 250 q20 -20 40 0 t40 0 t40 0"/><circle cx="470" cy="230" r="18"/></g>
<image href="${FACE}" x="18" y="18" width="208" height="276" preserveAspectRatio="xMidYMax slice"/>
<circle cx="282" cy="48" r="28" fill="#2F7A2E"/><text x="282" y="44" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#fff">100%</text><text x="282" y="58" text-anchor="middle" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" fill="#fff">VEG</text>
<circle cx="380" cy="52" r="40" fill="#fff" stroke="#C9783A" stroke-width="3"/><text x="380" y="48" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#B5231B">COOK</text><text x="380" y="66" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="13" fill="#5A2E1A">Sangeetha</text>
<rect x="232" y="108" width="272" height="${bh}" rx="22" fill="#5A2E1A"/>
${ln.map((t, k) => `<text x="368" y="${108 + 24 + fs * .9 + k * fs * 1.18}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="${fs}" fill="#fff"${t.length > 13 ? ' textLength="250" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(t)}</text>`).join('')}
<text x="368" y="${Math.min(268, 108 + bh + 38)}" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="23" fill="#8E1B1B" textLength="260" lengthAdjust="spacingAndGlyphs">Healthy Homemade Masala</text>
<rect x="96" y="280" width="328" height="66" rx="14" fill="#A8231E"/><text x="260" y="330" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="46" fill="#fff">Cook With</text>
<rect x="0" y="346" width="520" height="70" fill="#8E1B1B"/><text x="260" y="398" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="48" fill="#fff" textLength="470" lengthAdjust="spacingAndGlyphs">Sangeetha Masala</text>
<rect x="18" y="416" width="484" height="196" fill="url(#lf${u})"/>
<g stroke="#9FD08A" stroke-opacity=".35" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M${-40 + k * 80} 612 L${60 + k * 80} 416"/>`).join('')}</g>
<ellipse cx="260" cy="560" rx="150" ry="30" fill="#000" opacity=".18"/><path d="M110 560 Q260 430 410 560 Q260 590 110 560Z" fill="url(#mh${u})"/><text x="430" y="480" text-anchor="middle" font-size="56">${p.emoji || ''}</text>
<rect x="472" y="582" width="22" height="22" fill="#fff" stroke="#2F7A2E" stroke-width="3"/><circle cx="483" cy="593" r="6" fill="#2F7A2E"/>
<text x="260" y="640" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="20" fill="#F0B323">INGREDIENTS</text>
${ing.map((t, k) => `<text x="260" y="${664 + k * 22}" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" fill="#fff">${esc(t)}</text>`).join('')}</svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}

/* Back-of-pack panel: the hover image for a product with no second photo. */
export function backImage(p) {
  const rows = (text, y, size, fill) => wrapWords(text, 30).slice(0, 4)
    .map((t, k) => `<text x="260" y="${y + k * size * 1.35}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}">${esc(t)}</text>`).join('')
  const head = (t, y) => `<text x="260" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="21" font-weight="700" letter-spacing="3" fill="#557359">${t}</text>`
  const ware = p.cat === 'kitchenware'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 600">
<rect width="520" height="600" rx="28" fill="#56755D"/><rect x="16" y="16" width="488" height="568" rx="18" fill="#FFFFFF"/>
${wrapWords(p.name, 22).slice(0, 2).map((t, k) => `<text x="260" y="${70 + k * 42}" text-anchor="middle" font-family="Georgia,serif" font-size="36" font-weight="700" fill="#23302A">${esc(t)}</text>`).join('')}
<rect x="190" y="128" width="140" height="6" rx="3" fill="#E8D9B5"/>
${head(ware ? 'MATERIAL' : 'INGREDIENTS', 180)}${rows(p.ingredients, 218, 26, '#23302A')}
${head(ware ? 'CARE' : 'SHELF LIFE', 386)}${rows(p.shelf, 424, 26, '#23302A')}</svg>`
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg)
}
