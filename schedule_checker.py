import requests
from config import SPORTSDB_API_KEY, SCHEDULE_LOOKAHEAD_DAYS
from datetime import datetime, timedelta

BASE_URL = "https://www.thesportsdb.com/api/v1/json"

def get_upcoming_games(league_id, days_ahead=SCHEDULE_LOOKAHEAD_DAYS, days_ago=30):
    endpoint = f"{BASE_URL}/{SPORTSDB_API_KEY}/eventsnextleague.php"
    response = requests.get(endpoint, params={"id": league_id})

    if response.status_code != 200:
        print(f"Error fetching schedule for league {league_id}: {response.status_code}")
        return []

    events = response.json().get("events", [])
    valid_games = []

    for event in events:
        home = event.get("strHomeTeam", "")
        away = event.get("strAwayTeam", "")
        date = event.get("dateEvent")

        if date:
            event_date = datetime.strptime(date, "%Y-%m-%d")
            today = datetime.utcnow()
            if today - timedelta(days=days_ago) <= event_date <= today + timedelta(days=days_ahead):
                valid_games.append(f"{home} vs {away}")

    return valid_games

def validate_detected_games(detected_games, all_league_ids=None):
    scheduled_games = set()

    if all_league_ids:
        for league_id in all_league_ids:
            upcoming = get_upcoming_games(league_id)
            scheduled_games.update(upcoming)
    else:
        scheduled_games.update(detected_games)

    return [game for game in detected_games if game in scheduled_games]
