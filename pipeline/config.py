"""Static configuration: which leagues to scan and how the hype model is weighted."""

from dataclasses import dataclass


@dataclass(frozen=True)
class League:
    key: str          # short id used in the UI and URLs
    sport: str        # ESPN sport slug
    slug: str         # ESPN league slug
    name: str         # display name
    group: str        # rivalry / scaling family
    kind: str = "team"  # "team" (A vs B) or "event" (fight card)
    params: tuple = ()  # extra ESPN query params
    college: bool = False


# Product name (working name from the v3 redesign; see docs/NAMING.md). Keep in sync with BRAND in
# site/brand.js: tests/test_brand.py fails if they drift. The GitHub repo keeps the name HypeRadar.
BRAND_NAME = "Circled"
BRAND_TAGLINE = "The games worth circling."
BRAND_VERSION = "3.0"
REPO_URL = "https://github.com/enochkimm/HypeRadar"

LEAGUES = [
    League("nfl", "football", "nfl", "NFL", "nfl"),
    League("cfb", "football", "college-football", "College Football", "college", params=(("groups", "80"),), college=True),
    League("nba", "basketball", "nba", "NBA", "nba"),
    League("wnba", "basketball", "wnba", "WNBA", "nba"),
    League("mcbb", "basketball", "mens-college-basketball", "College Hoops", "college", college=True),
    League("nhl", "hockey", "nhl", "NHL", "nhl"),
    League("mlb", "baseball", "mlb", "MLB", "mlb"),
    League("epl", "soccer", "eng.1", "Premier League", "soccer"),
    League("ucl", "soccer", "uefa.champions", "Champions League", "soccer"),
    League("laliga", "soccer", "esp.1", "LaLiga", "soccer"),
    League("seriea", "soccer", "ita.1", "Serie A", "soccer"),
    League("mls", "soccer", "usa.1", "MLS", "soccer"),
    League("ufc", "mma", "ufc", "UFC", "mma", kind="event"),
]

LEAGUE_BY_KEY = {lg.key: lg for lg in LEAGUES}

# How far ahead to look, and how far back to keep games (so live/just-finished games still show).
LOOKAHEAD_DAYS = 14
LOOKBACK_HOURS = 8

# Default weights for the five hype signals. The site lets visitors re-tune these.
WEIGHTS = {
    "stakes": 0.25,
    "quality": 0.20,
    "closeness": 0.20,
    "spotlight": 0.15,
    "buzz": 0.20,
}

# Only fetch Google News for this many top games (keeps us polite and fast).
NEWS_TOP_N = 90

NATIONAL_NETWORKS = {
    "ABC", "CBS", "NBC", "FOX", "ESPN", "ESPN2", "TNT", "TBS", "truTV", "FS1", "NFL Network", "NFLN",
    "Prime Video", "Netflix", "Peacock", "NBA TV", "MLB Network", "NHL Network", "USA Net", "USA",
    "Paramount+", "CBSSN", "Big Ten Network", "BTN", "SEC Network", "SECN", "ACC Network", "ACCN",
    "YouTube", "Apple TV", "Apple TV+", "ESPN+", "TruTV", "Max", "HBO Max",
}

# Big broadcast windows get an extra spotlight bump.
MARQUEE_NETWORKS = {"ABC", "CBS", "NBC", "FOX", "ESPN", "TNT", "Prime Video", "Netflix"}

# Stakes keywords found in ESPN game notes / event names, strongest tier first.
STAKES_TIERS = (
    (0.50, "Title game", ("championship", "super bowl", "world series", "stanley cup final", "nba finals", " final", "bowl")),
    (0.32, "Knockout round", ("semifinal", "quarterfinal", "playoff", "knockout", "round of 16", "wild card",
                              "elimination", "conference finals", "derby", "clasico", "clásico")),
    (0.10, "Cup game", ("cup", "group", "league phase")),
)

# Soccer listings rarely carry US TV this far out, so give the big competitions a baseline spotlight.
LEAGUE_SPOTLIGHT = {"ucl": 0.45, "epl": 0.4, "laliga": 0.32, "seriea": 0.3, "mls": 0.22}

