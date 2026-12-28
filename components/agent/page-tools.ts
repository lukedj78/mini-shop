type Field = {
  type: 'string' | 'integer' | 'number' | 'boolean' | 'array'
  description: string
  enum?: readonly string[]
  minimum?: number
  maximum?: number
  /** Of a string: "date" is a day as 2027-06-12, "time" an hour as 09:30. */
  format?: 'date' | 'time'
  /** Of an array: what each of its values is. */
  items?: { type: 'string'; enum?: readonly string[] }
}

type InputSchema = { type: 'object'; properties: Record<string, Field>; required?: string[]; additionalProperties?: false }

type PageTool = {
  /** A verb first, in snake_case: "find_cars". One of a kind on the page. */
  name: string
  /** What it does and when to use it, in English: a model reads it. */
  description: string
  inputSchema: InputSchema
  /** It only reads: nothing on the page changes. */
  readOnly?: boolean
  /** Gets an input that fits the schema. What went wrong comes back as `{ error }`, so the agent can try again. */
  run: (input: Record<string, unknown>, options: { signal?: AbortSignal }) => unknown
}

type ModelContext = {
  registerTool?: (
    tool: Omit<PageTool, 'run' | 'readOnly'> & { annotations: { readOnlyHint: boolean }; execute: (input: unknown, options?: { signal?: AbortSignal }) => Promise<unknown> },
    options: { signal: AbortSignal },
  ) => Promise<unknown> | undefined
}

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
const isHour = (value: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)

function problemWith(name: string, field: Field, value: unknown): string | null {
  const oneOf = (values: readonly string[]) => `"${name}" must be one of: ${values.join(', ')}.`
  if (field.type === 'array') {
    if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) return `"${name}" must be a list of strings.`
    const values = field.items?.enum
    return values && value.some((entry) => !values.includes(entry)) ? `Each of ${oneOf(values)}` : null
  }
  if (field.type === 'boolean') return typeof value === 'boolean' ? null : `"${name}" must be true or false.`
  if (field.type === 'string') {
    if (typeof value !== 'string') return `"${name}" must be a string.`
    if (field.enum && !field.enum.includes(value)) return oneOf(field.enum)
    if (field.format === 'date' && !isDay(value)) return `"${name}" must be a day written as 2027-06-12.`
    if (field.format === 'time' && !isHour(value)) return `"${name}" must be an hour written as 09:30.`
    return null
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || (field.type === 'integer' && !Number.isInteger(value))) return `"${name}" must be ${field.type === 'integer' ? 'a whole number' : 'a number'}.`
  if (field.minimum !== undefined && value < field.minimum) return `"${name}" must be at least ${field.minimum}.`
  if (field.maximum !== undefined && value > field.maximum) return `"${name}" must be at most ${field.maximum}.`
  return null
}

/** What is wrong with an input, for the agent that sent it; null when it fits. A browser doesn't check it by itself. */
function inputProblem(schema: InputSchema, input: unknown): string | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return 'The input must be an object.'
  const missing = schema.required?.find((name) => (input as Record<string, unknown>)[name] === undefined)
  if (missing) return `"${missing}" is missing.`
  for (const [name, value] of Object.entries(input)) {
    const field = Object.hasOwn(schema.properties, name) ? schema.properties[name] : undefined
    if (!field) return `There is no "${name}" here. The fields are: ${Object.keys(schema.properties).join(', ') || 'none'}.`
    const problem = value === undefined ? null : problemWith(name, field, value)
    if (problem) return problem
  }
  return null
}

/** Offers the tools to the browser's agent until the cleanup it returns runs. */
function registerPageTools(tools: PageTool[]) {
  const context = typeof document === 'undefined' ? undefined : (document as Document & { modelContext?: ModelContext }).modelContext
  const shown = new AbortController()
  if (context?.registerTool) {
    for (const { run, readOnly = false, ...tool } of tools) {
      try {
        const registered = context.registerTool(
          {
            ...tool,
            inputSchema: { additionalProperties: false, ...tool.inputSchema },
            annotations: { readOnlyHint: readOnly },
            execute: async (input, options) => {
              const problem = inputProblem(tool.inputSchema, input ?? {})
              if (problem) return { error: problem }
              try {
                return await run((input ?? {}) as Record<string, unknown>, { signal: options?.signal })
              } catch (error) {
                return { error: error instanceof Error ? error.message : 'It didn’t work.' }
              }
            },
          },
          { signal: shown.signal },
        )
        // A name already on the page keeps the tool that has it.
        void registered?.catch?.(() => {})
      } catch {
        // An older browser throws instead of rejecting.
      }
    }
  }
  return () => shown.abort()
}

export { inputProblem, registerPageTools }
export type { InputSchema, PageTool }
