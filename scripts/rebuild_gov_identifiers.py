#!/usr/bin/env python3
"""
Completely rebuild GOV_Identifiers__c:
  1. Delete via async destructiveChanges deploy (purgeOnDelete=true)
  2. Wait for full propagation
  3. Recreate with all 5 custom fields via async deploy
  4. Wait for full propagation
  5. Run Apex to insert 30 records with all fields populated
"""
import subprocess, json, ssl, urllib.request, time, re, zipfile, io, base64, sys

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

def soap(instance, token, body):
    url = f"{instance}/services/Soap/m/{API}"
    req = urllib.request.Request(url, body.encode(),
          {"Content-Type":"text/xml; charset=UTF-8","SOAPAction":'""'})
    try:
        with urllib.request.urlopen(req, context=ctx) as r:
            return r.read().decode()
    except urllib.error.HTTPError as e:
        return e.read().decode()

def async_deploy(instance, token, zip_b64, purge_on_delete=False):
    purge = "true" if purge_on_delete else "false"
    env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:deploy>
      <met:ZipFile>{zip_b64}</met:ZipFile>
      <met:DeployOptions>
        <met:allowMissingFiles>false</met:allowMissingFiles>
        <met:autoUpdatePackage>false</met:autoUpdatePackage>
        <met:checkOnly>false</met:checkOnly>
        <met:ignoreWarnings>true</met:ignoreWarnings>
        <met:performRetrieve>false</met:performRetrieve>
        <met:purgeOnDelete>{purge}</met:purgeOnDelete>
        <met:rollbackOnError>true</met:rollbackOnError>
        <met:singlePackage>true</met:singlePackage>
        <met:testLevel>NoTestRun</met:testLevel>
      </met:DeployOptions>
    </met:deploy>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap(instance, token, env)

def check_deploy_status(instance, token, job_id):
    env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:checkDeployStatus>
      <met:asyncProcessId>{job_id}</met:asyncProcessId>
      <met:includeDetails>true</met:includeDetails>
    </met:checkDeployStatus>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap(instance, token, env)

def poll_deploy(instance, token, job_id, label, timeout_iterations=40):
    for i in range(timeout_iterations):
        time.sleep(5)
        r = check_deploy_status(instance, token, job_id)
        status_m = re.search(r'<status>(.*?)</status>', r)
        done_m   = re.search(r'<done>(.*?)</done>', r)
        status   = status_m.group(1) if status_m else '?'
        done_val = done_m.group(1) if done_m else 'false'
        print(f"  [{i+1}] {label} status={status} done={done_val}")
        if done_val == 'true':
            success_m = re.search(r'<success>(.*?)</success>', r)
            errors    = re.findall(r'<problem>(.*?)</problem>', r)
            messages  = re.findall(r'<message>(.*?)</message>', r)
            ok = success_m.group(1) if success_m else '?'
            print(f"  Result: {ok}")
            if errors:   print(f"  Errors: {errors[:5]}")
            if messages: print(f"  Messages: {messages[:3]}")
            return ok == 'true', r
    print(f"  TIMEOUT after {timeout_iterations * 5}s")
    return False, ''

def build_delete_zip():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr("package.xml", """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <version>67.0</version>
</Package>""")
        z.writestr("destructiveChanges.xml", """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>GOV_Identifiers__c</members>
        <name>CustomObject</name>
    </types>
    <version>67.0</version>
</Package>""")
    return base64.b64encode(buf.getvalue()).decode()

def build_create_zip():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr("package.xml", """<?xml version="1.0" encoding="UTF-8"?>
<Package xmlns="http://soap.sforce.com/2006/04/metadata">
    <types>
        <members>GOV_Identifiers__c</members>
        <name>CustomObject</name>
    </types>
    <version>67.0</version>
</Package>""")
        z.writestr("objects/GOV_Identifiers__c.object", OBJECT_XML)
    return base64.b64encode(buf.getvalue()).decode()

# ─── Main ────────────────────────────────────────────────────────────────────
instance, token = get_creds()
print("Connected:", instance)

# Step 1: Delete
print("\n=== STEP 1: Deleting GOV_Identifiers__c (purgeOnDelete=true) ===")
r = async_deploy(instance, token, build_delete_zip(), purge_on_delete=True)
jm = re.search(r'<id>(0Af[^<]+)</id>', r)
if not jm:
    print("ERROR - no job ID:", r[:400])
    sys.exit(1)
job_id = jm.group(1)
print(f"Delete job: {job_id}")
ok, _ = poll_deploy(instance, token, job_id, "DELETE")
if not ok:
    print("Deletion may have partially failed — proceeding to creation anyway")

print("\nWaiting 25s for deletion to fully propagate...")
time.sleep(25)

# Step 2: Create
print("\n=== STEP 2: Creating GOV_Identifiers__c with all 5 custom fields ===")
r = async_deploy(instance, token, build_create_zip())
jm = re.search(r'<id>(0Af[^<]+)</id>', r)
if not jm:
    print("ERROR - no job ID:", r[:400])
    sys.exit(1)
job_id = jm.group(1)
print(f"Create job: {job_id}")
ok, _ = poll_deploy(instance, token, job_id, "CREATE")
if not ok:
    print("ERROR: Object creation failed — aborting")
    sys.exit(1)

print("\nWaiting 20s for metadata to propagate to runtime...")
time.sleep(20)

# Step 3: Populate records
print("\n=== STEP 3: Inserting 30 GOV Identifier records with all fields ===")
result = subprocess.run(
    ["sf", "apex", "run", "--file", "scripts/populate_gov_identifiers.apex",
     "--target-org", ORG],
    capture_output=True, text=True
)
print(result.stdout)
if result.returncode != 0 or result.stderr:
    print("STDERR:", result.stderr[:1000])
