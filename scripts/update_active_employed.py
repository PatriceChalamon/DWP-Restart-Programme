#!/usr/bin/env python3
"""Set IsActive=true and Employed__c=No on all 30 person accounts."""
import subprocess, json, ssl, urllib.request, urllib.error, urllib.parse

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    raw = r.stdout; start = raw.find("{")
    d = json.loads(raw[start:])["result"]
    return d["instanceUrl"], d["accessToken"]

def rest(instance, token, method, path, payload=None):
    url = f"{instance}/services/data/v{API}/{path}"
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

# First check if IsActive is updateable on Account
s, desc = rest(instance, token, "GET", "sobjects/Account/describe")
is_active_field = next((f for f in desc.get("fields", []) if f["name"] == "IsActive"), None)
if is_active_field:
    print(f"IsActive updateable: {is_active_field.get('updateable')}, type: {is_active_field.get('type')}")
else:
    print("IsActive field not found in describe")

q = urllib.parse.quote(
    "SELECT Id, Name, IsActive, Employed__c "
    "FROM Account WHERE IsPersonAccount = true "
    "ORDER BY LastName, FirstName LIMIT 50"
)
s, resp = rest(instance, token, "GET", f"query?q={q}")
if "records" not in resp:
    print("ERROR:", resp)
    import sys; sys.exit(1)

persons = resp["records"]
print(f"\nFound {len(persons)} person accounts")
print("Updating IsActive=true and Employed__c=No...\n")

successes = 0
errors = 0
for person in persons:
    rec_id  = person["Id"]
    name    = person["Name"]
    cur_active   = person.get("IsActive")
    cur_employed = person.get("Employed__c")

    s, result = rest(instance, token, "PATCH", f"sobjects/Account/{rec_id}", {
        "IsActive":    True,
        "Employed__c": "No",
    })
    if s == 204:
        successes += 1
        print(f"  OK  {name:30s}  (was Active={cur_active}, Employed={cur_employed!r})")
    else:
        # IsActive may not be settable on Account; try without it
        s2, result2 = rest(instance, token, "PATCH", f"sobjects/Account/{rec_id}", {
            "Employed__c": "No",
        })
        if s2 == 204:
            successes += 1
            print(f"  OK* {name:30s}  (IsActive not settable on Account; Employed__c=No set)")
        else:
            errors += 1
            print(f"  ERR {name:30s}  [{s}] {result}")

print(f"\nDone: {successes} updated, {errors} errors")
