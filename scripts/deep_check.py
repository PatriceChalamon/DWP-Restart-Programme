#!/usr/bin/env python3
"""Deep check of GOV_Identifiers__c state and try multiple describe paths."""
import subprocess, json, ssl, urllib.request, urllib.error, sys

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    raw = r.stdout; start = raw.find("{")
    d = json.loads(raw[start:])["result"]
    return d["instanceUrl"], d["accessToken"]

def rest(instance, token, method, path, payload=None, tooling=False, raw_url=None):
    if raw_url:
        url = raw_url
    else:
        base = "tooling" if tooling else "data"
        url = f"{instance}/services/data/v{API}/{base}/{path}"
    data = json.dumps(payload).encode() if payload else None
    req = urllib.request.Request(url, data, {
        "Authorization": f"Bearer {token}",
        "Content-Type":  "application/json",
        "Accept":        "application/json",
    }, method=method)
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            body = r.read().decode()
            return r.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:    return e.code, json.loads(body)
        except: return e.code, {"__raw__": body[:300]}

instance, token = get_creds()
print("Connected:", instance)

# Try different describe paths
tests = [
    ("REST describe (v67)", f"sobjects/GOV_Identifiers__c/describe", False),
    ("Tooling EntityDef query", "query?q=SELECT+Id,QualifiedApiName,Label+FROM+EntityDefinition+WHERE+QualifiedApiName='GOV_Identifiers__c'", True),
    ("FieldDefinition query", "query?q=SELECT+Id,QualifiedApiName,DataType+FROM+FieldDefinition+WHERE+EntityDefinition.QualifiedApiName='GOV_Identifiers__c'", False),
]

for label, path, tooling in tests:
    status, resp = rest(instance, token, "GET", path, tooling=tooling)
    print(f"\n{label} [{status}]:")
    if isinstance(resp, list):
        print(f"  {resp[:2]}")
    elif "records" in resp:
        print(f"  totalSize={resp['totalSize']}")
        for r in resp.get("records", [])[:10]:
            print(f"    {r}")
    elif "fields" in resp:
        names = [f["name"] for f in resp["fields"]]
        print(f"  Fields: {sorted(names)}")
    else:
        print(f"  {str(resp)[:300]}")

# Try sobjects list to see if GOV_Identifiers__c shows up
print("\nListing all custom objects via REST sobjects...")
status, resp = rest(instance, token, "GET", "sobjects")
if "sobjects" in resp:
    gov_objs = [s for s in resp["sobjects"] if "GOV" in s.get("name","") or "Gov" in s.get("label","")]
    print(f"  GOV-related objects: {gov_objs}")
    all_names = [s["name"] for s in resp["sobjects"] if s.get("custom")]
    print(f"  All custom objects: {sorted(all_names)}")
else:
    print(f"  {str(resp)[:300]}")
