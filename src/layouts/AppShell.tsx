import type { ReactNode } from 'react'
import type { PageName } from '../app/navigation'
import Footer from './Footer'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

type AppShellProps = {
  activePage: PageName
  onNavigate: (page: PageName) => void
  profileName: string
  profileRole: string
  onSignOut: () => Promise<void>
  children: ReactNode
}

function AppShell({
  activePage,
  onNavigate,
  profileName,
  profileRole,
  onSignOut,
  children,
}: AppShellProps) {
  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        profileName={profileName}
        profileRole={profileRole}
      />
      <main className="main-area">
        <Topbar
          activePage={activePage}
          profileName={profileName}
          onSignOut={onSignOut}
        />
        <div className="page-content">
          {children}
          <Footer />
        </div>
      </main>
    </div>
  )
}

export default AppShell
