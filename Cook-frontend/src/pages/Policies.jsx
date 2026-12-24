import { Link, useLocation } from 'react-router-dom'
import { CONTENT } from '../data/catalog.js'
import useTitle from '../lib/useTitle.js'

const TABS = [['terms', 'Terms & conditions'], ['privacy', 'Privacy policy'], ['returns', 'Returns & refunds']]

const bold = text => text.split('**').map((part, i) => i % 2 ? <b key={i}>{part}</b> : part)

/* Renders "## Heading", "- bullet" and plain paragraphs. */
function toBlocks(source) {
  const out = []
  let bullets = null
  source.split('\n').map(l => l.trim()).forEach((line, i) => {
    if (line.startsWith('- ')) {
      if (!bullets) { bullets = []; out.push(<ul key={'u' + i}>{bullets}</ul>) }
      bullets.push(<li key={i}>{bold(line.slice(2))}</li>)
      return
    }
    bullets = null
    if (line.startsWith('## ')) out.push(<h3 key={i}>{line.slice(3)}</h3>)
    else if (line) out.push(<p key={i}>{bold(line)}</p>)
  })
  return out
}

export default function Policies() {
  useTitle('Policies')
  const { hash } = useLocation()
  const tab = CONTENT.pages[hash.slice(1)] ? hash.slice(1) : 'terms'
  return (
    <div className="wrap" style={{ paddingBottom: 30 }}>
      <div className="page-h"><h1>Policies</h1></div>
      <div className="tabs">
        {TABS.map(([key, label]) => <Link key={key} to={'#' + key} replace className={tab === key ? 'on' : ''}>{label}</Link>)}
      </div>
      <div className="panel pol">{toBlocks(CONTENT.pages[tab])}</div>
    </div>
  )
}
