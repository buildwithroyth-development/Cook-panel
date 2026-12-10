import { NavLink } from 'react-router-dom'
import Icon from './Icon.jsx'
import { NAV } from '../nav.js'

export default function Sidebar({ open, onNavigate }) {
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
              <NavLink key={item.path} to={item.path} end={item.path === '/'} className="nav" onClick={onNavigate}>
                <Icon name={item.icon} size={17} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="me">
        <span className="av">SO</span>
        <div>
          <div className="name">Store Owner</div>
          <div className="role">Admin</div>
        </div>
      </div>
    </aside>
  )
}
