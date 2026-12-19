// Vercel serverless function: /api/tags
// Companion to api/chat.js -- lets the dashboard's "Fetch live list from
// server" button pull your actual available models through the same proxy,
// instead of calling ollama.com directly from the browser (which CORS blocks).
//
// Uses the same OLLAMA_API_KEY environment variable as api/chat.js.

export default async function handler(req, res) {
  const apiKey = process.env.OLLAMA_API_KEY || '';

  try {
    const upstreamRes = await fetch('https://ollama.com/api/tags', {
      headers: apiKey ? { Authorization: 'Bearer ' + apiKey } : {}
    });
    const data = await upstreamRes.json();
    res.status(upstreamRes.status).json(data);
  } catch (err) {
    res.status(502).json({ error: 'Could not reach Ollama upstream: ' + err.message });
  }
}