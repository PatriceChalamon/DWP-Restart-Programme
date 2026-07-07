# HMRC Identity Verification Flow Implementation Guide

This document provides the specification and implementation details for the HMRC Identity Verification Flow required for Agentforce integration.

## Flow Overview
This is an **Autolaunched Flow** designed to verify customer identity using 4 key questions from the voice interaction scenario. The flow evaluates the provided inputs and returns a boolean "Passed" flag along with a failure reason.

## Input Parameters (Required)
| Parameter | Type | Description |
|-----------|------|-------------|
| HasMobileService | Boolean | Whether customer has mobile service in their name |
| HasSoleAccount | Boolean | Whether customer has bank accounts solely in their name |
| MobileProvider | String | Mobile network provider (EE, O2, Vodafone, Three, Other) |
| AccountBank | String | Bank/Building Society name |
| AccountOpenedMonth | String | Month account was opened (January-December) |
| AccountOpenedYear | Number | Year account was opened |

## Output Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| Passed | Boolean | True if identity verification passes, false otherwise |
| FailureReason | String | Reason for failure (empty if passed) |

## Verification Logic
The flow passes identity verification when:
1. `HasMobileService` = true
2. `HasSoleAccount` = true
3. `MobileProvider` is not blank
4. `AccountBank` is not blank
5. `AccountOpenedMonth` is not blank
6. `AccountOpenedYear` is not blank

## Implementation Instructions for Agentforce

### 1. Create the Flow in Salesforce
Create a new **Autolaunched Flow** with the following structure:

#### Variables:
- HasMobileService (Boolean, Input/Output)
- HasSoleAccount (Boolean, Input/Output)
- MobileProvider (String, Input/Output)
- AccountBank (String, Input/Output)
- AccountOpenedMonth (String, Input/Output)
- AccountOpenedYear (Number, Input/Output)
- Passed (Boolean, Output)
- FailureReason (String, Output)

#### Decision Element (Dec_VerificationPass):
- Condition Logic: "And"
- Rules:
  - Rule_Pass (Label: "Pass")
  - Conditions:
    - HasMobileService = True
    - HasSoleAccount = True
    - ISBLANK(MobileProvider) = False
    - ISBLANK(AccountBank) = False
    - ISBLANK(AccountOpenedMonth) = False
    - ISBLANK(TEXT(AccountOpenedYear)) = False

#### Assignment Elements:
- Assign_SetPass: Sets Passed = true, FailureReason = ""
- Assign_SetFail: Sets Passed = false, FailureReason = "Identity verification failed"

### 2. Integration with Agentforce
In your Agentforce journey:
1. Call this flow as a subflow with the 6 input parameters
2. Check the returned `Passed` flag to determine next steps
3. Use `FailureReason` for logging/debugging purposes

## Sample Usage in Agentforce
```javascript
// Example of how to call this flow in Agentforce
const flowInputs = {
  HasMobileService: true,
  HasSoleAccount: true,
  MobileProvider: "EE",
  AccountBank: "NatWest",
  AccountOpenedMonth: "January",
  AccountOpenedYear: 2015
};

const result = await agentforce.invokeFlow("HMRC_Ident_Verify", flowInputs);

if (result.Passed) {
  // Continue with case lookup
  console.log("Identity verified successfully");
} else {
  // Log failure and handle appropriately
  console.log("Identity verification failed:", result.FailureReason);
}
```

## Notes
- This flow is designed to be called programmatically from Agentforce
- The flow does not require any screens or user interaction
- All input parameters are required for proper evaluation
- The flow should be tested in a sandbox environment before production use
