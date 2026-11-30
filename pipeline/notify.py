"""Optional Telegram digest of the top games (sent under the product name, config.BRAND_NAME). Runs only when TELEGRAM_TOKEN and TELEGRAM_CHAT_ID are set.

    python -m pipeline.notify --site https://enochkimm.github.io/HypeRadar/
"""

from __future__ import annotations

import argparse
import html
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from .build import OUT
from .config import BRAND_NAME, LEAGUE_BY_KEY
from .http import SESSION


def digest(payload: dict, site: str | None, hours: int = 48, top: int = 5) -> str:
    now = datetime.now(timezone.utc)
    cutoff = (now + timedelta(hours=hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    nowiso = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    games = [g for g in payload["games"] if nowiso <= g["start"] <= cutoff and g["status"]["state"] == "pre"][:top]
    tz = ZoneInfo(os.environ.get("HYPE_TZ", "America/New_York"))
    lines = [f"<b>{BRAND_NAME}: the next {hours} hours</b>", ""]
    for i, g in enumerate(games, 1):
        t = datetime.fromisoformat(g["start"].replace("Z", "+00:00")).astimezone(tz)
        tv = f" · {g['broadcasts'][0]}" if g.get("broadcasts") else ""
        lines.append(f"{i}. <b>{html.escape(g['away']['name'])} at {html.escape(g['home']['name'])}</b> "
                     f"({LEAGUE_BY_KEY[g['league']].name}) {g['hype']:.0f}")
        lines.append(f"    {t:%a %-I:%M %p %Z}{tv}")
        if g.get("reasons"):
            lines.append(f"    <i>{html.escape(g['reasons'][0]['text'])}</i>")
    if not games:
        lines.append("Nothing on the radar in this window.")
    if site:
        lines += ["", f'<a href="{site}">Open {BRAND_NAME}</a>']
    return "\n".join(lines)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site")
    ap.add_argument("--hours", type=int, default=48)
    args = ap.parse_args()
    token, chat = os.environ.get("TELEGRAM_TOKEN"), os.environ.get("TELEGRAM_CHAT_ID")
    payload = json.loads(OUT.read_text())
    text = digest(payload, args.site, args.hours)
    if not token or not chat:
        print("TELEGRAM_TOKEN / TELEGRAM_CHAT_ID not set; printing instead:\n")
        print(text)
        return
    r = SESSION.post(f"https://api.telegram.org/bot{token}/sendMessage",
                     json={"chat_id": chat, "text": text, "parse_mode": "HTML", "disable_web_page_preview": True},
                     timeout=20)
    if not r.ok:
        print(f"Telegram error {r.status_code}: {r.text}", file=sys.stderr)
        sys.exit(1)
    print("Sent Telegram digest.")


if __name__ == "__main__":
    main()
