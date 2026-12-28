"""Every language, wherever it is written: integration, card and notifications.

Languages are discovered, never listed: a new one is checked as soon as it is added.
English is the reference.
"""

import json
from pathlib import Path
import re
import subprocess
import unicodedata

import pytest

from custom_components.daily_goals.goals import format_number
from custom_components.daily_goals.messages import MESSAGES, NUMBER_FORMATS, language_code

from .test_consistency import CARD, ROOT

FILES = {path.stem: path for path in (ROOT / "translations").glob("*.json")}
NUMBERS = [0, 7.25, -0.5, 999, 1000, 7500, 9999.6, 12345, -12345.67, 1234567.891]


def run_card(tmp_path: Path, script: str):
    """Load the real card in Node.js, with stand-ins for the browser, and return the result of a script."""
    module = tmp_path / "card.mjs"
    browser = """
        globalThis.window = globalThis; globalThis.HTMLElement = class {}; console.info = () => {};
        globalThis.customElements = { get() {}, define() {} };
    """
    module.write_text(
        f"{browser}\n{CARD.read_text(encoding='utf-8')}\nconsole.log(JSON.stringify((() => {{ {script} }})()));",
        encoding="utf-8",
    )
    result = subprocess.run(["node", str(module)], capture_output=True, encoding="utf-8", timeout=30)
    assert result.returncode == 0, result.stderr
    return json.loads(result.stdout)


@pytest.fixture
def strings(tmp_path: Path) -> dict[str, dict[str, str]]:
    return run_card(tmp_path, "return STRINGS;")


def flat(node: dict, prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for key, value in node.items():
        out.update(flat(value, f"{prefix}{key}.") if isinstance(value, dict) else {f"{prefix}{key}": value})
    return out


def report(found: list[str]) -> str:
    """The whole list: pytest would shorten it."""
    return "\n" + "\n".join(found)


def problems(tables: dict[str, dict[str, str]]) -> list[str]:
    """Everything that differs from English, one line each."""
    english, found = tables["en"], []
    for language, table in tables.items():
        found += [f"{language}: missing {key}" for key in english.keys() - table.keys()]
        found += [f"{language}: unknown {key}" for key in table.keys() - english.keys()]
        for key in english.keys() & table.keys():
            if not str(table[key]).strip():
                found.append(f"{language}: empty {key}")
            wanted, got = (sorted(re.findall(r"\{\w+\}", text)) for text in (english[key], table[key]))
            if wanted != got:
                found.append(f"{language}: {key} has placeholders {got}, expected {wanted}")
    return sorted(found)


def test_every_language_is_complete_everywhere(strings) -> None:
    """A language is in the three places, or in none."""
    places = {
        "translations/*.json": set(FILES),
        "STRINGS (card)": set(strings),
        "MESSAGES": set(MESSAGES),
        "NUMBER_FORMATS": set(NUMBER_FORMATS),
    }
    languages = set.union(*places.values())
    missing = [f"{language}: not in {place}" for place, has in places.items() for language in sorted(languages - has)]
    assert not missing, report(missing)


def test_integration_texts() -> None:
    found = problems({code: flat(json.loads(path.read_text(encoding="utf-8"))) for code, path in FILES.items()})
    assert not found, report(found)


def test_card_texts(strings) -> None:
    found = problems(strings)
    assert not found, report(found)


def test_notification_texts() -> None:
    found = problems(MESSAGES)
    assert not found, report(found)


def test_card_uses_every_string_and_only_those(tmp_path: Path, strings) -> None:
    built = run_card(
        tmp_path,
        """
        const editor = new DailyGoalsCardEditor(), names = [];
        const walk = (list) => list.forEach((s) => (s.schema ? walk(s.schema) : names.push("e_" + s.name)));
        editor._config = { layout: "rings" };
        walk(editor._schema());
        return [...names, "e_layout_roll", "e_layout_rings", ...ROLL_SOUNDS.map((s) => "snd_" + s)];
        """,
    )
    code = re.sub(r"const STRINGS = \{.*?\n\};", "", CARD.read_text(encoding="utf-8"), flags=re.S)
    keys = set(strings["en"])
    literals = {word for word in re.findall(r'"(\w+)"', code) if word in keys}
    called = set(re.findall(r'(?:_t\(|\bt\([\w.]+, )"(\w+)"[,)]', code))
    assert called - keys == set(), "used but not translated"
    assert set(built) - keys == set(), "used but not translated"
    assert keys - literals - set(built) == set(), "translated but no longer used"


def test_language_choice(tmp_path: Path) -> None:
    """Region first, then the language, then English; the same in the card and in the notifications."""
    codes = ["it", "it-IT", "it_CH", "IT", "en-GB", "xx-YY"]
    assert [language_code(code) for code in codes] == ["it", "it", "it", "it", "en", "en"]
    assert language_code(None) == "en"
    card = run_card(
        tmp_path,
        f"""
        STRINGS["pt-BR"] = {{ stop: "Parar" }}; STRINGS.pt = {{ stop: "Pare" }};
        const say = (language) => t({{ locale: {{ language }} }}, "stop");
        return [{json.dumps(codes)}.map(say), say("pt-BR"), say("pt-PT"), t({{ language: "pt" }}, "waiting")];
        """,
    )
    assert card == [["Ferma"] * 4 + ["Stop"] * 2, "Parar", "Pare", "Waiting for today's value"]


@pytest.mark.parametrize("language", sorted(NUMBER_FORMATS))
@pytest.mark.parametrize("decimals", [0, 1, 2])
def test_numbers_match_the_browser(tmp_path: Path, language: str, decimals: int) -> None:
    browser = run_card(
        tmp_path,
        f"""
        const options = {{ minimumFractionDigits: {decimals}, maximumFractionDigits: {decimals} }};
        return {json.dumps(NUMBERS)}.map((n) => n.toLocaleString("{language}", options));
        """,
    )
    # Halves are left out: Python rounds them to even, the browser away from zero.
    pairs = [
        (format_number(n, decimals, language), text)
        for n, text in zip(NUMBERS, browser, strict=True)
        if (abs(n) * 10**decimals) % 1 != 0.5
    ]
    assert [ours for ours, _ in pairs] == [text for _, text in pairs]


@pytest.mark.parametrize("path", [CARD, ROOT / "messages.py", *FILES.values()], ids=lambda path: path.name)
def test_encoding(path: Path) -> None:
    """UTF-8 without BOM, LF, and no invisible characters: those must be written as \\u escapes."""
    data = path.read_bytes()
    assert not data.startswith(b"\xef\xbb\xbf"), "byte order mark"
    found = [
        f"{number}:{column} U+{ord(char):04X}"
        for number, line in enumerate(data.decode("utf-8").split("\n"), 1)
        for column, char in enumerate(line, 1)
        if char != " " and unicodedata.category(char) in ("Cc", "Cf", "Zl", "Zp", "Zs")
    ]
    assert not found, report(found)
