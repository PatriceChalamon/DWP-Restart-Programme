#!/usr/bin/env python3
"""Force-deploy GOV_Identifiers__c via async SOAP zip deploy."""
import subprocess, json, ssl, urllib.request, time, re, zipfile, io, base64

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"
ctx = ssl._create_unverified_context()

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    d = json.loads(r.stdout[r.stdout.find("{"):])["result"]
    return d["instanceUrl"], d["accessToken"]

def soap(instance, token, body):
    url = f"{instance}/services/Soap/m/{API}"
    req = urllib.request.Request(url, body.encode(),
          {"Content-Type":"text/xml; charset=UTF-8","SOAPAction":'""'})
    with urllib.request.urlopen(req, context=ctx) as r:
        return r.read().decode()

def build_zip():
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
        z.writestr("objects/GOV_Identifiers__c.object", """<?xml version="1.0" encoding="UTF-8"?>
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
                <value>
                    <fullName>NINo</fullName>
                    <default>false</default>
                    <label>NINo</label>
                </value>
                <value>
                    <fullName>NHS Number</fullName>
                    <default>false</default>
                    <label>NHS Number</label>
                </value>
                <value>
                    <fullName>Passport</fullName>
                    <default>false</default>
                    <label>Passport</label>
                </value>
                <value>
                    <fullName>Driving Licence</fullName>
                    <default>false</default>
                    <label>Driving Licence</label>
                </value>
                <value>
                    <fullName>Universal Credit ref</fullName>
                    <default>false</default>
                    <label>Universal Credit ref</label>
                </value>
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
                <value>
                    <fullName>Green</fullName>
                    <default>false</default>
                    <label>Green</label>
                </value>
                <value>
                    <fullName>Amber</fullName>
                    <default>false</default>
                    <label>Amber</label>
                </value>
                <value>
                    <fullName>Red</fullName>
                    <default>false</default>
                    <label>Red</label>
                </value>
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
</CustomObject>""")
    return base64.b64encode(buf.getvalue()).decode()

def deploy(instance, token, zip_b64):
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
        <met:purgeOnDelete>false</met:purgeOnDelete>
        <met:rollbackOnError>true</met:rollbackOnError>
        <met:runTests/>
        <met:singlePackage>true</met:singlePackage>
        <met:testLevel>NoTestRun</met:testLevel>
      </met:DeployOptions>
    </met:deploy>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap(instance, token, env)

def check_deploy(instance, token, job_id):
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

instance, token = get_creds()
print("Connected:", instance)

print("Building deployment zip...")
zip_b64 = build_zip()

print("Submitting async deploy...")
r = deploy(instance, token, zip_b64)
job_id_m = re.search(r'<id>(0Af[^<]+)</id>', r)
if not job_id_m:
    print("ERROR - no job ID:", r[:500])
    exit(1)
job_id = job_id_m.group(1)
print(f"Job ID: {job_id}")

for attempt in range(20):
    time.sleep(3)
    r = check_deploy(instance, token, job_id)
    status_m = re.search(r'<status>(.*?)</status>', r)
    done_m   = re.search(r'<done>(.*?)</done>', r)
    status = status_m.group(1) if status_m else '?'
    done   = done_m.group(1) if done_m else 'false'
    print(f"  [{attempt+1}] status={status} done={done}")
    if done == 'true':
        success_m = re.search(r'<success>(.*?)</success>', r)
        errors = re.findall(r'<problem>(.*?)</problem>', r)
        print("Success:", success_m.group(1) if success_m else '?')
        if errors:
            print("Errors:", errors)
        break
