# SPDX-License-Identifier: GPL-3.0-or-later
"""WebSocket command of the card: one month of history."""

from __future__ import annotations

from typing import Any

from homeassistant.auth.permissions.const import POLICY_READ
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv, entity_registry as er
import voluptuous as vol

from .const import DOMAIN


@callback
@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/month",
        vol.Required("entity_id"): cv.entity_id,
        vol.Optional("month"): vol.Match(r"^20\d\d-(0[1-9]|1[0-2])$"),
    }
)
def ws_month(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Return the achieved goals of a month (default: the current one) for the "goals achieved" sensor."""
    if not connection.user.permissions.check_entity(msg["entity_id"], POLICY_READ):
        raise Unauthorized(entity_id=msg["entity_id"])
    registered = er.async_get(hass).async_get(msg["entity_id"])
    entry = hass.config_entries.async_get_entry(registered.config_entry_id or "") if registered else None
    if entry is None or entry.domain != DOMAIN or entry.state is not ConfigEntryState.LOADED:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Not a loaded Daily Goals entity")
        return
    connection.send_result(msg["id"], entry.runtime_data.month(msg.get("month")))
