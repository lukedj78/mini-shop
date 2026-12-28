'use client'

import { useEffect } from 'react'
import { registerPageTools } from './page-tools'

/**
 * Offers what the page says to the browser's agent, as one tool that takes nothing and changes nothing. The bridge
 * already lists the controls: this is for the facts around them, such as prices.
 */
export function ReadTool({ name, description, data }: { name: string; description: string; data: unknown }) {
  useEffect(() => registerPageTools([{ name, description, inputSchema: { type: 'object', properties: {} }, readOnly: true, run: () => data }]), [name, description, data])
  return null
}
