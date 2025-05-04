import re
from collections import defaultdict
from player_loader import load_player_map

PLAYER_MAP = load_player_map()

BLOCKED_TERMS = [
    "livestream", "stream", "watch", "reaction", "rumor", "fantasy", "dream match", "from", "replay", "highlights"
]

def extract_games_and_players(all_texts):
    game_mentions = defaultdict(int)
    game_players = defaultdict(lambda: defaultdict(int))

    patterns = [
        r"\b([A-Z][a-z]+(?: [A-Z][a-z]+)?) vs\.? ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b",
        r"\b([A-Z][a-z]+(?: [A-Z][a-z]+)?) @ ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b",
        r"\b([A-Z][a-z]+(?: [A-Z][a-z]+)?) (?:faces|takes on|battles|meets|defends against|plays) ([A-Z][a-z]+(?: [A-Z][a-z]+)?)\b"
    ]

    for text in all_texts:
        if any(term in text.lower() for term in BLOCKED_TERMS):
            continue

        for pattern in patterns:
            matches = re.findall(pattern, text)
            for team1, team2 in matches:
                if len(team1) <= 2 or len(team2) <= 2:
                    continue  

                game_title = f"{team1} vs {team2}"
                game_mentions[game_title] += 1

                for player in PLAYER_MAP:
                    if player.lower() in text.lower():
                        game_players[game_title][player] += 1

    ranked_games = sorted(game_mentions.items(), key=lambda x: x[1], reverse=True)

    results = []
    for title, count in ranked_games:
        players = game_players[title]
        top_player = max(players.items(), key=lambda x: x[1])[0] if players else "N/A"

        if top_player != "N/A":
            sport = PLAYER_MAP.get(top_player, "Unknown")
        else:
            title_lower = title.lower()
            if any(t in title_lower for t in ["lakers", "warriors", "celtics", "nba"]):
                sport = "NBA"
            elif any(t in title_lower for t in ["yankees", "dodgers", "mlb", "reds"]):
                sport = "MLB"
            elif any(t in title_lower for t in ["barcelona", "arsenal", "psg", "soccer", "real madrid"]):
                sport = "Soccer"
            elif any(t in title_lower for t in ["ufc", "mma", "jon jones", "adesanya", "poirier"]):
                sport = "UFC"
            elif any(t in title_lower for t in ["tennis", "djokovic", "alcaraz", "wimbledon"]):
                sport = "Tennis"
            elif any(t in title_lower for t in ["cricket", "india", "pakistan", "sultans"]):
                sport = "Cricket"
            else:
                sport = "Unknown"

        results.append({
            "title": title,
            "mentions": count,
            "sport": sport,
            "top_player": top_player
        })

    return results
