import s from "./advent.module.css"

const COLORS = ["#E8453C", "#F2C14E", "#4FC38A", "#6EC1FF"]

export function Lights() {
  return (
    <div className={s.lights} aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} className={s.bulb} style={{ color: COLORS[i % 4], background: COLORS[i % 4], animationDelay: `${(i % 7) * 0.3}s`, marginTop: i % 2 ? 6 : 0 }} />
      ))}
    </div>
  )
}

export function Snow() {
  return (
    <>
      <div className={s.snow} />
      <div className={s.snow2} />
    </>
  )
}

export function Trees() {
  const xs = [50, 215, 440, 668, 900, 1095, 1300]
  return (
    <svg className={s.trees} viewBox="0 0 1440 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="#16463A">
        {xs.map((x) => (
          <path key={x} d={`M${x} 100 L${x + 18} 64 L${x + 8} 64 L${x + 30} 28 L${x + 52} 64 L${x + 42} 64 L${x + 60} 100Z`} />
        ))}
      </g>
      <g fill="#F2C14E">
        {xs.map((x) => (
          <circle key={x} cx={x + 30} cy={28} r="3.5" />
        ))}
      </g>
      <path d="M0 98 Q 240 78 480 96 T 960 94 T 1440 90 V120 H0Z" fill="#FFF8EC" />
    </svg>
  )
}

export function Star({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#F2C14E" aria-hidden="true">
      <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7-6.3-3.8-6.3 3.8 1.7-7L2 9.2l7.1-.6z" />
    </svg>
  )
}
