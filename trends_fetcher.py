import json, time, os
from pytrends.request import TrendReq
from datetime import datetime, timedelta

CACHE_FILE = "trend_cache.json"
CACHE_TTL_DAYS = 2

def load_cache():
    if os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, "r") as f:
            return json.load(f)
    return {}

def save_cache(cache):
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f)

def fetch_trend_score(dynamic_terms):
    pytrends = TrendReq(hl="en-US", tz=360)
    trend_data = {}
    cache = load_cache()
    now = datetime.now().timestamp()

    for term in dynamic_terms:
        cached = cache.get(term)
        if cached and now - cached["timestamp"] < CACHE_TTL_DAYS * 86400:
            trend_data[term] = cached["score"]
            print(f"✅ Cached: {term} → {cached['score']}")
            continue

        try:
            pytrends.build_payload([term], timeframe="now 7-d")
            data = pytrends.interest_over_time()
            if not data.empty:
                score = int(data[term].mean())
                trend_data[term] = score
                cache[term] = {"score": score, "timestamp": now}
                print(f"🆕 Fetched: {term} → {score}")
            time.sleep(1.5)
        except Exception as e:
            print(f"429/Fetch Error for '{term}': {e}")
            time.sleep(2)

    save_cache(cache)
    return trend_data
