import requests
from config import YOUTUBE_API_KEY

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"

YOUTUBE_SPORTS_QUERIES = [
    "NBA highlights", "NFL Week", "MLB home runs", "F1 race", "UFC fight night",
    "Boxing match", "Champions League", "tennis finals", "NHL playoffs",
    "Cricket T20", "Esports finals", "WWE", "College basketball", "Olympic trials"
]

def fetch_youtube_stats(query=None, max_results=5):
    videos = []

    for sport_query in YOUTUBE_SPORTS_QUERIES:
        params = {
            "part": "snippet",
            "q": sport_query,
            "type": "video",
            "maxResults": max_results,
            "order": "date",
            "key": YOUTUBE_API_KEY,
        }

        try:
            response = requests.get(YOUTUBE_SEARCH_URL, params=params)
            response.raise_for_status()
            results = response.json().get("items", [])

            for item in results:
                title = item["snippet"]["title"]
                videos.append(title)
        except Exception as e:
            print(f"Error fetching YouTube results for '{sport_query}': {e}")

    print(f"✅ Pulled {len(videos)} YouTube video titles.")
    return videos
