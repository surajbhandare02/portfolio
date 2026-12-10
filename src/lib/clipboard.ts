export async function copyText(value: string) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); return true }
  } catch { /* Some embedded browsers expose the API but deny clipboard writes. */ }
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
  const field = document.createElement('textarea')
  field.value = value
  field.readOnly = true
  field.className = 'clipboard-proxy'
  document.body.appendChild(field)
  field.select()
  try { return typeof document.execCommand === 'function' && document.execCommand('copy') }
  catch { return false }
  finally { field.remove(); previous?.focus({ preventScroll: true }) }
}

