// Asks the apps-ai function (Supabase), which holds the AI keys. Vercel gives every request a
// short-lived signed token; that token is all it needs, so there is no key to store here.
// APPS_AI_URL is the function's address. When it is not set, AI features stay hidden.
export const isAiEnabled = () => Boolean(process.env.APPS_AI_URL?.trim());

const TIMEOUT_MS = 25 * 1000; // the Vercel function itself is stopped after 30 seconds

// Throws whatever goes wrong; answers are always JSON here.
export const askAI = async (req, { system, content, maxTokens }) => {
  const response = await fetch(process.env.APPS_AI_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${req.headers["x-vercel-oidc-token"]}`,
    },
    body: JSON.stringify({ system, messages: [{ role: "user", content }], json: true, fast: true, maxTokens }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`AI service answered ${response.status}`);

  const { text } = await response.json();
  return JSON.parse(text);
};
