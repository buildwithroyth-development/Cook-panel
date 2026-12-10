const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  bag: 'M6 7h12l1 14H5L6 7zM9 10V6a3 3 0 016 0v4',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4V7zM3 7l9 4 9-4M12 11v10',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  stock: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  tag: 'M3 3h8l10 10-8 8L3 11V3zM7.5 7.5h.01',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7.5M18 15a7 7 0 014 6',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.7l6.2-.9L12 3z',
  page: 'M6 3h9l4 4v14H6V3zM9 12h7M9 16h7',
  chart: 'M4 4v16h16M7 15l4-5 3 3 5-6',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  menu: 'M4 6h16M4 12h16M4 18h16',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
}

export default function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  )
}
