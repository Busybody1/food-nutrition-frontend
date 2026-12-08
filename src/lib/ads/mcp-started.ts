const SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]{8,200}$/

export function mcpStartedConversion(search: string): { eventId: string } | null {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  if (params.get('trial') !== '1') return null
  const sessionId = (params.get('session_id') || '').trim()
  if (!SESSION_ID_PATTERN.test(sessionId)) return null
  return { eventId: `mcp-trial-${sessionId}` }
}
