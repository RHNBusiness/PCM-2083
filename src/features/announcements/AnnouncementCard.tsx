import type { Announcement } from './types'

type AnnouncementCardProps =
  | {
      item: Announcement
      showActions?: false
    }
  | {
      item: Announcement
      showActions: true
      onTogglePin: (id: number) => void
      onEdit: (item: Announcement) => void
      onDelete: (id: number) => void
    }

const priorityColor = (value: string) => {
  if (value === 'Urgent') return '#b94141'
  if (value === 'Important') return '#a77a2e'
  return '#47765c'
}

function AnnouncementCard(props: AnnouncementCardProps) {
  const { item } = props

  return (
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

      {props.showActions && (
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          flexWrap: 'wrap',
          gap: '9px',
          marginTop: '20px',
        }}>
          <button
            type="button"
            onClick={() => props.onTogglePin(item.id)}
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
            onClick={() => props.onEdit(item)}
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
            onClick={() => props.onDelete(item.id)}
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
}

export default AnnouncementCard
