"""Research-only decision table, independent from notifications and production."""
from dataclasses import dataclass
from pathlib import Path
import sys

from daisen import write


@dataclass(frozen=True)
class Evidence:
    season_ok: bool = False
    dated_announcement: bool = False
    announcement_current: bool = False
    within_event_period: bool = False
    canceled: bool = False
    uncertain_scope: bool = False
    geometry: bool = False
    access_and_sightline: bool = False
    forecast_fresh: bool = False
    forecast_supports_view: bool = False
    access_closed: bool = False


def evaluate(e):
    if e.access_closed:
        return "hidden_access_closed","hidden_access_closed",False
    official="seasonal" if e.season_ok else "research"
    forecast="geometry" if e.geometry else "research"
    if e.canceled:
        official="dated_canceled"
    elif e.dated_announcement:
        if e.announcement_current and e.within_event_period and not e.uncertain_scope:
            official="dated_current"
        elif not e.within_event_period:
            official="dated_outside_validity"
        else:
            official="dated_hold"
    if e.geometry and e.access_and_sightline:
        forecast="access_and_sightline_confirmed"
        if e.forecast_fresh:
            forecast="weather_ready" if e.forecast_supports_view else "weather_unsuitable"
    # A matching dated event's withdrawal suppresses the trip invitation for
    # that event window even when the phenomenon still exists geometrically.
    invite=forecast=="weather_ready" and not e.canceled
    return official,forecast,invite


CASES=[
 ("season_only",Evidence(season_ok=True),("seasonal","research",False)),
 ("announced",Evidence(dated_announcement=True,announcement_current=True,within_event_period=True),("dated_current","research",False)),
 ("expired",Evidence(dated_announcement=True,announcement_current=True),("dated_outside_validity","research",False)),
 ("conflicting_time",Evidence(dated_announcement=True,announcement_current=True,within_event_period=True,uncertain_scope=True),("dated_hold","research",False)),
 ("model_only",Evidence(geometry=True),("research","geometry",False)),
 ("weather_stale",Evidence(geometry=True,access_and_sightline=True,forecast_supports_view=True),("research","access_and_sightline_confirmed",False)),
 ("cloud",Evidence(geometry=True,access_and_sightline=True,forecast_fresh=True),("research","weather_unsuitable",False)),
 ("weather_ready",Evidence(geometry=True,access_and_sightline=True,forecast_fresh=True,forecast_supports_view=True),("research","weather_ready",True)),
 ("canceled",Evidence(canceled=True,geometry=True,access_and_sightline=True,forecast_fresh=True,forecast_supports_view=True),("dated_canceled","weather_ready",False)),
 ("closed",Evidence(season_ok=True,geometry=True,access_closed=True),("hidden_access_closed","hidden_access_closed",False)),
]


if __name__=="__main__":
    rows=[]
    for name,inputs,expected in CASES:
        result=evaluate(inputs)
        assert result==expected,(name,result,expected)
        rows.append([name,*result])
    write(Path(sys.argv[1]),["case","official","independent","trip_invitation"],rows)
