"""The days before 2.0.0, rebuilt from the recorder statistics."""

from homeassistant.components.recorder.models import StatisticMeanType
from homeassistant.components.recorder.statistics import async_import_statistics
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.components.recorder.common import async_wait_recording_done

from .test_tracker import GOALS, local, make_entry


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(recorder_mock, enable_custom_integrations):
    """The recorder must start before anything else uses Home Assistant."""
    yield


async def test_backfill_from_statistics(hass, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Rome")
    freezer.move_to(local(10, 9))
    entry = make_entry(GOALS)
    entry.add_to_hass(hass)

    def statistics(entity_id: str, values: dict[int, float]) -> None:
        async_import_statistics(
            hass,
            {
                "has_sum": False,
                "mean_type": StatisticMeanType.ARITHMETIC,
                "name": None,
                "source": "recorder",
                "statistic_id": entity_id,
                "unit_class": None,
                "unit_of_measurement": "%",
            },
            [
                {"start": dt_util.as_utc(local(day, hour)), "mean": top, "min": 0, "max": top if hour == 23 else 10}
                for day, top in values.items()
                for hour in (0, 12, 23)
            ],
        )

    statistics("sensor.daily_goals_steps_progress", {5: 100, 6: 80, 8: 100, 10: 100})
    statistics("sensor.daily_goals_systolic_progress", {6: 100, 8: 100})
    statistics("sensor.daily_goals_diastolic_progress", {6: 90, 8: 100})
    await async_wait_recording_done(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    rows = entry.runtime_data.month()["rows"]
    assert rows[3] is None
    assert rows[4] == [True, None, None, None]
    assert rows[5] == [False, False, False, None]  # linked: diastolic missed, so both missed
    assert rows[6] is None
    assert rows[7] == [True, True, True, None]
    assert rows[9] == [False] * 4  # today is live, never rebuilt
    assert entry.runtime_data.history.backfilled
