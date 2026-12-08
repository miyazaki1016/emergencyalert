"""Time windows on the previous round's 20 m grid. No access inference."""

from datetime import datetime, timedelta
import json
import sys

from annual_scan import HERE, a
sys.path.insert(0, str(HERE.parent / "2026-12-08-round-04"))
from round4_corridors import shift
from scenic_round3_calc import calculate

CENTER = datetime.fromisoformat("2027-10-14T06:06:00+09:00")
ANCHOR = (39.1848, 139.5467)
TARGET = (39.099444, 140.048889, 2236)


def measure():
    hits = {}
    for north in range(-300, 301, 20):
        for east in range(-300, 301, 20):
            lat, lon = shift(*ANCHOR, north, east)
            matching = []
            for second in range(-300, 301, 5):
                when = CENTER + timedelta(seconds=second)
                row = calculate("tobishima", (lat, lon, 4), TARGET, when, a.Body.Sun)
                if row[-1] <= row[-3]:
                    matching.append(second)
            if matching:
                assert len(matching) == (matching[-1] - matching[0]) // 5 + 1
                hits[north,east] = matching
    first = min(t[0] for t in hits.values())
    last = max(t[-1] for t in hits.values())
    spans = [t[-1]-t[0] for t in hits.values()]
    iso = lambda second: (CENTER + timedelta(seconds=second)).isoformat()
    return {"evaluated_cells":961,"matching_cells":len(hits),
            "matching_at_0606":sum(0 in t for t in hits.values()),
            "individual_window_seconds": [min(spans),max(spans)],
            "grid_envelope": [iso(first),iso(last)],
            "anchor_model_window": [iso(hits[0,0][0]),iso(hits[0,0][-1])],
            "interval_touches_test_boundary":first==-300 or last==300,
            "signed_altitude_model_m":4,"public_access":"unknown","obstruction":"unknown"}


if __name__ == "__main__":
    print(json.dumps(measure(),indent=2))
