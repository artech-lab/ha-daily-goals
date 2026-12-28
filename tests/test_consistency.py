"""Guards that keep the package easy to maintain."""

import json
from pathlib import Path
import re

from custom_components.daily_goals.binary_sensor import ACHIEVED, PERFECT_DAY
from custom_components.daily_goals.const import DailyReset, Direction
from custom_components.daily_goals.sensor import PROGRESS, SENSORS

ROOT = Path(__file__).parents[1] / "custom_components" / "daily_goals"
CARD = ROOT / "frontend" / "daily-goals-card.js"
PLATFORM_KEYS = {
    "sensor": {d.key for d in SENSORS} | {PROGRESS.key},
    "binary_sensor": {PERFECT_DAY.key, ACHIEVED.key},
}


def _json(name: str) -> dict:
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def test_every_entity_has_a_name_and_an_icon() -> None:
    names, icons = _json("translations/en.json")["entity"], _json("icons.json")["entity"]
    for platform, keys in PLATFORM_KEYS.items():
        assert set(names[platform]) == keys, platform
        assert set(icons[platform]) == keys, platform


def test_selectors_are_translated() -> None:
    selectors = _json("translations/en.json")["selector"]
    assert set(selectors["direction"]["options"]) == {d.value for d in Direction}
    assert set(selectors["daily_reset"]["options"]) == {r.value for r in DailyReset}


def test_card_siblings_exist() -> None:
    siblings = re.search(r"const SIBLINGS = \{(.*?)\n\};", CARD.read_text(encoding="utf-8"), re.S).group(1)
    for key in re.findall(r"^  (\w+):", siblings, re.M):
        assert key in PLATFORM_KEYS["sensor"], key


def test_version_lives_only_in_the_manifest() -> None:
    version = _json("manifest.json")["version"]
    assert re.fullmatch(r"\d+\.\d+\.\d+", version)
    for path in [*ROOT.glob("*.py"), CARD]:
        assert version not in path.read_text(encoding="utf-8"), f"hard-coded version in {path.name}"


def _repository_files() -> list[Path]:
    root = ROOT.parents[1]
    skip = {".git", ".venv", ".ruff_cache", ".pytest_cache", "__pycache__", "node_modules"}
    return [p for p in root.rglob("*") if p.is_file() and not skip & set(p.relative_to(root).parts)]


def test_no_personal_data() -> None:
    """The patterns are built from pieces, so that this file does not match itself."""
    patterns = {
        "user folder": r"[A-Za-z]:[\\/]+" + r"Users[\\/]|/ho" + r"me/[a-z]",
        "private address": r"\b(192\." + r"168|10\.\d{1,3}\.\d{1,3})\.\d{1,3}\b",
        "e-mail address": r"[\w.%+-]+@(?!\dx\.png)(?!example\.)[\w-]+\.[a-z]{2,}\b",
        "token": r"\beyJ[\w-]{20,}|\bgh[pousr]_\w{20,}",
    }
    found = []
    for path in _repository_files():
        data = path.read_bytes()
        if path.suffix == ".png":
            position = 8
            while position < len(data):
                kind = data[position + 4 : position + 8]
                if kind in (b"tEXt", b"iTXt", b"zTXt", b"tIME", b"eXIf"):
                    found.append(f"{path.name}: metadata {kind.decode()}")
                position += 12 + int.from_bytes(data[position : position + 4])
            continue
        text = data.decode("utf-8", errors="ignore")
        found += [f"{path.name}: {what}" for what, pattern in patterns.items() if re.search(pattern, text)]
    assert found == []


def test_the_sound_is_only_synthesized() -> None:
    """No recordings, so nothing with someone else's rights: no audio files, and the card loads none."""
    audio = {".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac", ".mid", ".midi", ".sf2", ".webm"}
    assert [p.name for p in _repository_files() if p.suffix.lower() in audio] == []
    card = CARD.read_text(encoding="utf-8")
    assert re.findall(r"decodeAudioData|new Audio\b|<audio|data:audio|\bfetch\(|XMLHttpRequest|base64", card) == []
