#!/usr/bin/env python3
"""Diagnose GOV_Identifiers__c state then do a clean rebuild."""
import subprocess, json, ssl, urllib.request, urllib.error, time, re, zipfile, io, base64, sys

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

OBJECT_XML = """<?xml version="1.0" encoding="UTF-8"?>
<CustomObject xmlns="http://soap.sforce.com/2006/04/metadata">
    <description>List of Gov identifiers associated with the Account</description>
    <deploymentStatus>Deployed</deploymentStatus>
    <enableActivities>false</enableActivities>
    <enableBulkApi>true</enableBulkApi>
    <enableFeeds>false</enableFeeds>
    <enableHistory>false</enableHistory>
    <enableReports>false</enableReports>
    <enableSearch>true</enableSearch>
    <enableSharing>true</enableSharing>
    <enableStreamingApi>true</enableStreamingApi>
    <label>GOV Identifier</label>
    <nameField>
        <displayFormat>GI-{0000}</displayFormat>
        <label>GOV Identifiers Name</label>
        <startingNumber>1</startingNumber>
        <type>AutoNumber</type>
    </nameField>
    <pluralLabel>GOV Identifiers</pluralLabel>
    <sharingModel>ControlledByParent</sharingModel>
    <fields>
        <fullName>Customer_Account__c</fullName>
        <label>Customer Account</label>
        <referenceTo>Account</referenceTo>
        <relationshipLabel>GOV Identifiers</relationshipLabel>
        <relationshipName>GOV_Identifiers</relationshipName>
        <relationshipOrder>0</relationshipOrder>
        <reparentableMasterDetail>false</reparentableMasterDetail>
        <trackHistory>false</trackHistory>
        <trackTrending>false</trackTrending>
        <type>MasterDetail</type>
        <writeRequiresMasterRead>false</writeRequiresMasterRead>
    </fields>
    <fields>
        <fullName>Identifier__c</fullName>
        <externalId>false</externalId>
        <label>Identifier</label>
        <length>20</length>
        <required>false</required>
        <trackTrending>false</trackTrending>
        <type>Text</type>
        <unique>false</unique>
    </fields>
    <fields>
        <fullName>Type__c</fullName>
        <label>Type</label>
        <required>false</required>
        <trackTrending>false</trackTrending>
        <type>Picklist</type>
        <valueSet>
            <restricted>true</restricted>
            <valueSetDefinition>
                <sorted>false</sorted>
                <value><fullName>NINo</fullName><default>false</default><label>NINo</label></value>
                <value><fullName>NHS Number</fullName><default>false</default><label>NHS Number</label></value>
                <value><fullName>Passport</fullName><default>false</default><label>Passport</label></value>
                <value><fullName>Driving Licence</fullName><default>false</default><label>Driving Licence</label></value>
                <value><fullName>Universal Credit ref</fullName><default>false</default><label>Universal Credit ref</label></value>
            </valueSetDefinition>
        </valueSet>
    </fields>
    <fields>
        <fullName>Validity__c</fullName>
        <label>Validity</label>
        <required>true</required>
        <trackTrending>false</trackTrending>
        <type>Picklist</type>
        <valueSet>
            <restricted>true</restricted>
            <valueSetDefinition>
                <sorted>false</sorted>
                <value><fullName>Green</fullName><default>false</default><label>Green</label></value>
                <value><fullName>Amber</fullName><default>false</default><label>Amber</label></value>
                <value><fullName>Red</fullName><default>false</default><label>Red</label></value>
            </valueSetDefinition>
        </valueSet>
    </fields>
    <fields>
        <fullName>Validity_status__c</fullName>
        <formula>IF(ISPICKVAL(Validity__c, &quot;Green&quot;), IMAGE(&quot;/resource/GraphicsPackNew/silk/16/accept.png&quot;, &quot;Green&quot;), IF(ISPICKVAL(Validity__c, &quot;Amber&quot;), IMAGE(&quot;/resource/GraphicsPackNew/fatcow/farmfresh/16/error.png&quot;, &quot;Amber&quot;), IMAGE(&quot;/resource/GraphicsPackNew/silk/16/exclamation.png&quot;, &quot;Red&quot;)))</formula>
        <formulaTreatBlanksAs>BlankAsZero</formulaTreatBlanksAs>
        <label>Validity status</label>
        <trackTrending>false</trackTrending>
        <type>Text</type>
    </fields>
</CustomObject>"""

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    d = json.loads(r.stdout[r.stdout.find("{"):])["result"]
    return d["instanceUrl"], d["accessToken"]

def rest(instance, token, method, path, payload=None, tooling=False):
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

def soap(instance, token, body):
    url = f"{instance}/services/Soap/m/{API}"
    req = urllib.request.Request(url, body.encode(),
          {"Content-Type":"text/xml; charset=UTF-8","SOAPAction":'""'})
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            return r.read().decode()
    except urllib.error.HTTPError as e:
        return e.read().decode()

def async_deploy(instance, token, zip_b64, purge=False):
    env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:deploy>
      <met:ZipFile>{zip_b64}</met:ZipFile>
      <met:DeployOptions>
        <met:allowMissingFiles>true</met:allowMissingFiles>
        <met:autoUpdatePackage>false</met:autoUpdatePackage>
        <met:checkOnly>false</met:checkOnly>
        <met:ignoreWarnings>true</met:ignoreWarnings>
        <met:performRetrieve>false</met:performRetrieve>
        <met:purgeOnDelete>{'true' if purge else 'false'}</met:purgeOnDelete>
        <met:rollbackOnError>false</met:rollbackOnError>
        <met:singlePackage>true</met:singlePackage>
        <met:testLevel>NoTestRun</met:testLevel>
      </met:DeployOptions>
    </met:deploy>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap(instance, token, env)

