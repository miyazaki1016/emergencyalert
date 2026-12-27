import urllib.request, time, os, hashlib, json
out="raw"; os.makedirs(out, exist_ok=True)
log={}
for i in range(1,48):
    code=f"{i:02d}"; path=f"{out}/r2ka{code}.zip"
    if os.path.exists(path) and os.path.getsize(path)>10000:
        print(code,"cached",os.path.getsize(path)); continue
    url=f"https://www.e-stat.go.jp/gis/statmap-search/data?dlserveyId=A002005212020&code={code}&coordSys=1&format=shape&downloadType=5&datum=2011"
    for attempt in range(3):
        try:
            req=urllib.request.Request(url, headers={"User-Agent":"Sakidori town-boundary dataset build (one-time, contact via emergencyalert.news)"})
            with urllib.request.urlopen(req, timeout=120) as r:
                data=r.read()
            if len(data)<10000 or data[:2]!=b'PK':
                raise ValueError(f"bad response {len(data)} {data[:50]}")
            open(path,'wb').write(data)
            print(code,"ok",len(data),hashlib.sha256(data).hexdigest()[:12]); break
        except Exception as e:
            print(code,"attempt",attempt,"fail",e); time.sleep(5)
    else:
        log[code]="FAILED"
    time.sleep(1.5)
print("failures:",log)
