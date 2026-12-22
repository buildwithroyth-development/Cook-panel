import { useCallback, useState } from 'react'

// Saved on this computer only, for the screens that have no server storage yet.
export function useLocal(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(`cook.${key}`)
      return saved === null ? initial : JSON.parse(saved)
    } catch {
      return initial
    }
  })
  const save = useCallback(
    (next) =>
      setValue((current) => {
        const result = typeof next === 'function' ? next(current) : next
        try {
          localStorage.setItem(`cook.${key}`, JSON.stringify(result))
        } catch {
          /* private window or full storage: the change still shows until the page closes */
        }
        return result
      }),
    [key],
  )
  return [value, save]
}

// Downloads rows as a CSV file. Cells that start with = + - @ are quoted so a spreadsheet will not run them.
export function downloadCsv(name, rows) {
  const text = rows
    .map((row) =>
      row
        .map((cell) => {
          let value = String(cell ?? '')
          if (/^[=+\-@]/.test(value)) value = `'${value}`
          return `"${value.replace(/"/g, '""')}"`
        })
        .join(','),
    )
    .join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([`\uFEFF${text}`], { type: 'text/csv' }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}
