import requests
import random
from config import NEWS_API_KEY

SPORT_NEWS_QUERIES = [
    "NBA", "NFL", "MLB", "NHL", "Soccer", "F1", "UFC", "Boxing", "Cricket",
    "Esports", "Tennis", "Olympics", "WWE", "College basketball"
]

NEWS_QUERY_LIMIT = 10 

def fetch_news_headlines(base_query="sports", per_query_limit=5):
    url = "https://newsapi.org/v2/everything"
    headlines = []

    random.shuffle(SPORT_NEWS_QUERIES)

    for query in SPORT_NEWS_QUERIES[:NEWS_QUERY_LIMIT]:
        params = {
            "q": query,
            "language": "en",
            "pageSize": per_query_limit,
            "sortBy": "relevancy",
            "apiKey": NEWS_API_KEY,
        }

        try:
            response = requests.get(url, params=params)
            response.raise_for_status()
            articles = response.json().get("articles", [])
            for article in articles:
                title = article.get("title")
                if title:
                    headlines.append(title)
        except Exception as e:
            print(f"Error fetching news for '{query}': {e}")

    print(f"✅ Pulled {len(headlines)} news headlines.")
    return headlines
