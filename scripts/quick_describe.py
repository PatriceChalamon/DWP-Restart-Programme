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
            return r.status, json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

instance, token = get_creds()
s, resp = get(f"{instance}/services/data/v{API}/sobjects/GOV_Identifiers__c/describe", token)
print(f"Status: {s}")
if "fields" in resp:
    names = sorted([f["name"] for f in resp["fields"]])
    print("Fields:", names)
    for t in ["Identifier__c","Type__c","Validity__c","Validity_status__c"]:
        print(f"  {t}: {'PRESENT' if t in names else 'MISSING'}")
else:
    print("Response:", resp)
