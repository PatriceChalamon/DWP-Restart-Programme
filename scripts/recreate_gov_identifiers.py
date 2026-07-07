#!/usr/bin/env python3
"""Delete then recreate GOV_Identifiers__c cleanly via Metadata SOAP API."""
import subprocess, json, ssl, urllib.request, time, re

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

def delete_object(instance, token):
    env = f"""<?xml version="1.0" encoding="utf-8"?>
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
    return soap(instance, token, env)

def create_object(instance, token):
    env = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header><met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader></soapenv:Header>
  <soapenv:Body>
    <met:createMetadata>
      <met:metadata xsi:type="met:CustomObject" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c</met:fullName>
        <met:label>GOV Identifier</met:label>
        <met:pluralLabel>GOV Identifiers</met:pluralLabel>
        <met:description>List of Gov identifiers associated with the Account</met:description>
        <met:deploymentStatus>Deployed</met:deploymentStatus>
        <met:enableActivities>false</met:enableActivities>
        <met:enableReports>false</met:enableReports>
        <met:sharingModel>ControlledByParent</met:sharingModel>
        <met:nameField>
          <met:label>GOV Identifiers Name</met:label>
          <met:type>AutoNumber</met:type>
          <met:displayFormat>GI-{{0000}}</met:displayFormat>
          <met:startingNumber>1</met:startingNumber>
        </met:nameField>
        <met:fields>
          <met:fullName>Customer_Account__c</met:fullName>
          <met:label>Customer Account</met:label>
          <met:type>MasterDetail</met:type>
          <met:referenceTo>Account</met:referenceTo>
          <met:relationshipName>GOV_Identifiers</met:relationshipName>
          <met:relationshipOrder>0</met:relationshipOrder>
        </met:fields>
        <met:fields>
          <met:fullName>Identifier__c</met:fullName>
          <met:label>Identifier</met:label>
          <met:type>Text</met:type>
          <met:length>20</met:length>
        </met:fields>
        <met:fields>
          <met:fullName>Type__c</met:fullName>
          <met:label>Type</met:label>
          <met:type>Picklist</met:type>
          <met:valueSet>
            <met:restricted>true</met:restricted>
            <met:valueSetDefinition>
              <met:sorted>false</met:sorted>
              <met:value><met:fullName>NINo</met:fullName><met:default>false</met:default><met:label>NINo</met:label></met:value>
              <met:value><met:fullName>NHS Number</met:fullName><met:default>false</met:default><met:label>NHS Number</met:label></met:value>
              <met:value><met:fullName>Passport</met:fullName><met:default>false</met:default><met:label>Passport</met:label></met:value>
              <met:value><met:fullName>Driving Licence</met:fullName><met:default>false</met:default><met:label>Driving Licence</met:label></met:value>
              <met:value><met:fullName>Universal Credit ref</met:fullName><met:default>false</met:default><met:label>Universal Credit ref</met:label></met:value>
            </met:valueSetDefinition>
          </met:valueSet>
        </met:fields>
        <met:fields>
          <met:fullName>Validity__c</met:fullName>
          <met:label>Validity</met:label>
          <met:type>Picklist</met:type>
          <met:required>true</met:required>
          <met:valueSet>
            <met:restricted>true</met:restricted>
            <met:valueSetDefinition>
              <met:sorted>false</met:sorted>
              <met:value><met:fullName>Green</met:fullName><met:default>false</met:default><met:label>Green</met:label></met:value>
              <met:value><met:fullName>Amber</met:fullName><met:default>false</met:default><met:label>Amber</met:label></met:value>
              <met:value><met:fullName>Red</met:fullName><met:default>false</met:default><met:label>Red</met:label></met:value>
            </met:valueSetDefinition>
          </met:valueSet>
        </met:fields>
        <met:fields>
          <met:fullName>Validity_status__c</met:fullName>
          <met:label>Validity status</met:label>
          <met:type>Text</met:type>
          <met:formula>IF(ISPICKVAL(Validity__c, "Green"), IMAGE("/resource/GraphicsPackNew/silk/16/accept.png", "Green"), IF(ISPICKVAL(Validity__c, "Amber"), IMAGE("/resource/GraphicsPackNew/fatcow/farmfresh/16/error.png", "Amber"), IMAGE("/resource/GraphicsPackNew/silk/16/exclamation.png", "Red")))</met:formula>
          <met:formulaTreatBlanksAs>BlankAsZero</met:formulaTreatBlanksAs>
        </met:fields>
      </met:metadata>
    </met:createMetadata>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap(instance, token, env)

instance, token = get_creds()
print("Connected:", instance)

print("\n1. Deleting GOV_Identifiers__c ...")
r = delete_object(instance, token)
successes = re.findall(r'<success>(.*?)</success>', r)
errors = re.findall(r'<message>(.*?)</message>', r)
print("  Success:", successes, "Errors:", errors)

print("  Waiting 5s for deletion to propagate...")
time.sleep(5)

print("\n2. Recreating GOV_Identifiers__c with all fields ...")
r = create_object(instance, token)
successes = re.findall(r'<success>(.*?)</success>', r)
errors = re.findall(r'<message>(.*?)</message>', r)
full_names = re.findall(r'<fullName>(.*?)</fullName>', r)
print("  Success:", successes)
print("  FullName:", full_names)
if errors:
    print("  Errors:", errors)
    print("  Raw:", r[:2000])
