
import { useState } from 'react'
import type { FormEvent } from 'react'
import { navigation, pageDetails } from './app/navigation'
import type { PageName } from './app/navigation'
import './App.css'

type Announcement = {
  id: number
  title: string
  message: string
  priority: string
  date: string
  pinned: boolean
}

function App() {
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

  const priorityColor = (value: string) => {
    if (value === 'Urgent') return '#b94141'
    if (value === 'Important') return '#a77a2e'
    return '#47765c'
  }

  const announcementCard = (item: Announcement, showActions = false) => (
    <article
      key={item.id}
      style={{
        padding: '22px',
        border: item.pinned ? '1px solid #c49a52' : '1px solid #e9e3d8',
        borderRadius: '14px',
        marginBottom: '16px',
        background: '#fff',
        boxShadow: item.pinned ? '0 4px 15px #c49a5215' : 'none',
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '10px',
        marginBottom: '14px',
      }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{
            background: `${priorityColor(item.priority)}18`,
            color: priorityColor(item.priority),
            padding: '6px 12px',
            borderRadius: '30px',
            fontSize: '11px',
            fontWeight: 700,
          }}>
            {item.priority.toUpperCase()}
          </span>

          {item.pinned && (
            <span style={{
              background: '#c49a5220',
              color: '#9a702f',
              padding: '6px 12px',
              borderRadius: '30px',
              fontSize: '11px',
              fontWeight: 700,
            }}>
              📌 PINNED
            </span>
          )}
        </div>

        <span style={{ fontSize: '12px', color: '#888' }}>
          {item.date}
        </span>
      </div>

      <h3 style={{
        margin: '0 0 10px',
        color: '#202124',
        fontSize: '19px',
      }}>
        {item.title}
      </h3>

      <p style={{
        margin: 0,
        color: '#626262',
        fontSize: '14px',
        lineHeight: 1.8,
        whiteSpace: 'pre-wrap',
      }}>
        {item.message}
      </p>

      {showActions && (
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          flexWrap: 'wrap',
          gap: '9px',
          marginTop: '20px',
        }}>
          <button
            type="button"
            onClick={() => togglePin(item.id)}
            style={{
              padding: '9px 13px',
              borderRadius: '8px',
              border: '1px solid #e4d2ae',
              background: '#fbf6ec',
              color: '#96702f',
              cursor: 'pointer',
            }}
          >
            {item.pinned ? 'Unpin' : '📌 Pin'}
          </button>

          <button
            type="button"
            onClick={() => editAnnouncement(item)}
            style={{
              padding: '9px 13px',
              borderRadius: '8px',
              border: '1px solid #d5dce8',
              background: '#f3f6fb',
              color: '#45628b',
              cursor: 'pointer',
            }}
          >
            ✎ Edit
          </button>

          <button
            type="button"
            onClick={() => deleteAnnouncement(item.id)}
            style={{
              padding: '9px 13px',
              borderRadius: '8px',
              border: '1px solid #e5caca',
              background: '#fff7f7',
              color: '#b94141',
              cursor: 'pointer',
            }}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  )

  return (
    <div className="app-shell">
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
              onClick={() => setActivePage(item.name)}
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
            <div className="avatar">R</div>
            <div>
              <strong>Super Admin</strong>
              <span>Platform Administrator</span>
            </div>
            <span className="dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">PCM 2083 / </span>
            <strong>{activePage}</strong>
          </div>
          <div className="top-actions">
            <button className="notification">♧<i /></button>
            <div className="top-avatar">R</div>
          </div>
        </header>

        <div className="page-content">

          {activePage === 'Overview' ? (
            <>
              <section className="welcome-banner">
                <div className="welcome-text">
                  <span className="eyebrow">PRANITA ACADEMY OF MANAGEMENT</span>
                  <h1>Welcome to PCM 2083.</h1>
                  <p>Your academic community, connected in one place.</p>
                  <button
                    className="gold-button"
                    onClick={() => setActivePage('Announcements')}
                  >
                    Explore announcements <span>→</span>
                  </button>
                </div>

                <div className="banner-emblem">
                  <div className="emblem-ring">
                    <span>✦</span>
                    <strong>PCM</strong>
                    <small>2083</small>
                    <span>✦</span>
                  </div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <span className="eyebrow">YOUR COMMUNITY</span>
                  <h2>Platform Overview</h2>
                </div>
                <span className="live-label"><i /> Platform preview</span>
              </div>

              <section className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon gold">♙</span>
                  <span className="stat-label">Total Students</span>
                  <strong>—</strong>
                  <small>Student accounts</small>
                </div>

                <div className="stat-card">
                  <span className="stat-icon blue">♧</span>
                  <span className="stat-label">Teachers</span>
                  <strong>—</strong>
                  <small>Assigned educators</small>
                </div>

                <div className="stat-card">
                  <span className="stat-icon green">▦</span>
                  <span className="stat-label">Subjects</span>
                  <strong>5</strong>
                  <small>Academic classrooms</small>
                </div>

                <div className="stat-card">
                  <span className="stat-icon purple">▣</span>
                  <span className="stat-label">Assignments</span>
                  <strong>—</strong>
                  <small>Academic activities</small>
                </div>
              </section>

              <section className="content-grid">
                <div className="content-card announcement-card">
                  <div className="card-heading">
                    <div>
                      <span className="eyebrow">STAY INFORMED</span>
                      <h3>Latest Announcements</h3>
                    </div>
                    <button onClick={() => setActivePage('Announcements')}>
                      View all →
                    </button>
                  </div>

                  {announcements.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">▤</div>
                      <strong>Welcome to your new academic home</strong>
                      <p>Important college announcements will appear here.</p>
                    </div>
                  ) : (
                    <div style={{ padding: '15px' }}>
                      {sortedAnnouncements.slice(0, 2).map(item =>
                        announcementCard(item)
                      )}
                    </div>
                  )}
                </div>

                <div className="content-card events-card">
                  <div className="card-heading">
                    <div>
                      <span className="eyebrow">PLAN AHEAD</span>
                      <h3>Upcoming Events</h3>
                    </div>
                    <span className="calendar-icon">▦</span>
                  </div>
                  <div className="empty-state">
                    <div className="empty-icon">◷</div>
                    <strong>Your calendar starts here</strong>
                    <p>Academic dates and events will appear here.</p>
                  </div>
                </div>
              </section>
            </>
          ) : activePage === 'Announcements' ? (
            <>
              <section className="welcome-banner">
                <div className="welcome-text">
                  <span className="eyebrow">SUPER ADMINISTRATION</span>
                  <h1>Announcements.</h1>
                  <p>Share important updates with your BBA 2083 community.</p>
                </div>
                <div className="banner-emblem">
                  <div className="emblem-ring">
                    <span>✦</span>
                    <strong>PCM</strong>
                    <small>2083</small>
                    <span>✦</span>
                  </div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <span className="eyebrow">ANNOUNCEMENT MANAGEMENT</span>
                  <h2>{editingId !== null ? 'Edit announcement' : 'Create an announcement'}</h2>
                </div>
                <span className="live-label"><i /> Super Admin</span>
              </div>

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

              <div className="section-heading" style={{ marginTop: '35px' }}>
                <div>
                  <span className="eyebrow">PUBLISHED UPDATES</span>
                  <h2>All announcements ({announcements.length})</h2>
                </div>
                <span className="live-label">
                  📌 {announcements.filter(item => item.pinned).length} pinned
                </span>
              </div>

              {announcements.length === 0 ? (
                <div className="content-card">
                  <div className="empty-state">
                    <div className="empty-icon">▤</div>
                    <strong>No announcements published yet</strong>
                    <p>Your published announcements will appear here.</p>
                  </div>
                </div>
              ) : (
                <div>
                  {sortedAnnouncements.map(item =>
                    announcementCard(item, true)
                  )}
                </div>
              )}
            </>
          ) : activePage === 'Classrooms' ? (
            <>
              <section className="welcome-banner">
                <div className="welcome-text">
                  <span className="eyebrow">YOUR ACADEMIC SPACE</span>
                  <h1>Classrooms.</h1>
                  <p>Your five subject classrooms, arranged according to your daily college periods.</p>
                </div>
                <div className="banner-emblem">
                  <div className="emblem-ring">
                    <span>✦</span>
                    <strong>PCM</strong>
                    <small>2083</small>
                    <span>✦</span>
                  </div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <span className="eyebrow">BBA · BATCH 2083</span>
                  <h2>Your Daily Classrooms</h2>
                </div>
                <span className="live-label"><i /> 5 Subjects</span>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                gap: '18px',
                marginBottom: '24px',
              }}>
                {[
                  {
                    period: 'PERIOD 01',
                    subject: 'Business English',
                    time: '6:25 – 7:10 AM',
                    icon: '📖',
                  },
                  {
                    period: 'PERIOD 02',
                    subject: 'Business Mathematics',
                    time: '7:10 – 7:55 AM',
                    icon: '📐',
                  },
                  {
                    period: 'PERIOD 03',
                    subject: 'Fundamentals of Business Management',
                    time: '7:55 – 8:40 AM',
                    icon: '💼',
                  },
                  {
                    period: 'PERIOD 04',
                    subject: 'Principal of Microeconomics',
                    time: '8:50 – 9:35 AM',
                    icon: '📊',
                  },
                  {
                    period: 'PERIOD 05',
                    subject: 'Fundamentals of IT',
                    time: '9:35 – 10:15 AM',
                    icon: '💻',
                  },
                ].map(subject => (
                  <article
                    key={subject.period}
                    style={{
                      padding: '23px',
                      border: '1px solid #e9e3d8',
                      borderRadius: '15px',
                      background: '#fff',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px',
                    }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '1px',
                        color: '#a77a2e',
                      }}>
                        {subject.period}
                      </span>
                      <span style={{ fontSize: '26px' }}>{subject.icon}</span>
                    </div>

                    <h3 style={{
                      minHeight: '55px',
                      fontSize: '18px',
                      lineHeight: 1.45,
                      color: '#292929',
                    }}>
                      {subject.subject}
                    </h3>

                    <div style={{
                      marginTop: '15px',
                      padding: '11px',
                      background: '#f8f5ef',
                      borderRadius: '8px',
                      fontSize: '13px',
                      color: '#755d35',
                      fontWeight: 600,
                    }}>
                      ◷ {subject.time}
                    </div>

                    <div style={{
                      marginTop: '17px',
                      paddingTop: '13px',
                      borderTop: '1px solid #eee8df',
                      color: '#888',
                      fontSize: '12px',
                    }}>
                      BBA · BATCH 2083
                    </div>
                  </article>
                ))}
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                padding: '19px 22px',
                borderRadius: '12px',
                background: '#fbf5e9',
                border: '1px solid #ead9b8',
              }}>
                <span style={{ fontSize: '27px' }}>☕</span>
                <div style={{ flex: 1 }}>
                  <strong style={{ color: '#80612f' }}>Morning Break</strong>
                  <p style={{ margin: '5px 0 0', color: '#80612f', fontSize: '13px' }}>
                    8:40 – 8:50 AM · 10 minutes
                  </p>
                </div>
              </div>
            </>
          ) : (

            <section>
              <section className="welcome-banner">
                <div className="welcome-text">
                  <span className="eyebrow">
                    {currentPage?.subtitle ?? 'BBA · BATCH 2083'}
                  </span>
                  <h1>{activePage}</h1>
                  <p>
                    {currentPage?.description ??
                      'Your academic community, connected in one place.'}
                  </p>
                </div>

                <div className="banner-emblem">
                  <div className="emblem-ring">
                    <span>✦</span>
                    <strong>PCM</strong>
                    <small>2083</small>
                    <span>✦</span>
                  </div>
                </div>
              </section>

              <div className="section-heading">
                <div>
                  <span className="eyebrow">BBA · BATCH 2083</span>
                  <h2>{activePage}</h2>
                </div>
                <span className="live-label"><i /> Coming soon</span>
              </div>

              <div className="content-card">
                <div className="empty-state">
                  <div className="empty-icon">
                    {navigation.find(item => item.name === activePage)?.icon}
                  </div>
                  <strong>{activePage} workspace</strong>
                  <p>
                    This section has its own place in PCM 2083.
                    We will build its features step by step.
                  </p>
                </div>
              </div>
            </section>
          )}

          <footer>
            <span>© 2026 PCM 2083 · Pranita Academy of Management</span>
            <span>One Batch. One Community.</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
