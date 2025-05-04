# main.py
import warnings
warnings.filterwarnings("ignore", category=FutureWarning)

import asyncio
import streamlit as st
from datetime import datetime, timedelta, UTC
import openai
from config import OPENAI_API_KEY, GPT_MODEL
from reddit_fetcher import fetch_reddit
from mastodon_fetcher import fetch_mastodon
from youtube_fetcher import fetch_youtube_stats
from news_fetcher import fetch_news_headlines
from trends_fetcher import fetch_trend_score
from telegram_alert import send_alert
from nlp_analysis import analyze_sentiment
from game_detector import extract_games_and_players
from schedule_checker import validate_detected_games

client = openai.OpenAI(api_key=OPENAI_API_KEY)

AVAILABLE_SPORTS = [
    "NFL", "NBA", "MLB", "NHL", "Soccer", "Boxing", "MMA", "Tennis", "Formula 1"
]

def scout_future_hype(validated_titles):
    if not validated_titles:
        return set()

    prompt = (
        "You are an AI sports analyst. "
        "From the following list of upcoming sports games, select only the ones scheduled within the next 30 days that you predict will become highly hyped:\n"
    )
    prompt += "\n".join(f"- {title}" for title in validated_titles)
    prompt += "\n\nReturn only the highly hyped games, one per line."

    response = client.chat.completions.create(
        model=GPT_MODEL,
        messages=[
            {"role": "system", "content": "You are a professional sports analyst."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
    )

    predicted_hyped_games = {line.lstrip("- ").strip() for line in response.choices[0].message.content.strip().split("\n") if line.strip()}
    return predicted_hyped_games

def select_star_player(team_a, team_b):
    if not team_a or not team_b:
        return "N/A"

    prompt = (
        f"Between {team_a} and {team_b}, which team is likely to have the bigger star player right now? "
        "Return just the team name, no explanation."
    )

    response = client.chat.completions.create(
        model=GPT_MODEL,
        messages=[
            {"role": "system", "content": "You are an expert sports analyst."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.2,
    )

    answer = response.choices[0].message.content.strip()
    return answer if answer in (team_a, team_b) else "N/A"

def gpt_research_hyped_matches(selected_sport):
    prompt = (
        f"List 10 of the most hyped upcoming {selected_sport} games happening within the next 30 days. "
        "Format your answer like 'Lakers vs Nuggets'. One match per line."
    )

    response = client.chat.completions.create(
        model=GPT_MODEL,
        messages=[
            {"role": "system", "content": "You are a sports hype predictor."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.3,
    )

    researched_games = [line.lstrip("- ").strip() for line in response.choices[0].message.content.strip().split("\n") if line.strip()]
    return researched_games

# streamlit

st.title("🏆 Game Hype Analyzer")

selected_sport = st.selectbox("🎯 Choose a sport to analyze:", AVAILABLE_SPORTS)

if st.button("🚀 Start Analyzing"):
    st.info(f"📥 Collecting {selected_sport} content...")

    all_texts = []

    for post in fetch_reddit(selected_sport, post_limit=30):
        all_texts.append(post[0])
    for content, _ in fetch_mastodon(selected_sport, posts_per_tag=5):
        all_texts.append(content)
    for title in fetch_youtube_stats(selected_sport, max_results=5):
        all_texts.append(title)
    for headline in fetch_news_headlines(selected_sport, per_query_limit=5):
        all_texts.append(headline)

    st.success(f"✅ Collected {len(all_texts)} posts.")
    st.write(f"📆 Analyzing hype between {datetime.now(UTC) - timedelta(days=30):%Y-%m-%d} and {datetime.now(UTC) + timedelta(days=30):%Y-%m-%d}")

    detected_games = extract_games_and_players(all_texts)
    detected_games = [g for g in detected_games if g.get("sport", "Unknown") == selected_sport]
    detected_titles = [g["title"] for g in detected_games]

    if not detected_titles:
        st.warning(f"⚠️ No {selected_sport} games detected after scraping. Relying on GPT only.")

    gpt_hyped_titles = gpt_research_hyped_matches(selected_sport)
    st.info(f"🛰️ GPT suggested {len(gpt_hyped_titles)} additional matches.")

    all_titles_to_validate = list(set(detected_titles + gpt_hyped_titles))

    if not all_titles_to_validate:
        st.error(f"❌ No matches found for {selected_sport}. Exiting.")
        st.stop()

    scheduled_games = validate_detected_games(all_titles_to_validate)
    st.success(f"✅ {len(scheduled_games)} games officially scheduled.")

    if not scheduled_games:
        st.error(f"❌ No officially scheduled {selected_sport} games after validation.")
        st.stop()

    final_games = []
    for title in scheduled_games:
        found = next((g for g in detected_games if g["title"] == title), None)
        if found:
            final_games.append(found)
        else:
            final_games.append({
                "title": title,
                "mentions": 1,
                "players": {},
                "sport": selected_sport
            })

    future_hyped_games = scout_future_hype([g["title"] for g in final_games])

    trend_terms = set()
    for game in final_games:
        for team in game["title"].split(" vs "):
            trend_terms.add(team)

    trend_scores = fetch_trend_score(list(trend_terms)[:10])

    raw_scores = []
    for game in final_games:
        team_a, team_b = game["title"].split(" vs ")
        relevant_texts = [text for text in all_texts if team_a in text or team_b in text]
        sentiment = sum(analyze_sentiment(text) for text in relevant_texts)
        sentiment_avg = sentiment / max(1, len(relevant_texts))

        trend_boost = sum(trend_scores.get(name, 0) for name in [team_a, team_b])

        top_player = select_star_player(team_a.strip(), team_b.strip())
        game["top_player"] = top_player

        base_score = (game.get("mentions", 1) * 10) + (sentiment_avg * 100) + (trend_boost * 0.5)
        if game["title"] in future_hyped_games:
            base_score += 50
        game["raw_score"] = base_score
        raw_scores.append(base_score)

    min_score = min(raw_scores)
    max_score = max(raw_scores)
    score_range = max_score - min_score if max_score != min_score else 1
    for game in final_games:
        norm = ((game["raw_score"] - min_score) / score_range) * 200 - 100
        game["hype_score"] = round(norm, 1)

    top_games = sorted(final_games, key=lambda x: x["hype_score"], reverse=True)[:5]

    st.header("🔥 Top 5 Most Hyped Games:")
    for i, g in enumerate(top_games):
        st.markdown(f"**{i+1}. {g['title']}** ({g.get('sport', 'Unknown')}) — {g['hype_score']} hype\n🌟 {g['top_player']}")

    simple_summary = "\n".join([
        f"{i+1}. {g['title']} — {g['hype_score']} hype" for i, g in enumerate(top_games)
    ])
    asyncio.run(send_alert(f"🔥 Hype Analyzer Top 5:\n\n{simple_summary}"))