#!/usr/bin/env python3
import subprocess, json, ssl, urllib.request, urllib.error

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    raw = r.stdout; start = raw.find("{")
    d = json.loads(raw[start:])["result"]
    return d["instanceUrl"], d["accessToken"]

def get(url, token):
    req = urllib.request.Request(url, headers={
        "Authorization": f"Bearer {token}",
        "Accept": "application/json",
    })
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            return r.status, r.read().decode()[:500]
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode()[:300]

instance, token = get_creds()
print("Instance:", instance)
print("Token starts with:", token[:10])

# Check available API versions
print("\n--- Available versions ---")
s, b = get(f"{instance}/services/data", token)
print(f"[{s}]", b[:300])

# Try different versions
for v in ["55.0", "57.0", "61.0", "63.0", "65.0", "67.0"]:
    s, b = get(f"{instance}/services/data/v{v}/sobjects", token)
    if s == 200:
        try:
            d = json.loads(b)
            count = len(d.get("sobjects", []))
            print(f"v{v}: OK ({count} sobjects)")
        except:
            print(f"v{v}: [{s}] {b[:100]}")
    else:
        print(f"v{v}: [{s}] {b[:100]}")

# Check if the Tooling API works (it was returning 200 earlier)
print("\n--- Tooling API check ---")
s, b = get(f"{instance}/services/data/v67.0/tooling/sobjects", token)
print(f"Tooling sobjects [{s}]:", b[:200])
