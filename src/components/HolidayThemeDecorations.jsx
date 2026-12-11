const snowflakes = [
  [5, 4, 0.7], [13, 8, 1.2], [21, 3, 0.8], [29, 11, 1.5], [37, 6, 0.9],
  [45, 13, 1.1], [53, 4, 0.7], [61, 9, 1.4], [69, 2, 0.9], [77, 12, 1.2],
  [85, 5, 0.8], [93, 10, 1.5], [17, 18, 0.8], [33, 22, 1.1], [57, 19, 0.7],
  [73, 24, 1.3], [89, 17, 0.9],
]

export function HolidayThemeDecorations() {
  return (
    <div className="holiday-snow" aria-hidden="true">
      {snowflakes.map(([left, delay, duration], index) => (
        <span
          key={`${left}-${delay}`}
          style={{
            '--snow-left': `${left}%`,
            '--snow-delay': `${delay * -1}s`,
            '--snow-duration': `${duration * 10}s`,
            '--snow-size': `${7 + (index % 4) * 3}px`,
          }}
        />
      ))}
      <div className="holiday-lights">
        {Array.from({ length: 12 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>
    </div>
  )
}
