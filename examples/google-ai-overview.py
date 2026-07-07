"""Scrape Google AI Overview as structured JSON via the Scrapeless LLM Chat Scraper.

    SCRAPELESS_API_KEY=sk_... python examples/google-ai-overview.py
"""
import os, time, requests

API_KEY = os.environ["SCRAPELESS_API_KEY"]
BASE = "https://api.scrapeless.com"
HEADERS = {"x-api-token": API_KEY, "Content-Type": "application/json"}


def ask(prompt: str, country: str = "US") -> dict:
    created = requests.post(
        f"{BASE}/api/v2/scraper/request",
        headers=HEADERS,
        json={"actor": "scraper.overview", "input": {"prompt": prompt, "country": country}},
        timeout=60,
    )
    created.raise_for_status()
    task_id = created.json()["task_id"]
    for _ in range(30):  # poll the async task until it resolves
        time.sleep(3)
        got = requests.get(f"{BASE}/api/v2/scraper/result/{task_id}", headers=HEADERS, timeout=60)
        data = got.json()
        if data.get("status") in ("success", "failed"):
            return data
    raise TimeoutError("result not ready in time")


if __name__ == "__main__":
    result = ask("What are the top attractions in New York?")
    print(result.get("status"))
    print(result.get("task_result"))
