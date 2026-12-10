/** Stand-in for the Deno-only `npm:web-push` import, so tests can load the `notify` Edge Function's helpers. */
export default {
  setVapidDetails: () => undefined,
  sendNotification: async () => ({ statusCode: 201 }),
}
