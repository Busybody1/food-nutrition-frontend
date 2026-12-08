import type { Metadata } from 'next'
import { McpStarted } from './mcp-started'

export const metadata: Metadata = {
  title: 'Calorie MCP trial started',
  robots: { index: false, follow: false },
}

export default function McpStartedPage() {
  return <McpStarted />
}
