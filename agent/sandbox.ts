import { defineSandbox } from 'eve/sandbox'
import { defineSandboxProvider } from 'eve/sandbox/provider'

// The assistant has no shell and no files, so it needs no container. Without this file eve prepares one at every build
// anyway, downloading its image, and a registry that refuses the download stops the build.
const refuse = async (): Promise<never> => {
  throw new Error('This assistant has no sandbox. A tool that needs one has to choose a real provider in agent/sandbox.ts.')
}

const NoSandbox = defineSandboxProvider({
  name: 'none',
  environment: () => ({ prepare: async () => ({}), start: refuse, resume: refuse, onSessionEnd: async () => {} }),
})

export const environment = NoSandbox.environment()
export default defineSandbox(() => environment.open())
