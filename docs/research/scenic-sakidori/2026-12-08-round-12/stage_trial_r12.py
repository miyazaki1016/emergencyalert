"""Freshness and trip-invitation decision table trial (round 12).

The first ten cases are the round-11 cases, unchanged. Round 12 adds
boundary and composite cases. The decision function is identical to
round 11; new cases document its behavior, including precedence
interactions recorded as open questions in freshness_spec.md.
"""
import csv
from dataclasses import dataclass
from pathlib import Path


@dataclass
class Evidence:
    season_ok: bool
    dated_announcement: bool = False
    announcement_current: bool = False
    within_event_period: bool = False
    canceled: bool = False
    uncertain_scope: bool = False
    geometry: str = "confirmed"
    access_and_sightline: str = "confirmed"
    forecast_fresh: bool = False
    forecast_supports_view: bool = False
    access_closed: bool = False


def decide(x):
    if not x.season_ok:
        return "season_unknown", False
    if x.geometry != "confirmed":
        return "geometry_unavailable", False
    if x.dated_announcement and not x.within_event_period:
        return "dated_hold", False
    if x.dated_announcement and not x.announcement_current:
        return "dated_stale", False
    if x.dated_announcement and x.access_and_sightline != "confirmed":
        return "dated_access_unknown", False
    if x.uncertain_scope:
        return ("dated_scope_review" if x.dated_announcement else "seasonal_scope_review"), False
    if x.canceled:
        return "event_canceled", False
    if x.access_closed:
        return "access_closed", False
    if not x.forecast_fresh:
        return "weather_unavailable", False
    if not x.forecast_supports_view:
        return "weather_blocks_view", False
    return ("dated_weather_ready" if x.dated_announcement else "seasonal_weather_ready"), True


DATED = dict(dated_announcement=True, announcement_current=True, within_event_period=True,
             forecast_fresh=True, forecast_supports_view=True)

CASES = [
    # Round-11 cases (unchanged).
    ("season_unknown", Evidence(False), "season_unknown"),
    ("geometry_unavailable", Evidence(True, geometry="unavailable"), "geometry_unavailable"),
    ("dated_hold", Evidence(True, **{**DATED, "within_event_period": False}), "dated_hold"),
    ("dated_scope_review", Evidence(True, uncertain_scope=True, **DATED), "dated_scope_review"),
    ("dated_access_unknown", Evidence(True, access_and_sightline="unknown", **DATED), "dated_access_unknown"),
    ("dated_canceled", Evidence(True, canceled=True, **DATED), "event_canceled"),
    ("dated_access_closed", Evidence(True, access_closed=True, **DATED), "access_closed"),
    ("dated_weather_unavailable", Evidence(True, **{**DATED, "forecast_fresh": False}), "weather_unavailable"),
    ("dated_weather_blocks_view", Evidence(True, **{**DATED, "forecast_supports_view": False}), "weather_blocks_view"),
    ("dated_ready", Evidence(True, **DATED), "dated_weather_ready"),
    # Round-12 boundary and composite cases.
    ("dated_stale_announcement",
     Evidence(True, **{**DATED, "announcement_current": False}), "dated_stale"),
    ("seasonal_ready_is_not_dated",
     Evidence(True, dated_announcement=False, forecast_fresh=True, forecast_supports_view=True), "seasonal_weather_ready"),
    ("canceled_with_access_closed",
     Evidence(True, canceled=True, access_closed=True, **DATED), "event_canceled"),
    ("canceled_with_geometry_unavailable",
     Evidence(True, canceled=True, geometry="unavailable", **DATED), "geometry_unavailable"),
    ("seasonal_scope_review",
     Evidence(True, uncertain_scope=True, forecast_fresh=True, forecast_supports_view=True), "seasonal_scope_review"),
    ("seasonal_weather_blocks_view",
     Evidence(True, forecast_fresh=True, forecast_supports_view=False), "weather_blocks_view"),
]


if __name__ == "__main__":
    rows = []
    for name, evidence, expected in CASES:
        state, invite = decide(evidence)
        rows.append([name, state, str(invite).lower(), expected, str(state == expected).lower()])
        assert state == expected, (name, state, expected)
    out = Path(__file__).with_name("stage_trial_r12.csv")
    with out.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["case", "state", "trip_invitation", "expected_state", "matches_expected"])
        w.writerows(rows)
