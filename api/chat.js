// Vercel serverless function: /api/chat
// Keeps your Ollama API key server-side and avoids all browser CORS issues,
// since the dashboard only ever calls its own domain.
//
// Setup:
//   1. In your Vercel project, add this file at:  api/chat.js
//   2. In Vercel -> Project -> Settings -> Environment Variables, add:
//        OLLAMA_API_KEY = your key from https://ollama.com/settings/keys
//        OLLAMA_UPSTREAM = https://ollama.com/v1/chat/completions   (optional, this is the default)
//   3. Redeploy.
//   4. In the dashboard's Settings tab, set "Ollama base URL" to:  /api/chat
//      (just that relative path -- not a full ollama.com URL) and leave the
//      API key field blank, since this function supplies it for you.

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. POST only.' });
    return;
  }

  const upstreamUrl = process.env.OLLAMA_UPSTREAM || 'https://ollama.com/v1/chat/completions';
  const apiKey = process.env.OLLAMA_API_KEY || '';

  try {
    const upstreamRes = await fetch(upstreamUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: 'Bearer ' + apiKey } : {})
      },
      body: JSON.stringify(req.body)
    });

    const data = await upstreamRes.json();
    res.status(upstreamRes.status).json(data);
  } catch (err) {
    res.status(502).json({ error: 'Could not reach Ollama upstream: ' + err.message });
  }
}