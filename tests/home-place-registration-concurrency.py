"""Isolated PostgreSQL CI only. Uses the existing disposable CI PG service."""
import concurrent.futures
import os
import subprocess

OWNER = "11111111-1111-4111-8111-111111111111"
assert os.environ.get("PGHOST") in ("localhost", "127.0.0.1")
assert os.environ.get("PGDATABASE") == "home_registration_test"
assert os.environ.get("PGPASSWORD") == "local-test-only"

def run(sql):
    return subprocess.run(["psql","-X","-qAt","-v","ON_ERROR_STOP=1","-c",sql],
                          check=True,capture_output=True,text=True).stdout.strip()

def register(n,purpose="DISPLAY_ONLY"):
    # Each call is a new connection and transaction, not a mock queue.
    return run(f"BEGIN; SET ROLE authenticated; SET request.jwt.claim.sub='{OWNER}'; "
               f"SELECT id::text||','||created::text||','||enabled::text||','||notifications_enabled::text "
               f"FROM public.register_shared_watch_target('同時{n}',40,139,NULL,NULL,'MAP','{purpose}'); COMMIT;")

with concurrent.futures.ThreadPoolExecutor(max_workers=16) as pool:
    rows = [r.split(",") for r in pool.map(register,range(16))]
assert len({r[0] for r in rows}) == 1, rows
assert sum(r[1]=="true" for r in rows) == 1, rows
assert all(r[2:]==["false","false"] for r in rows), rows
# The candidate common RPC will also preserve flags if the old explicit
# watch registration is routed to it later. Live legacy direct insert is
# not migrated or claimed safe under cross-path racing yet.
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    reuse = [r.split(",") for r in pool.map(lambda n:register(n,"START_WATCH"),range(8))]
assert all(r==[rows[0][0],"false","false","false"] for r in reuse), reuse
assert run(f"SELECT count(*) FROM public.watch_targets WHERE owner_id='{OWNER}' AND latitude=40 AND longitude=139 AND NOT enabled AND NOT notifications_enabled;")=="1"
print("PASS: 16 concurrent DISPLAY_ONLY calls, one insert, 8 explicit legacy duplicate retries unchanged")
