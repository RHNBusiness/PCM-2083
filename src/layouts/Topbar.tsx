import type { PageName } from '../app/navigation'

type TopbarProps = {
  activePage: PageName
  profileName: string
  onSignOut: () => Promise<void>
}

function Topbar({ activePage, profileName, onSignOut }: TopbarProps) {
  const avatarInitial = profileName.trim().charAt(0).toUpperCase() || 'P'

  return (
    <header className="topbar">
      <div>
        <span className="breadcrumb">PCM 2083 / </span>
        <strong>{activePage}</strong>
      </div>
      <div className="top-actions">
        <button className="notification">♧<i /></button>
        <div className="top-avatar">{avatarInitial}</div>
        <button
          className="sign-out-button"
          type="button"
          onClick={() => void onSignOut()}
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

export default Topbar
