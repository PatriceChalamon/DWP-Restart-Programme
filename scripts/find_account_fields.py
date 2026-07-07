#!/usr/bin/env python3
import subprocess, json, ssl, urllib.request, urllib.error

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    raw = r.stdout; start = raw.find("{")
    d = json.loads(raw[start:])["result"]
    return d["instanceUrl"], d["accessToken"]

def get(url, token):
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return json.loads(e.read().decode())

instance, token = get_creds()
desc = get(f"{instance}/services/data/v{API}/sobjects/Account/describe", token)
if "fields" in desc:
    for f in sorted(desc["fields"], key=lambda x: x["name"]):
        name = f["name"].lower()
        if any(kw in name for kw in ["activ", "employ", "status", "work"]):
            pv = [v["value"] for v in f.get("picklistValues", [])]
            print(f"  {f['name']:40s}  type={f['type']:12s}  label={f['label']!r}  values={pv}")
else:
    print("Error:", desc)
