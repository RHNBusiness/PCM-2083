import WelcomeBanner from '../../components/ui/WelcomeBanner'
import SectionHeading from '../../components/ui/SectionHeading'

function ClassroomsPage() {
  return (
    <>
      <WelcomeBanner
        eyebrow="YOUR ACADEMIC SPACE"
        title="Classrooms."
        description="Your five subject classrooms, arranged according to your daily college periods."
      />

      <SectionHeading
        eyebrow="BBA · BATCH 2083"
        title="Your Daily Classrooms"
        trailing={<span className="live-label"><i /> 5 Subjects</span>}
      />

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
  )
}

export default ClassroomsPage
