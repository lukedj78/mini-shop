import { none } from 'eve/channels/auth'
import { mcpChannel } from 'eve/channels/mcp'

// For agents outside the shop, such as Claude Code. Anyone can call it, so it publishes the public catalogue and
// nothing else: no conversation with the assistant (`agent: false`) and no tool that reads orders.
export default mcpChannel({
  auth: none(),
  agent: false,
  tools: { include: ['find_projects'] },
  instructions: 'Mini Shop is a demo shop that sells project files for 3D printers. Use find_projects to search its catalogue. Paths are relative to the address of the shop. Buying is up to the person, on the site.',
})
