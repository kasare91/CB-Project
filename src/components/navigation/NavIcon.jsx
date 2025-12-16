const ICON_SHAPES = {
  dashboard: (
    <>
      <path d="M5 4h6v8H5z" />
      <path d="M13 4h6v5h-6z" />
      <path d="M13 11h6v5h-6z" />
      <path d="M5 13h6v3H5z" />
    </>
  ),
  transactions: (
    <>
      <path d="M6 5h13v3H6z" />
      <path d="m5 7-3 3 3 3" />
      <path d="M18 13H5v3h13" />
      <path d="m19 11 3 3-3 3" />
    </>
  ),
  parties: (
    <>
      <circle cx="9" cy="7" r="3" />
      <circle cx="17" cy="7" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6h0" />
      <path d="M15 14c3.3 0 6 2.7 6 6" />
    </>
  ),
  work: (
    <>
      <path d="M5 5h14v14H5z" />
      <path d="M5 10h14" />
      <path d="M10 10V5" />
    </>
  ),
  inventory: (
    <>
      <path d="M4 6h16v12H4z" />
      <path d="M8 6V4h8v2" />
      <path d="M10 11h4" />
      <path d="M10 15h4" />
    </>
  ),
  reports: (
    <>
      <path d="M5 19V9" />
      <path d="M11 19V5" />
      <path d="M17 19V12" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9A1.65 1.65 0 0 0 10 4.1V4a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
}

const NavIcon = ({ id, className = '' }) => {
  const paths = ICON_SHAPES[id] ?? ICON_SHAPES.dashboard
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths}
    </svg>
  )
}

export default NavIcon
