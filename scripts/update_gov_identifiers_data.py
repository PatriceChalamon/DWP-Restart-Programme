#!/usr/bin/env python3
"""Update existing GOV_Identifiers__c records with Type and Identifier data."""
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

# Get existing records ordered by Account LastName, FirstName
q = urllib.parse.quote(
    "SELECT Id, Customer_Account__c, Validity__c, "
    "Customer_Account__r.LastName, Customer_Account__r.FirstName "
    "FROM GOV_Identifiers__c "
    "ORDER BY Customer_Account__r.LastName, Customer_Account__r.FirstName "
    "LIMIT 50"
)
s, resp = rest(instance, token, "GET", f"query?q={q}")
if "records" not in resp:
    print("ERROR querying records:", resp)
    import sys; sys.exit(1)

records = resp["records"]
print(f"Found {len(records)} existing GOV Identifier records\n")

# Data matching the same ordering as the existing records
# (Person accounts were originally ordered by LastName, FirstName)
types = [
    'NINo',                 # Jon Allegri
    'NHS Number',           # Heath Axworth
    'Passport',             # Larry Baxter
    'NINo',                 # Tammy Baxter
    'Driving Licence',      # Troy Bullock
    'NHS Number',           # Chip Colli
    'NINo',                 # Deanna Collins
    'Universal Credit ref', # Anne Frost
    'Passport',             # Mike Garcia
    'NINo',                 # Lance Gonzales
    'Driving Licence',      # Nicole Grace
    'NHS Number',           # Russell Hartman
    'NINo',                 # Gabe Hoskins
    'Passport',             # Peter Houston
    'Universal Credit ref', # Robert Janzen
    'NINo',                 # Duncan Macintosh
    'NHS Number',           # Mike Malmin
    'Driving Licence',      # Stacy McNeil
    'NINo',                 # Mina Passini
    'Passport',             # Andy Peterson
    'Universal Credit ref', # Kari Rende
    'NINo',                 # Robert Simpson
    'NHS Number',           # Mark Smith
    'NINo',                 # Niki Sullivan
    'Driving Licence',      # Steve Sutherland
    'Passport',             # Bob Warkentine
    'NINo',                 # Robert Weiss
    'Universal Credit ref', # Mike Welch
    'NHS Number',           # Karen Wells
    'NINo',                 # Benjamin Young
]

identifiers = [
    'AB123456C',       # NINo
    '485 777 3456',    # NHS Number
    '123456789',       # Passport
    'CD789012A',       # NINo
    'DVLA9912345',     # Driving Licence
    '310 246 8901',    # NHS Number
    'EF345678B',       # NINo
    'UC-2024-00142',   # Universal Credit ref
    '987654321',       # Passport
    'GH901234C',       # NINo
    'DVLA8823456',     # Driving Licence
    '629 135 7802',    # NHS Number
    'JK456789A',       # NINo
    '234567890',       # Passport
    'UC-2023-07891',   # Universal Credit ref
    'LM012345B',       # NINo
    '748 024 6913',    # NHS Number
    'DVLA7734567',     # Driving Licence
    'NP678901C',       # NINo
    '345678901',       # Passport
    'UC-2024-03356',   # Universal Credit ref
    'QR234567A',       # NINo
    '867 913 5024',    # NHS Number
    'ST890123B',       # NINo
    'DVLA6645678',     # Driving Licence
    '456789012',       # Passport
    'UV456789C',       # NINo
    'UC-2023-11234',   # Universal Credit ref
    '986 802 4135',    # NHS Number
    'WX012345A',       # NINo
]

print("Updating records with Type and Identifier data...\n")
successes = 0
errors = 0
for i, rec in enumerate(records[:30]):
    rec_id = rec["Id"]
    acct = rec.get("Customer_Account__r", {})
    name = f"{acct.get('FirstName','')} {acct.get('LastName','')}".strip()
    payload = {
        "Type__c":       types[i],
        "Identifier__c": identifiers[i],
    }
    s, result = rest(instance, token, "PATCH", f"sobjects/GOV_Identifiers__c/{rec_id}", payload)
    if s == 204:
        successes += 1
        print(f"  [{i+1}] OK  {name:30s}  {types[i]:22s}  {identifiers[i]}")
    else:
        errors += 1
        print(f"  [{i+1}] ERR {name:30s}  [{s}] {result}")

print(f"\nDone: {successes} updated, {errors} errors")
