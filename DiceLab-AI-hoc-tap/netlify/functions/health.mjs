export const handler = async () => ({
  statusCode: 200,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  body: JSON.stringify({ ok: true, model: process.env.OPENAI_MODEL || "gpt-6.3-astra", keyConfigured: Boolean(process.env.OPENAI_API_KEY) })
});
