const PATHS = {
  check: 'M5 12l5 5 9-10',
  warn: 'M12 4l9 16H3L12 4zM12 10v4M12 17h.01',
}

// The design's pop-up message. It lives outside React so it can sit above an open drawer.
export function toast(message, bad = false) {
  const box = document.getElementById('toasts')
  if (box.matches(':popover-open')) box.hidePopover()
  box.showPopover()
  const item = document.createElement('div')
  item.className = bad ? 'toast bad' : 'toast'
  item.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[bad ? 'warn' : 'check']}"/></svg>`
  item.append(message)
  box.append(item)
  while (box.children.length > 2) box.firstChild.remove()
  setTimeout(() => {
    item.classList.add('out')
    setTimeout(() => item.remove(), 220)
  }, 2600)
}

export const fail = (message) => toast(message, true)
