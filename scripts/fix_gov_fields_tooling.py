#!/usr/bin/env python3
"""
Fix GOV_Identifiers__c stuck fields via Tooling API:
  1. Query Tooling for all CustomField records on the object
  2. Delete Type__c, Identifier__c, Validity_status__c via Tooling DELETE
  3. Recreate them via Tooling POST
  4. Verify via REST describe
"""
import subprocess, json, ssl, urllib.request, urllib.error, time, sys

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    d = json.loads(r.stdout[r.stdout.find("{"):])["result"]
    return d["instanceUrl"], d["accessToken"]

def call(instance, token, method, path, payload=None, tooling=False):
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
            return json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try:    return json.loads(body)
        except: return {"__error__": body}

instance, token = get_creds()
print("Connected:", instance)

# ─── 1. Query current Tooling field state ────────────────────────────────────
print("\n=== Current Tooling API fields on GOV_Identifiers__c ===")
q = "SELECT+Id,DeveloperName+FROM+CustomField+WHERE+TableEnumOrId='GOV_Identifiers__c'"
result = call(instance, token, "GET", f"query?q={q}", tooling=True)
if "records" not in result:
    print("ERROR:", result)
    sys.exit(1)
all_fields = result["records"]
print(f"Found {len(all_fields)} custom fields in Tooling:")
for f in all_fields:
    print(f"  {f['DeveloperName']:30s}  {str(f.get('DataType','')):20s}  Id={f['Id']}")

# Fields to delete and recreate
targets = {"Type__c", "Identifier__c", "Validity_status__c"}

# ─── 2. Delete stuck fields via Tooling ──────────────────────────────────────
print("\n=== Deleting stuck fields via Tooling API ===")
deleted_ids = []
for f in all_fields:
    if f["DeveloperName"] + "__c" in targets or f["DeveloperName"] in ["Type", "Identifier", "Validity_status"]:
        print(f"  Deleting {f['DeveloperName']}__c  (Id={f['Id']})...")
        r = call(instance, token, "DELETE", f"sobjects/CustomField/{f['Id']}", tooling=True)
        if r:
            print(f"    Response: {r}")
        else:
            print(f"    Deleted OK")
        deleted_ids.append(f["Id"])

if not deleted_ids:
    print("  No target fields found in Tooling to delete")
else:
    print(f"\nWaiting 10s for deletions to propagate...")
    time.sleep(10)

# ─── 3. Get the EntityDefinition Id for the object ───────────────────────────
print("\n=== Getting EntityDefinition for GOV_Identifiers__c ===")
eq = "SELECT+Id,QualifiedApiName+FROM+EntityDefinition+WHERE+QualifiedApiName='GOV_Identifiers__c'"
eres = call(instance, token, "GET", f"query?q={eq}", tooling=True)
if not eres.get("records"):
    print("ERROR:", eres)
    sys.exit(1)
entity_id = eres["records"][0]["Id"]
print(f"EntityDefinition Id: {entity_id}")

# ─── 4. Recreate fields via Tooling API ──────────────────────────────────────
print("\n=== Creating Identifier__c (Text 20) ===")
r = call(instance, token, "POST", "sobjects/CustomField", tooling=True, payload={
    "FullName": "GOV_Identifiers__c.Identifier__c",
    "Metadata": {
        "label": "Identifier",
        "type": "Text",
        "length": 20,
        "required": False,
        "externalId": False,
        "unique": False,
        "trackTrending": False
    }
})
print("  Result:", r)

time.sleep(3)

print("\n=== Creating Type__c (Picklist) ===")
r = call(instance, token, "POST", "sobjects/CustomField", tooling=True, payload={
    "FullName": "GOV_Identifiers__c.Type__c",
    "Metadata": {
        "label": "Type",
        "type": "Picklist",
        "required": False,
        "trackTrending": False,
        "valueSet": {
            "restricted": True,
            "valueSetDefinition": {
                "sorted": False,
                "value": [
                    {"fullName": "NINo",                "default": False, "label": "NINo"},
                    {"fullName": "NHS Number",          "default": False, "label": "NHS Number"},
                    {"fullName": "Passport",            "default": False, "label": "Passport"},
                    {"fullName": "Driving Licence",     "default": False, "label": "Driving Licence"},
                    {"fullName": "Universal Credit ref","default": False, "label": "Universal Credit ref"},
                ]
            }
        }
    }
})
print("  Result:", r)

time.sleep(3)

print("\n=== Creating Validity_status__c (Formula) ===")
formula = ('IF(ISPICKVAL(Validity__c, "Green"), '
           'IMAGE("/resource/GraphicsPackNew/silk/16/accept.png", "Green"), '
           'IF(ISPICKVAL(Validity__c, "Amber"), '
           'IMAGE("/resource/GraphicsPackNew/fatcow/farmfresh/16/error.png", "Amber"), '
           'IMAGE("/resource/GraphicsPackNew/silk/16/exclamation.png", "Red")))')
r = call(instance, token, "POST", "sobjects/CustomField", tooling=True, payload={
    "FullName": "GOV_Identifiers__c.Validity_status__c",
    "Metadata": {
        "label": "Validity status",
        "type": "Text",
        "formula": formula,
        "formulaTreatBlanksAs": "BlankAsZero",
        "trackTrending": False
    }
})
print("  Result:", r)

print("\nWaiting 15s for new fields to propagate to runtime schema...")
time.sleep(15)

# ─── 5. Verify ───────────────────────────────────────────────────────────────
print("\n=== Verifying via REST describe ===")
desc = call(instance, token, "GET", "sobjects/GOV_Identifiers__c/describe")
if "fields" in desc:
    field_names = sorted([f["name"] for f in desc["fields"]])
    print("Fields now visible:", field_names)
    for target in ["Type__c", "Identifier__c", "Validity_status__c"]:
        status = "✓ PRESENT" if target in field_names else "✗ MISSING"
        print(f"  {target}: {status}")
else:
    print("ERROR on describe:", str(desc)[:300])
