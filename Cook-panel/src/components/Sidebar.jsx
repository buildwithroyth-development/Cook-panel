import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import { NAV } from '../nav.js'

export default function Sidebar({ open, mini, onNavigate, onShrink }) {
  return (
    <aside id="sidebar" className={open ? 'side open' : 'side'}>
      <div className="brand">
        <img className="logo" src="/logo.png" alt="" />
        <div>
          <b>Cook with Sangeetha</b>
          <span>Store admin</span>
        </div>
      </div>
      <nav aria-label="Main">
        {NAV.map((section) => (
          <div key={section.group ?? 'main'}>
            {section.group && <div className="grp">{section.group}</div>}
            {section.items.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === '/'} className="nav" title={mini ? item.label : undefined} onClick={onNavigate}>
                <Icon name={item.icon} size={18} />
                <span className="lbl">{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <button type="button" className="collapse" aria-pressed={mini} title={mini ? 'Widen menu' : undefined} onClick={onShrink}>
        <span aria-hidden="true">{mini ? '»' : '«'}</span>
        <span className="lbl">Shrink menu</span>
      </button>
      <div className="me">
        <span className="av">SO</span>
        <div className="who">
          <div className="b small">Store Owner</div>
          <div className="small faint">Admin</div>
        </div>
      </div>
    </aside>
  )
}
