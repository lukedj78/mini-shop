import { expect, type Page } from '@playwright/test'

type Tool = { name: string; execute: (input: unknown, options: object) => Promise<unknown> }
type Entry = { component: string; label?: string; ref: string }
type ActResult = { ok: boolean; error?: { message: string } }

/** Stands in for a browser with WebMCP, which no browser here has yet: it keeps the tools the page offers. */
export async function browserAgent(page: Page) {
  await page.addInitScript(() => {
    const tools = new Map<string, Tool>()
    Object.assign(window, { tools })
    Object.defineProperty(document, 'modelContext', {
      value: {
        async registerTool(tool: Tool, { signal }: { signal?: AbortSignal } = {}) {
          tools.set(tool.name, tool)
          signal?.addEventListener('abort', () => tools.get(tool.name) === tool && tools.delete(tool.name))
        },
      },
    })
  })
  const names = () => page.evaluate(() => [...(window as unknown as { tools: Map<string, Tool> }).tools.keys()].sort())
  const call = <Result>(name: string, input: unknown = {}) =>
    page.evaluate(([tool, value]) => (window as unknown as { tools: Map<string, Tool> }).tools.get(tool as string)?.execute(value, {}), [name, input]) as Promise<Result>
  return {
    names,
    call,
    ready: (tool = 'act') => expect.poll(names).toContain(tool),
    act: (...steps: { ref: string; action: string; args?: unknown[] }[]) => call<ActResult>('act', { steps }),
    snapshot: () => call<Entry[]>('snapshot'),
  }
}

/** What the page asks the person before a step that needs their word. */
export const question = (page: Page) => page.getByRole('alertdialog', { name: 'Un agente chiede il permesso' })
