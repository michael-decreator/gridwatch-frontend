function BrandLogo({ light = false }) {
  return (
    <div className="flex items-center gap-3">

      <svg
        width="43"
        height="43"
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="7"
          fill={light ? '#BDDDFC' : '#384959'}
        />

        <path
          d="M6 21 H14 L19 9 L24 31 L29 21 H34"
          stroke={light ? '#384959' : '#88BDF2'}
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

      </svg>

      <div>

        <span
          className={`block font-display text-xl font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-brand-700'
          }`}
        >
          GridWatch-GH
        </span>

        <span
          className={`block text-[9px] font-medium tracking-[0.13em] ${
            light ? 'text-brand-100' : 'text-brand-600'
          }`}
        >
          COMMUNITY POWER MONITOR
        </span>

      </div>

    </div>
  )
}

export default BrandLogo