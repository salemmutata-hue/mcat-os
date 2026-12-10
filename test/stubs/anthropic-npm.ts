/** Stand-in for the Deno-only `npm:@anthropic-ai/sdk` import, so tests can load the `ai` Edge Function's helpers. */
class APIError extends Error {
  status?: number
  headers?: Headers
}
export default class Anthropic {
  static APIError = APIError
  beta = { messages: { create: async () => ({}) } }
}
