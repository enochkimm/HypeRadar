from mastodon import Mastodon
from config import MASTODON

SPORT_HASHTAGS = [
    "NBA", "NFL", "MLB", "UFC", "F1", "Soccer", "Tennis", "Boxing",
    "Cricket", "Esports", "NHL", "Olympics", "MMA"
]

def fetch_mastodon(base_query="sports", posts_per_tag=5):
    mastodon = Mastodon(
        access_token=MASTODON["access_token"],
        api_base_url=MASTODON["api_base_url"]
    )

    posts = []

    for tag in SPORT_HASHTAGS:
        try:
            results = mastodon.timeline_hashtag(tag.lower(), limit=posts_per_tag)
            for status in results:
                content = status.get("content", "")
                posts.append((content, tag))
        except Exception as e:
            print(f"Error fetching from #{tag}: {e}")

    print(f"✅ Pulled {len(posts)} Mastodon posts from {len(SPORT_HASHTAGS)} tags.")
    return posts
