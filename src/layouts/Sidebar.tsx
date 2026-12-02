import { navigation } from '../app/navigation'
import type { PageName } from '../app/navigation'

type SidebarProps = {
  activePage: PageName
  onNavigate: (page: PageName) => void
  profileName: string
  profileRole: string
}

function Sidebar({ activePage, onNavigate, profileName, profileRole }: SidebarProps) {
  const avatarInitial = profileName.trim().charAt(0).toUpperCase() || 'P'

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">P</div>
        <div>
          <h2>PCM 2083</h2>
          <span>PRANITA ACADEMY</span>
        </div>
      </div>

      <div className="batch-label">BBA · BATCH 2083</div>
      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {navigation.map(item => (
          <button
            key={item.name}
            className={`nav-item ${activePage === item.name ? 'active' : ''}`}
            onClick={() => onNavigate(item.name)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.name}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="help-card">
          <span>✦</span>
          <h3>Your academic community</h3>
          <p>One Batch. One Community.</p>
        </div>

        <div className="profile-mini">
          <div className="avatar">{avatarInitial}</div>
          <div>
            <strong>{profileName}</strong>
            <span>{profileRole}</span>
          </div>
          <span className="dots">•••</span>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
