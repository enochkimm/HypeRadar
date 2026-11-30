"""Shared HTTP session with retries and a descriptive User-Agent (Wikimedia asks for one)."""

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from .config import BRAND_NAME, BRAND_VERSION, REPO_URL

USER_AGENT = f"{BRAND_NAME}/{BRAND_VERSION} ({REPO_URL}; sports hype tracker)"


def make_session() -> requests.Session:
    s = requests.Session()
    retry = Retry(total=3, backoff_factor=0.8, status_forcelist=(429, 500, 502, 503, 504), allowed_methods=("GET",))
    adapter = HTTPAdapter(max_retries=retry, pool_connections=16, pool_maxsize=48)
    s.mount("https://", adapter)
    s.mount("http://", adapter)
    s.headers.update({"User-Agent": USER_AGENT, "Accept-Encoding": "gzip"})
    return s


SESSION = make_session()


def get_json(url, params=None, timeout=20):
    r = SESSION.get(url, params=params, timeout=timeout)
    r.raise_for_status()
    return r.json()


def get_text(url, params=None, timeout=20):
    r = SESSION.get(url, params=params, timeout=timeout)
    r.raise_for_status()
    return r.text
