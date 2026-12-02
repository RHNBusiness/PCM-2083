import type { CSSProperties, ReactNode } from 'react'

type SectionHeadingProps = {
  eyebrow: string
  title: string
  trailing?: ReactNode
  style?: CSSProperties
}

function SectionHeading({ eyebrow, title, trailing, style }: SectionHeadingProps) {
  return (
    <div className="section-heading" style={style}>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {trailing}
    </div>
  )
}

export default SectionHeading