def poll(instance, token, job_id, label, iters=40, interval=5):
    for i in range(iters):
        time.sleep(interval)
        r = soap(instance, token, f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:checkDeployStatus>
      <met:asyncProcessId>{job_id}</met:asyncProcessId>
      <met:includeDetails>true</met:includeDetails>
    </met:checkDeployStatus>
  </soapenv:Body>
</soapenv:Envelope>""")
        sm = re.search(r'<status>(.*?)</status>', r)
        dm = re.search(r'<done>(.*?)</done>', r)
        st = sm.group(1) if sm else '?'
        dn = dm.group(1) if dm else 'false'
        print(f"  [{i+1}] {label} status={st} done={dn}")
        if dn == 'true':
            ok = re.search(r'<success>(.*?)</success>', r)
            problems = re.findall(r'<problem>(.*?)</problem>', r)
            messages = re.findall(r'<message>(.*?)</message>', r)
            result = ok.group(1) if ok else '?'
            print(f"  → {result}")
            if problems: print(f"  Problems: {problems[:5]}")
            if messages: print(f"  Messages: {messages[:3]}")
            return result == 'true', r
    return False, ''

def build_zip(files_dict):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for name, content in files_dict.items():
            z.writestr(name, content)
    return base64.b64encode(buf.getvalue()).decode()

instance, token = get_creds()
print("Connected:", instance)

# ─── Diagnose ────────────────────────────────────────────────────────────────
print("\n=== DIAGNOSIS ===")

# Check object via SOAP retrieve
print("Checking object via SOAP readMetadata...")
read_env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:readMetadata>
      <met:type>CustomObject</met:type>
      <met:fullNames>GOV_Identifiers__c</met:fullNames>
    </met:readMetadata>
  </soapenv:Body>
</soapenv:Envelope>"""
r = soap(instance, token, read_env)
has_fields = re.findall(r'<fullName>(.*?)</fullName>', r)
print(f"  SOAP readMetadata fullNames: {has_fields}")
if "<faultstring>" in r:
    print(f"  Fault: {re.search(r'<faultstring>(.*?)</faultstring>', r, re.DOTALL).group(1)[:200]}")

# Check REST describe
desc = rest(instance, token, "GET", "sobjects/GOV_Identifiers__c/describe")
if "fields" in desc:
    print(f"  REST describe fields: {sorted([f['name'] for f in desc['fields']])}")
else:
    print(f"  REST describe: {str(desc)[:200]}")

# Check CustomObject via Tooling
tq = rest(instance, token, "GET",
    "query?q=SELECT+Id,DeveloperName+FROM+CustomObject+WHERE+DeveloperName='GOV_Identifiers'",
    tooling=True)
print(f"  Tooling CustomObject: {tq}")

# ─── Delete via SOAP deleteMetadata ─────────────────────────────────────────
print("\n=== Attempting SOAP deleteMetadata ===")
del_env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:deleteMetadata>
      <met:type>CustomObject</met:type>
      <met:fullNames>GOV_Identifiers__c</met:fullNames>
    </met:deleteMetadata>
  </soapenv:Body>
</soapenv:Envelope>"""
r = soap(instance, token, del_env)
successes = re.findall(r'<success>(.*?)</success>', r)
messages  = re.findall(r'<message>(.*?)</message>', r)
print(f"  Success: {successes}")
print(f"  Messages: {messages}")

print("\nWaiting 15s...")
time.sleep(15)

# ─── Try async delete deploy ─────────────────────────────────────────────────
print("\n=== Async destructive deploy (purgeOnDelete=true) ===")
delete_zip = build_zip({
    "package.xml": """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <version>67.0</version>
</Package>""",
    "destructiveChanges.xml": """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>GOV_Identifiers__c</members>
        <name>CustomObject</name>
    </types>
    <version>67.0</version>
</Package>""",
})
r = async_deploy(instance, token, delete_zip, purge=True)
jm = re.search(r'<id>(0Af[^<]+)</id>', r)
if jm:
    job_id = jm.group(1)
    print(f"  Delete job: {job_id}")
    poll(instance, token, job_id, "DELETE")
else:
    print(f"  No job ID. Response: {r[:400]}")

print("\nWaiting 20s after delete...")
time.sleep(20)

# ─── Create fresh ────────────────────────────────────────────────────────────
print("\n=== Creating GOV_Identifiers__c fresh ===")
create_zip = build_zip({
    "package.xml": """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>GOV_Identifiers__c</members>
        <name>CustomObject</name>
    </types>
    <version>67.0</version>
</Package>""",
    "objects/GOV_Identifiers__c.object": OBJECT_XML,
})
r = async_deploy(instance, token, create_zip)
jm = re.search(r'<id>(0Af[^<]+)</id>', r)
if not jm:
    print(f"ERROR no job ID: {r[:400]}")
    sys.exit(1)
job_id = jm.group(1)
print(f"  Create job: {job_id}")
ok, raw = poll(instance, token, job_id, "CREATE", iters=50, interval=6)

print("\nWaiting 30s for full propagation...")
time.sleep(30)

# ─── Final verify ────────────────────────────────────────────────────────────
print("\n=== Final REST describe ===")
desc = rest(instance, token, "GET", "sobjects/GOV_Identifiers__c/describe")
if "fields" in desc:
    field_names = sorted([f["name"] for f in desc["fields"]])
    print("Fields:", field_names)
    for t in ["Customer_Account__c","Identifier__c","Type__c","Validity__c","Validity_status__c"]:
        print(f"  {t}: {'✓' if t in field_names else '✗'}")
else:
    print("Describe error:", str(desc)[:300])
