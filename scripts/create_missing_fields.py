#!/usr/bin/env python3
"""Create missing GOV_Identifiers__c fields via Metadata API SOAP."""
import subprocess, json, ssl, urllib.request, urllib.error

ORG = "trailsignup.5ebd3679b071da@salesforce.com"
API = "67.0"

def get_creds():
    r = subprocess.run(["sf","org","display","--target-org",ORG,"--json"],
                       capture_output=True, text=True)
    d = json.loads(r.stdout[r.stdout.find("{"):])["result"]
    return d["instanceUrl"], d["accessToken"]

ctx = ssl._create_unverified_context()

def soap_call(instance, token, body):
    url = f"{instance}/services/Soap/m/{API}"
    headers = {
        "Content-Type": "text/xml; charset=UTF-8",
        "SOAPAction": '""',
    }
    req = urllib.request.Request(url, body.encode(), headers)
    with urllib.request.urlopen(req, context=ctx) as r:
        return r.read().decode()

def create_fields(instance, token):
    envelope = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header>
    <met:CallOptions><met:client>sf-cli</met:client></met:CallOptions>
    <met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader>
  </soapenv:Header>
  <soapenv:Body>
    <met:createMetadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Identifier__c</met:fullName>
        <met:label>Identifier</met:label>
        <met:type>Text</met:type>
        <met:length>20</met:length>
      </met:metadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Type__c</met:fullName>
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
      </met:metadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Validity_status__c</met:fullName>
        <met:label>Validity status</met:label>
        <met:type>Text</met:type>
        <met:formula>IF(ISPICKVAL(Validity__c, "Green"), IMAGE("/resource/GraphicsPackNew/silk/16/accept.png", "Green"), IF(ISPICKVAL(Validity__c, "Amber"), IMAGE("/resource/GraphicsPackNew/fatcow/farmfresh/16/error.png", "Amber"), IMAGE("/resource/GraphicsPackNew/silk/16/exclamation.png", "Red")))</met:formula>
        <met:formulaTreatBlanksAs>BlankAsZero</met:formulaTreatBlanksAs>
      </met:metadata>
    </met:createMetadata>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap_call(instance, token, envelope)

def update_fields(instance, token):
    envelope = f"""<?xml version="1.0" encoding="utf-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:met="http://soap.sforce.com/2006/04/metadata">
  <soapenv:Header>
    <met:CallOptions><met:client>sf-cli</met:client></met:CallOptions>
    <met:SessionHeader><met:sessionId>{token}</met:sessionId></met:SessionHeader>
  </soapenv:Header>
  <soapenv:Body>
    <met:updateMetadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Identifier__c</met:fullName>
        <met:label>Identifier</met:label>
        <met:type>Text</met:type>
        <met:length>20</met:length>
      </met:metadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Type__c</met:fullName>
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
      </met:metadata>
      <met:metadata xsi:type="met:CustomField"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
        <met:fullName>GOV_Identifiers__c.Validity_status__c</met:fullName>
        <met:label>Validity status</met:label>
        <met:type>Text</met:type>
        <met:formula>IF(ISPICKVAL(Validity__c, "Green"), IMAGE("/resource/GraphicsPackNew/silk/16/accept.png", "Green"), IF(ISPICKVAL(Validity__c, "Amber"), IMAGE("/resource/GraphicsPackNew/fatcow/farmfresh/16/error.png", "Amber"), IMAGE("/resource/GraphicsPackNew/silk/16/exclamation.png", "Red")))</met:formula>
        <met:formulaTreatBlanksAs>BlankAsZero</met:formulaTreatBlanksAs>
      </met:metadata>
    </met:updateMetadata>
  </soapenv:Body>
</soapenv:Envelope>"""
    return soap_call(instance, token, envelope)

instance, token = get_creds()
print("Connected:", instance)
print("--- createMetadata ---")
result = create_fields(instance, token)
print("--- updateMetadata ---")
result = update_fields(instance, token)
# Parse success/errors
import re
successes = re.findall(r'<success>(.*?)</success>', result)
errors = re.findall(r'<message>(.*?)</message>', result)
full_names = re.findall(r'<fullName>(.*?)</fullName>', result)
print("Successes:", successes)
print("FullNames:", full_names)
if errors:
    print("Errors:", errors)
