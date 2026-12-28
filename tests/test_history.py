"""The history of the achieved goals behind the monthly song."""

from datetime import date, timedelta

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.daily_goals.const import DOMAIN, HISTORY_DAYS
from custom_components.daily_goals.history import GoalHistory

from .test_tracker import ACHIEVED, local, set_state, setup  # noqa: F401


async def month(hass, hass_ws_client, **extra) -> dict:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/month", "entity_id": ACHIEVED, **extra})
    return await client.receive_json()


async def test_days_are_recorded_at_midnight(hass, setup, freezer) -> None:  # noqa: F811
    entry, _ = setup
    await set_state(hass, "sensor.phone_steps", "8000")
    result = entry.runtime_data.month()
    assert (result["month"], result["days"], result["today"], result["up_to"]) == ("2026-03", 31, 10, 10)
    assert result["goals"] == ["steps", "sys", "dia", "hrv"]
    assert result["slots"] == [0, 1, 2, 3]
    assert result["rows"][9] == [True, False, False, False]  # today, live
    assert result["rows"][8] is None  # before the integration: no data

    freezer.move_to(local(11, 0))
    async_fire_time_changed(hass, local(11, 0))
    await hass.async_block_till_done()
    result = entry.runtime_data.month()
    assert result["rows"][9] == [True, False, False, False]
    assert result["rows"][10] == [False] * 4
    assert result["rows"][11] is None


async def test_missed_midnights_leave_a_gap(hass, setup, freezer) -> None:  # noqa: F811
    entry, _ = setup
    await set_state(hass, "sensor.phone_steps", "8000")
    assert await hass.config_entries.async_unload(entry.entry_id)
    freezer.move_to(local(13, 9))
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    rows = entry.runtime_data.month()["rows"]
    assert rows[9] == [True, False, False, False]
    assert rows[10] is None and rows[11] is None
    assert rows[12] is not None


async def test_other_months_and_errors(hass, setup, hass_ws_client) -> None:  # noqa: F811
    current = (await month(hass, hass_ws_client))["result"]
    assert (current["month"], current["up_to"]) == ("2026-03", 10)
    result = (await month(hass, hass_ws_client, month="2026-02"))["result"]
    assert (result["days"], result["today"], result["up_to"]) == (28, 0, 28)
    assert result["rows"] == [None] * 28
    assert result["first_month"] == result["current_month"] == "2026-03"
    assert (await month(hass, hass_ws_client, month="2026-04"))["result"]["up_to"] == 0
    assert (await month(hass, hass_ws_client, month="2026-13"))["error"]["code"] == "invalid_format"
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/month", "entity_id": "sensor.phone_steps"})
    assert (await client.receive_json())["error"]["code"] == "not_found"


async def test_read_permission(hass, setup, hass_ws_client, hass_admin_user) -> None:  # noqa: F811
    hass_admin_user.groups = []
    assert (await month(hass, hass_ws_client))["error"]["code"] == "unauthorized"


async def test_slots_are_stable(hass: HomeAssistant, hass_storage) -> None:
    history = GoalHistory(hass, "x")
    await history.async_load(["a", "b", "c"])
    await history.async_save()
    again = GoalHistory(hass, "x")
    await again.async_load(["a", "c", "d", "e"])  # b removed, d and e added
    assert again.slots == {"a": 0, "c": 2, "d": 1, "e": 3}


async def test_goal_added_later_and_pruning(hass: HomeAssistant) -> None:
    history = GoalHistory(hass, "x")
    await history.async_load(["a"])
    history.record(date(2026, 3, 1), ["a"], {"a"})
    await history.async_load(["a", "b"])
    history.days = {"2026-03-01": {"a": True}, "2026-03-02": {"a": False, "b": True}}
    rows = history.month(2026, 3, date(2026, 3, 3), ["a", "b"], set())["rows"]
    assert rows[:4] == [[True, None], [False, True], [False, False], None]
    history.record(date(2026, 3, 1) + timedelta(days=HISTORY_DAYS + 1), ["a"], set())
    assert "2026-03-01" not in history.days and "2026-03-02" in history.days


async def test_remove_entry_deletes_the_files(hass, setup, hass_storage) -> None:  # noqa: F811
    entry, _ = setup
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert not [key for key in hass_storage if key.startswith(DOMAIN)]