# Classic rivalries. Each side is a set of aliases matched exactly against a team's
# name, short name, location or nickname (accent- and case-insensitive).
RIVALRIES = {
    "nfl": [
        ("Bears", "Packers"), ("Cowboys", "Eagles"), ("Cowboys", "Commanders"), ("Giants", "Eagles"),
        ("Ravens", "Steelers"), ("Chiefs", "Raiders"), ("Bills", "Dolphins"), ("Patriots", "Jets"),
        ("49ers", "Seahawks"), ("49ers", "Cowboys"), ("Chiefs", "Bills"), ("Packers", "Vikings"),
        ("Browns", "Steelers"), ("Bengals", "Steelers"), ("Chiefs", "Broncos"), ("Giants", "Cowboys"),
    ],
    "nba": [
        ("Lakers", "Celtics"), ("Lakers", "Clippers"), ("Knicks", "Celtics"), ("Knicks", "Nets"),
        ("Bulls", "Pistons"), ("Warriors", "Cavaliers"), ("Celtics", "76ers"), ("Lakers", "Warriors"),
        ("Heat", "Knicks"), ("Celtics", "Heat"), ("Liberty", "Aces"), ("Fever", "Sky"),
    ],
    "nhl": [
        ("Bruins", "Canadiens"), ("Maple Leafs", "Canadiens"), ("Rangers", "Islanders"), ("Flyers", "Penguins"),
        ("Oilers", "Flames"), ("Avalanche", "Red Wings"), ("Blackhawks", "Red Wings"), ("Bruins", "Maple Leafs"),
        ("Rangers", "Devils"), ("Capitals", "Penguins"), ("Oilers", "Golden Knights"),
    ],
    "mlb": [
        ("Yankees", "Red Sox"), ("Dodgers", "Giants"), ("Cubs", "Cardinals"), ("Mets", "Phillies"),
        ("Dodgers", "Padres"), ("Cubs", "White Sox"), ("Yankees", "Mets"), ("Dodgers", "Yankees"),
    ],
    "college": [
        ("Ohio State", "Michigan"), ("Alabama", "Auburn"), ("Army", "Navy"), ("USC", "Notre Dame"),
        ("Texas", "Oklahoma"), ("Florida", "Georgia"), ("Clemson", "South Carolina"), ("Oregon", "Oregon State"),
        ("Florida State", "Florida"), ("Duke", "North Carolina"), ("Kentucky", "Louisville"), ("Kansas", "Missouri"),
        ("Texas", "Texas A&M"), ("Ole Miss", "Mississippi State"), ("Michigan", "Michigan State"), ("Iowa", "Iowa State"),
        ("UCLA", "USC"), ("Stanford", "California"), ("Washington", "Washington State"), ("Minnesota", "Wisconsin"),
        ("Indiana", "Purdue"), ("Arizona", "Arizona State"), ("BYU", "Utah"), ("Pittsburgh", "West Virginia"),
        ("Georgia", "Georgia Tech"), ("Kansas", "Kansas State"), ("Oregon", "Washington"), ("LSU", "Alabama"),
        ("Tennessee", "Alabama"), ("Miami", "Florida State"), ("UConn", "Villanova"), ("Kentucky", "Kansas"),
    ],
    "soccer": [
        ("Barcelona", "Real Madrid"), ("Atletico Madrid|Atlético Madrid|Atletico|Atlético", "Real Madrid"),
        ("Arsenal", "Tottenham|Tottenham Hotspur|Spurs"), ("Liverpool", "Everton"), ("Liverpool", "Manchester United|Man United"),
        ("Manchester City|Man City", "Manchester United|Man United"), ("Chelsea", "Tottenham|Tottenham Hotspur|Spurs"),
        ("Arsenal", "Chelsea"), ("Bayern Munich|Bayern", "Borussia Dortmund|Dortmund"), ("Internazionale|Inter Milan|Inter", "AC Milan"),
        ("Internazionale|Inter Milan|Inter", "Juventus"), ("AS Roma|Roma", "Lazio"), ("Paris Saint-Germain|PSG", "Marseille"),
        ("Celtic", "Rangers"), ("LA Galaxy", "LAFC"), ("Seattle Sounders FC|Seattle", "Portland Timbers|Portland"),
        ("Sevilla", "Real Betis|Betis"), ("Athletic Club", "Real Sociedad"), ("Newcastle United|Newcastle", "Sunderland"),
        ("Liverpool", "Manchester City|Man City"), ("Arsenal", "Manchester United|Man United"),
        ("Napoli", "Juventus"), ("AC Milan", "Juventus"),
    ],
    "mma": [],
}
