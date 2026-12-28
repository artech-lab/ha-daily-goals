# SPDX-License-Identifier: GPL-3.0-or-later
"""GoalHistory: which goals were achieved on each past day, for the monthly song of the card."""

from __future__ import annotations

from calendar import monthrange
from collections.abc import Iterable, Mapping
from datetime import date, datetime, timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN, HISTORY_DAYS, STORAGE_VERSION


def history_key(entry_id: str) -> str:
    """Key of the history file, apart from the state of the day: it is written once a day, not at every change."""
    return f"{DOMAIN}.{entry_id}.history"


class GoalHistory:
    """The past days (never today) and the sound slot of every goal."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        """Initialise an empty history."""
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, history_key(entry_id))
        # ISO day -> goal ID -> achieved. A goal is missing on the days before it was added.
        self.days: dict[str, dict[str, bool]] = {}
        self.slots: dict[str, int] = {}
        self.backfilled = False

    async def async_load(self, goals: Iterable[str]) -> None:
        """Restore the history and give a slot to the new goals."""
        data = await self._store.async_load() or {}
        self.days = data.get("days", {})
        self.backfilled = bool(data.get("backfilled", False))
        # A goal keeps its slot forever; a removed goal leaves it to the next one added.
        goals = list(goals)
        self.slots = {goal: slot for goal, slot in data.get("slots", {}).items() if goal in goals}
        for goal in goals:
            if goal not in self.slots:
                taken = set(self.slots.values())
                self.slots[goal] = next(n for n in range(len(goals)) if n not in taken)
        if self.slots != data.get("slots"):
            self._save()

    async def async_save(self) -> None:
        """Write the history now."""
        await self._store.async_save(self._data())

    def _save(self) -> None:
        self._store.async_delay_save(self._data, 1)

    def _data(self) -> dict[str, Any]:
        return {"days": self.days, "slots": self.slots, "backfilled": self.backfilled}

    def record(self, day: date, goals: Iterable[str], achieved: set[str]) -> None:
        """Close a day."""
        self.days[day.isoformat()] = {goal: goal in achieved for goal in goals}
        oldest = (day - timedelta(days=HISTORY_DAYS)).isoformat()
        self.days = {key: value for key, value in self.days.items() if key >= oldest}
        self._save()

    def fill(self, days: Mapping[str, Mapping[str, bool]]) -> None:
        """Add reconstructed days, without touching the recorded ones."""
        self.days = {**{key: dict(value) for key, value in days.items()}, **self.days}
        self.backfilled = True
        self._save()

    def month(self, year: int, month: int, today: date, goals: list[str], achieved: set[str]) -> dict[str, Any]:
        """One month as the card plays it: a row per day, null when there is no data."""
        first, days = date(year, month, 1), monthrange(year, month)[1]
        current = (today.year, today.month) == (year, month)
        rows: list[list[bool | None] | None] = []
        for number in range(days):
            day = first + timedelta(days=number)
            known = {goal: goal in achieved for goal in goals} if day == today else self.days.get(day.isoformat())
            row = [known.get(goal) for goal in goals] if known else None
            rows.append(row if row and any(value is not None for value in row) else None)
        return {
            "month": f"{year:04d}-{month:02d}",
            "days": days,
            "today": today.day if current else 0,
            "up_to": today.day if current else days if first < today else 0,
            "first_month": min([*self.days, today.isoformat()])[:7],
            "current_month": today.isoformat()[:7],
            "goals": goals,
            "slots": [self.slots[goal] for goal in goals],
            "rows": rows,
        }


async def async_statistics_days(
    hass: HomeAssistant, sensors: Mapping[str, str], groups: Mapping[str, frozenset[str]], today: date
) -> dict[str, dict[str, bool]]:
    """Rebuild the days before the history existed from the statistics of the progress sensors.

    ``sensors`` maps every goal to its progress sensor. A goal counts as achieved when
    its progress reached 100% that day. It is an estimate: the progress is rounded, and
    linked goals are only known to have reached their targets on the same day.
    """
    from homeassistant.components.recorder import get_instance
    from homeassistant.components.recorder.statistics import statistics_during_period

    start = dt_util.start_of_local_day(today - timedelta(days=HISTORY_DAYS))
    end = dt_util.start_of_local_day(today)
    found = await get_instance(hass).async_add_executor_job(
        statistics_during_period, hass, start, end, set(sensors.values()), "day", None, {"max"}
    )
    days: dict[str, dict[str, bool]] = {}
    for goal, sensor in sensors.items():
        for item in found.get(sensor, []):
            if item.get("max") is None:
                continue
            day = dt_util.as_local(datetime.fromtimestamp(item["start"], dt_util.UTC)).date()
            if day < today:
                days.setdefault(day.isoformat(), {})[goal] = item["max"] >= 100
    # Days without readings have no statistics: the goal existed, but was not achieved.
    first_seen = {
        goal: min(day for day, row in days.items() if goal in row)
        for goal in sensors
        if any(goal in r for r in days.values())
    }
    for day, row in days.items():
        for goal, first in first_seen.items():
            if day >= first:
                row.setdefault(goal, False)
        met = dict(row)
        for goal in row:
            row[goal] = all(met.get(member, False) for member in groups.get(goal, {goal}))
    return days
