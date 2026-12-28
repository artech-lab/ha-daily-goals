"""The pure functions behind the song of the card, run with Node.js on the card itself."""

import json
import re
import shutil
import subprocess

import pytest

from .test_consistency import CARD

pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="needs Node.js")


def run(script: str):
    block = re.search(r"BEGIN ROLL =+ \*/(.*?)/\* =+ END ROLL", CARD.read_text(encoding="utf-8"), re.S).group(1)
    result = subprocess.run(
        ["node", "-e", f"{block}\nconsole.log(JSON.stringify((() => {{ {script} }})()));"],
        capture_output=True,
        text=True,
        check=True,
        timeout=30,
    )
    return json.loads(result.stdout)


def test_every_goal_sounds_on_every_achieved_day() -> None:
    """Each part has notes in both halves of the bar, in every style, second voices included."""
    silent = run(
        """
        const out = [];
        for (const style of Object.keys(ROLL_STYLES)) for (let slot = 0; slot < 38; slot++) for (const d of [0, 1]) {
          const song = { days: 2, upTo: 2, today: 0, rows: [[true], [true]], slots: [slot] };
          if (!rollDayEvents(song, style, d).length) out.push([style, slot, d]);
        }
        return out;
        """
    )
    assert silent == []


def test_only_achieved_goals_play() -> None:
    goals = run(
        """
        const song = { days: 3, upTo: 3, today: 0, slots: [0, 1, 2],
                       rows: [[true, false, null], null, [false, false, true]] };
        return [0, 1, 2].map((d) => [...new Set(rollDayEvents(song, "house", d).map((e) => e.goal))]);
        """
    )
    assert goals == [[0], [], [2]]


def test_day_figures() -> None:
    days = run("return [null, [null, null], [true, null], [true, false]].map(rollDayStats);")
    assert [(d["achieved"], d["existing"], d["perfect"]) for d in days] == [
        (0, 0, False),
        (0, 0, False),
        (1, 1, True),
        (1, 2, False),
    ]
