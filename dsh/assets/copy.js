document.querySelectorAll('[data-copied-label]').forEach(button => {
  const text = button.parentElement.querySelector('[data-copy-text]')
  const failure = button.closest('main').dataset.copyFailed
  const label = button.textContent
  let reset
  button.hidden = false
  button.addEventListener('click', async () => {
    clearTimeout(reset)
    try {
      await navigator.clipboard.writeText(text.textContent)
      button.textContent = button.dataset.copiedLabel
    } catch {
      const details = text.closest('details')
      if (details) details.open = true
      button.textContent = failure
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(text)
      selection.removeAllRanges()
      selection.addRange(range)
    }
    reset = setTimeout(() => { button.textContent = label }, 3000)
  })
})
