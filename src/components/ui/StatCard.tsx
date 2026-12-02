import type { ReactNode } from 'react'

type StatCardProps = {
  icon: ReactNode
  tone: 'gold' | 'blue' | 'green' | 'purple'
  label: string
  value: string
  caption: string
}

function StatCard({ icon, tone, label, value, caption }: StatCardProps) {
  return (
    <div className="stat-card">
      <span className={`stat-icon ${tone}`}>{icon}</span>
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <small>{caption}</small>
    </div>
  )
}

export default StatCard
