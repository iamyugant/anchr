/** The system share sheet where there is one, the clipboard otherwise. */
export async function share(data: { title: string; text?: string; url?: string }) {
  try {
    if (typeof navigator.share === 'function') {
      await navigator.share(data)
      return 'shared'
    }
    await navigator.clipboard.writeText([data.text, data.url].filter(Boolean).join('\n'))
    return 'copied'
  } catch (error) {
    // Closing the share sheet is not an error.
    return (error as Error).name === 'AbortError' ? 'cancelled' : 'failed'
  }
}
