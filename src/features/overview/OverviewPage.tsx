import EmptyState from '../../components/ui/EmptyState'
import SectionHeading from '../../components/ui/SectionHeading'
import StatCard from '../../components/ui/StatCard'
import WelcomeBanner from '../../components/ui/WelcomeBanner'
import AnnouncementCard from '../announcements/AnnouncementCard'
import type { Announcement } from '../announcements/types'

type OverviewPageProps = {
  announcements: Announcement[]
  sortedAnnouncements: Announcement[]
  onOpenAnnouncements: () => void
}

function OverviewPage({
  announcements,
  sortedAnnouncements,
  onOpenAnnouncements,
}: OverviewPageProps) {
  return (
    <>
      <WelcomeBanner
        eyebrow="PRANITA ACADEMY OF MANAGEMENT"
        title="Welcome to PCM 2083."
        description="Your academic community, connected in one place."
        action={
          <button
            className="gold-button"
            onClick={onOpenAnnouncements}
          >
            Explore announcements <span>→</span>
          </button>
        }
      />

      <SectionHeading
        eyebrow="YOUR COMMUNITY"
        title="Platform Overview"
        trailing={<span className="live-label"><i /> Platform preview</span>}
      />

      <section className="stats-grid">
        <StatCard
          icon="♙"
          tone="gold"
          label="Total Students"
          value="—"
          caption="Student accounts"
        />
        <StatCard
          icon="♧"
          tone="blue"
          label="Teachers"
          value="—"
          caption="Assigned educators"
        />
        <StatCard
          icon="▦"
          tone="green"
          label="Subjects"
          value="5"
          caption="Academic classrooms"
        />
        <StatCard
          icon="▣"
          tone="purple"
          label="Assignments"
          value="—"
          caption="Academic activities"
        />
      </section>

      <section className="content-grid">
        <div className="content-card announcement-card">
          <div className="card-heading">
            <div>
              <span className="eyebrow">STAY INFORMED</span>
              <h3>Latest Announcements</h3>
            </div>
            <button onClick={onOpenAnnouncements}>
              View all →
            </button>
          </div>

          {announcements.length === 0 ? (
            <EmptyState
              icon="▤"
              title="Welcome to your new academic home"
              description="Important college announcements will appear here."
            />
          ) : (
            <div style={{ padding: '15px' }}>
              {sortedAnnouncements.slice(0, 2).map(item =>
                <AnnouncementCard key={item.id} item={item} />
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
          <EmptyState
            icon="◷"
            title="Your calendar starts here"
            description="Academic dates and events will appear here."
          />
        </div>
      </section>
    </>
  )
}

export default OverviewPage
