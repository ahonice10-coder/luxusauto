export function PageHeader({ kicker, title, description, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-12 sm:gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl min-w-0">
        {kicker ? <p className="section-kicker">{kicker}</p> : null}
        <h1 className={`page-title ${kicker ? 'mt-2 sm:mt-3' : ''}`}>{title}</h1>
        {description ? <h2 className="page-description mt-3 max-w-xl sm:mt-4">{description}</h2> : null}
      </div>
      {action ? <div className="w-full shrink-0 md:w-auto">{action}</div> : null}
    </div>
  )
}

export function SectionHeader({
  kicker,
  title,
  subtitle,
  action,
  center = false,
  className = '',
}) {
  return (
    <div
      className={`${className} ${center ? 'mx-auto mb-8 max-w-2xl text-center sm:mb-12 md:mb-16' : 'mb-8 flex flex-col gap-4 sm:mb-12 sm:gap-6 md:mb-16 md:flex-row md:items-end md:justify-between'}`}
    >
      <div className={center ? '' : 'max-w-2xl min-w-0'}>
        {kicker ? <p className="section-kicker mb-2">{kicker}</p> : null}
        <h1 className="section-title">{title}</h1>
        {subtitle ? <h2 className="section-subtitle mt-3 sm:mt-4">{subtitle}</h2> : null}
      </div>
      {action && !center ? <div className="w-full shrink-0 md:w-auto">{action}</div> : null}
    </div>
  )
}
