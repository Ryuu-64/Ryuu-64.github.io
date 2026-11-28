document.querySelectorAll('[data-copy-locale]').forEach(button => {
  if (!navigator.clipboard) return
  button.hidden = false
  button.addEventListener('click', async () => {
    const label = button.textContent
    try {
      await navigator.clipboard.writeText(button.previousElementSibling.textContent)
      button.textContent = button.dataset.copyLocale === 'zh' ? '已复制' : 'Copied'
      setTimeout(() => { button.textContent = label }, 1300)
    } catch {
      const selection = window.getSelection()
      const range = document.createRange()
      range.selectNodeContents(button.previousElementSibling)
      selection.removeAllRanges()
      selection.addRange(range)
    }
  })
})
