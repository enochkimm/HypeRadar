import praw
from config import REDDIT

SPORTS_SUBREDDITS = [
    "nba", "nfl", "mlb", "soccer", "ufc", "boxing", "tennis", "hockey",
    "MMA", "formula1", "sports", "cricket", "esports"
]

def fetch_reddit(query=None, post_limit=25):
    reddit = praw.Reddit(
        client_id=REDDIT['client_id'],
        client_secret=REDDIT['client_secret'],
        user_agent=REDDIT['user_agent']
    )

    posts = []

    for sub in SPORTS_SUBREDDITS:
        try:
            subreddit = reddit.subreddit(sub)
            for post in subreddit.hot(limit=post_limit):
                if not post.stickied:
                    posts.append((post.title, post.score, post.num_comments))
            for post in subreddit.new(limit=post_limit):
                if not post.stickied:
                    posts.append((post.title, post.score, post.num_comments))
            for post in subreddit.top(limit=post_limit):
                if not post.stickied:
                    posts.append((post.title, post.score, post.num_comments))
        except Exception as e:
            print(f"Error fetching from r/{sub}: {e}")

    print(f"✅ Pulled {len(posts)} Reddit posts from {len(SPORTS_SUBREDDITS)} subreddits.")
    return posts
