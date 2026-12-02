
import { useState } from 'react'
import type { FormEvent } from 'react'
import { navigation, pageDetails } from './app/navigation'
import type { PageName } from './app/navigation'
import SectionHeading from './components/ui/SectionHeading'
import EmptyState from './components/ui/EmptyState'
import AnnouncementCard from './features/announcements/AnnouncementCard'
import type { Announcement } from './features/announcements/types'
import ClassroomsPage from './features/classrooms/ClassroomsPage'
import OverviewPage from './features/overview/OverviewPage'
import WelcomeBanner from './components/ui/WelcomeBanner'
import AuthGate from './features/auth/AuthGate'
import type { AuthenticatedProfile } from './features/auth/AuthGate'
import StudentApprovalQueue from './features/auth/StudentApprovalQueue'
import AppShell from './layouts/AppShell'
import './App.css'

function App() {
  return (
    <AuthGate>
      {({ profile, onSignOut }) => (
        <AuthenticatedApp profile={profile} onSignOut={onSignOut} />
      )}
    </AuthGate>
  )
}

type AuthenticatedAppProps = {
  profile: AuthenticatedProfile
  onSignOut: () => Promise<void>
}

function AuthenticatedApp({ profile, onSignOut }: AuthenticatedAppProps) {
  const [activePage, setActivePage] = useState<PageName>('Overview')
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [priority, setPriority] = useState('Normal')
  const [editingId, setEditingId] = useState<number | null>(null)

  const currentPage = pageDetails[activePage]

  const sortedAnnouncements = [...announcements].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned)
  )

  const openAnnouncements = () => setActivePage('Announcements')

  const publishAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!title.trim() || !message.trim()) return

    if (editingId !== null) {
      setAnnouncements(previous =>
        previous.map(item =>
          item.id === editingId
            ? {
                ...item,
                title: title.trim(),
                message: message.trim(),
                priority,
              }
            : item
        )
      )
    } else {
      setAnnouncements(previous => [
        {
          id: Date.now(),
          title: title.trim(),
          message: message.trim(),
          priority,
          date: new Date().toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
          pinned: false,
        },
        ...previous,
      ])
    }

    cancelEditing()
  }

  const cancelEditing = () => {
    setEditingId(null)
    setTitle('')
    setMessage('')
    setPriority('Normal')
  }

  const editAnnouncement = (item: Announcement) => {
    setTitle(item.title)
    setMessage(item.message)
    setPriority(item.priority)
    setEditingId(item.id)
    setActivePage('Announcements')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteAnnouncement = (id: number) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return

    setAnnouncements(previous => previous.filter(item => item.id !== id))

    if (editingId === id) cancelEditing()
  }

  const togglePin = (id: number) => {
    setAnnouncements(previous =>
      previous.map(item =>
        item.id === id ? { ...item, pinned: !item.pinned } : item
      )
    )
  }

  const profileName = profile.full_name.trim() || 'PCM User'
  const profileRole = {
    super_admin: 'Super Admin',
    teacher: 'Teacher',
    student: 'Student',
  }[profile.role]

  return (
    <AppShell
      activePage={activePage}
      onNavigate={setActivePage}
      profileName={profileName}
      profileRole={profileRole}
      onSignOut={onSignOut}
    >
          {activePage === 'Overview' ? (
            <>
              <OverviewPage
                announcements={announcements}
                sortedAnnouncements={sortedAnnouncements}
                onOpenAnnouncements={openAnnouncements}
              />
              {profile.role === 'super_admin' && <StudentApprovalQueue />}
            </>
          ) : activePage === 'Announcements' && profile.role === 'super_admin' ? (
            <>
              <WelcomeBanner
                eyebrow="SUPER ADMINISTRATION"
                title="Announcements."
                description="Share important updates with your BBA 2083 community."
              />

              <SectionHeading
                eyebrow="ANNOUNCEMENT MANAGEMENT"
                title={editingId !== null ? 'Edit announcement' : 'Create an announcement'}
                trailing={<span className="live-label"><i /> Super Admin</span>}
              />

              <div className="content-card" style={{ padding: '25px' }}>
                <form onSubmit={publishAnnouncement}>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: 700,
                      marginBottom: '9px',
                      fontSize: '14px',
                    }}>
                      Announcement title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={event => setTitle(event.target.value)}
                      placeholder="Enter announcement title"
                      required
                      maxLength={120}
                      style={{
                        width: '100%',
                        padding: '14px',
                        border: '1px solid #ddd5c8',
                        borderRadius: '9px',
                        outlineColor: '#c49a52',
                        background: '#fff',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: 700,
                      marginBottom: '9px',
                      fontSize: '14px',
                    }}>
                      Announcement details
                    </label>
                    <textarea
                      value={message}
                      onChange={event => setMessage(event.target.value)}
                      placeholder="Write your announcement here..."
                      required
                      rows={6}
                      maxLength={5000}
                      style={{
                        width: '100%',
                        padding: '14px',
                        border: '1px solid #ddd5c8',
                        borderRadius: '9px',
                        outlineColor: '#c49a52',
                        resize: 'vertical',
                        background: '#fff',
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '24px', maxWidth: '320px' }}>
                    <label style={{
                      display: 'block',
                      fontWeight: 700,
                      marginBottom: '9px',
                      fontSize: '14px',
                    }}>
                      Announcement priority
                    </label>
                    <select
                      value={priority}
                      onChange={event => setPriority(event.target.value)}
                      style={{
                        width: '100%',
                        padding: '13px',
                        border: '1px solid #ddd5c8',
                        borderRadius: '9px',
                        background: '#fff',
                      }}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Important">Important</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="submit"
                      className="gold-button"
                      style={{ border: 'none' }}
                    >
                      {editingId !== null ? 'Save changes ✓' : 'Publish announcement →'}
                    </button>

                    {editingId !== null && (
                      <button
                        type="button"
                        onClick={cancelEditing}
                        style={{
                          padding: '12px 20px',
                          borderRadius: '9px',
                          border: '1px solid #ddd5c8',
                          background: '#fff',
                          cursor: 'pointer',
                          fontWeight: 600,
                        }}
                      >
                        Cancel editing
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <SectionHeading
                eyebrow="PUBLISHED UPDATES"
                title={`All announcements (${announcements.length})`}
                trailing={
                  <span className="live-label">
                    📌 {announcements.filter(item => item.pinned).length} pinned
                  </span>
                }
                style={{ marginTop: '35px' }}
              />

              {announcements.length === 0 ? (
                <div className="content-card">
                  <EmptyState
                    icon="▤"
                    title="No announcements published yet"
                    description="Your published announcements will appear here."
                  />
                </div>
              ) : (
                <div>
                  {sortedAnnouncements.map(item =>
                    <AnnouncementCard
                      key={item.id}
                      item={item}
                      showActions
                      onTogglePin={togglePin}
                      onEdit={editAnnouncement}
                      onDelete={deleteAnnouncement}
                    />
                  )}
                </div>
              )}
            </>
          ) : activePage === 'Classrooms' ? (
            <ClassroomsPage />
          ) : (

            <section>
              <WelcomeBanner
                eyebrow={currentPage?.subtitle ?? 'BBA · BATCH 2083'}
                title={activePage}
                description={
                  currentPage?.description ??
                  'Your academic community, connected in one place.'
                }
              />

              <SectionHeading
                eyebrow="BBA · BATCH 2083"
                title={activePage}
                trailing={<span className="live-label"><i /> Coming soon</span>}
              />

              <div className="content-card">
                <EmptyState
                  icon={navigation.find(item => item.name === activePage)?.icon}
                  title={`${activePage} workspace`}
                  description="This section has its own place in PCM 2083. We will build its features step by step."
                />
              </div>
            </section>
          )}
    </AppShell>
  )
}

export default App
