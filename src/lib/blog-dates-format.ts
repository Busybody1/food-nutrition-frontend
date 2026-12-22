export function formatPostDate(value?: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatUpdatedDate(published?: string | null, updated?: string | null): string | null {
  const updatedLabel = formatPostDate(updated)
  if (!updatedLabel || !published) return null
  if (new Date(updated as string) <= new Date(published)) return null
  return updatedLabel === formatPostDate(published) ? null : updatedLabel
}
