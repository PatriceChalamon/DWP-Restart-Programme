#!/usr/bin/env python3
"""Insert GOV_Identifiers__c records via REST API (bypasses Apex compile cache)."""
import subprocess, json, ssl, urllib.request, urllib.error, time, re

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    d = json.loads(r.stdout[r.stdout.find("{"):])["result"]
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
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:    return json.loads(body)
        except: return {"error": body}

instance, token = get_creds()
print("Connected:", instance)

# First check what fields actually exist on the object now
print("\nChecking GOV_Identifiers__c field list via REST describe...")
desc = rest(instance, token, "GET", "sobjects/GOV_Identifiers__c/describe")
if "fields" in desc:
    field_names = sorted([f["name"] for f in desc["fields"]])
    print("Fields found:", field_names)
else:
    print("Describe response:", str(desc)[:500])

# Delete existing records first
print("\nDeleting existing GOV_Identifiers__c records...")
existing = rest(instance, token, "GET", "query?q=SELECT+Id+FROM+GOV_Identifiers__c+LIMIT+200")
if "records" in existing and existing["records"]:
    for rec in existing["records"]:
        rest(instance, token, "DELETE", f"sobjects/GOV_Identifiers__c/{rec['Id']}")
    print(f"  Deleted {len(existing['records'])} existing records")
else:
    print("  No existing records to delete")

# Get person accounts ordered by LastName, FirstName
print("\nQuerying person accounts...")
accounts = rest(instance, token, "GET",
    "query?q=SELECT+Id,Name+FROM+Account+WHERE+IsPersonAccount=true+ORDER+BY+LastName,FirstName+LIMIT+50")
if "records" not in accounts:
    print("ERROR querying accounts:", accounts)
    import sys; sys.exit(1)
persons = accounts["records"]
print(f"  Found {len(persons)} person accounts")

# Data per person (30 entries)
types = [
    'NINo',               # 1
    'NHS Number',         # 2
    'Passport',           # 3
    'NINo',               # 4
    'Driving Licence',    # 5
    'NHS Number',         # 6
    'NINo',               # 7
    'Universal Credit ref', # 8
    'Passport',           # 9
    'NINo',               # 10
    'Driving Licence',    # 11
    'NHS Number',         # 12
    'NINo',               # 13
    'Passport',           # 14
    'Universal Credit ref', # 15
    'NINo',               # 16
    'NHS Number',         # 17
    'Driving Licence',    # 18
    'NINo',               # 19
    'Passport',           # 20
    'Universal Credit ref', # 21
    'NINo',               # 22
    'NHS Number',         # 23
    'NINo',               # 24
    'Driving Licence',    # 25
    'Passport',           # 26
    'NINo',               # 27
    'Universal Credit ref', # 28
    'NHS Number',         # 29
    'NINo',               # 30
]

identifiers = [
    'AB123456C',      # NINo
    '485 777 3456',   # NHS Number
    '123456789',      # Passport
    'CD789012A',      # NINo
    'DVLA9912345',    # Driving Licence
    '310 246 8901',   # NHS Number
    'EF345678B',      # NINo
    'UC-2024-00142',  # Universal Credit ref
    '987654321',      # Passport
    'GH901234C',      # NINo
    'DVLA8823456',    # Driving Licence
    '629 135 7802',   # NHS Number
    'JK456789A',      # NINo
    '234567890',      # Passport
    'UC-2023-07891',  # Universal Credit ref
    'LM012345B',      # NINo
    '748 024 6913',   # NHS Number
    'DVLA7734567',    # Driving Licence
    'NP678901C',      # NINo
    '345678901',      # Passport
    'UC-2024-03356',  # Universal Credit ref
    'QR234567A',      # NINo
    '867 913 5024',   # NHS Number
    'ST890123B',      # NINo
    'DVLA6645678',    # Driving Licence
    '456789012',      # Passport
    'UV456789C',      # NINo
    'UC-2023-11234',  # Universal Credit ref
    '986 802 4135',   # NHS Number
    'WX012345A',      # NINo
]

validities = [
    'Green','Green','Green','Green','Green',
    'Green','Amber','Green','Green','Green',
    'Green','Amber','Green','Green','Green',
    'Green','Green','Amber','Green','Green',
    'Red',  'Green','Amber','Green','Green',
    'Red',  'Green','Amber','Green','Red',
]

# Determine which fields are available
has_type       = "Type__c"       in (field_names if "fields" in desc else [])
has_identifier = "Identifier__c" in (field_names if "fields" in desc else [])
print(f"\nType__c available: {has_type}")
print(f"Identifier__c available: {has_identifier}")

print("\nInserting records...")
successes = 0
errors    = 0
for i, person in enumerate(persons[:30]):
    payload = {
        "Customer_Account__c": person["Id"],
        "Validity__c":         validities[i],
    }
    if has_type:
        payload["Type__c"] = types[i]
    if has_identifier:
        payload["Identifier__c"] = identifiers[i]

    result = rest(instance, token, "POST", "sobjects/GOV_Identifiers__c", payload)
    if result.get("success"):
        successes += 1
        print(f"  [{i+1}] OK  {person['Name']:30s}  {types[i]:22s}  {identifiers[i]:18s}  {validities[i]}")
    else:
        errors += 1
        print(f"  [{i+1}] ERR {person['Name']:30s}  {result}")

print(f"\nDone: {successes} inserted, {errors} errors")
