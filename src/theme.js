const theme = {
  colors: {
    ink: '#292635',
    muted: '#858190',
    paper: '#fffdfb',
    blush: '#f5dce7',
    pink: '#d887a8',
    lilac: '#e8e1f6',
    purple: '#8b79ae',
    line: '#eeeaf0',
    green: '#6f9c82',
  },
  fonts: {
    body: "'DM Sans', sans-serif",
    display: "'DM Serif Display', Georgia, serif",
  },
}

export const formatDuration = (minutes) => {
  if (!minutes) return 'No cooking'
  if (minutes < 60) return `${minutes} min`

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`
}

export default theme
