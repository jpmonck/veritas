// Minimal, safe-ish markdown renderer for bold/italics/inline code/links/lists/headings
// Escapes HTML first, then applies a limited set of replacements

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderMarkdown(md: string): string {
  let html = escapeHtml(md)

  // Headings (###, ##, #) at line start
  html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>')
  html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>')
  html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>')

  // Bold: **text**
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

  // Italic: *text* or _text_
  html = html.replace(/(^|[^*])\*(?!\s)(.+?)(?!\s)\*(?!\*)/g, '$1<em>$2</em>')
  html = html.replace(/(^|[^_])_(?!\s)(.+?)(?!\s)_(?!_)/g, '$1<em>$2</em>')

  // Inline code: `code`
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>')

  // Links: [text](url)
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')

  // Unordered lists: lines starting with - or *
  // Convert blocks of list items into <ul><li>...</li></ul>
  html = html.replace(/^(?:\s*[-*]\s.+\n?)+/gm, (block) => {
    const items = block.trim().split(/\n/).map(line => line.replace(/^\s*[-*]\s+/, ''))
    return `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>`
  })

  // Paragraphs: convert double newlines to paragraph breaks
  html = html.replace(/\n{2,}/g, '</p><p>')
  html = `<p>${html}</p>`

  return html
}


