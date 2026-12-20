const Svg = ({ size = 22, children, className = '', ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
)

export const IconSearch = (p) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.4-3.4" /></Svg>
export const IconGrid = (p) => <Svg {...p}><path d="m3 11 9-8 9 8" /><path d="M5.5 9.5V20h13V9.5M9.5 20v-6h5v6" /></Svg>
export const IconFilter = (p) => <Svg {...p}><path d="M4 7h8M16 7h4M4 17h4M12 17h8M4 12h12M20 12h0" /><circle cx="14" cy="7" r="2" fill="var(--marfil, white)" /><circle cx="10" cy="17" r="2" fill="var(--marfil, white)" /><circle cx="18" cy="12" r="2" fill="var(--marfil, white)" /></Svg>
export const IconBag = (p) => <Svg {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Svg>
export const IconUser = (p) => <Svg {...p}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c.7-3.4 3.4-5 7-5s6.3 1.6 7 5" /></Svg>
export const IconX = (p) => <Svg {...p}><path d="m6 6 12 12M18 6 6 18" /></Svg>
export const IconPlus = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
export const IconMinus = (p) => <Svg {...p}><path d="M5 12h14" /></Svg>
export const IconArrowUpRight = (p) => <Svg {...p}><path d="M7 17 17 7M8 7h9v9" /></Svg>
export const IconChevron = (p) => <Svg {...p}><path d="m9 6 6 6-6 6" /></Svg>

export const IconRing = (p) => <Svg {...p}><circle cx="12" cy="14" r="5.5" /><path d="m9 6 1.5 3M15 6l-1.5 3" /></Svg>
export const IconEarring = (p) => <Svg {...p}><path d="M8 4a4 4 0 0 1 8 0" /><path d="M12 8v6a4 4 0 0 1-8 0" /><circle cx="18" cy="9" r="2.5" /><path d="M18 11.5V15a4 4 0 0 1-4 4" /></Svg>
export const IconBracelet = (p) => <Svg {...p}><ellipse cx="12" cy="12" rx="8" ry="5" /><path d="M12 7v10M8.5 8.2 15.5 15.8M15.5 8.2 8.5 15.8" /></Svg>
export const IconPendant = (p) => <Svg {...p}><path d="M9 3h6M10 3l2 5 2-5" /><path d="M12 8v3" /><path d="m12 20 4-5a4.6 4.6 0 1 0-8 0l4 5Z" /></Svg>
export const IconSparkle = (p) => <Svg {...p}><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></Svg>
export const IconCosmetic = (p) => <Svg {...p}><rect x="7" y="9" width="10" height="12" rx="2" /><path d="M10 9V6a2 2 0 0 1 4 0v3M9 13h6" /></Svg>
export const IconHair = (p) => <Svg {...p}><path d="M4 13a8 8 0 0 1 16 0" /><path d="M6.5 13a5.5 5.5 0 0 1 11 0" /><path d="M4 13v3.5A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5V13" /><path d="M9.5 7.5c.8-.8 1.7-1.2 2.5-1.2" /></Svg>
