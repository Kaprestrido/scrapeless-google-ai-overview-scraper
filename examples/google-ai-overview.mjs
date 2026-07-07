// Scrape Google AI Overview as structured JSON via the Scrapeless LLM Chat Scraper.
//   SCRAPELESS_API_KEY=sk_... node examples/google-ai-overview.mjs   (Node 18+)
const API_KEY = process.env.SCRAPELESS_API_KEY || "your_api_key_here";
const BASE = "https://api.scrapeless.com";
const HEADERS = { "x-api-token": API_KEY, "Content-Type": "application/json" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(prompt, country = "US") {
  const created = await fetch(`${BASE}/api/v2/scraper/request`, {
    method: "POST", headers: HEADERS,
    body: JSON.stringify({ actor: "scraper.overview", input: { prompt, country } }),
  });
  if (!created.ok) throw new Error(`request failed: ${created.status}`);
  const { task_id } = await created.json();
  for (let i = 0; i < 30; i++) {
    await sleep(3000);
    const got = await fetch(`${BASE}/api/v2/scraper/result/${task_id}`, { headers: HEADERS });
    const data = await got.json();
    if (data.status === "success" || data.status === "failed") return data;
  }
  throw new Error("result not ready in time");
}

const result = await ask("What are the top attractions in New York?");
console.log(result.status);
console.log(JSON.stringify(result.task_result, null, 2));
