#!/usr/bin/env python3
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

def req(instance, token, method, url, payload=None):
    data = json.dumps(payload).encode() if payload else None
    r = urllib.request.Request(url, data, {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json",
    }, method=method)
    try:
        with urllib.request.urlopen(r, context=ctx) as resp:
            body = resp.read().decode()
            return resp.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode()
        try: return e.code, json.loads(body)
        except: return e.code, {"__raw__": body[:300]}

instance, token = get_creds()
print("Instance:", instance)

# Test 1: Direct SOQL query with the stuck fields
print("\n--- Test 1: SOQL query including Identifier__c ---")
q = urllib.parse.quote("SELECT Id, Identifier__c FROM GOV_Identifiers__c LIMIT 1")
s, resp = req(instance, token, "GET", f"{instance}/services/data/v{API}/query?q={q}")
print(f"[{s}]", resp)

# Test 2: Tooling query with entity ID
print("\n--- Test 2: Tooling CustomField query with EntityId ---")
q2 = urllib.parse.quote("SELECT Id,DeveloperName FROM CustomField WHERE TableEnumOrId='01IJ9000001KKomMAG'")
s, resp = req(instance, token, "GET", f"{instance}/services/data/v{API}/tooling/query?q={q2}")
print(f"[{s}]", resp)

# Test 3: Try querying FieldDefinition for the object
print("\n--- Test 3: FieldDefinition query ---")
q3 = urllib.parse.quote("SELECT Id,QualifiedApiName,DataType FROM FieldDefinition WHERE EntityDefinition.QualifiedApiName='GOV_Identifiers__c'")
s, resp = req(instance, token, "GET", f"{instance}/services/data/v{API}/query?q={q3}")
print(f"[{s}]", resp)

# Test 4: Check profile/FLS for these fields via Tooling
print("\n--- Test 4: Check user permissions on GOV_Identifiers__c ---")
# Try running an anonymous Apex to see if sObject.getDescribe().fields covers the stuck fields
