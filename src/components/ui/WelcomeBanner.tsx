import type { ReactNode } from 'react'

type WelcomeBannerProps = {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

function WelcomeBanner({ eyebrow, title, description, action }: WelcomeBannerProps) {
  return (
    <section className="welcome-banner">
      <div className="welcome-text">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        {action}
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
  )
}

export default WelcomeBanner
